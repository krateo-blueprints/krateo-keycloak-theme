import { Button } from "antd";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { installationNameOf } from "../ui/installation";

/** login-idp-link-email.ftl: an email was sent to confirm the link. Keycloak's notice here repeats the page, so only an error is shown. The installation is named as on the other pages. One button: it continues once the link is confirmed, and sends the email again if it is not. */
export default function LoginIdpLinkEmail(props: PageProps<Extract<KcContext, { pageId: "login-idp-link-email.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { url, realm, brokerContext, idpAlias } = kcContext;
    const { msg, msgStr } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={kcContext.message?.type === "error"}
            headerNode={msg("krateoLinkEmailTitle")}
        >
            <p className="krateo-text" id="instruction1">
                {msg("krateoLinkEmailBody", idpAlias, brokerContext.username, installationNameOf(realm) ?? "Krateo")}
            </p>
            <p className="krateo-text krateo-text--secondary" id="instruction2">
                {msg("krateoLinkEmailHelp")}
            </p>
            <Button type="primary" block id="loginContinueLink" href={url.loginAction}>
                {msgStr("krateoLinkEmailContinue")}
            </Button>
        </Template>
    );
}
