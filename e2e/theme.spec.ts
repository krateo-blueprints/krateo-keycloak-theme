import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

import { totp } from "./totp";
import { CALLBACK, KC, KC_MANAGEMENT, REALM } from "./env";
import {
    adminToken,
    authUrl,
    expectAccountLine,
    expectInsideCard,
    expectKrateoMail,
    krateoPage,
    linkIn,
    mailTo,
    photographedPages,
    settled,
    shoot,
    shootMail,
    signIn,
    userId
} from "./helpers";

test.describe.configure({ mode: "serial" });

// The TOTP key of otpuser is the one the realm import carries, so the test and the realm cannot disagree.
const OTP_KEY: string = (() => {
    const realm = JSON.parse(readFileSync("e2e/realm.json", "utf8")) as {
        users: { username: string; credentials?: { type: string; secretData?: string }[] }[];
    };
    const credential = realm.users.find(u => u.username === "otpuser")?.credentials?.find(c => c.type === "otp");
    return (JSON.parse(credential!.secretData!) as { value: string }).value;
})();

// The headers the portal's step-up popup and Keycloak's own protections depend on.
function expectHeaders(headers: Record<string, string>, where: string): void {
    // Positive controls: Keycloak's default protections are on this response, so the absence below means something.
    expect(headers["content-security-policy"], `${where}: Content-Security-Policy`).toBeTruthy();
    expect(headers["x-frame-options"], `${where}: X-Frame-Options`).toBeTruthy();
    // The portal's step-up popup talks to its opener; COOP would sever window.opener.
    expect(headers["cross-origin-opener-policy"], `${where}: Cross-Origin-Opener-Policy`).toBeUndefined();
    expect(headers["cross-origin-opener-policy-report-only"], `${where}: COOP report-only`).toBeUndefined();
}

test("the image starts optimized, with health and metrics on the management port", async () => {
    const ready = await fetch(`${KC_MANAGEMENT}/health/ready`);
    expect(ready.status).toBe(200);
    const metrics = await fetch(`${KC_MANAGEMENT}/metrics`);
    expect(metrics.status).toBe(200);
});

test("login page over HTTP: the Krateo shell, its bundle, and the headers", async ({ request }, testInfo) => {
    const response = await request.get(authUrl());
    expect(response.status()).toBe(200);
    expectHeaders(response.headers(), "login page");
    const html = await response.text();
    await testInfo.attach("login-page.html", { body: html, contentType: "text/plain" });
    // The page body is drawn by the theme's React bundle, so over HTTP what is checkable is that Keycloak
    // served the shell of THIS theme and that the bundle resolves; the rendered markup is asserted in the browser below.
    expect(html).toContain("const kcContext = {");
    expect(html).toMatch(/themeName[^\n]*krateo/);
    expect(html).toMatch(/pageId[^\n]*login\.ftl/);
    const asset = /(?:src|href)="([^"]*\/login\/krateo\/[^"]+\.js)"/.exec(html);
    expect(asset, "a script of the krateo login theme in the page").not.toBeNull();
    const script = await request.get(new URL(asset![1]!, KC).toString());
    expect(script.status()).toBe(200);
    expect(script.headers()["content-type"]).toMatch(/javascript/);
});

test("login page in the browser: the card, the band, no installation chip unless set", async ({ page }) => {
    await page.goto(authUrl());
    const card = krateoPage(page, "login.ftl");
    await expect(card).toBeVisible();
    const band = card.locator('[data-krateo="band"]');
    await expect(band).toBeVisible();
    await expect(band.locator('img[alt="Krateo | PlatformOps"]')).toBeVisible();
    expect(await band.evaluate(el => el.getBoundingClientRect().height)).toBe(64);
    const line = card.locator('[data-krateo="installation-line"]');
    await expect(line).toHaveText("to Krateo PlatformOps");
    await expect(card.locator(".krateo-installation")).toHaveCount(0);
    // 32px controls, the portal's size
    expect(await page.locator("#username").evaluate(el => el.getBoundingClientRect().height)).toBe(32);
    expect(await page.locator("#kc-login").evaluate(el => el.getBoundingClientRect().height)).toBe(32);
    await expect(page.getByRole("link", { name: "Register" })).toBeVisible();
    await shoot(page, "01-login");
});

