import { expect, test } from "@playwright/test";

import { CALLBACK, KC, REALM } from "./env";
import { adminToken, authUrl, krateoPage, linkIn, mailTo, signIn, userId } from "./helpers";

// The selectors docs/automation.md promises automation (a film harness, a page-object test) will keep working. Each
// is asserted here on the state that documents it, so a change cannot break one silently.
test.describe.configure({ mode: "serial" });

test("every themed page: the root, the page id, and h1#kc-page-title", async ({ page }) => {
    await page.goto(authUrl());
    const root = page.locator('[data-krateo-theme="krateo"]');
    await expect(root).toHaveAttribute("data-krateo-page", "login.ftl");
    await expect(root.locator("h1#kc-page-title")).toHaveText("Sign in");
});

test("one-time code: input#otp[name=otp] with the label 'One-time code'", async ({ page }) => {
    await signIn(page, "otpuser", "otpuser-e2e-Passw0rd");
    const card = krateoPage(page, "login-otp.ftl");
    await expect(card).toBeVisible();
    await expect(card.locator("input#otp[name=otp]")).toBeVisible();
    await expect(card.locator("label[for=otp]")).toHaveText("One-time code");
    await expect(card.locator("h1#kc-page-title")).toBeVisible();
});

test("the error page: #kc-error-message", async ({ page }) => {
    await page.goto(
        `${KC}/realms/${REALM}/protocol/openid-connect/auth?client_id=no-such-client&response_type=code&redirect_uri=${encodeURIComponent(CALLBACK)}`
    );
    const card = krateoPage(page, "error.ftl");
    await expect(card).toBeVisible();
    await expect(card.locator("#kc-error-message")).toBeVisible();
    await expect(card.locator("#kc-error-message")).not.toBeEmpty();
});

test("info continue and the banner attributes: #kc-info-continue, [data-krateo=alert][data-krateo-alert-type]", async ({ page }) => {
    const token = await adminToken();
    const id = await userId(token, "selectme");
    const sent = await fetch(
        `${KC}/admin/realms/${REALM}/users/${id}/execute-actions-email?client_id=portal&redirect_uri=${encodeURIComponent(CALLBACK)}`,
        {
            method: "PUT",
            headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
            body: JSON.stringify(["UPDATE_PASSWORD"])
        }
    );
    expect(sent.status).toBe(204);
    const mail = await mailTo("selectme@example.com", "Finish setting up your Krateo account");
    await page.goto(linkIn(mail.Text));

    // info.ftl: the way on is #kc-info-continue
    const info = krateoPage(page, "info.ftl");
    await expect(info).toBeVisible();
    await expect(info.locator("a#kc-info-continue")).toBeVisible();
    await expect(info.locator("h1#kc-page-title")).toBeVisible();
    await info.locator("a#kc-info-continue").click();

    // the set-password page may carry Keycloak's own notice as a banner; when it does it has the documented attributes
    const set = krateoPage(page, "login-update-password.ftl");
    await expect(set).toBeVisible();
    for (const alert of await set.locator('[data-krateo="alert"]').all()) {
        await expect(alert).toHaveAttribute("data-krateo-alert-type", /^(error|warning|success|info)$/);
    }
});

test("review profile (login-update-profile.ftl, Keycloakify's DefaultPage in the frame): what is observed", async ({ page }, testInfo) => {
    await signIn(page, "profileme", "profileme-e2e-Passw0rd");
    const card = krateoPage(page, "login-update-profile.ftl");
    await expect(card).toBeVisible();
    await expect(card.locator('[data-krateo="band"]')).toBeVisible();
    const heading = card.locator("h1#kc-page-title");
    const submit = card.locator('form input[type="submit"], form button[type="submit"]');
    const observed = {
        heading: (await heading.textContent())?.trim(),
        submitCount: await submit.count(),
        submit: await submit.first().evaluate(el => ({
            tag: el.tagName,
            id: el.id,
            name: el.getAttribute("name"),
            type: el.getAttribute("type"),
            value: el.getAttribute("value"),
            text: el.textContent?.trim()
        })),
        fields: await card
            .locator("form input:not([type=hidden]):not([type=submit])")
            .evaluateAll(els => els.map(el => ({ id: el.id, name: el.getAttribute("name"), type: el.getAttribute("type") })))
    };
    console.log(`review-profile observed: ${JSON.stringify(observed)}`);
    await testInfo.attach("review-profile.json", { body: JSON.stringify(observed, null, 2), contentType: "application/json" });
});
