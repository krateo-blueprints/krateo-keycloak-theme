import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { selectableWays } from "../tryAnotherWay";

/** select-authenticator.ftl: choose how to verify. One full-width option per method, name over its help text. */
export default function SelectAuthenticator(props: PageProps<Extract<KcContext, { pageId: "select-authenticator.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { url, auth } = kcContext;
    const { msg, advancedMsg } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayInfo={false}
            headerNode={msg("loginChooseAuthenticator")}
        >
            <form id="kc-select-credential-form" className="krateo-form" action={url.loginAction} method="post">
                <ul className="krateo-options">
                    {selectableWays(auth.authenticationSelections).map(selection => (
                        <li key={selection.authExecId}>
                            <button className="krateo-option" type="submit" name="authenticationExecution" value={selection.authExecId}>
                                <span className="krateo-option-name">{advancedMsg(selection.displayName)}</span>
                                <span className="krateo-option-help">{advancedMsg(selection.helpText)}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </form>
        </Template>
    );
}
