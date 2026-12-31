import { appendFileSync, mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";

import { expect, test, type Page } from "@playwright/test";

import { KC, REALM } from "./env";
import { adminToken, authUrl, krateoPage } from "./helpers";

// The optional link to the installation's privacy notice: the realm attribute krateoPrivacyNotice, as the realm chart writes it. This spec makes its
// own people and leaves the realm as it found it: without the attribute, the choice of language switched off.
test.describe.configure({ mode: "serial" });

const EN = "https://www.example.com/privacy";
const IT = "https://www.example.com/it/privacy";
const BOTH = JSON.stringify({ default: "en", urls: { en: EN, it: IT } });
const ATTRIBUTE = "krateoPrivacyNotice";
// made at run time, for the people created below (the policy wants 12 characters and a digit)
const PASSWORD = `${randomUUID()}-A1`;

async function admin(method: string, path: string, body?: unknown): Promise<Response> {
    return fetch(`${KC}/admin/realms/${path}`, {
        method,
        headers: { authorization: `Bearer ${await adminToken()}`, "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body)
    });
}

/** Sets the attribute (undefined takes it away) and the languages; the realm's other attributes stay, as Keycloak replaces the whole map. */
async function setRealm(notice: string | undefined, languages: string[] = []): Promise<void> {
    const realm = (await (await admin("GET", REALM)).json()) as { attributes: Record<string, string> };
    const attributes = Object.fromEntries(Object.entries(realm.attributes).filter(([key]) => key !== ATTRIBUTE));
    if (notice !== undefined) attributes[ATTRIBUTE] = notice;
    const response = await admin("PUT", REALM, {
        realm: REALM,
        attributes,
        internationalizationEnabled: languages.length > 0,
        supportedLocales: languages,
        defaultLocale: "en"
    });
    expect(response.status).toBe(204);
}

async function addPerson(realm: string, username: string, more: Record<string, unknown> = {}): Promise<void> {
    const created = await admin("POST", `${realm}/users`, {
        username,
        email: `${username}@example.com`,
        enabled: true,
        emailVerified: true,
        credentials: [{ type: "password", value: PASSWORD, temporary: false }],
        ...more
    });
    expect(created.status, `creating ${username}`).toBe(201);
}

const link = (page: Page) => page.locator('[data-krateo="privacy-notice"]');

async function expectLink(page: Page, pageId: string, url = EN, name = "Privacy notice (opens in a new tab)"): Promise<void> {
    await expect(krateoPage(page, pageId)).toBeVisible();
    await expect(link(page), pageId).toHaveCount(1);
    await expect(link(page)).toBeVisible();
    await expect(link(page)).toHaveAttribute("href", url);
    await expect(link(page)).toHaveAttribute("target", "_blank");
    await expect(link(page)).toHaveAttribute("rel", "noopener noreferrer");
    await expect(page.getByRole("link", { name, exact: true })).toHaveCount(1);
}

/** The contrast of the link's text against the page behind it (WCAG 2: at least 4.5 for text of this size). */
async function contrast(page: Page): Promise<number> {
    const [text, ground] = await link(page).evaluate(a => [getComputedStyle(a).color, getComputedStyle(a.closest(".krateo-page")!).backgroundColor]);
    const luminance = (color: string): number => {
        const channels = color.match(/[\d.]+/g)!.map(Number);
        expect(color, "an opaque rgb() colour").toMatch(/^rgb\(/);
        const [r, g, b] = channels.map(c => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const [light, dark] = [luminance(text!), luminance(ground!)].sort((x, y) => y - x);
    return (light! + 0.05) / (dark! + 0.05);
}

/** Pictures in light and dark at a desktop, the portal's popup and a phone size; nothing scrolls sideways and the link can be read. */
async function shootAll(page: Page, name: string): Promise<void> {
    mkdirSync("screenshots", { recursive: true });
    const measured: string[] = [];
    for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        for (const [width, height] of [
            [1280, 800],
            [520, 680],
            [390, 844]
        ] as const) {
            await page.setViewportSize({ width, height });
            await page.evaluate(() => document.fonts.ready);
            await page.waitForTimeout(500);
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
            expect(overflow, `${name} at ${width} (${colorScheme}) scrolls sideways`).toBeLessThanOrEqual(0);
            await page.screenshot({ path: `screenshots/${name}-${width}x${height}-${colorScheme}.png`, fullPage: true });
        }
        const ratio = await contrast(page);
        measured.push(`${name} ${colorScheme} ${ratio.toFixed(2)}`);
        expect(ratio, `${name}: contrast in ${colorScheme}`).toBeGreaterThanOrEqual(4.5);
    }
    appendFileSync("screenshots/privacy-contrast.txt", `${measured.join("\n")}\n`);
    await page.emulateMedia({ colorScheme: "light" });
    await page.setViewportSize({ width: 1280, height: 800 });
}

test.beforeAll(async () => {
    await addPerson(REALM, "privstep", { firstName: "Priv", lastName: "Step", requiredActions: ["UPDATE_PASSWORD", "CONFIGURE_TOTP"] });
    await addPerson("outside", "privoutside");
});

test.afterAll(async () => {
    await setRealm(undefined);
    for (const [realm, username] of [
        [REALM, "privstep"],
        [REALM, "privoutside"],
        ["outside", "privoutside"]
    ] as const) {
        const found = (await (await admin("GET", `${realm}/users?username=${username}&exact=true`)).json()) as { id: string }[];
        for (const { id } of found) await admin("DELETE", `${realm}/users/${id}`);
    }
});

test("without the attribute there is no link, and nothing about it in the page", async ({ page }) => {
    await setRealm(undefined);
    const response = await page.goto(authUrl());
    await expect(krateoPage(page, "login.ftl")).toBeVisible();
    await expect(link(page)).toHaveCount(0);
    await expect(page.locator(".krateo-privacy")).toHaveCount(0);
    const html = await response!.text();
    expect(html, "control: this is the page's data").toContain('"realm": {');
    expect(html).not.toContain(ATTRIBUTE);
});

test("the sign-in page: a new tab, and what was typed stays", async ({ page, context }) => {
    await setRealm(BOTH);
    await context.route("https://www.example.com/**", route => route.fulfill({ contentType: "text/html", body: "<p>notice</p>" }));
    await page.goto(authUrl());
    await expectLink(page, "login.ftl");
    await shootAll(page, "60-privacy-login-en");
    await page.locator("#username").fill("half-typed");

    const [tab] = await Promise.all([context.waitForEvent("page"), link(page).click()]);
    await expect(tab.locator("p")).toHaveText("notice");
    expect(tab.url()).toBe(EN);
    expect(await tab.evaluate(() => [window.opener, document.referrer]), "no way back to the sign-in page, and not its address").toEqual([null, ""]);
    await tab.close();
    await expect(krateoPage(page, "login.ftl")).toBeVisible();
    await expect(page.locator("#username")).toHaveValue("half-typed");

    // with the keyboard: reached with Tab, a ring that can be seen, opened with Enter
    await page.locator("#kc-login").focus();
    for (let i = 0; i < 12 && !(await link(page).evaluate(a => a === document.activeElement)); i++) await page.keyboard.press("Tab");
    await expect(link(page)).toBeFocused();
    const ring = await link(page).evaluate(a => [getComputedStyle(a).outlineStyle, getComputedStyle(a).outlineWidth]);
    expect(ring).toEqual(["solid", "2px"]);
    await page.screenshot({ path: "screenshots/61-privacy-focus.png" });
    const [second] = await Promise.all([context.waitForEvent("page"), page.keyboard.press("Enter")]);
    await second.close();
});

test("the other pages before and during a sign-in", async ({ page }) => {
    await setRealm(BOTH);
    await page.goto(authUrl());
    await page.getByRole("link", { name: "Forgot password?" }).click();
    await expectLink(page, "login-reset-password.ftl");

    await page.goto(authUrl("", "no-such-client"));
    await expectLink(page, "error.ftl");

    // a page the theme does not draw itself: Keycloakify's own, in the same frame
    await page.goto(authUrl().replace("/auth?", "/registrations?"));
    await expectLink(page, "register.ftl");

    await page.goto(authUrl());
    const stale = await page.locator("#kc-form-login").getAttribute("action");
    await page.locator("#username").fill("privstep");
    await page.locator("#password").fill(PASSWORD);
    await page.locator("#kc-login").click();
    await expect(page.locator("[data-krateo-page='login-config-totp.ftl'], [data-krateo-page='login-update-password.ftl']")).toBeVisible();
    const step = (await page.locator("[data-krateo-page]").getAttribute("data-krateo-page"))!;
    await expectLink(page, step);
    await shootAll(page, `62-privacy-${step.replace(".ftl", "")}`);

    await page.goto(stale!);
    await expectLink(page, "login-page-expired.ftl");
});

test("the first sign-in through an outside provider", async ({ page }) => {
    await setRealm(BOTH);
    await page.goto(authUrl());
    await page.locator("#social-outside").click();
    // the provider here is another realm of the same Keycloak: it has no notice of its own, so it shows none
    await expect(page.locator("#username")).toBeVisible();
    await expect(link(page)).toHaveCount(0);
    await page.locator("#username").fill("privoutside");
    await page.locator("#password").fill(PASSWORD);
    await page.locator("#kc-login").click();
    await expectLink(page, "idp-review-user-profile.ftl");
    await shootAll(page, "63-privacy-first-sign-in");
});

test.describe("an Italian browser", () => {
    test.use({ locale: "it-IT" });

    test("the Italian text and address, and the default address where Italian has none", async ({ page }) => {
        await setRealm(BOTH, ["en", "it"]);
        await page.goto(authUrl());
        await expectLink(page, "login.ftl", IT, "Informativa sulla privacy (si apre in una nuova scheda)");
        await shootAll(page, "64-privacy-login-it");
        await page.locator('#kc-locale a[lang="en"]').click();
        await expectLink(page, "login.ftl", EN);

        await page.context().clearCookies();
        await setRealm(JSON.stringify({ default: "en", urls: { en: EN } }), ["en", "it"]);
        await page.goto(authUrl());
        await expectLink(page, "login.ftl", EN, "Informativa sulla privacy (si apre in una nuova scheda)");
    });
});

test("an address that is not https, or an attribute in another form, shows no link and runs nothing", async ({ page }) => {
    const one = (url: string) => JSON.stringify({ default: "en", urls: { en: url } });
    const refused = [
        "{}",
        "not json",
        one("http://www.example.com/privacy"),
        one("javascript:window.ran=1"),
        one("data:text/html,x"),
        '</script><script>window.ran=1</script>"+(window.ran=1)+"${1+1}',
        "'\\\"</script><img src=x onerror=window.ran=1>"
    ];
    for (const notice of refused) {
        await setRealm(notice);
        await page.goto(authUrl());
        await expect(krateoPage(page, "login.ftl"), notice).toBeVisible();
        await expect(link(page), notice).toHaveCount(0);
        expect(await page.evaluate(() => (window as { ran?: number }).ran), notice).toBeUndefined();
    }
    await setRealm(one('https://www.example.com/"></script><script>window.ran=1</script>'));
    await page.goto(authUrl());
    await expectLink(page, "login.ftl", "https://www.example.com/%22%3E%3C/script%3E%3Cscript%3Ewindow.ran=1%3C/script%3E");
    expect(await page.evaluate(() => (window as { ran?: number }).ran)).toBeUndefined();
});