test("a failed sign-in is shown in the frame", async ({ page }) => {
    await page.goto(authUrl());
    await page.locator("#username").fill("alice");
    await page.locator("#password").fill("not-the-password");
    await page.locator("#kc-login").click();
    await expect(krateoPage(page, "login.ftl")).toBeVisible();
    // the message banner: stable attributes for automation (docs/automation.md); Keycloak's one message, said once
    const alert = page.locator('[data-krateo="alert"]');
    await expect(alert).toBeVisible();
    await expect(alert).toHaveAttribute("data-krateo-alert-type", "error");
    await expect(alert).toHaveAttribute("role", "alert");
    await expect(alert).toContainText("Invalid username or password");
    await shoot(page, "02-login-failed");
});

test("signing in, then the logout confirmation", async ({ page }) => {
    await signIn(page, "alice", "alice-e2e-Passw0rd");
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
    const response = await page.goto(`${KC}/realms/${REALM}/protocol/openid-connect/logout`);
    expectHeaders(response!.headers(), "logout-confirm page");
    const card = krateoPage(page, "logout-confirm.ftl");
    await expect(card).toBeVisible();
    await expect(card.locator('[data-krateo="band"]')).toBeVisible();
    await expect(card.getByRole("heading", { name: "Log out" })).toBeVisible();
    await expect(card.locator('[data-krateo="installation-line"]')).toHaveCount(0);
    await shoot(page, "03-logout");
    await page.locator("#kc-logout").click();
    await expect(page.locator("[data-krateo-page]").first()).toBeVisible();
});

test("one-time code: the page renders in the frame, the code is accepted", async ({ page }) => {
    await signIn(page, "otpuser", "otpuser-e2e-Passw0rd");
    const card = krateoPage(page, "login-otp.ftl");
    await expect(card).toBeVisible();
    await expect(card.getByRole("heading", { name: "Additional verification required" })).toBeVisible();
    await expect(card.locator("#otp")).toBeVisible();
    await expect(card.locator('[data-krateo="installation-line"]')).toHaveCount(0);
    // the client "portal" has no address, so there is no way back to draw
    await expect(card.locator('[data-krateo="back-to-client"]')).toHaveCount(0);
    await shoot(page, "04-otp");
    await card.locator("#otp").fill(totp(OTP_KEY));
    await card.locator("#kc-login").click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
    expect(new URL(page.url()).searchParams.get("code")).toBeTruthy();
});

// What Keycloak says about a code it refuses, on the sign-in and step-up code page and on the authenticator set-up page. A locked account gets
// the very same text, on purpose: nobody can tell from the page that an account is locked.
const CODE_REFUSED = "That code didn't work. Each code works only once, so wait for the next one. It can take up to 30 seconds.";

/** A code that is wrong: from another hour, and not one of the three the policy's look-ahead window accepts now. */
function wrongCode(): string {
    const now = Date.now();
    const acceptable = new Set([-30_000, 0, 30_000].map(d => totp(OTP_KEY, now + d)));
    for (let hours = 1; ; hours++) {
        const code = totp(OTP_KEY, now + hours * 3_600_000);
        if (!acceptable.has(code)) return code;
    }
}

test("one-time code: a wrong code says why that often happens", async ({ page }) => {
    await signIn(page, "otpuser", "otpuser-e2e-Passw0rd");
    const card = krateoPage(page, "login-otp.ftl");
    await card.locator("#otp").fill(wrongCode());
    await card.locator("#kc-login").click();
    await expect(card).toBeVisible();
    await expect(card.getByText(CODE_REFUSED).first()).toBeVisible();
    await shoot(page, "04b-otp-wrong-code");
});

