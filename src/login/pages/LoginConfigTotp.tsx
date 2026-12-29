import { useState } from "react";
import { Button, Checkbox } from "antd";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { Field, SecondaryButton, SubmitButton, TextInput } from "../ui/fields";

type Context = Extract<KcContext, { pageId: "login-config-totp.ftl" }>;

/**
 * login-config-totp.ftl: set up an authenticator app. Three short steps, the QR code, the same key to type when
 * the code cannot be scanned (Keycloak's own page reloads into a second "manual" mode for that; here it is one page,
 * the key is in the page's data either way), then a name for the device and, last, the code.
 */
export default function LoginConfigTotp(props: PageProps<Context, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { url, isAppInitiatedAction, totp, mode, messagesPerField } = kcContext;
    const { msg, msgStr } = i18n;
    const [submitting, setSubmitting] = useState(false);
    const [copied, setCopied] = useState(false);
    const codeFailed = messagesPerField.existsError("totp");
    const nameFailed = messagesPerField.existsError("userLabel");
    // Keycloak insists on a name once the account has another authenticator, so the field says so.
    const nameRequired = totp.otpCredentials.length >= 1;
    const apps = totp.supportedApplications.map(app => msgStr(app as never)).join(", ");
    const rawKey = totp.totpSecretEncoded.replace(/\s+/g, "");

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={!(codeFailed || nameFailed)}
            headerNode={msg("krateoTotpTitle")}
        >
            <ol className="krateo-steps" id="kc-totp-settings">
                <li>{msgStr("krateoTotpStep1", apps)}</li>
                <li>
                    {msg("krateoTotpStep2")}
                    <div className="krateo-qr" data-krateo="totp-qr">
                        <img id="kc-totp-secret-qr-code" src={`data:image/png;base64,${totp.totpSecretQrCode}`} alt="" width={160} height={160} />
                    </div>
                    <details className="krateo-details" data-krateo="totp-key" open={mode === "manual"}>
                        <summary>{msg("krateoTotpCannotScan")}</summary>
                        <p className="krateo-text krateo-text--secondary">{msg("krateoTotpKeyIntro")}</p>
                        <div className="krateo-key">
                            <code id="kc-totp-secret-key">{totp.totpSecretEncoded}</code>
                            <Button
                                htmlType="button"
                                onClick={() => {
                                    void navigator.clipboard?.writeText(rawKey).then(() => setCopied(true));
                                }}
                            >
                                {copied ? msg("krateoCopied") : msg("krateoCopy")}
                            </Button>
                        </div>
                    </details>
                </li>
                <li>{msg("krateoTotpStep3")}</li>
            </ol>
            <form className="krateo-form" id="kc-totp-settings-form" action={url.loginAction} method="post" onSubmit={() => setSubmitting(true)}>
                <Field
                    id="userLabel"
                    label={nameRequired ? msg("krateoTotpName") : msg("krateoTotpNameOptional")}
                    error={nameFailed ? messagesPerField.get("userLabel") : undefined}
                >
                    <TextInput id="userLabel" name="userLabel" autoComplete="off" invalid={nameFailed} />
                </Field>
                {/* The code comes last: it is only valid for a short time, so nothing is left to fill in after it. */}
                <Field id="totp" label={msg("krateoTotpCode")} error={codeFailed ? messagesPerField.get("totp") : undefined}>
                    <TextInput
                        id="totp"
                        name="totp"
                        className="krateo-otp"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="000000"
                        invalid={codeFailed}
                    />
                </Field>
                <input type="hidden" id="totpSecret" name="totpSecret" value={totp.totpSecret} />
                {mode && <input type="hidden" id="mode" value={mode} />}
                {isAppInitiatedAction && (
                    <div className="krateo-field">
                        <Checkbox id="logout-sessions" name="logout-sessions" value="on">
                            {msg("logoutOtherSessions")}
                        </Checkbox>
                    </div>
                )}
                <SubmitButton id="saveTOTPBtn" label={msgStr("krateoTotpFinish")} loading={submitting} />
                {isAppInitiatedAction && <SecondaryButton id="cancelTOTPBtn" name="cancel-aia" value="true" label={msgStr("doCancel")} />}
            </form>
        </Template>
    );
}
