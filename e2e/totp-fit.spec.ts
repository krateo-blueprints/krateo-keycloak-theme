import { createHash, randomUUID } from "node:crypto";
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";

import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import jsQR from "jsqr";

import { CALLBACK, KC, REALM } from "./env";
import { adminToken, authUrl, krateoPage, userId } from "./helpers";
import { totp } from "./totp";

// Does the page that sets up an authenticator app stay short enough for a small sign-in window? For each case, window size (520 wide; 850, 790 and
// 590 high) and language this measures the height of the page, the lower edge of the code field, the name field and the buttons, whether each is in
// view without scrolling, and whether the page scrolls sideways, and takes a picture. The rules: the button ends at 780 pixels or less (so it is
// whole inside a window 790 high), the QR picture is 160x160, and the QR code holds the key the page shows. The 590 rows are numbers only. The
// table goes to the log and to screenshots/totp-fit/table.txt.
test.describe.configure({ mode: "serial" });

const SIZES = [
    { width: 520, height: 850 },
    { width: 520, height: 790 },
    { width: 520, height: 590 }
] as const;
const LANGUAGES = [
    { code: "en", locale: "en-US" },
    { code: "it", locale: "it-IT" }
] as const;

// made at run time; the policy wants 12 characters and a digit; nobody else signs in with it
const PASSWORD = `${randomUUID()}-A1`;

// The key of the realm's own TOTP credential of "bothme": the same credential (and key) is given to the people below who already have an app.
const OTP = (() => {
    const realm = JSON.parse(readFileSync("e2e/realm.json", "utf8")) as {
        users: { username: string; credentials?: { type: string; userLabel?: string; secretData?: string; credentialData?: string }[] }[];
    };
    const credential = realm.users.find(u => u.username === "bothme")!.credentials!.find(c => c.type === "otp")!;
    return { credential, key: (JSON.parse(credential.secretData!) as { value: string }).value };
})();

type Case = { id: string; app: boolean; requiredAction: boolean; where: "sign-in" | "account" };
const CASES: Case[] = [
    { id: "first", app: false, requiredAction: true, where: "sign-in" },
    { id: "wrong-code", app: false, requiredAction: true, where: "sign-in" },
    { id: "key-open", app: false, requiredAction: true, where: "sign-in" },
    { id: "second-app", app: true, requiredAction: true, where: "sign-in" },
    { id: "account-first", app: false, requiredAction: false, where: "account" },
    { id: "account-second", app: true, requiredAction: false, where: "account" }
];

const person = (lang: string, id: string): string => `fit-${lang}-${id}`;

async function setLanguages(on: boolean): Promise<void> {
    const token = await adminToken();
    const response = await fetch(`${KC}/admin/realms/${REALM}`, {
        method: "PUT",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({
            realm: REALM,
            internationalizationEnabled: on,
            supportedLocales: on ? ["en", "it"] : [],
            defaultLocale: "en"
        })
    });
    expect(response.status).toBe(204);
}

test.beforeAll(async () => {
    const token = await adminToken();
    for (const { code } of LANGUAGES) {
        for (const c of CASES) {
            const username = person(code, c.id);
            const created = await fetch(`${KC}/admin/realms/${REALM}/users`, {
                method: "POST",
                headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
                body: JSON.stringify({
                    username,
                    email: `${username}@example.com`,
                    firstName: "Fit",
                    lastName: "Example",
                    enabled: true,
                    emailVerified: true,
                    requiredActions: c.requiredAction ? ["CONFIGURE_TOTP"] : [],
                    credentials: [
                        { type: "password", value: PASSWORD, temporary: false },
                        ...(c.app ? [{ ...OTP.credential, userLabel: "first app" }] : [])
                    ]
                })
            });
            expect([201, 409], `creating ${username}: ${created.status}`).toContain(created.status);
        }
    }
    await setLanguages(true);
    mkdirSync("screenshots/totp-fit", { recursive: true });
});

test.afterAll(async () => {
    await setLanguages(false);
    const token = await adminToken();
    for (const { code } of LANGUAGES) {
        for (const c of CASES) {
            const id = await userId(token, person(code, c.id)).catch(() => undefined);
            if (id !== undefined)
                await fetch(`${KC}/admin/realms/${REALM}/users/${id}`, { method: "DELETE", headers: { authorization: `Bearer ${token}` } });
        }
    }
});

/** Signs in with the password, then with the code of an app the account has already. */
async function signInTo(page: Page, username: string, withApp: boolean): Promise<void> {
    await page.goto(authUrl());
    const login = krateoPage(page, "login.ftl");
    await expect(login).toBeVisible();
    await login.locator("#username").fill(username);
    await login.locator("#password").fill(PASSWORD);
    await login.locator("#kc-login").click();
    if (withApp) {
        await expect(page.locator("#otp")).toBeVisible();
        await page.locator("#otp").fill(totp(OTP.key));
        await page.locator("#kc-login").click();
    }
}

