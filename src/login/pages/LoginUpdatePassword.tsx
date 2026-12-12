import { useState } from "react";
import { Button, Checkbox } from "antd";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { Field, PasswordInput, SubmitButton } from "../ui/fields";

type Context = Extract<KcContext, { pageId: "login-update-password.ftl" }>;

/** The realm's password policy as the short rules list under the new-password field. */
export function policyRules(policies: Context["passwordPolicies"], i18n: I18n): string[] {
    if (policies === undefined) {
        return [];
    }
    const { msgStr } = i18n;
    const rules: string[] = [];
    if (policies.length !== undefined) rules.push(msgStr("krateoPasswordRulesLength", String(policies.length)));
    if (policies.maxLength !== undefined) rules.push(msgStr("krateoPasswordRulesMaxLength", String(policies.maxLength)));
    if (policies.digits !== undefined) rules.push(msgStr("krateoPasswordRulesDigits", String(policies.digits)));
    if (policies.lowerCase !== undefined) rules.push(msgStr("krateoPasswordRulesLowerCase", String(policies.lowerCase)));
    if (policies.upperCase !== undefined) rules.push(msgStr("krateoPasswordRulesUpperCase", String(policies.upperCase)));
    if (policies.specialChars !== undefined) rules.push(msgStr("krateoPasswordRulesSpecialChars", String(policies.specialChars)));
    if (policies.notUsername) rules.push(msgStr("krateoPasswordRulesNotUsername"));
    if (policies.notEmail) rules.push(msgStr("krateoPasswordRulesNotEmail"));
    return rules;
}

/** login-update-password.ftl: choose a password, the page an approved user lands on from their email. */
export default function LoginUpdatePassword(props: PageProps<Context, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { msg, msgStr } = i18n;
    const { url, messagesPerField, isAppInitiatedAction, passwordPolicies } = kcContext;
    const [submitting, setSubmitting] = useState(false);
    const failed = messagesPerField.existsError("password", "password-confirm");
    const rules = policyRules(passwordPolicies, i18n);

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={!failed}
            headerNode={msg("krateoSetPasswordTitle")}
        >
            <form className="krateo-form" id="kc-passwd-update-form" action={url.loginAction} method="post" onSubmit={() => setSubmitting(true)}>
                <Field
                    id="password-new"
                    label={msg("passwordNew")}
                    error={messagesPerField.existsError("password") ? messagesPerField.get("password") : undefined}
                    tight={rules.length > 0}
                >
                    <PasswordInput i18n={i18n} id="password-new" name="password-new" autoFocus autoComplete="new-password" invalid={failed} />
                </Field>
                {rules.length > 0 && (
                    <ul className="krateo-hints" data-krateo="password-rules">
                        {rules.map(rule => (
                            <li key={rule}>{rule}</li>
                        ))}
                    </ul>
                )}
                <Field
                    id="password-confirm"
                    label={msg("passwordConfirm")}
                    error={messagesPerField.existsError("password-confirm") ? messagesPerField.get("password-confirm") : undefined}
                >
                    <PasswordInput i18n={i18n} id="password-confirm" name="password-confirm" autoComplete="new-password" invalid={failed} />
                </Field>
                <div className="krateo-field">
                    <Checkbox id="logout-sessions" name="logout-sessions">
                        {msg("logoutOtherSessions")}
                    </Checkbox>
                </div>
                <SubmitButton label={msgStr("krateoSetPasswordSubmit")} loading={submitting} />
                {isAppInitiatedAction && (
                    <Button block htmlType="submit" name="cancel-aia" value="true" style={{ marginTop: 8 }}>
                        {msg("doCancel")}
                    </Button>
                )}
            </form>
        </Template>
    );
}
