import { useState } from "react";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { Field, SubmitButton, TextInput } from "../ui/fields";

/** login-reset-password.ftl: ask for the account whose password to reset. */
export default function LoginResetPassword(props: PageProps<Extract<KcContext, { pageId: "login-reset-password.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { url, realm, auth, messagesPerField } = kcContext;
    const { msg, msgStr } = i18n;
    const [submitting, setSubmitting] = useState(false);
    const failed = messagesPerField.existsError("username");

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={!failed}
            headerNode={msg("emailForgotTitle")}
        >
            <form className="krateo-form" id="kc-reset-password-form" action={url.loginAction} method="post" onSubmit={() => setSubmitting(true)}>
                <p className="krateo-text krateo-text--secondary" id="kc-info-message">
                    {realm.duplicateEmailsAllowed ? msg("emailInstructionUsername") : msg("emailInstruction")}
                </p>
                <Field
                    id="username"
                    label={
                        !realm.loginWithEmailAllowed ? msg("username") : !realm.registrationEmailAsUsername ? msg("usernameOrEmail") : msg("email")
                    }
                    error={failed ? messagesPerField.get("username") : undefined}
                >
                    <TextInput id="username" name="username" autoFocus defaultValue={auth.attemptedUsername ?? ""} invalid={failed} />
                </Field>
                <SubmitButton label={msgStr("doSubmit")} loading={submitting} />
                <p className="krateo-small">
                    <a className="krateo-link" href={url.loginUrl}>
                        {msg("backToLogin")}
                    </a>
                </p>
            </form>
        </Template>
    );
}
