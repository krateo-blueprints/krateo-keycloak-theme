import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { expect, type Locator, type Page } from "@playwright/test";
import { ADMIN, CALLBACK, KC, MAILPIT, REALM } from "./env";

export const authUrl = (extra = "", clientId = "portal"): string =>
    `${KC}/realms/${REALM}/protocol/openid-connect/auth?client_id=${clientId}&response_type=code&scope=openid` +
    `&redirect_uri=${encodeURIComponent(CALLBACK)}&state=e2e${extra}`;

/** The set-password page was accepted: Keycloak sent the browser on to the portal's callback, or drew another page. */
export async function settled(page: Page): Promise<void> {
    await Promise.race([
        page.waitForURL(url => url.toString().startsWith(CALLBACK)),
        page.locator('[data-krateo-page]:not([data-krateo-page="login-update-password.ftl"])').first().waitFor()
    ]);
}

export const krateoPage = (page: Page, pageId: string) => page.locator(`[data-krateo-theme="krateo"][data-krateo-page="${pageId}"]`);

export async function signIn(page: Page, username: string, password: string): Promise<void> {
    await page.goto(authUrl());
    await expect(krateoPage(page, "login.ftl")).toBeVisible();
    await page.locator("#username").fill(username);
    await page.locator("#password").fill(password);
    await page.locator("#kc-login").click();
}

/** The link's lower edge is inside the card's box, and (the popup case) inside the window, so nothing has to be scrolled to. */
export async function expectInsideCard(page: Page, link: Locator, where: string): Promise<void> {
    const frame = (await page.locator('[data-krateo="card"]').boundingBox())!;
    const box = (await link.boundingBox())!;
    expect(box.y + box.height, `${where}: the link's lower edge is inside the card`).toBeLessThanOrEqual(frame.y + frame.height);
    const view = page.viewportSize()!;
    expect(box.y + box.height, `${where}: and inside the window, with no scrolling`).toBeLessThanOrEqual(view.height);
}

// ---- screenshots ---------------------------------------------------------------------------------

const sizes = [
    { width: 1280, height: 800 },
    { width: 520, height: 680 }
] as const;
const schemes = ["light", "dark"] as const;

/**
 * The page ids photographed in this run, read from screenshots/pages.txt (one line per picture taken), so the answer does not depend on one
 * worker: Playwright starts a new worker after a failed test, and anything held in memory is gone with the old one. global-setup empties the folder.
 */
export function photographedPages(): Set<string> {
    const list = "screenshots/pages.txt";
    return new Set(
        existsSync(list)
            ? readFileSync(list, "utf8")
                  .split("\n")
                  .filter(line => line !== "")
            : []
    );
}

/**
 * Draws the page now on screen at 1280x800 and at the portal's 520x680 popup size, in light and dark,
 * saves each to screenshots/, and fails if any of them scrolls sideways. Restores the first size.
 */
export async function shoot(page: Page, name: string): Promise<void> {
    mkdirSync("screenshots", { recursive: true });
    const pageId = await page.locator("[data-krateo-page]").first().getAttribute("data-krateo-page");
    expect(pageId, "a Krateo page is on screen").not.toBeNull();
    appendFileSync("screenshots/pages.txt", `${pageId!}\n`);
    for (const scheme of schemes) {
        await page.emulateMedia({ colorScheme: scheme });
        for (const size of sizes) {
            await page.setViewportSize(size);
            await page.evaluate(() => document.fonts.ready);
            // antd's colour transitions (0.24s) must finish before the page is photographed
            await page.waitForTimeout(500);
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
            expect(overflow, `${name} at ${size.width}x${size.height} (${scheme}) scrolls sideways`).toBeLessThanOrEqual(0);
            await page.screenshot({ path: `screenshots/${name}-${pageId}-${size.width}x${size.height}-${scheme}.png` });
            // the whole page too: the buttons of a long page lie below the edge of the first picture
            await page.screenshot({ path: `screenshots/${name}-${pageId}-${size.width}x${size.height}-${scheme}-full.png`, fullPage: true });
        }
    }
    await page.emulateMedia({ colorScheme: "light" });
    await page.setViewportSize(sizes[0]);
}

