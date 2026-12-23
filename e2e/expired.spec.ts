import { expect, test, type Page } from "@playwright/test";

import { authUrl, krateoPage, shoot } from "./helpers";

// A step used twice or left too long ends on the expired page, with a way on. The old step's address is what the Back button or a stale tab holds.
test.describe.configure({ mode: "serial" });

async function expire(page: Page): Promise<void> {
    await page.goto(authUrl());
    const login = krateoPage(page, "login.ftl");
    await expect(login).toBeVisible();
    const stale = await login.locator("#kc-form-login").getAttribute("action");
    expect(stale, "the sign-in form's address").not.toBeNull();
    await login.locator("#username").fill("otpuser");
    await login.locator("#password").fill("otpuser-e2e-Passw0rd");
    await login.locator("#kc-login").click();
    await expect(krateoPage(page, "login-otp.ftl")).toBeVisible();
    await page.goto(stale!);
}

test("an old step: the page says so and offers to start again", async ({ page }) => {
    await expire(page);
    const card = krateoPage(page, "login-page-expired.ftl");
    await expect(card).toBeVisible();
    await expect(card).toContainText("This page has expired");
    await expect(card).toContainText("Your sign-in took too long or you went back.");
    await shoot(page, "34-page-expired");
    await card.getByRole("link", { name: "Start again" }).click();
    await expect(krateoPage(page, "login.ftl")).toBeVisible();
});

test("an old step: Continue returns to the step the sign-in is at", async ({ page }) => {
    await expire(page);
    const card = krateoPage(page, "login-page-expired.ftl");
    await expect(card).toBeVisible();
    await card.getByRole("link", { name: "Continue sign-in" }).click();
    await expect(krateoPage(page, "login-otp.ftl")).toBeVisible();
});

// A sign-in page left open while its session ended or went on in another tab: its cookies are gone when the form is sent.
test("a sign-in page left open: no apology and no word against the password, but a way to start again", async ({ page, context }) => {
    await page.goto(authUrl());
    const login = krateoPage(page, "login.ftl");
    await expect(login).toBeVisible();
    await context.clearCookies();
    await login.locator("#username").fill("otpuser");
    await login.locator("#password").fill("otpuser-e2e-Passw0rd");
    await login.locator("#kc-login").click();
    const card = krateoPage(page, "error.ftl");
    await expect(card).toBeVisible();
    await expect(card).toContainText("This page has expired");
    await expect(card).toContainText("Nothing is wrong with your password.");
    await expect(card).not.toContainText("We are sorry");
    await shoot(page, "35-sign-in-page-left-open");
    await expect(card.getByRole("link", { name: "Start again" })).toHaveAttribute("href", "http://localhost:3000/home");
});

// The control: another error keeps its title.
test("another error is still shown as one", async ({ page }) => {
    await page.goto(authUrl("", "no-such-client"));
    const card = krateoPage(page, "error.ftl");
    await expect(card).toBeVisible();
    await expect(card).toContainText("We are sorry");
    await expect(card).not.toContainText("This page has expired");
});
