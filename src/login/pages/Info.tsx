import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";

/** info.ftl: a statement from Keycloak, with the way on (back to the application, or the next action). */
export default function Info(props: PageProps<Extract<KcContext, { pageId: "info.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { advancedMsgStr, msg } = i18n;
    const { messageHeader, message, requiredActions, skipLink, pageRedirectUri, actionUri, client } = kcContext;

    const body = (() => {
        let html = message.summary?.trim() ?? "";
        if (requiredActions) {
            html += " <b>";
            html += requiredActions.map(requiredAction => advancedMsgStr(`requiredAction.${requiredAction}`)).join(", ");
            html += "</b>";
        }
        return html;
    })();

    const onward = (() => {
        if (skipLink) {
            return null;
        }
        if (pageRedirectUri) {
            return { href: pageRedirectUri, label: msg("backToApplication") };
        }
        if (actionUri) {
            return { href: actionUri, label: msg("proceedWithAction") };
        }
        if (client.baseUrl) {
            return { href: client.baseUrl, label: msg("backToApplication") };
        }
        return null;
    })();

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={false}
            headerNode={<span dangerouslySetInnerHTML={{ __html: kcSanitize(messageHeader ? advancedMsgStr(messageHeader) : message.summary) }} />}
        >
            <div id="kc-info-message">
                <p className="krateo-text" dangerouslySetInnerHTML={{ __html: kcSanitize(body) }} />
                {onward !== null && (
                    <p className="krateo-small">
                        <a className="krateo-link" href={onward.href}>
                            {onward.label}
                        </a>
                    </p>
                )}
            </div>
        </Template>
    );
}
