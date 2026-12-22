import { Button } from "antd";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";

/**
 * login-idp-link-confirm.ftl: an account with these details exists already. Keycloak adds a banner saying the same ("User with email ... already
 * exists. How do you want to continue?"); this page is the answer to it, so the banner is left out here and only here (an error of a step that fails
 * goes to the error page, not to this one).
 * Add the other sign-in system to it (primary), or review the details first.
 */
export default function LoginIdpLinkConfirm(props: PageProps<Extract<KcContext, { pageId: "login-idp-link-confirm.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { url, idpAlias } = kcContext;
    const { msg, msgStr } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={false}
            headerNode={msg("confirmLinkIdpTitle")}
        >
            <form className="krateo-form" id="kc-register-form" action={url.loginAction} method="post">
                <p className="krateo-text krateo-text--secondary">{msg("krateoLinkBody", idpAlias)}</p>
                <Button type="primary" htmlType="submit" block id="linkAccount" name="submitAction" value="linkAccount">
                    {msgStr("confirmLinkIdpContinue", idpAlias)}
                </Button>
                <Button htmlType="submit" block id="updateProfile" name="submitAction" value="updateProfile" style={{ marginTop: 8 }}>
                    {msgStr("confirmLinkIdpReviewProfile")}
                </Button>
            </form>
        </Template>
    );
}