type Row = {
    lang: string;
    case: string;
    size: string;
    height: number;
    labelTop: number | null;
    qrTop: number | null;
    keyTop: number | null;
    code: number | null;
    name: number | null;
    button: number | null;
    cancel: number | null;
    sideways: boolean;
};

/** The lower edge (in window coordinates, at the top of the page) of an element, or null when the page has none. */
async function measure(page: Page, lang: string, caseId: string, size: { width: number; height: number }): Promise<Row> {
    await page.setViewportSize(size);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollTo(0, 0));
    const m = await page.evaluate(() => {
        const bottom = (selector: string): number | null => {
            const el = document.querySelector(selector);
            return el === null ? null : Math.round(el.getBoundingClientRect().bottom + window.scrollY);
        };
        const label = document.querySelector('label[for="totp"]');
        const top = (selector: string): number | null => {
            const el = document.querySelector(selector);
            return el === null ? null : Math.round(el.getBoundingClientRect().top + window.scrollY);
        };
        const keyBox = document.querySelector("#kc-totp-secret-key");
        const keyVisible = keyBox !== null && keyBox.getClientRects().length > 0;
        return {
            height: Math.round(document.documentElement.scrollHeight),
            qrTop: top("#kc-totp-secret-qr-code"),
            keyTop: keyVisible ? top("#kc-totp-secret-key") : null,
            labelTop: label === null ? null : Math.round(label.getBoundingClientRect().top + window.scrollY),
            code: bottom("#totp"),
            name: bottom("#userLabel"),
            button: bottom("#saveTOTPBtn"),
            cancel: bottom("#cancelTOTPBtn"),
            sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth > 0
        };
    });
    const sizeName = `${size.width}x${size.height}`;
    const base = `screenshots/totp-fit/${lang}-${caseId}-${sizeName}`;
    await page.screenshot({ path: `${base}.png` });
    await page.screenshot({ path: `${base}-full.png`, fullPage: true });
    return { lang, case: caseId, size: sizeName, ...m };
}

const sha = (text: string): string => createHash("sha256").update(text).digest("hex");

/**
 * Reads the QR code the way a phone would: from a picture of the box it is drawn in, at 1x. Returns the hash of the secret in the address it
 * holds (the address itself carries the key: it is never printed), and the hash of the key the page shows in words, to compare.
 */