test("one-time code: a locked account is told apart by nothing on the page", async ({ page }) => {
    await signIn(page, "lockme", "lockme-e2e-Passw0rd");
    const card = krateoPage(page, "login-otp.ftl");
    // three wrong codes lock the account (failureFactor 3 in the realm); the fourth try, with the right code, is refused with the same text
    for (let i = 0; i < 3; i++) {
        await card.locator("#otp").fill(wrongCode());
        await card.locator("#kc-login").click();
        await expect(card.getByText(CODE_REFUSED).first()).toBeVisible();
    }
    const wrongText = await card.innerText();
    await card.locator("#otp").fill(totp(OTP_KEY));
    await card.locator("#kc-login").click();
    await expect(card.getByText(CODE_REFUSED).first()).toBeVisible();
    expect(new URL(page.url()).searchParams.get("code"), "the locked account was not signed in").toBeNull();
    expect(await card.innerText(), "a locked account's page differs from a wrong code's").toBe(wrongText);
    await expect(card).not.toContainText(/locked|disabled|temporarily/i);
    await shoot(page, "04c-otp-locked");
});

test("authenticator set-up: a wrong code says the same", async ({ page }) => {
    await signIn(page, "setupme", "setupme-e2e-Passw0rd");
    const card = krateoPage(page, "login-config-totp.ftl");
    await expect(card).toBeVisible();
    await card.locator("#totp").fill("000000");
    await card.locator("#totp").press("Enter");
    await expect(card.getByText(CODE_REFUSED).first()).toBeVisible();
    await shoot(page, "04d-totp-setup-wrong-code");
});

