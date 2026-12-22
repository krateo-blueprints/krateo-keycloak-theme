import type { I18n } from "../i18n";

/**
 * "Back to <application>", on the one-time code page. Keycloak has no cancel for an authentication step (only the required-action pages
 * have one), and tells the page nothing about who asked: the code page of a plain sign-in and the one an account page's "Set up" or
 * "Delete" lands on look the same. The honest way out is the client's own address, `client.baseUrl`, which Keycloak makes absolute.
 *
 * It stands inside the card, the last line of the page, styled and placed like "Try another way" (Template draws it right after that link).
 * Not drawn when the client has no address, and not drawn in a window another window opened (`window.opener`, the portal's step-up
 * popup): there the person closes the window (PopupCancel), and a link would take the popup away from the page that waits for it.
 * Nothing here reads more than `window.opener`, and nothing ever clears or replaces it.
 *
 * The client's name is a Keycloak placeholder for the built-in clients (`${client_account-console}`); it is translated, and when it
 * does not resolve the link says just "Back", never the raw text.
 */
export function BackToClient(props: { i18n: I18n; client: { name?: string; baseUrl?: string } | undefined }) {
    const { i18n, client } = props;
    if (window.opener !== null || !client?.baseUrl) {
        return null;
    }
    const name = client.name ? i18n.advancedMsgStr(client.name).trim() : "";
    const label = name !== "" && !name.includes("${") ? i18n.msgStr("krateoOtpBack", name) : i18n.msgStr("krateoOtpBackPlain");
    return (
        <p className="krateo-small" data-krateo="back-to-client">
            <a className="krateo-link" href={client.baseUrl}>
                {label}
            </a>
        </p>
    );
}
