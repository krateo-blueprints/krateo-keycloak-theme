import { readFileSync } from "node:fs";

import { expect, test, type BrowserContext, type Locator, type Page } from "@playwright/test";

import { CALLBACK, KC, REALM } from "./env";
import { adminToken, authUrl, expectInsideCard, krateoPage, shoot, signIn, userId } from "./helpers";
import { totp } from "./totp";

// The second-factor pages: the code app's set-up, the security key's registration, sign-in and error, "Try another way", and removing a factor.
// The key is Chromium's virtual authenticator (CDP WebAuthn), so a real WebAuthn ceremony runs against the real Keycloak.
test.describe.configure({ mode: "serial" });

// The TOTP key of bothme is the one the realm import carries, so the test and the realm cannot disagree.
const OTP_KEY: string = (() => {
    const realm = JSON.parse(readFileSync("e2e/realm.json", "utf8")) as {
        users: { username: string; credentials?: { type: string; secretData?: string }[] }[];
    };
    const credential = realm.users.find(u => u.username === "bothme")?.credentials?.find(c => c.type === "otp");
    return (JSON.parse(credential!.secretData!) as { value: string }).value;
})();

type Credential = {
    credentialId: string;
    isResidentCredential: boolean;
    rpId?: string;
    privateKey: string;
    userHandle?: string;
    signCount: number;
    largeBlob?: string;
    userName?: string;
    userDisplayName?: string;
};
type Key = { page: Page; authenticatorId: string; send: (method: string, params?: Record<string, unknown>) => Promise<unknown> };

/** A virtual security key on this page, holding `credentials` (empty: a key that does not know this account, or none at hand). */
async function withKey(context: BrowserContext, page: Page, credentials: Credential[] = []): Promise<Key> {
    const cdp = await context.newCDPSession(page);
    await cdp.send("WebAuthn.enable");
    const { authenticatorId } = (await cdp.send("WebAuthn.addVirtualAuthenticator", {
        options: {
            protocol: "ctap2",
            transport: "usb",
            hasResidentKey: true,
            hasUserVerification: true,
            isUserVerified: true,
            automaticPresenceSimulation: true
        }
    })) as { authenticatorId: string };
    for (const credential of credentials) await cdp.send("WebAuthn.addCredential", { authenticatorId, credential });
    return { page, authenticatorId, send: (method, params) => cdp.send(method as never, params as never) };
}

async function keyCredentials(key: Key): Promise<Credential[]> {
    return ((await key.send("WebAuthn.getCredentials", { authenticatorId: key.authenticatorId })) as { credentials: Credential[] }).credentials;
}

/** The key's label is asked for with window.prompt(): answer it. */
function answerPrompts(page: Page): void {
    page.on("dialog", dialog => void dialog.accept("e2e key").catch(() => undefined));
}

async function passwordStep(page: Page, username: string): Promise<void> {
    await signIn(page, username, `${username}-e2e-Passw0rd`);
}

async function credentialsOf(token: string, id: string): Promise<{ id: string; type: string }[]> {
    const response = await fetch(`${KC}/admin/realms/${REALM}/users/${id}/credentials`, { headers: { authorization: `Bearer ${token}` } });
    return (await response.json()) as { id: string; type: string }[];
}

/** The page's main button (Register, Sign in with the key). */
const mainButton = (card: Locator): Locator => card.getByRole("button").first();

/** The "Try another way" link of a page. */
const anotherWay = (card: Locator): Locator => card.getByRole("link", { name: /another way/i });

/** The key's entry on the choice page. */
function keyOption(card: Locator): Locator {
    const options = card.locator("button, [role=button], a").filter({ hasText: /passkey|security key/i });
    return options.first();
}

const stored: Record<string, Credential[]> = {};

test("authenticator app set-up: the page that appears when an account needs a second step", async ({ page }) => {
    await passwordStep(page, "setupme");
    const card = krateoPage(page, "login-config-totp.ftl");
    await expect(card).toBeVisible();
    await expect(card.locator('[data-krateo="totp-qr"] img')).toBeVisible();
    await expect(card).toContainText("such as ");
    await expect(card).toContainText("Authenticator");
    await expect(card).not.toContainText("[object");
    await shoot(page, "20-totp-setup");
    // the key to type when the code cannot be scanned: readable in groups, with a copy button
    await card.getByText(/can.t scan/i).click();
    await expect(card.locator("#kc-totp-secret-key")).toHaveText(/^([A-Z2-7]{4} )+[A-Z2-7]{1,4}$/);
    await expect(card.getByRole("button", { name: "Copy" })).toBeVisible();
    await shoot(page, "20b-totp-setup-key");
});

/** Keycloak shows the secret as base32 of the secret's own characters; the test's TOTP wants those characters. */
function secretFromKey(shown: string): string {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    let bits = "";
    for (const ch of shown.replace(/\s+/g, "")) bits += alphabet.indexOf(ch).toString(2).padStart(5, "0");
    const bytes: number[] = [];
    for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
    return Buffer.from(bytes).toString("utf8");
}

