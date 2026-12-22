import { expect, test, type Page } from "@playwright/test";

import { CALLBACK } from "./env";
import { authUrl, expectKrateoMail, krateoPage, linkIn, mailTo, shoot, shootMail, signIn } from "./helpers";

// People who come from a customer's own sign-in system: the realm "outside" (e2e/global-setup.ts) is that system, brokered by the e2e realm.
test.describe.configure({ mode: "serial" });

async function viaOutside(page: Page, username: string): Promise<void> {
    await page.goto(authUrl());
    await expect(krateoPage(page, "login.ftl")).toBeVisible();
    await page.locator("#social-outside").click();
    await page.locator("#username").fill(username);
    await page.locator("#password").fill(`${username}-e2e-Passw0rd`);
    await page.locator("#kc-login").click();
}

test("first sign-in through the other system: check and complete the details", async ({ page }) => {
    await viaOutside(page, "visitor");
    const card = krateoPage(page, "idp-review-user-profile.ftl");
    await expect(card).toBeVisible();
    await expect(card).toContainText("Check your details");
    await shoot(page, "35-review-details");
    // removing Keycloak's banner on the two link pages hides nothing here: an invalid entry still shows its error
    await card.locator("#email").fill("not-an-email");
    await card.locator("#email").press("Tab");
    await expect(card.locator(".krateo-field-error")).toBeVisible();
    await card.locator("#email").fill("visitor@example.com");
    await card.locator("#firstName").fill("Vi");
    await card.locator("#lastName").fill("Sitor");
    await card.getByRole("button", { name: "Continue" }).click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
});

test("an account with these details exists: add the other system to it, by email", async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await viaOutside(page, "alicetwin");
    const confirm = krateoPage(page, "login-idp-link-confirm.ftl");
    await expect(confirm).toBeVisible();
    await expect(confirm).toContainText("You already have an account");
    await expect(confirm.locator('[data-krateo="alert"]'), "Keycloak's banner repeats the page").toHaveCount(0);
    await shoot(page, "36-account-exists");
    await confirm.getByRole("button", { name: "Add outside to my account" }).click();
    const sent = krateoPage(page, "login-idp-link-email.ftl");
    await expect(sent).toBeVisible();
    await expect(sent).toContainText("Check your email");
    await expect(sent.locator('[data-krateo="alert"]')).toHaveCount(0);
    await expect(sent).toContainText("your Krateo account");
    await shoot(page, "37-link-email");
    // the mail: what the click does, the account, and what to do if it was not this person
    const mail = await mailTo("alice@example.com", "Connect your sign-in from Outside");
    expectKrateoMail(mail);
    expect(linkIn(mail.Text)).toContain("action-token");
    expect(mail.Text).toContain("connects your sign-in from Outside with your existing Krateo account");
    expect(mail.Text).toContain("Account: alice");
    expect(mail.Text).toContain("If you did not start this, ignore this mail and tell your administrator.");
    expect(mail.Subject).not.toContain("alice");
    await shootMail(page, "39-link-mail", mail);
    await context.close();
});

test("update profile: the realm's profile as a form", async ({ page }) => {
    await signIn(page, "updateme", "updateme-e2e-Passw0rd");
    const card = krateoPage(page, "login-update-profile.ftl");
    await expect(card).toBeVisible();
    await expect(card).toContainText("Update your details");
    await shoot(page, "38-update-profile");
    await card.getByRole("button", { name: "Continue" }).click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
});
