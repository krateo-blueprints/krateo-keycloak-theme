import { useState } from "react";
import { Radio } from "antd";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { showTryAnotherWayLink } from "../tryAnotherWay";
import { Field, SubmitButton, TextInput } from "../ui/fields";

/**
 * login-otp.ftl: the one-time code. This is the page the portal's step-up popup lands on, and Keycloak
 * hands it nothing about the action being gated (its data model carries the OTP credentials, the form
 * URL and the error for the field; the requested ACR and any custom request parameter stay in the
 * authentication session), so the copy is generic. docs/step-up.md has the detail.
 */
export default function LoginOtp(props: PageProps<Extract<KcContext, { pageId: "login-otp.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { otpLogin, url, messagesPerField, auth } = kcContext;
    const { msg, msgStr } = i18n;
    const [submitting, setSubmitting] = useState(false);
    const failed = messagesPerField.existsError("totp");

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={!failed}
            headerNode={msg("krateoOtpTitle")}
        >
            <form className="krateo-form" id="kc-otp-login-form" action={url.loginAction} method="post" onSubmit={() => setSubmitting(true)}>
                <p className="krateo-text krateo-text--secondary">{msg("krateoOtpBody")}</p>
                {otpLogin.userOtpCredentials.length > 1 && (
                    <div className="krateo-field">
                        <Radio.Group
                            name="selectedCredentialId"
                            defaultValue={otpLogin.selectedCredentialId}
                            options={otpLogin.userOtpCredentials.map(c => ({ label: c.userLabel, value: c.id }))}
                            style={{ display: "flex", flexDirection: "column", gap: 8 }}
                        />
                    </div>
                )}
                <Field id="otp" label={msg("krateoOtpLabel")} error={failed ? messagesPerField.get("totp") : undefined}>
                    <TextInput
                        id="otp"
                        name="otp"
                        className="krateo-otp"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        placeholder="000000"
                        autoFocus
                        invalid={failed}
                    />
                </Field>
                <SubmitButton id="kc-login" name="login" label={msgStr("krateoOtpVerify")} loading={submitting} />
                <p className="krateo-small krateo-small--start">{msg(showTryAnotherWayLink(auth) ? "krateoOtpLost" : "krateoOtpLostNoOther")}</p>
            </form>
        </Template>
    );
}
