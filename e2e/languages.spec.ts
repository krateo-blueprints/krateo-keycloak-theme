import { randomUUID } from "node:crypto";

import { expect, test, type Page } from "@playwright/test";

import { CALLBACK, KC, REALM } from "./env";
import { adminToken, authUrl, expectAccountLine, expectKrateoMail, krateoPage, linkIn, mailTo, userId } from "./helpers";

// Sign-in pages and mails in more than one language. The realm's languages are a setting: with none set the theme is English whatever the browser
// asks for, and with Italian listed it follows the browser. This spec makes its own people (the other specs use theirs) and leaves the realm as it
// found it: the choice of language switched off, no language listed.
test.describe.configure({ mode: "serial" });

// made at run time, for the people created below (the policy wants 12 characters and a digit); nobody signs in with it
const PASSWORD = `${randomUUID()}-A1`;
const PEOPLE = ["langit", "langen", "langoff", "langinvite"] as const;

type Languages = { internationalizationEnabled: boolean; supportedLocales: string[]; defaultLocale: string };

/** The realm's language settings, as the realm chart writes them. */
async function setLanguages(languages: Languages): Promise<void> {
    const token = await adminToken();
    const response = await fetch(`${KC}/admin/realms/${REALM}`, {
        method: "PUT",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ realm: REALM, ...languages })
    });
    expect(response.status).toBe(204);
}

const NOT_SET: Languages = { internationalizationEnabled: false, supportedLocales: [], defaultLocale: "en" };
const ENGLISH_AND_ITALIAN: Languages = { internationalizationEnabled: true, supportedLocales: ["en", "it"], defaultLocale: "en" };

test.beforeAll(async () => {
    const token = await adminToken();
    for (const username of PEOPLE) {
        const created = await fetch(`${KC}/admin/realms/${REALM}/users`, {
            method: "POST",
            headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
            body: JSON.stringify({
                username,
                email: `${username}@example.com`,
                firstName: "Lang",
                lastName: "Example",
                enabled: true,
                emailVerified: true,
                // the invited person has no password yet: the mail is how they get one
                credentials: username === "langinvite" ? [] : [{ type: "password", value: PASSWORD, temporary: false }]
            })
        });
        expect([201, 409], `creating ${username}: ${created.status}`).toContain(created.status);
    }
    await setLanguages(NOT_SET);
});

test.afterAll(async () => {
    await setLanguages(NOT_SET);
    const token = await adminToken();
    for (const username of PEOPLE) {
        const id = await userId(token, username).catch(() => undefined);
        if (id !== undefined)
            await fetch(`${KC}/admin/realms/${REALM}/users/${id}`, { method: "DELETE", headers: { authorization: `Bearer ${token}` } });
    }
});

const lang = (page: Page) => page.locator("html").getAttribute("lang");

test.describe("an Italian browser", () => {
    test.use({ locale: "it-IT" });

    test("an installation without the setting stays English: the sign-in page, the refused password, the mail", async ({ page }) => {
        await setLanguages(NOT_SET);
        await page.goto(authUrl());
        const card = krateoPage(page, "login.ftl");
        await expect(card).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("lang", "en");
        await expect(card.getByRole("heading", { name: "Sign in", exact: true })).toBeVisible();
        await expect(card.locator("#kc-login")).toHaveText("Sign in");
        await expect(card.locator('[data-krateo="installation-line"]')).toHaveText("to Krateo PlatformOps");
        await expect(card.getByRole("link", { name: "Forgot password?", exact: true })).toBeVisible();
        // no choice of language is offered
        await expect(page.locator("#kc-locale")).toHaveCount(0);

        await card.locator("#username").fill("langoff");
        await card.locator("#password").fill("not-the-password");
        await card.locator("#kc-login").click();
        await expect(card.locator('[data-krateo="alert"]')).toContainText("Invalid username or password");
        expect(await lang(page)).toBe("en");

        await card.getByRole("link", { name: "Forgot password?", exact: true }).click();
        const reset = krateoPage(page, "login-reset-password.ftl");
        await expect(reset.getByRole("link", { name: "« Back to sign in", exact: true })).toBeVisible();
        await reset.locator("#username").fill("langoff");
        await reset.getByRole("button", { name: "Submit", exact: true }).click();
        const mail = await mailTo("langoff@example.com", "Reset your Krateo password");
        expectKrateoMail(mail);
        expect(mail.HTML).toContain("Choose a new password");
    });

    test("a language the realm does not list changes nothing", async ({ page }) => {
        await setLanguages({ internationalizationEnabled: true, supportedLocales: ["en"], defaultLocale: "en" });
        await page.goto(authUrl());
        const card = krateoPage(page, "login.ftl");
        await expect(card).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("lang", "en");
        await expect(card.locator("#kc-login")).toHaveText("Sign in");
        await expect(page.locator("#kc-locale")).toHaveCount(0);
    });

    test("Italian listed: the sign-in page, the refused password, forgot password and its mail", async ({ page }) => {
        await setLanguages(ENGLISH_AND_ITALIAN);
        await page.goto(authUrl());
        const card = krateoPage(page, "login.ftl");
        await expect(card).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("lang", "it");
        await expect(card.getByRole("heading", { name: "Accedi", exact: true })).toBeVisible();
        await expect(card.locator("#kc-login")).toHaveText("Accedi");
        await expect(card.locator('[data-krateo="installation-line"]')).toHaveText("a Krateo PlatformOps");
        // the choice of language lists the two languages, so a person can go back to English
        await expect(page.locator("#kc-locale a")).toHaveCount(2);
        await expect(page.locator('#kc-locale a[lang="en"]')).toHaveCount(1);
        await expect(page.locator('#kc-locale a[lang="it"]')).toHaveCount(1);

        // a refused password: Keycloak's own Italian text, in the theme's frame
        await card.locator("#username").fill("langit");
        await card.locator("#password").fill("not-the-password");
        await card.locator("#kc-login").click();
        await expect(card.locator('[data-krateo="alert"]')).toContainText(/non validi/i);
        expect(await lang(page)).toBe("it");

        await card.getByRole("link", { name: "Password dimenticata?", exact: true }).click();
        const reset = krateoPage(page, "login-reset-password.ftl");
        await expect(reset).toBeVisible();
        await expect(reset.getByRole("link", { name: "« Torna all’accesso", exact: true })).toBeVisible();
        await reset.locator("#username").fill("langit");
        await reset.locator('button[type="submit"]').click();

        // the person's own browser asked for Italian, so the mail is Italian although the realm's default is English
        const mail = await mailTo("langit@example.com", "Reimposta la tua password di Krateo");
        expectKrateoMail(mail);
        expect(mail.HTML).toContain("Reimposta la tua password");
        expect(mail.HTML).toContain("Scegli una nuova password");
        expect(mail.HTML).toContain("Inviato da Krateo PlatformOps");
        expectAccountLine(mail, "langit");

        await page.goto(linkIn(mail.Text));
        const set = krateoPage(page, "login-update-password.ftl");
        await expect(set.getByRole("heading", { name: "Imposta la tua password", exact: true })).toBeVisible();
        const rules = set.locator('[data-krateo="password-rules"] li');
        await expect(rules.filter({ hasText: "Almeno 12 caratteri" })).toHaveCount(1);
        await expect(rules.filter({ hasText: "Non deve coincidere con il nome utente" })).toHaveCount(1);
    });
});