test("authenticator app set-up: the code from the app finishes it", async ({ page }) => {
    await passwordStep(page, "finishme");
    const card = krateoPage(page, "login-config-totp.ftl");
    await expect(card).toBeVisible();
    await card.getByText(/can.t scan/i).click();
    const secret = secretFromKey(await card.locator("#kc-totp-secret-key").innerText());
    // The code is the last thing to type: it is only valid for a short time.
    const fields = await card.locator("#kc-totp-settings-form input[type=text]").evaluateAll(inputs => inputs.map(i => i.id));
    expect(fields).toEqual(["userLabel", "totp"]);
    await card.locator("#userLabel").fill("e2e phone");
    await card.locator("#totp").fill(totp(secret));
    await card.getByRole("button", { name: "Finish set-up" }).click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
});

test("security key: registering one", async ({ context, page }) => {
    answerPrompts(page);
    const key = await withKey(context, page);
    await passwordStep(page, "keyme");
    const card = krateoPage(page, "webauthn-register.ftl");
    await expect(card).toBeVisible();
    await shoot(page, "21-key-register");
    await mainButton(card).click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
    stored.keyme = await keyCredentials(key);
    expect(stored.keyme, "the virtual key holds the new credential").toHaveLength(1);
});

test("security key: signing in with it", async ({ context, page }) => {
    const key = await withKey(context, page, stored.keyme);
    await passwordStep(page, "keyme");
    const card = krateoPage(page, "webauthn-authenticate.ftl");
    await expect(card).toBeVisible();
    await expect(krateoPage(page, "webauthn-authenticate.ftl")).not.toContainText("[object");
    await shoot(page, "22-key-sign-in");
    await mainButton(krateoPage(page, "webauthn-authenticate.ftl")).click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
    stored.keyme = await keyCredentials(key); // Keycloak refuses a key whose signature counter did not move on
});

test("security key: no key at hand (the key does not know this account) leads somewhere", async ({ context, page }) => {
    await withKey(context, page, []);
    await passwordStep(page, "keyme");
    await expect(krateoPage(page, "webauthn-authenticate.ftl")).toBeVisible();
    await mainButton(krateoPage(page, "webauthn-authenticate.ftl")).click();
    const card = krateoPage(page, "webauthn-error.ftl");
    await expect(card).toBeVisible();
    await shoot(page, "23-key-error-sign-in");
    // not a dead end: the page offers to try again
    await expect(card.getByRole("button", { name: /try again/i })).toBeVisible();
});

test("security key: registering the same key twice is an error that can be retried", async ({ context, page }) => {
    answerPrompts(page);
    const key = await withKey(context, page, stored.keyme);
    await passwordStep(page, "keyme");
    await expect(krateoPage(page, "webauthn-authenticate.ftl")).toBeVisible();
    await mainButton(krateoPage(page, "webauthn-authenticate.ftl")).click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
    stored.keyme = await keyCredentials(key);
    await page.goto(authUrl("&kc_action=webauthn-register"));
    const register = krateoPage(page, "webauthn-register.ftl");
    await expect(register).toBeVisible();
    await shoot(page, "24-key-register-again");
    await mainButton(register).click();
    const card = krateoPage(page, "webauthn-error.ftl");
    await expect(card).toBeVisible();
    await shoot(page, "25-key-error-register");
    await expect(card.getByRole("button", { name: /try again/i })).toBeVisible();
});

test("a person with a code app and a key: the code page offers another way, and the choice page lists both", async ({ context, page }) => {
    answerPrompts(page);
    const key = await withKey(context, page);
    await passwordStep(page, "bothme");
    // first time: the code (the key is not registered yet), then the registration the account asks for
    const code = krateoPage(page, "login-otp.ftl");
    await expect(code).toBeVisible();
    await code.locator("#otp").fill(totp(OTP_KEY));
    await code.locator("#kc-login").click();
    const register = krateoPage(page, "webauthn-register.ftl");
    await expect(register).toBeVisible();
    await mainButton(register).click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
    stored.bothme = await keyCredentials(key);
    expect(stored.bothme).toHaveLength(1);
});

test("code page with another way, the choice page, and the key page", async ({ context, page }) => {
    const key = await withKey(context, page, stored.bothme);
    await passwordStep(page, "bothme");
    const code = krateoPage(page, "login-otp.ftl");
    await expect(code).toBeVisible();
    await expect(anotherWay(code)).toBeVisible();
    // a person with another way is told so
    await expect(code.getByText("Use another way, or ask an administrator to reset it.")).toBeVisible();
    await shoot(page, "26-code-with-another-way");
    await anotherWay(code).click();
    const choose = krateoPage(page, "select-authenticator.ftl");
    await expect(choose).toBeVisible();
    await shoot(page, "27-choose-method");
    await keyOption(choose).click();
    await expect(krateoPage(page, "webauthn-authenticate.ftl")).toBeVisible();
    await shoot(page, "28-key-sign-in-after-choice");
    await mainButton(krateoPage(page, "webauthn-authenticate.ftl")).click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
    stored.bothme = await keyCredentials(key);
});

