import { Button } from "antd";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import { customLanguages, type I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { actionsSentence } from "../ui/actionsCopy";

/** info.ftl: a statement from Keycloak, with the way on (back to the application, or the next action). */
export default function Info(props: PageProps<Extract<KcContext, { pageId: "info.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { advancedMsgStr, msg } = i18n;
    const { messageHeader, message, requiredActions, skipLink, pageRedirectUri, actionUri, client } = kcContext;

    // Keycloak's stock wording for "perform these actions" repeats its title in its body and has no colon; in the languages this theme
    // has texts for (English, Italian) the page says what is next in plain words. Other languages keep Keycloak's own translations.
    const friendly = requiredActions !== undefined && requiredActions.length > 0 && customLanguages.includes(i18n.currentLanguage.languageTag);

    const body = (() => {
        if (friendly) {
            return actionsSentence(requiredActions, i18n);
        }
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
            return { href: pageRedirectUri, label: msg("krateoInfoContinue") };
        }
        if (actionUri) {
            return { href: actionUri, label: msg("proceedWithAction") };
        }
        if (client.baseUrl) {
            return { href: client.baseUrl, label: msg("krateoInfoContinue") };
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
            headerNode={
                friendly ? (
                    msg("krateoActionsTitle")
                ) : (
                    <span dangerouslySetInnerHTML={{ __html: kcSanitize(messageHeader ? advancedMsgStr(messageHeader) : message.summary) }} />
                )
            }
        >
            <div id="kc-info-message">
                <p className="krateo-text" dangerouslySetInnerHTML={{ __html: kcSanitize(body) }} />
                {/* The way on is the page's primary action, drawn like Sign in: full width, antd's primary button. */}
                {onward !== null && (
                    <Button type="primary" block href={onward.href} id="kc-info-continue" data-krateo="info-continue">
                        {onward.label}
                    </Button>
                )}
            </div>
        </Template>
    );
}
