import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

import { KC, REALM } from "./env";
import { krateoPage } from "./helpers";

/**
 * The account theme: Keycloak's own account console (keycloak.v3) with the portal's look. Nothing here tests
 * Keycloak's pages or behaviour, only that the theme ships in the image, is served by it, applied, and follows
 * Keycloak's own dark-mode switch with the token values of each mode.
 */
// Not serial: the config already runs one worker in file order, and serial mode would skip the pictures
// whenever an earlier check fails, which is exactly when they are most needed.

const ACCOUNT = `${KC}/realms/${REALM}/account/`;
const USER = { username: "accountme", password: "accountme-e2e-Passw0rd" };

// The tokens the image was built from: npm run gen writes the validated, pinned set here before the build.
type Generated = {
    semantic: Record<"light" | "dark", Record<string, string>>;
    antd: Record<"light" | "dark", { components: { Layout: { headerBg: string } } }>;
};
const tokens = JSON.parse(readFileSync("src/generated/tokens.json", "utf8")) as Generated;

/** "#RRGGBB" as getComputedStyle reports it. Only hex is expected for these keys; anything else fails loudly. */
function rgb(hex: string): string {
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
    if (!m) throw new Error(`expected a #rrggbb token, got ${hex}`);
    return `rgb(${parseInt(m[1]!, 16)}, ${parseInt(m[2]!, 16)}, ${parseInt(m[3]!, 16)})`;
}

async function signInToAccount(page: Page): Promise<void> {
    await page.goto(ACCOUNT);
    await expect(krateoPage(page, "login.ftl")).toBeVisible();
    await page.locator("#username").fill(USER.username);
    await page.locator("#password").fill(USER.password);
    await page.locator("#kc-login").click();
    await expect(page.locator(".pf-v5-c-page__sidebar")).toBeVisible();
}

async function setScheme(page: Page, scheme: "light" | "dark"): Promise<void> {
    await page.emulateMedia({ colorScheme: scheme });
    // Keycloak's own script moves the class; wait for it rather than for time.
    await expect(page.locator("html")).toHaveClass(scheme === "dark" ? /pf-v5-theme-dark/ : /^(?!.*pf-v5-theme-dark).*$/);
}

/** What the browser makes of `value` for `property`, e.g. a theme variable resolved in the current mode. */
const resolve = (page: Page, property: string, value: string): Promise<string> =>
    page.evaluate(
        ([p, v]) => {
            const probe = document.createElement("div");
            probe.style.setProperty(p!, v!);
            document.body.append(probe);
            const got = getComputedStyle(probe).getPropertyValue(p!);
            probe.remove();
            return got;
        },
        [property, value]
    );

const style = (page: Page, selector: string, property: string): Promise<string> =>
    page
        .locator(selector)
        .first()
        .evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), property);

// The account theme ships as a folder theme in the image, not in the jar: Keycloakify 11.16 stops at an assertion when
// src/account/ is native (see scripts/lib/account.ts). This holds both halves, so the day Keycloakify can build it, this
// fails and says to move it into the jar.
test("the account theme ships as a folder theme in the image, not in the jar", () => {
    const entries = execFileSync("unzip", ["-Z1", "dist_keycloak/krateo-keycloak-theme.jar"], { encoding: "utf8" }).split("\n");
    // Positive control: the login theme is in the same jar, so an empty listing cannot pass the check below.
    expect(entries).toContain("theme/krateo/login/theme.properties");
    expect(
        entries.filter(e => e.startsWith("theme/krateo/account/")),
        "no account type in the jar"
    ).toEqual([]);
    for (const file of [
        "theme.properties",
        "resources/css/krateo-account.css",
        "resources/css/tokens.css",
        "resources/css/fonts.css",
        "resources/img/logo.png",
        "resources/img/logo-on-dark.svg",
        "resources/img/favicon.svg"
    ]) {
        expect(existsSync(`dist_account/krateo/account/${file}`), `dist_account/krateo/account/${file}, which the Dockerfile copies`).toBe(true);
    }
    expect(readFileSync("Dockerfile", "utf8")).toContain("COPY dist_account/krateo /opt/keycloak/themes/krateo");
});