/** Draws a mail's HTML part as a mail client would show it (light only by design), at both sizes, light and dark. */
export async function shootMail(page: Page, name: string, mail: Mail): Promise<void> {
    mkdirSync("screenshots", { recursive: true });
    const view = await page.context().newPage();
    await view.setContent(mail.HTML, { waitUntil: "load" });
    for (const scheme of schemes) {
        await view.emulateMedia({ colorScheme: scheme });
        for (const size of sizes) {
            await view.setViewportSize(size);
            const overflow = await view.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
            expect(overflow, `${name} mail at ${size.width}x${size.height} (${scheme}) scrolls sideways`).toBeLessThanOrEqual(0);
            await view.screenshot({ path: `screenshots/${name}-mail-${size.width}x${size.height}-${scheme}.png`, fullPage: true });
        }
    }
    await view.close();
}

// ---- admin API -----------------------------------------------------------------------------------

export async function adminToken(): Promise<string> {
    const response = await fetch(`${KC}/realms/master/protocol/openid-connect/token`, {
        method: "POST",
        body: new URLSearchParams({ grant_type: "password", client_id: "admin-cli", ...ADMIN })
    });
    expect(response.ok).toBe(true);
    return ((await response.json()) as { access_token: string }).access_token;
}

export async function userId(token: string, username: string): Promise<string> {
    const response = await fetch(`${KC}/admin/realms/${REALM}/users?username=${username}&exact=true`, {
        headers: { authorization: `Bearer ${token}` }
    });
    const users = (await response.json()) as { id: string }[];
    expect(users).toHaveLength(1);
    return users[0]!.id;
}

// ---- mail ----------------------------------------------------------------------------------------

export type Mail = { Subject: string; HTML: string; Text: string; To: { Address: string }[]; From: { Address: string } };

/** The newest mail to `to` whose subject is `subject`, waiting for the SMTP sink to receive it. */
export async function mailTo(to: string, subject: string): Promise<Mail> {
    const deadline = Date.now() + 30_000;
    while (Date.now() < deadline) {
        const found = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`).then(
            r => r.json() as Promise<{ messages: { ID: string; Subject: string }[] }>
        );
        const hit = found.messages.find(m => m.Subject === subject);
        if (hit) {
            return fetch(`${MAILPIT}/api/v1/message/${hit.ID}`).then(r => r.json() as Promise<Mail>);
        }
        await new Promise(resolve => setTimeout(resolve, 500));
    }
    throw new Error(`no mail "${subject}" to ${to} within 30s`);
}

/** The first Keycloak action link in a mail's plain-text part. */
export function linkIn(text: string): string {
    const match = /https?:\/\/\S+\/login-actions\/action-token\?\S+/.exec(text);
    expect(match, `an action link in the text part:\n${text}`).not.toBeNull();
    return match![0];
}

/** What every Krateo email carries: the band, the button, a text part with the same link. */
export function expectKrateoMail(mail: Mail): void {
    expect(mail.HTML).toContain('data-krateo-email="frame"');
    expect(mail.HTML).toContain('data-krateo-email="band"');
    expect(mail.HTML).toContain('data-krateo-email="button"');
    expect(mail.HTML).toContain("Krateo | PlatformOps");
    // every inline style closes where it should (a font stack's double quotes once broke the heading's)
    expect(mail.HTML).toMatch(/<h1 style="[^"]*font-family: [^"]*letter-spacing[^"]*">/);
    // the brand's faces: Syne first for headings, Inter first for everything else
    expect(mail.HTML).toMatch(/<h1 style="[^"]*font-family: Syne, Inter,/);
    expect(mail.HTML).toMatch(/<body style="[^"]*font-family: Inter, Roboto, 'Helvetica Neue', Arial,/);
    expect(mail.Text.trim().length).toBeGreaterThan(0);
    const link = linkIn(mail.Text);
    expect(mail.HTML.replace(/&amp;/g, "&")).toContain(link);
}

/** Every mail that is about an account names it: "Account: <username>" in the HTML and the text part, and not in the subject. */
export function expectAccountLine(mail: Mail, username: string): void {
    expect(mail.Text).toContain(`Account: ${username}`);
    expect(mail.HTML).toMatch(/Account: <strong data-krateo-email="username"[^>]*>/);
    expect(mail.Subject).not.toContain(username);
}

/** Sets (or clears, with "") the realm's display name: the installation's name, as the realm chart sets it. */
export async function setDisplayName(displayName: string): Promise<void> {
    const token = await adminToken();
    const response = await fetch(`${KC}/admin/realms/${REALM}`, {
        method: "PUT",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ realm: REALM, displayName })
    });
    expect(response.status).toBe(204);
}