// A mail an administrator asks for (an invitation, a set-password link) is not sent from the person's browser, and Keycloak ignores the Accept-Language
// of the call that asks for it. For somebody who never signed in, it is the account's own `locale`, else the realm's default language.
test.describe("an invitation to somebody who never signed in", () => {
    test.use({ locale: "it-IT" });

    async function invite(username: string, acceptLanguage: string): Promise<void> {
        const token = await adminToken();
        const id = await userId(token, username);
        const sent = await fetch(
            `${KC}/admin/realms/${REALM}/users/${id}/execute-actions-email?client_id=portal&redirect_uri=${encodeURIComponent(CALLBACK)}&lifespan=259200`,
            {
                method: "PUT",
                headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "accept-language": acceptLanguage },
                body: JSON.stringify(["VERIFY_EMAIL", "UPDATE_PASSWORD"])
            }
        );
        expect(sent.status).toBe(204);
    }

    test("the caller's language is ignored: the realm's default decides, then the account's own locale", async ({ page }) => {
        await setLanguages(ENGLISH_AND_ITALIAN);
        await invite("langinvite", "it");
        // English: the realm's default, whatever the call asked for
        await mailTo("langinvite@example.com", "Finish setting up your Krateo account");

        const token = await adminToken();
        const id = await userId(token, "langinvite");
        const user = (await fetch(`${KC}/admin/realms/${REALM}/users/${id}`, { headers: { authorization: `Bearer ${token}` } }).then(r =>
            r.json()
        )) as {
            attributes?: Record<string, string[]>;
        };
        const updated = await fetch(`${KC}/admin/realms/${REALM}/users/${id}`, {
            method: "PUT",
            headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
            body: JSON.stringify({ ...user, attributes: { ...user.attributes, locale: ["it"] } })
        });
        expect(updated.status).toBe(204);

        await invite("langinvite", "en");
        const mail = await mailTo("langinvite@example.com", "Completa la configurazione del tuo account Krateo");
        expectKrateoMail(mail);
        expect(mail.HTML).toContain("Configura il tuo account");
        expect(mail.HTML).toContain("Il tuo account su Krateo PlatformOps è pronto.");
        expect(mail.HTML).toContain("Verifica l’email e imposta la password");
        expect(mail.Text).toContain("Se non te lo aspettavi, ignora questa email: non succede nulla finché il link non viene usato.");
        expectAccountLine(mail, "langinvite");

        // the page the link opens says what is next in plain Italian, not in Keycloak's stock wording
        await page.goto(linkIn(mail.Text));
        const info = krateoPage(page, "info.ftl");
        await expect(info).toBeVisible();
        await expect(info.getByRole("heading", { name: "Completa la configurazione del tuo account", exact: true })).toBeVisible();
        await expect(info.locator("#kc-info-message p")).toHaveText("Verifica la tua email e scegli una password.");
        await expect(info.locator('[data-krateo="info-continue"]')).toHaveText("Continua");
    });
});