test("the image serves the account page with the theme's title, favicon and stylesheets", async ({ request }) => {
    const page = await request.get(ACCOUNT);
    expect(page.status()).toBe(200);
    const html = await page.text();
    expect(html).toContain("<title>Krateo account</title>");
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]!);
    for (const file of ["css/fonts.css", "css/tokens.css", "css/krateo-account.css", "img/favicon.svg"]) {
        const href = hrefs.find(h => h.endsWith(`/account/krateo/${file}`));
        expect(href, `${file} is linked from the krateo account theme`).toBeDefined();
        const res = await request.get(new URL(href!, KC).toString());
        expect(res.status(), `${file} is served`).toBe(200);
    }
});

test("the shell takes the token values of each mode, following Keycloak's own switch", async ({ page }) => {
    await signInToAccount(page);
    for (const scheme of ["light", "dark"] as const) {
        await setScheme(page, scheme);
        // Polled, not read once: PatternFly 5 gives the sidebar `transition: all 250ms`, so a read right after
        // the class switch sees the previous mode's colour mid-fade. A value that never arrives still fails.
        await expect
            .poll(() => style(page, ".pf-v5-c-page__sidebar", "background-color"), { message: `${scheme}: side menu` })
            .toBe(rgb(tokens.semantic[scheme]["color-nav-background"]!));
        await expect
            .poll(() => style(page, ".pf-v5-c-masthead", "background-color"), { message: `${scheme}: top bar` })
            .toBe(rgb(tokens.antd[scheme].components.Layout.headerBg));
        // PatternFly draws the masthead as a dark-ground container and the dark theme paints its toolbar black:
        // the bar must be one colour, and the user menu readable on it, in both modes.
        await expect
            .poll(() => style(page, ".pf-v5-c-masthead .pf-v5-c-toolbar", "background-color"), { message: `${scheme}: toolbar` })
            .toBe("rgba(0, 0, 0, 0)");
        // The menu toggle is a plain button, which PatternFly sets on-dark again inside the bar.
        const secondary = await resolve(page, "color", "var(--krateo-text-secondary)");
        await expect
            .poll(() => style(page, ".pf-v5-c-masthead__toggle .pf-v5-c-button", "color"), { message: `${scheme}: menu toggle` })
            .toBe(secondary);
        const text = await resolve(page, "color", "var(--krateo-text)");
        await expect.poll(() => style(page, ".pf-v5-c-masthead .pf-v5-c-menu-toggle", "color"), { message: `${scheme}: user menu text` }).toBe(text);
        // The dark theme draws primary buttons from other variables than the light one; Save must be the brand colour.
        await expect
            .poll(() => style(page, ".pf-v5-c-button.pf-m-primary", "background-color"), { message: `${scheme}: primary button` })
            .toBe(await resolve(page, "background-color", "var(--krateo-primary)"));
    }
    // The logo: Keycloak puts the theme's `logo` in the src, and the stylesheet swaps in the one drawn for a dark
    // ground under dark mode. The light read is the control: content is "normal" there, so the dark match is the swap.
    const logo = ".pf-v5-c-masthead__brand img";
    await setScheme(page, "light");
    expect(await page.locator(logo).first().getAttribute("src")).toMatch(/\/account\/krateo\/img\/logo\.png$/);
    expect(await style(page, logo, "content")).not.toContain("logo-on-dark.svg");
    await setScheme(page, "dark");
    await expect.poll(() => style(page, logo, "content"), { message: "dark: logo" }).toContain("/account/krateo/img/logo-on-dark.svg");
    await setScheme(page, "light");
    expect(await style(page, "body", "font-family")).toMatch(/^Inter\b/);
});

