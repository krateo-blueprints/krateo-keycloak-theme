import { expect, test } from "@playwright/test";

import { CALLBACK, KC, REALM } from "./env";
import { adminToken, expectAccountLine, mailTo, shootMail } from "./helpers";

// The account line of every mail carries a person's own text, so it is escaped, and it may be long: it must not push the card wider than a phone.
test.describe.configure({ mode: "serial" });

type Attribute = { name: string; validations?: Record<string, unknown> };
type Profile = { attributes: Attribute[] };

const api = (path: string): string => `${KC}/admin/realms/${REALM}${path}`;

/** Runs `body` with the realm's user profile accepting any username (Keycloak's default refuses "<" and "&"), then puts the profile back. */
async function withAnyUsername(token: string, body: () => Promise<void>): Promise<void> {
    const headers = { authorization: `Bearer ${token}`, "content-type": "application/json" };
    const original = await fetch(api("/users/profile"), { headers }).then(r => r.text());
    const loose = JSON.parse(original) as Profile;
    const username = loose.attributes.find(a => a.name === "username");
    expect(username, "a username attribute in the user profile").toBeDefined();
    delete username!.validations?.["username-prohibited-characters"];
    const put = await fetch(api("/users/profile"), { method: "PUT", headers, body: JSON.stringify(loose) });
    expect(put.status, await put.text()).toBe(200);
    try {
        await body();
    } finally {
        const restore = await fetch(api("/users/profile"), { method: "PUT", headers, body: original });
        expect(restore.status, "the user profile is put back").toBe(200);
    }
}

/** Creates the user and returns its id, from the Location header (a lookup by name would need the markup escaped in a URL). */
async function createUser(token: string, username: string, email: string): Promise<string> {
    const response = await fetch(api("/users"), {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ username, email, enabled: true, emailVerified: false })
    });
    expect(response.status, await response.text()).toBe(201);
    return response.headers.get("location")!.split("/").pop()!;
}

async function mailAction(token: string, id: string, path: string, body?: string[]): Promise<void> {
    const response = await fetch(api(`/users/${id}/${path}?client_id=portal&redirect_uri=${encodeURIComponent(CALLBACK)}`), {
        method: "PUT",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: body ? JSON.stringify(body) : undefined
    });
    expect(response.status, await response.text()).toBe(204);
}

test("a username with markup is shown as text in all three mails, and a very long one stays inside the card", async ({ page }) => {
    const token = await adminToken();
    const hostile = "a<b>&amp;c";
    const long = `long-${"x".repeat(150)}`;
    await withAnyUsername(token, async () => {
        const hostileId = await createUser(token, hostile, "markup@example.com");
        const longId = await createUser(token, long, "longname@example.com");
        try {
            await mailAction(token, hostileId, "execute-actions-email", ["VERIFY_EMAIL", "UPDATE_PASSWORD"]);
            const approval = await mailTo("markup@example.com", "Finish setting up your Krateo account");
            // the HTML part carries the text escaped, never as markup; the text part carries it as it is
            expect(approval.HTML).toContain("a&lt;b&gt;&amp;amp;c");
            expect(approval.HTML).not.toContain("<b>");
            expect(approval.Text).toContain(`Account: ${hostile}`);

            await mailAction(token, hostileId, "send-verify-email");
            const verify = await mailTo("markup@example.com", "Confirm your Krateo account request");
            expect(verify.HTML).toContain("a&lt;b&gt;&amp;amp;c");
            expect(verify.HTML).not.toContain("<b>");
            expect(verify.Text).toContain(`Account: ${hostile}`);

            await mailAction(token, longId, "execute-actions-email", ["VERIFY_EMAIL", "UPDATE_PASSWORD"]);
            const longMail = await mailTo("longname@example.com", "Finish setting up your Krateo account");
            expectAccountLine(longMail, long);
            expect(longMail.HTML).toContain("word-break: break-all");
            const view = await page.context().newPage();
            await view.setViewportSize({ width: 320, height: 640 });
            await view.setContent(longMail.HTML, { waitUntil: "load" });
            const overflow = await view.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
            expect(overflow, "a 155-character username scrolls the mail sideways at 320 px").toBeLessThanOrEqual(0);
            await view.screenshot({ path: "screenshots/31-mail-long-username-320x640.png", fullPage: true });
            await view.close();
            await shootMail(page, "31-long-username", longMail);
        } finally {
            await fetch(api(`/users/${hostileId}`), { method: "DELETE", headers: { authorization: `Bearer ${token}` } });
            await fetch(api(`/users/${longId}`), { method: "DELETE", headers: { authorization: `Bearer ${token}` } });
        }
    });
});
