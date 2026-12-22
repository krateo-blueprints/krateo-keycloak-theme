import type { I18n } from "../i18n";

/**
 * "Cancel and close this window", for a page the portal opened in a popup (its step-up). A window
 * opened by another has `window.opener`; reading it is all this does, and nothing here ever clears
 * or replaces it, because the portal's step-up depends on it. A window opened by a link (no opener)
 * has nothing to close, so the link is not drawn. It stands inside the card, the last line of the page, where BackToClient stands in a
 * plain tab (the two never appear together).
 */
export function PopupCancel(props: { i18n: I18n }) {
    if (window.opener === null) {
        return null;
    }
    return (
        <p className="krateo-small" data-krateo="popup-cancel">
            <a
                className="krateo-link"
                href="#"
                onClick={event => {
                    event.preventDefault();
                    window.close();
                }}
            >
                {props.i18n.msg("krateoOtpCancel")}
            </a>
        </p>
    );
}
