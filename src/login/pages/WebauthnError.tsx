import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { ActionButton, SecondaryButton } from "../ui/fields";

/** webauthn-error.ftl: the key step failed. The message says what to do; the page offers "Try again", and Cancel where Keycloak does. */
export default function WebauthnError(props: PageProps<Extract<KcContext, { pageId: "webauthn-error.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { url, isAppInitiatedAction, execution } = kcContext;
    const { msg, msgStr } = i18n;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage
            headerNode={msg("webauthn-error-title")}
        >
            <form id="kc-error-credential-form" className="krateo-form" action={url.loginAction} method="post">
                <input type="hidden" id="executionValue" name="authenticationExecution" />
                <input type="hidden" id="isSetRetry" name="isSetRetry" />
            </form>
            <ActionButton
                id="kc-try-again"
                label={msgStr("doTryAgain")}
                onClick={() => {
                    (document.getElementById("isSetRetry") as HTMLInputElement).value = "retry";
                    (document.getElementById("executionValue") as HTMLInputElement).value = execution;
                    (document.getElementById("kc-error-credential-form") as HTMLFormElement).requestSubmit();
                }}
            />
            {isAppInitiatedAction && (
                <form action={url.loginAction} id="kc-webauthn-settings-form" method="post">
                    <SecondaryButton id="cancelWebAuthnAIA" name="cancel-aia" value="true" label={msgStr("doCancel")} />
                </form>
            )}
        </Template>
    );
}
