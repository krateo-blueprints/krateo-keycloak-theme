import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { privacyNoticeUrl } from "./privacyNotice";

/** The link to the installation's privacy notice, under the card of every page. It opens in a new tab, so a sign-in half done stays where it is. */
export function PrivacyNoticeLink(props: { i18n: I18n; realm: KcContext["realm"] }) {
    const { i18n, realm } = props;
    const url = privacyNoticeUrl(realm.krateoPrivacyNotice, i18n.currentLanguage.languageTag);
    if (url === undefined) return null;
    return (
        <p className="krateo-privacy">
            <a className="krateo-link" data-krateo="privacy-notice" href={url} target="_blank" rel="noopener noreferrer">
                {i18n.msgStr("krateoPrivacyNotice")}
                <span className="krateo-visually-hidden"> {i18n.msgStr("krateoOpensInNewTab")}</span>
            </a>
        </p>
    );
}