async function qrAgainstKey(page: Page, context: BrowserContext): Promise<{ fromQr: string; fromPage: string }> {
    const picture = await page.locator('[data-krateo="totp-qr"]').screenshot();
    const reader = await context.newPage();
    const pixels = await reader.evaluate(async (base64: string) => {
        const image = new Image();
        image.src = `data:image/png;base64,${base64}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(image, 0, 0);
        const data = ctx.getImageData(0, 0, image.width, image.height);
        return { width: data.width, height: data.height, data: Array.from(data.data) };
    }, picture.toString("base64"));
    await reader.close();
    const decoded = jsQR(Uint8ClampedArray.from(pixels.data), pixels.width, pixels.height);
    expect(decoded, "the QR code in the picture is read").not.toBeNull();
    const address = new URL(decoded!.data);
    expect(address.protocol).toBe("otpauth:");
    const secret = address.searchParams.get("secret");
    expect(secret, "the address carries a secret").not.toBeNull();
    const shown = (await page.locator("#kc-totp-secret-key").textContent({ timeout: 0 }))!.replace(/\s+/g, "");
    return { fromQr: sha(secret!), fromPage: sha(shown) };
}

/** The cases whose button must end at 780 pixels or less (key closed), so that it is completely inside a window 790 high. */
const MUST_FIT = new Set(["first", "second-app", "account-first", "account-second", "wrong-code"]);
const BUTTON_LIMIT = 780;
/** The QR code's picture is drawn at 160 pixels (its own white border included) in every window: smaller would be harder to scan. */
const QR_PICTURE = 160;

/** Runs `read` with the key's <details> open, and puts it back as it was, so the measurements stay those of the page as shown. */
async function withKeyOpen<T>(page: Page, read: () => Promise<T>): Promise<T> {
    const was = await page.locator("details[data-krateo=totp-key]").evaluate(el => (el as HTMLDetailsElement).open);
    await page.locator("details[data-krateo=totp-key]").evaluate(el => ((el as HTMLDetailsElement).open = true));
    try {
        return await read();
    } finally {
        await page.locator("details[data-krateo=totp-key]").evaluate((el, open) => ((el as HTMLDetailsElement).open = open), was);
    }
}

const yes = (edge: number | null, height: number): string => (edge === null ? "-" : edge <= height ? "yes" : "NO");
const rows: Row[] = [];

function line(r: Row): string {
    const h = Number(r.size.split("x")[1]);
    const cell = (edge: number | null): string => (edge === null ? "-" : `${edge} (${yes(edge, h)})`);
    return [
        r.lang.padEnd(2),
        r.case.padEnd(15),
        r.size.padEnd(8),
        String(r.height).padStart(5),
        (r.labelTop === null ? "-" : String(r.labelTop)).padStart(8),
        cell(r.code).padStart(10),
        cell(r.name).padStart(10),
        cell(r.button).padStart(10),
        cell(r.cancel).padStart(10),
        r.sideways ? "YES" : "no",
        (r.qrTop === null || r.code === null ? "-" : String(r.code - r.qrTop)).padStart(8),
        (r.keyTop === null || r.code === null ? "-" : String(r.code - r.keyTop)).padStart(8)
    ].join(" | ");
}

const HEADER = [
    "la",
    "case           ",
    "window  ",
    "page h",
    "label top",
    "code field",
    "name field",
    "button",
    "cancel",
    "sideways",
    "qr..code",
    "key..code"
].join(" | ");

for (const language of LANGUAGES) {
    test.describe(`language ${language.code}`, () => {
        test.use({ locale: language.locale });

        for (const c of CASES) {
            test(`${language.code}: ${c.id}`, async ({ page }) => {
                const username = person(language.code, c.id);
                await page.setViewportSize(SIZES[0]);
                if (c.where === "sign-in") {
                    await signInTo(page, username, c.app);
                } else {
                    await signInTo(page, username, c.app);
                    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
                    await page.goto(authUrl("&kc_action=CONFIGURE_TOTP"));
                    // an older sign-in may ask for the password again
                    const again = krateoPage(page, "login.ftl");
                    if (await again.isVisible().catch(() => false)) {
                        await again.locator("#password").fill(PASSWORD);
                        await again.locator("#kc-login").click();
                    }
                }
                const card = krateoPage(page, "login-config-totp.ftl");
                await expect(card).toBeVisible();
                await expect(card.locator('[data-krateo="totp-qr"] img')).toBeVisible();

                if (c.id === "wrong-code") {
                    await card.locator("#totp").fill("123456");
                    if (c.app) await card.locator("#userLabel").fill("another app");
                    await card.locator("#saveTOTPBtn").click();
                    await expect(card).toBeVisible();
                    await expect(card.locator("#totp-error").first()).toBeVisible();
                }
                if (c.id === "key-open") {
                    await card.locator("summary").click();
                    await expect(card.locator("#kc-totp-secret-key")).toBeVisible();
                }
                if (c.app) await expect(card.locator("label[for=userLabel]")).not.toContainText(/optional|facoltativ/i);

                for (const size of SIZES) {
                    const row = await measure(page, language.code, c.id, size);
                    if (MUST_FIT.has(c.id)) {
                        expect(row.button, `${c.id}: the button exists`).not.toBeNull();
                        expect(row.button!, `${c.id}: the button's lower edge is ${row.button}, the limit ${BUTTON_LIMIT}`).toBeLessThanOrEqual(
                            BUTTON_LIMIT
                        );
                        const picture = (await card.locator("#kc-totp-secret-qr-code").boundingBox())!;
                        expect(Math.round(picture.width), `${c.id}: the QR picture's width`).toBe(QR_PICTURE);
                        expect(Math.round(picture.height), `${c.id}: the QR picture's height`).toBe(QR_PICTURE);
                        // the key is read from the page in words: it sits in a closed <details>, so open it for the comparison only after the picture
                        const { fromQr, fromPage } = await withKeyOpen(page, () => qrAgainstKey(page, page.context()));
                        expect(fromQr, `${c.id} at ${size.width}x${size.height}: the QR code holds the key the page shows`).toBe(fromPage);
                    }
                    rows.push(row);
                    mkdirSync("screenshots/totp-fit", { recursive: true });
                    appendFileSync("screenshots/totp-fit/table.txt", `${line(row)}\n`);
                    console.log(`TOTPFIT ${line(row)}`);
                }
            });
        }
    });
}

test("the table", () => {
    const text = [HEADER, ...rows.map(line)].join("\n");
    console.log(`TOTPFIT-TABLE\n${text}`);
    appendFileSync("screenshots/totp-fit/table.txt", `\n${text}\n`);
    expect(rows.length).toBe(LANGUAGES.length * CASES.length * SIZES.length);
});
