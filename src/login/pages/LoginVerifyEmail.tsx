import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";

/** login-verify-email.ftl: the account's email must be verified before it can continue. */
export default function LoginVerifyEmail(props: PageProps<Extract<KcContext, { pageId: "login-verify-email.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { msg } = i18n;
    const { url, user } = kcContext;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayInfo
            headerNode={msg("emailVerifyTitle")}
            infoNode={
                <p className="krateo-small krateo-small--start" style={{ margin: 0 }}>
                    {msg("emailVerifyInstruction2")}{" "}
                    <a className="krateo-link" href={url.loginAction}>
                        {msg("doClickHere")}
                    </a>{" "}
                    {msg("emailVerifyInstruction3")}
                </p>
            }
        >
            <p className="krateo-text">{msg("emailVerifyInstruction1", user?.email ?? "")}</p>
        </Template>
    );
}
