import { useState } from "react";
import { Button, Checkbox } from "antd";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { PageProps } from "keycloakify/login/pages/PageProps";
import { useScript } from "keycloakify/login/pages/Login.useScript";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { Field, PasswordInput, SubmitButton, TextInput } from "../ui/fields";

/** login.ftl: username and password, with Keycloak's registration, social providers and passkey options. */
export default function Login(props: PageProps<Extract<KcContext, { pageId: "login.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { social, realm, url, usernameHidden, login, auth, registrationDisabled, messagesPerField, enableWebAuthnConditionalUI, authenticators } =
        kcContext;
    const { msg, msgStr } = i18n;

    const [submitting, setSubmitting] = useState(false);
    const webAuthnButtonId = "authenticateWebAuthnButton";
    useScript({ webAuthnButtonId, kcContext, i18n });

    const failed = messagesPerField.existsError("username", "password");
    const failure = failed ? messagesPerField.getFirstError("username", "password") : undefined;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={!failed}
            headerNode={msg("doLogIn")}
            displayInfo={realm.password && realm.registrationAllowed && !registrationDisabled}
            infoNode={
                <span id="kc-registration">
                    {msg("noAccount")}{" "}
                    <a className="krateo-link" href={url.registrationUrl}>
                        {msg("doRegister")}
                    </a>
                </span>
            }
            socialProvidersNode={
                realm.password && social?.providers !== undefined && social.providers.length !== 0 ? (
                    <div className="krateo-social" id="kc-social-providers">
                        <h2>{msg("identity-provider-login-label")}</h2>
                        <ul>
                            {social.providers.map(p => (
                                <li key={p.alias}>
                                    <Button block href={p.loginUrl} id={`social-${p.alias}`}>
                                        <span dangerouslySetInnerHTML={{ __html: kcSanitize(p.displayName) }} />
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : null
            }
        >
            <div id="kc-form">
                <div id="kc-form-wrapper">
                    {realm.password && (
                        <form className="krateo-form" id="kc-form-login" action={url.loginAction} method="post" onSubmit={() => setSubmitting(true)}>
                            {!usernameHidden && (
                                <Field
                                    id="username"
                                    label={
                                        !realm.loginWithEmailAllowed
                                            ? msg("username")
                                            : !realm.registrationEmailAsUsername
                                              ? msg("usernameOrEmail")
                                              : msg("email")
                                    }
                                    error={failure}
                                >
                                    <TextInput
                                        id="username"
                                        name="username"
                                        defaultValue={login.username ?? ""}
                                        autoFocus
                                        autoComplete={enableWebAuthnConditionalUI ? "username webauthn" : "username"}
                                        invalid={failed}
                                    />
                                </Field>
                            )}
                            <Field id="password" label={msg("password")} error={usernameHidden ? failure : undefined} tight>
                                <PasswordInput i18n={i18n} id="password" name="password" autoComplete="current-password" invalid={failed} />
                            </Field>
                            <div className="krateo-row-end" style={{ marginTop: 8 }}>
                                {realm.rememberMe && !usernameHidden && (
                                    <Checkbox
                                        id="rememberMe"
                                        name="rememberMe"
                                        defaultChecked={!!login.rememberMe}
                                        style={{ marginInlineEnd: "auto" }}
                                    >
                                        {msg("rememberMe")}
                                    </Checkbox>
                                )}
                                {realm.resetPasswordAllowed && (
                                    <a className="krateo-link" href={url.loginResetCredentialsUrl}>
                                        {msg("doForgotPassword")}
                                    </a>
                                )}
                            </div>
                            <input type="hidden" id="id-hidden-input" name="credentialId" value={auth.selectedCredential} />
                            <SubmitButton id="kc-login" name="login" label={msgStr("doLogIn")} loading={submitting} />
                        </form>
                    )}
                </div>
            </div>
            {enableWebAuthnConditionalUI && (
                <>
                    <form id="webauth" action={url.loginAction} method="post">
                        <input type="hidden" id="clientDataJSON" name="clientDataJSON" />
                        <input type="hidden" id="authenticatorData" name="authenticatorData" />
                        <input type="hidden" id="signature" name="signature" />
                        <input type="hidden" id="credentialId" name="credentialId" />
                        <input type="hidden" id="userHandle" name="userHandle" />
                        <input type="hidden" id="error" name="error" />
                    </form>
                    {authenticators !== undefined && authenticators.authenticators.length !== 0 && (
                        <form id="authn_select">
                            {authenticators.authenticators.map((authenticator, i) => (
                                <input key={i} type="hidden" name="authn_use_chk" readOnly value={authenticator.credentialId} />
                            ))}
                        </form>
                    )}
                    <div style={{ marginTop: 16 }}>
                        <Button block id={webAuthnButtonId} htmlType="button">
                            {msgStr("passkey-doAuthenticate")}
                        </Button>
                    </div>
                </>
            )}
        </Template>
    );
}
