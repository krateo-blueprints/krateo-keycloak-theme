import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { SubmitButton } from "../ui/fields";

/** logout-confirm.ftl */
export default function LogoutConfirm(props: PageProps<Extract<KcContext, { pageId: "logout-confirm.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { url, client, logoutConfirm } = kcContext;
    const { msg, msgStr } = i18n;

    return (
        <Template kcContext={kcContext} i18n={i18n} doUseDefaultCss={doUseDefaultCss} classes={classes} headerNode={msg("krateoLogoutTitle")}>
            <div id="kc-logout-confirm">
                <p className="krateo-text">{msg("krateoLogoutQuestion")}</p>
                {/* Not given a `loading` state: Keycloak reads `confirmLogout` from the post, and a pressed button stays in it either way. */}
                <form className="krateo-form" action={url.logoutConfirmAction} method="POST">
                    <input type="hidden" name="session_code" value={logoutConfirm.code} />
                    <SubmitButton id="kc-logout" name="confirmLogout" value={msgStr("doLogout")} label={msgStr("doLogout")} />
                </form>
                {!logoutConfirm.skipLink && client.baseUrl && (
                    <p className="krateo-small" id="kc-info-message">
                        <a className="krateo-link" href={client.baseUrl}>
                            {msg("krateoLogoutBack")}
                        </a>
                    </p>
                )}
            </div>
        </Template>
    );
}
