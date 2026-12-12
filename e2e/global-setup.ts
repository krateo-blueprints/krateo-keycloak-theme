import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { ADMIN, KC, MAILPIT, REALM } from "./env";

/** Creates the e2e realm (once per Keycloak: a second pass keeps it) and empties the mail sink. */
export default async function globalSetup(): Promise<() => Promise<void>> {
    const token = await fetch(`${KC}/realms/master/protocol/openid-connect/token`, {
        method: "POST",
        body: new URLSearchParams({ grant_type: "password", client_id: "admin-cli", ...ADMIN })
    }).then(async r => {
        if (!r.ok) throw new Error(`admin token: ${r.status} ${await r.text()}`);
        return ((await r.json()) as { access_token: string }).access_token;
    });
    const auth = { authorization: `Bearer ${token}` };

    const existing = await fetch(`${KC}/admin/realms/${REALM}`, { headers: auth });
    if (existing.status === 404) {
        const created = await fetch(`${KC}/admin/realms`, {
            method: "POST",
            headers: { ...auth, "content-type": "application/json" },
            body: readFileSync("e2e/realm.json", "utf8")
        });
        if (created.status !== 201) throw new Error(`realm import: ${created.status} ${await created.text()}`);
    } else if (!existing.ok) {
        throw new Error(`realm lookup: ${existing.status}`);
    }

    const cleared = await fetch(`${MAILPIT}/api/v1/messages`, { method: "DELETE" });
    if (!cleared.ok) throw new Error(`mailpit clear: ${cleared.status}`);

    // The portal's callback (the client's redirect URI): a flow that ends in a sign-in lands here.
    const portal = createServer((_request, response) => {
        response.writeHead(200, { "content-type": "text/html" }).end("<p>portal</p>");
    });
    await new Promise<void>((resolve, reject) => portal.once("error", reject).listen(3000, resolve));
    return () => new Promise(resolve => portal.close(() => resolve()));
}
