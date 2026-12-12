import { expect, test } from "@playwright/test";

import { REALM } from "./env";
import { authUrl, expectKrateoMail, krateoPage, mailTo, setDisplayName } from "./helpers";

// The installation's name is the realm's display name. It is a name only when it is set and differs from the
// realm's own name; this spec leaves the realm as it found it (no display name) for the specs after it.
test.describe.configure({ mode: "serial" });
test.afterAll(async () => setDisplayName(""));

const cases = [
    { title: "no display name", displayName: "", who: "alice", chip: undefined },
    { title: "a display name equal to the realm name", displayName: REALM, who: "otpuser", chip: undefined },
    { title: "a display name that is a name", displayName: "acme <e2e> & co", who: "newcomer", chip: "acme <e2e> & co" }
];

for (const { title, displayName, who, chip } of cases) {
    test(`the installation name in the card and the email: ${title}`, async ({ page }) => {
        await setDisplayName(displayName);

        await page.goto(authUrl());
        const card = krateoPage(page, "login.ftl");
        await expect(card).toBeVisible();
        const line = card.locator('[data-krateo="installation-line"]');
        if (chip === undefined) {
            await expect(card.locator(".krateo-installation")).toHaveCount(0);
            await expect(line).toHaveText("to Krateo PlatformOps");
        } else {
            // text, not markup: the name is escaped
            await expect(card.locator(".krateo-installation")).toHaveText(chip);
            await expect(line).toHaveText(`to Krateo PlatformOps · ${chip}`);
        }

        await page.getByRole("link", { name: "Forgot password?" }).click();
        await page.locator("#username").fill(who);
        await page.getByRole("button", { name: "Submit" }).click();
        const mail = await mailTo(`${who}@example.com`, "Reset your Krateo password");
        expectKrateoMail(mail);
        if (chip === undefined) {
            expect(mail.HTML).toContain("Sent by Krateo PlatformOps");
            expect(mail.HTML).not.toContain("Sent by Krateo PlatformOps for");
        } else {
            expect(mail.HTML).toContain("Sent by Krateo PlatformOps for");
            expect(mail.HTML).toContain("acme &lt;e2e&gt; &amp; co");
            expect(mail.HTML).not.toContain("<e2e>");
            expect(mail.Text).not.toContain("@@who@@");
        }
    });
}
