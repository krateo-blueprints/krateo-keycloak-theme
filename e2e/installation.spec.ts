import { expect, test } from "@playwright/test";

import { EXPECT_INSTALLATION } from "./env";
import { authUrl, expectKrateoMail, krateoPage, mailTo } from "./helpers";

// Runs in both passes: the first with KRATEO_INSTALLATION_NAME unset, the second with it set (the pass sets
// E2E_EXPECT_INSTALLATION to the same value). The name is the one install-specific thing the image cannot bake.
test("the installation name appears in the card and the email exactly when it is configured", async ({ page }) => {
    await page.goto(authUrl());
    const card = krateoPage(page, "login.ftl");
    await expect(card).toBeVisible();
    const chip = card.locator(".krateo-installation");
    if (EXPECT_INSTALLATION === "") {
        await expect(chip).toHaveCount(0);
        await expect(card.locator('[data-krateo="installation-line"]')).toHaveText("to Krateo PlatformOps");
    } else {
        await expect(chip).toHaveText(EXPECT_INSTALLATION);
        await expect(card.locator('[data-krateo="installation-line"]')).toHaveText(`to Krateo PlatformOps · ${EXPECT_INSTALLATION}`);
    }

    await page.getByRole("link", { name: "Forgot password?" }).click();
    await page.locator("#username").fill("alice");
    await page.getByRole("button", { name: "Submit" }).click();
    const mail = await mailTo("alice@example.com", "Reset your Krateo password");
    expectKrateoMail(mail);
    if (EXPECT_INSTALLATION === "") {
        expect(mail.HTML).toContain("Sent by Krateo PlatformOps");
        expect(mail.HTML).not.toContain("Sent by Krateo PlatformOps for");
    } else {
        expect(mail.HTML).toContain("Sent by Krateo PlatformOps for");
        expect(mail.HTML).toContain(EXPECT_INSTALLATION);
        expect(mail.Text).not.toContain("@@who@@");
    }
});