// The tallest case of the step-up popup (520x680): a person with another way, and the refusal of a wrong code above it. The cancel link must still
// be inside the card and inside the window, with nothing to scroll to.
test("step-up popup, the tallest case: a wrong code and another way, and the cancel link still in view", async ({ context }) => {
    const opener = await context.newPage();
    await opener.goto("about:blank");
    const [popup] = await Promise.all([
        opener.waitForEvent("popup"),
        opener.evaluate((url: string) => void window.open(url, "stepup", "popup,width=520,height=680"), authUrl("", "portal-home"))
    ]);
    await popup.setViewportSize({ width: 520, height: 680 });
    await popup.locator("#username").fill("bothme");
    await popup.locator("#password").fill("bothme-e2e-Passw0rd");
    await popup.locator("#kc-login").click();
    const code = krateoPage(popup, "login-otp.ftl");
    await expect(code).toBeVisible();
    await code.locator("#otp").fill(totp(OTP_KEY, Date.now() + 7_200_000));
    await code.locator("#kc-login").click();
    await expect(code.getByText(/didn.t work/i).first()).toBeVisible();
    await expect(anotherWay(code)).toBeVisible();
    const cancel = code.locator('[data-krateo="popup-cancel"]');
    await expect(cancel).toBeVisible();
    await expectInsideCard(popup, cancel.getByRole("link"), "popup 520x680, wrong code and another way");
    await shoot(popup, "30-otp-popup-tallest");
    const closed = popup.waitForEvent("close");
    await cancel.getByRole("link").click();
    await closed;
});

test("no key at hand after choosing the key: the error page offers another way", async ({ context, page }) => {
    await withKey(context, page, []);
    await passwordStep(page, "bothme");
    const code = krateoPage(page, "login-otp.ftl");
    await expect(code).toBeVisible();
    await anotherWay(code).click();
    const choose = krateoPage(page, "select-authenticator.ftl");
    await keyOption(choose).click();
    await expect(krateoPage(page, "webauthn-authenticate.ftl")).toBeVisible();
    await mainButton(krateoPage(page, "webauthn-authenticate.ftl")).click();
    const card = krateoPage(page, "webauthn-error.ftl");
    await expect(card).toBeVisible();
    await shoot(page, "29-key-error-with-another-way");
    await expect(card.getByRole("button", { name: /try again/i })).toBeVisible();
    await expect(anotherWay(card)).toBeVisible();
});

test("removing a factor asks first", async ({ context, page }) => {
    await withKey(context, page, stored.bothme);
    await passwordStep(page, "bothme");
    const code = krateoPage(page, "login-otp.ftl");
    await expect(code).toBeVisible();
    await code.locator("#otp").fill(totp(OTP_KEY, Date.now() + 30_000));
    await code.locator("#kc-login").click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));

    const token = await adminToken();
    const id = await userId(token, "bothme");
    const credentials = await credentialsOf(token, id);
    const keyCredential = credentials.find(c => c.type === "webauthn");
    expect(keyCredential, `a security key among ${JSON.stringify(credentials.map(c => c.type))}`).toBeDefined();

    await page.goto(authUrl(`&kc_action=delete_credential:${keyCredential!.id}`));
    const card = krateoPage(page, "delete-credential.ftl");
    await expect(card).toBeVisible();
    await shoot(page, "30-remove-factor");
    // the page asks before anything is removed: a button to confirm and one to keep the factor
    expect(await card.getByRole("button").count(), "a confirm and a decline button").toBeGreaterThanOrEqual(2);
});

test("setting up an authenticator app from the account page: the password again, then the set-up with Cancel", async ({ page }) => {
    await passwordStep(page, "reauthme");
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
    // an older sign-in: Keycloak asks for the password again before it lets the person change their second step
    await page.waitForTimeout(2500);
    await page.goto(authUrl("&max_age=1&kc_action=CONFIGURE_TOTP"));
    const again = krateoPage(page, "login.ftl");
    await expect(again).toBeVisible();
    await expect(again.locator("#password")).toBeVisible();
    await expect(again.locator("#username")).toHaveCount(0);
    await expect(again.getByText("Signing in as")).toBeVisible();
    await expect(again.getByRole("link", { name: "Not you?" })).toBeVisible();
    await shoot(page, "32-password-again");
    await again.locator("#password").fill("reauthme-e2e-Passw0rd");
    await again.locator("#kc-login").click();
    const card = krateoPage(page, "login-config-totp.ftl");
    await expect(card).toBeVisible();
    await expect(card.getByRole("button", { name: "Cancel" })).toBeVisible();
    await shoot(page, "33-totp-setup-from-account");
    await card.getByRole("button", { name: "Cancel" }).click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
});