// Keycloak lays parts of its pages in PatternFly light-ground containers (data lists, cards), which reset the
// brand colours inside themselves. Signing in has one around its "Update" button; it must still be the brand's.
test("buttons inside PatternFly's light-ground containers keep the brand colour", async ({ page }) => {
    await signInToAccount(page);
    await page.goto(ACCOUNT + "account-security/signing-in");
    const button = page.locator(".pf-v5-c-data-list .pf-v5-c-button.pf-m-secondary").first();
    await expect(button).toBeVisible();
    for (const scheme of ["light", "dark"] as const) {
        await setScheme(page, scheme);
        const primary = await resolve(page, "color", "var(--krateo-primary)");
        await expect.poll(() => button.evaluate(el => getComputedStyle(el).color), { message: `${scheme}: secondary button` }).toBe(primary);
    }
});

test("Groups and Resources are not offered", async ({ page }) => {
    await signInToAccount(page);
    const nav = page.locator(".pf-v5-c-page__sidebar .pf-v5-c-nav");
    // Positive control: the menu is there and links by path, so the absence below is about these two entries.
    await expect(nav.locator('a[href*="applications"]')).toHaveCount(1);
    await expect(nav.locator('a[href*="groups"]')).toHaveCount(0);
    await expect(nav.locator('a[href*="resources"]')).toHaveCount(0);
});

// ---- pictures ---------------------------------------------------------------------------------------------------

const pages = [
    { name: "personal-info", path: "" },
    { name: "signing-in", path: "account-security/signing-in" },
    { name: "device-activity", path: "account-security/device-activity" },
    { name: "linked-accounts", path: "account-security/linked-accounts" },
    { name: "applications", path: "applications" }
] as const;
const sizes = [
    { width: 1280, height: 800 },
    { width: 390, height: 844 }
] as const;

test("pictures: each account page, light and dark, wide and narrow", async ({ page }, testInfo) => {
    mkdirSync("screenshots", { recursive: true });
    await signInToAccount(page);
    // A page is offered when Keycloak's own menu links to it. Going to an unlinked one (Linked accounts, without
    // an identity provider) shows Personal info under a "page not found" alert, so a heading proves nothing.
    // Collapsed groups keep their links in the DOM, so counting does not depend on what is expanded.
    const nav = page.locator(".pf-v5-c-page__sidebar .pf-v5-c-nav");
    const offered: (typeof pages)[number][] = [];
    const absent: string[] = [];
    for (const p of pages) {
        if (p.path === "" || (await nav.locator(`a[href$="/${p.path}"]`).count()) > 0) offered.push(p);
        else absent.push(p.name);
    }
    if (absent.length > 0) testInfo.annotations.push({ type: "not offered by Keycloak", description: absent.join(", ") });
    for (const always of ["personal-info", "signing-in", "applications"]) {
        expect(absent, `${always} is always in Keycloak's menu, so its absence means the menu was not read`).not.toContain(always);
    }

    for (const p of offered) {
        for (const size of sizes) {
            // Loaded at its size, as a phone loads it: PatternFly decides whether the side menu starts open when
            // the page loads, so shrinking a wide page would picture the menu open over a narrow one.
            await page.setViewportSize(size);
            await page.goto(ACCOUNT + p.path);
            // Keycloak's own test id on the page heading. waitFor, not isVisible: isVisible ignores its timeout.
            await page.locator('[data-testid="page-heading"]').first().waitFor({ state: "visible", timeout: 10_000 });
            for (const scheme of ["light", "dark"] as const) {
                await setScheme(page, scheme);
                await page.evaluate(() => document.fonts.ready);
                await page.screenshot({
                    path: `screenshots/account-${p.name}-${size.width}x${size.height}-${scheme}.png`,
                    fullPage: true,
                    animations: "disabled"
                });
            }
            await setScheme(page, "light");
        }
    }
    await page.setViewportSize(sizes[0]);
});
