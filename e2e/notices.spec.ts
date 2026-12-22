import { readFileSync } from "node:fs";

import { expect, test } from "@playwright/test";

import { CALLBACK, KC, MAILPIT, REALM } from "./env";
import { adminToken, authUrl, krateoPage, mailTo, shootMail, signIn, userId, type Mail } from "./helpers";
import { totp } from "./totp";

// Keycloak's own notices after a change to how a person signs in (the email events UPDATE_CREDENTIAL and REMOVE_CREDENTIAL):
// the Krateo frame, what changed in plain words, when and from which address, the account, and no link.
test.describe.configure({ mode: "serial" });

// The TOTP key is the one the realm import carries for noticeme, so the test and the realm cannot disagree.
const OTP_KEY: string = (() => {
    const realm = JSON.parse(readFileSync("e2e/realm.json", "utf8")) as {
        users: { username: string; credentials?: { type: string; secretData?: string }[] }[];
    };
    const credential = realm.users.find(u => u.username === "noticeme")?.credentials?.find(c => c.type === "otp");
    return (JSON.parse(credential!.secretData!) as { value: string }).value;
})();

/** How many mails the sink holds for an address, whatever their subject. */
async function mailCount(to: string): Promise<number> {
    const found = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`);
    return ((await found.json()) as { messages: unknown[] }).messages.length;
}

function expectNotice(mail: Mail): void {
    expect(mail.HTML).toContain('data-krateo-email="frame"');
    expect(mail.HTML).toContain('data-krateo-email="band"');
    expect(mail.HTML).toContain("Account: ");
    expect(mail.HTML).toContain("noticeme");
    expect(mail.HTML).toContain("If this was not you, change your password and tell your administrator now.");
    expect(mail.HTML).toMatch(/It happened on \d{1,2} [A-Z][a-z]+ \d{4}, \d{2}:\d{2} UTC, from the address \S+/);
    expect(mail.Text).toMatch(/It happened on \d{1,2} [A-Z][a-z]+ \d{4}, \d{2}:\d{2} UTC, from the address \S+/);
    // the time is the time of the change, in UTC
    const shown = /It happened on (\d{1,2} [A-Z][a-z]+ \d{4}), (\d{2}:\d{2}) UTC/.exec(mail.Text)!;
    const age = Math.abs(Date.now() - Date.parse(`${shown[1]} ${shown[2]} UTC`));
    expect(age, "the time in the mail is within ten minutes of now").toBeLessThan(10 * 60_000);
    // no link at all: a warning mail with a link trains people for phishing
    expect(mail.HTML, "an anchor in the notice").not.toMatch(/<a[\s>]/i);
    expect(mail.Text, "a link in the text part").not.toMatch(/https?:\/\//);
    expect(mail.Text).toContain("Account: noticeme");
    expect(mail.Text).toContain("If this was not you, change your password and tell your administrator now.");
    expect(mail.Subject).not.toContain("noticeme");
}

test("a changed password and a removed authenticator app each send a notice", async ({ page }) => {
    const before = await mailCount("noticeme@example.com");
    // a failed sign-in sends no mail: only the two notices are switched on
    await signIn(page, "noticeme", "not-the-password");
    await expect(page.getByText(/invalid/i).first()).toBeVisible();
    await page.waitForTimeout(3000);
    expect(await mailCount("noticeme@example.com"), "a failed sign-in sent a mail").toBe(before);

    await signIn(page, "noticeme", "noticeme-e2e-Passw0rd");
    const code = krateoPage(page, "login-otp.ftl");
    await expect(code).toBeVisible();
    await code.locator("#otp").fill(totp(OTP_KEY));
    await code.locator("#kc-login").click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));

    // a changed password
    await page.goto(authUrl("&kc_action=UPDATE_PASSWORD"));
    const set = krateoPage(page, "login-update-password.ftl");
    await expect(set).toBeVisible();
    await set.locator("#password-new").fill("noticeme-new-Passw0rd1");
    await set.locator("#password-confirm").fill("noticeme-new-Passw0rd1");
    await set.getByRole("button", { name: "Set password and continue" }).click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
    const changed = await mailTo("noticeme@example.com", "Your Krateo account was changed");
    expectNotice(changed);
    expect(changed.Text).toContain("Your password was added or changed.");
    await shootMail(page, "40-notice-changed", changed);
    // exactly one mail for one change (Keycloak fires UPDATE_PASSWORD too, and that one is not switched on)
    await page.waitForTimeout(3000);
    expect(await mailCount("noticeme@example.com"), "mails for one password change").toBe(before + 1);

    // a removed authenticator app
    const token = await adminToken();
    const id = await userId(token, "noticeme");
    const headers = { authorization: `Bearer ${token}` };
    const response = await fetch(`${KC}/admin/realms/${REALM}/users/${id}/credentials`, { headers });
    const credentials = (await response.json()) as { id: string; type: string }[];
    const app = credentials.find(c => c.type === "otp");
    expect(app, "an authenticator app among the credentials").toBeDefined();
    await page.goto(authUrl(`&kc_action=delete_credential:${app!.id}`));
    const ask = krateoPage(page, "delete-credential.ftl");
    await expect(ask).toBeVisible();
    await ask.getByRole("button", { name: "Remove" }).click();
    await page.waitForURL(url => url.toString().startsWith(CALLBACK));
    const removed = await mailTo("noticeme@example.com", "Something was removed from your Krateo account");
    expectNotice(removed);
    expect(removed.Text).toContain("Your authenticator app was removed.");
    await shootMail(page, "41-notice-removed", removed);
});
