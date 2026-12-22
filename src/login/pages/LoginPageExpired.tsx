import { Button } from "antd";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";

/**
 * login-page-expired.ftl: a step of the sign-in was used twice or left too long (a tab left open, the Back button).
 * "Start again" begins a new sign-in; "Continue" returns to the step the sign-in is at now (it fails again once the session has ended).
 */
export default function LoginPageExpired(props: PageProps<Extract<KcContext, { pageId: "login-page-expired.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { url } = kcContext;
    const { msg, msgStr } = i18n;

    return (
        <Template kcContext={kcContext} i18n={i18n} doUseDefaultCss={doUseDefaultCss} classes={classes} headerNode={msg("krateoExpiredTitle")}>
            <p className="krateo-text krateo-text--secondary" id="instruction1">
                {msg("krateoExpiredBody")}
            </p>
            <Button type="primary" block id="loginRestartLink" href={url.loginRestartFlowUrl}>
                {msgStr("krateoExpiredRestart")}
            </Button>
            <Button block id="loginContinueLink" href={url.loginAction} style={{ marginTop: 8 }}>
                {msgStr("krateoExpiredContinue")}
            </Button>
        </Template>
    );
}