// The one-time code page has no cancel of Keycloak's own, so a plain tab gets a link back to the client's address (client.baseUrl).
test("one-time code in a plain tab: a small link back to the application, under the button", async ({ page }) => {
    const home = "http://localhost:3000/home";
    await page.route(home, route => route.fulfill({ status: 200, contentType: "text/html", body: "<title>home</title>" }));
    await page.goto(authUrl("", "portal-home"));
    await page.locator("#username").fill("otpuser");
    await page.locator("#password").fill("otpuser-e2e-Passw0rd");
    await page.locator("#kc-login").click();
    const card = krateoPage(page, "login-otp.ftl");
    await expect(card).toBeVisible();
    const back = card.locator('[data-krateo="back-to-client"] a');
    await expect(back).toHaveText("Back to Portal home");
    await expect(back).toHaveAttribute("href", home);
    await expect(back).toHaveClass(/krateo-link/);
    // the person has no other way, so the hint does not promise one
    await expect(card.getByText("Lost your authenticator app? Ask an administrator to reset it.", { exact: true })).toBeVisible();
    await expect(card.locator("#try-another-way")).toHaveCount(0);
    for (const size of [
        { width: 1280, height: 800 },
        { width: 520, height: 680 }
    ]) {
        await page.setViewportSize(size);
        const button = (await card.locator("#kc-login").boundingBox())!;
        const hint = (await card.getByText("Lost your authenticator app?").boundingBox())!;
        const link = (await back.boundingBox())!;
        const frame = (await page.locator('[data-krateo="card"]').boundingBox())!;
        const where = `${size.width}x${size.height}`;
        expect(link.y, `${where}: the link is under the Verify button`).toBeGreaterThan(button.y + button.height);
        expect(link.y, `${where}: and under the hint`).toBeGreaterThan(hint.y + hint.height);
        expect(link.height, `${where}: and smaller than a button`).toBeLessThan(button.height);
        expect(link.y + link.height, `${where}: and its lower edge is inside the card`).toBeLessThanOrEqual(frame.y + frame.height);
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    await shoot(page, "04b-otp-back");
    await back.click();
    await expect(page).toHaveURL(home);
});

// What the account page's "Set up" and "Delete" land on: the built-in client's name is a placeholder, ${client_account-console}.
test("one-time code from the account page: the link names the account page and goes back to it, nothing changed", async ({ page }) => {
    const token = await adminToken();
    const id = await userId(token, "otpuser");
    const credentials = async (): Promise<number> => {
        const response = await fetch(`${KC}/admin/realms/${REALM}/users/${id}/credentials`, {
            headers: { authorization: `Bearer ${await adminToken()}` }
        });
        return ((await response.json()) as unknown[]).length;
    };
    const before = await credentials();
    const account = `${KC}/realms/${REALM}/account/`;
    await page.goto(
        `${KC}/realms/${REALM}/protocol/openid-connect/auth?client_id=account-console&response_type=code&scope=openid` +
            `&redirect_uri=${encodeURIComponent(account)}&state=e2e` +
            `&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256`
    );
    await page.locator("#username").fill("otpuser");
    await page.locator("#password").fill("otpuser-e2e-Passw0rd");
    await page.locator("#kc-login").click();
    const card = krateoPage(page, "login-otp.ftl");
    await expect(card).toBeVisible();
    const back = card.locator('[data-krateo="back-to-client"] a');
    await expect(back).toBeVisible();
    const text = (await back.textContent())!;
    expect(text, "the translated name, not the placeholder").toMatch(/^Back to \S/);
    expect(text).not.toContain("${");
    const requested = page.waitForRequest(request => request.url().startsWith(account));
    await back.click();
    await requested;
    expect(await credentials(), "no credential was added or removed").toBe(before);
});

test("step-up popup: window.opener survives Keycloak's pages, and the popup can be cancelled", async ({ context }) => {
    const opener = await context.newPage();
    await opener.goto("about:blank");
    const [popup] = await Promise.all([
        opener.waitForEvent("popup"),
        opener.evaluate((url: string) => void window.open(url, "stepup", "popup,width=520,height=680"), authUrl("", "portal-home"))
    ]);
    await popup.setViewportSize({ width: 520, height: 680 });
    await expect(krateoPage(popup, "login.ftl")).toBeVisible();
    expect(await popup.evaluate(() => window.opener !== null), "opener on the login page").toBe(true);
    await popup.locator("#username").fill("otpuser");
    await popup.locator("#password").fill("otpuser-e2e-Passw0rd");
    await popup.locator("#kc-login").click();
    await expect(krateoPage(popup, "login-otp.ftl")).toBeVisible();
    expect(await popup.evaluate(() => window.opener !== null), "opener on the one-time code page").toBe(true);
    const cancel = popup.locator('[data-krateo="popup-cancel"]');
    await expect(cancel).toBeVisible();
    // the client has an address, and still no link back: it would take the popup away from the page that waits for it
    await expect(popup.locator('[data-krateo="back-to-client"]')).toHaveCount(0);
    // and the cancel link is the last line inside the card, at the popup's size and at a wide window
    for (const size of [
        { width: 520, height: 680 },
        { width: 1280, height: 800 }
    ]) {
        await popup.setViewportSize(size);
        await expectInsideCard(popup, cancel.getByRole("link"), `popup ${size.width}x${size.height}`);
    }
    await popup.setViewportSize({ width: 520, height: 680 });
    await shoot(popup, "05-otp-popup");
    const closed = popup.waitForEvent("close");
    await cancel.getByRole("link").click();
    await closed;
});

test("execute actions with an authenticator app as well: the same mail, one sentence longer, and a button that fits", async ({ page }) => {
    const token = await adminToken();
    const id = await userId(token, "selectme");
    const sent = await fetch(
        `${KC}/admin/realms/${REALM}/users/${id}/execute-actions-email?client_id=portal&redirect_uri=${encodeURIComponent(CALLBACK)}&lifespan=259200`,
        {
            method: "PUT",
            headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
            body: JSON.stringify(["VERIFY_EMAIL", "UPDATE_PASSWORD", "CONFIGURE_TOTP"])
        }
    );
    expect(sent.status).toBe(204);

    const mail = await mailTo("selectme@example.com", "Finish setting up your Krateo account");
    expectKrateoMail(mail);
    const body = "Your account on Krateo PlatformOps is ready. Confirm this email address and choose a password to finish setting it up.";
    const extra = "You will also set up an authenticator app, so have your phone at hand.";
    for (const part of [mail.HTML, mail.Text]) {
        expect(part).toContain(body);
        expect(part).toContain(extra);
        expect(part).toContain("Set up your account");
    }
    expect(mail.HTML).not.toContain("Verify email and set password");
    expectAccountLine(mail, "selectme");
    await shootMail(page, "08b-actions-with-app", mail);
});

test("password reset: the email, then the set-password page", async ({ page }) => {
    await page.goto(authUrl());
    await page.getByRole("link", { name: "Forgot password?" }).click();
    const card = krateoPage(page, "login-reset-password.ftl");
    await expect(card).toBeVisible();
    await shoot(page, "06-reset-password");
    await card.locator("#username").fill("resetme");
    await card.getByRole("button", { name: "Submit" }).click();

    const mail = await mailTo("resetme@example.com", "Reset your Krateo password");
    expectKrateoMail(mail);
    expect(mail.HTML).toContain("Reset your password");
    expect(mail.HTML).toContain("Choose a new password");
    expectAccountLine(mail, "resetme");
    await shootMail(page, "06b-reset", mail);

    await page.goto(linkIn(mail.Text));
    const set = krateoPage(page, "login-update-password.ftl");
    await expect(set).toBeVisible();
    // The realm's password policy, as the rules under the field (passwordPolicies in Keycloak's data model).
    const rules = set.locator('[data-krateo="password-rules"] li');
    await expect(rules.filter({ hasText: "At least 12 characters" })).toHaveCount(1);
    await expect(rules.filter({ hasText: "Must not be your username" })).toHaveCount(1);
    await set.locator("#password-new").fill("short");
    await set.locator("#password-confirm").fill("short");
    await set.getByRole("button", { name: "Set password and continue" }).click();
    // Keycloak explains the refusal as a field error or as a banner, depending on the flow; either is drawn in the frame.
    await expect(set.locator(".krateo-field-error, .ant-alert-error").first()).toBeVisible();
    await shoot(page, "07-set-password-refused");
    await set.locator("#password-new").fill("a-new-resetme-Passw0rd");
    await set.locator("#password-confirm").fill("a-new-resetme-Passw0rd");
    await set.getByRole("button", { name: "Set password and continue" }).click();
    await settled(page);
});

test("approval email (execute actions): verify the address and set a password", async ({ page }) => {
    const token = await adminToken();
    const id = await userId(token, "newcomer");
    const sent = await fetch(
        `${KC}/admin/realms/${REALM}/users/${id}/execute-actions-email?client_id=portal&redirect_uri=${encodeURIComponent(CALLBACK)}&lifespan=259200`,
        {
            method: "PUT",
            headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
            body: JSON.stringify(["VERIFY_EMAIL", "UPDATE_PASSWORD"])
        }
    );
    expect(sent.status).toBe(204);

    const mail = await mailTo("newcomer@example.com", "Finish setting up your Krateo account");
    expectKrateoMail(mail);
    expect(mail.HTML).toContain("Set up your account");
    expect(mail.HTML).toContain("Your account on Krateo PlatformOps is ready.");
    expect(mail.HTML).toContain("Verify email and set password");
    expect(mail.HTML).not.toContain("authenticator app");
    expect(mail.HTML).not.toContain("approved");
    expect(mail.Text).toContain("If you were not expecting this, ignore this email: nothing happens until the link is used.");
    expect(mail.HTML).toContain("3 days");
    expectAccountLine(mail, "newcomer");
    await shootMail(page, "08a-actions", mail);
    await page.goto(linkIn(mail.Text));
    // Keycloak first says which actions the link asks for (its information page), then runs them in turn.
    const info = krateoPage(page, "info.ftl");
    await expect(info).toBeVisible();
    // Keycloak's stock wording ("Perform the following action(s)  Verify Email, Update Password") is replaced in English
    await expect(info.getByRole("heading", { name: "Finish setting up your account" })).toBeVisible();
    await expect(info.locator("#kc-info-message p")).toHaveText("Verify your email and choose a password.");
    await expect(info).not.toContainText("Perform the following");
    await expect(info).not.toContainText("Verify Email");
    await expect(info.locator('[data-krateo="installation-line"]')).toHaveCount(0);
    await shoot(page, "08-actions-info");
    await expect(info.locator('[data-krateo="info-continue"]')).toHaveText("Continue");
    await info.getByRole("link", { name: "Continue" }).click();
    const set = krateoPage(page, "login-update-password.ftl");
    await expect(set).toBeVisible();
    await shoot(page, "09-set-password");
    await set.locator("#password-new").fill("newcomer-e2e-Passw0rd");
    await set.locator("#password-confirm").fill("newcomer-e2e-Passw0rd");
    await set.getByRole("button", { name: "Set password and continue" }).click();
    await settled(page);

    // Keycloak ends the link either by sending the browser to the portal or on its "account updated" page with
    // the way back to the portal; the second is drawn with a primary "Continue to sign in" button.
    if (!page.url().startsWith(CALLBACK)) {
        const updated = krateoPage(page, "info.ftl");
        await expect(updated).toBeVisible();
        const proceed = updated.locator('[data-krateo="info-continue"]');
        await expect(proceed).toHaveText("Continue to sign in");
        await expect(proceed).toHaveAttribute("href", /^http:\/\/localhost:3000\//);
        expect(await proceed.evaluate(el => el.classList.contains("ant-btn-primary"))).toBe(true);
        expect(await proceed.evaluate(el => el.getBoundingClientRect().height)).toBe(32);
        await shoot(page, "09b-account-updated");
    }
    console.log(`after setting the password: ${page.url().startsWith(CALLBACK) ? "redirected to the portal" : "info.ftl with the way back"}`);
});

test("email verification: the page, the email, and the info page the link ends on", async ({ page, browser }) => {
    await signIn(page, "verifyme", "verifyme-e2e-Passw0rd");
    const card = krateoPage(page, "login-verify-email.ftl");
    await expect(card).toBeVisible();
    await shoot(page, "10-verify-email");

    const mail = await mailTo("verifyme@example.com", "Confirm your Krateo account request");
    expectKrateoMail(mail);
    expect(mail.HTML).toContain("Confirm your account request");
    expect(mail.HTML).toContain("Confirm and choose a username");
    expectAccountLine(mail, "verifyme");
    await shootMail(page, "10a-verify", mail);

    // Opened where no sign-in is under way, Keycloak ends the link on its information page.
    const fresh = await browser.newContext();
    const other = await fresh.newPage();
    await other.goto(linkIn(mail.Text));
    await expect(krateoPage(other, "info.ftl")).toBeVisible();
    await shoot(other, "11-info");
    await fresh.close();
});

test("an error from Keycloak is drawn in the frame", async ({ page }) => {
    const response = await page.goto(
        `${KC}/realms/${REALM}/protocol/openid-connect/auth?client_id=no-such-client&response_type=code&redirect_uri=${encodeURIComponent(CALLBACK)}`
    );
    expect(response!.status()).toBe(400);
    expectHeaders(response!.headers(), "error page");
    const card = krateoPage(page, "error.ftl");
    await expect(card).toBeVisible();
    await expect(card.locator('[data-krateo="band"]')).toBeVisible();
    await shoot(page, "12-error");
});

test("a page this theme does not draw itself still renders in the frame (registration)", async ({ page }) => {
    await page.goto(authUrl());
    await page.getByRole("link", { name: "Register" }).click();
    const card = krateoPage(page, "register.ftl");
    await expect(card).toBeVisible();
    await expect(card.locator('[data-krateo="band"]')).toBeVisible();
    await expect(card.locator("form input").first()).toBeVisible();
    await shoot(page, "13-register-default-page");
});

test("every page the theme draws itself was photographed", () => {
    const expected = [
        "login.ftl",
        "login-otp.ftl",
        "login-update-password.ftl",
        "logout-confirm.ftl",
        "login-reset-password.ftl",
        "error.ftl",
        "info.ftl",
        "login-verify-email.ftl",
        "login-config-totp.ftl",
        "webauthn-authenticate.ftl",
        "webauthn-register.ftl",
        "webauthn-error.ftl",
        "select-authenticator.ftl",
        "delete-credential.ftl",
        "login-page-expired.ftl",
        "login-update-profile.ftl",
        "idp-review-user-profile.ftl",
        "login-idp-link-confirm.ftl",
        "login-idp-link-email.ftl"
    ];
    const photographed = photographedPages();
    const missing = expected.filter(id => !photographed.has(id));
    console.log(`photographed: ${[...photographed].sort().join(", ")}`);
    expect(missing, "pages never reached by a flow").toEqual([]);
});
