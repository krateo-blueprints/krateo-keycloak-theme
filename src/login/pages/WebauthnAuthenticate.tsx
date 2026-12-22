import type { PageProps } from "keycloakify/login/pages/PageProps";
import { useScript } from "keycloakify/login/pages/WebauthnAuthenticate.useScript";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { ActionButton } from "../ui/fields";

/** webauthn-authenticate.ftl: sign in with a security key. The person's keys are listed as plain rows; Keycloak's script runs the ceremony from the button. */
export default function WebauthnAuthenticate(props: PageProps<Extract<KcContext, { pageId: "webauthn-authenticate.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { url, authenticators, shouldDisplayAuthenticators } = kcContext;
    const { msg, msgStr, advancedMsg } = i18n;
    const authButtonId = "authenticateWebAuthnButton";

    useScript({ authButtonId, kcContext, i18n });

    return (
        <Template kcContext={kcContext} i18n={i18n} doUseDefaultCss={doUseDefaultCss} classes={classes} headerNode={msg("webauthn-login-title")}>
            <div id="kc-form-webauthn">
                <form id="webauth" action={url.loginAction} method="post">
                    <input type="hidden" id="clientDataJSON" name="clientDataJSON" />
                    <input type="hidden" id="authenticatorData" name="authenticatorData" />
                    <input type="hidden" id="signature" name="signature" />
                    <input type="hidden" id="credentialId" name="credentialId" />
                    <input type="hidden" id="userHandle" name="userHandle" />
                    <input type="hidden" id="error" name="error" />
                </form>
                {authenticators !== undefined && (
                    <form id="authn_select">
                        {authenticators.authenticators.map(authenticator => (
                            <input key={authenticator.credentialId} type="hidden" name="authn_use_chk" readOnly value={authenticator.credentialId} />
                        ))}
                    </form>
                )}
                <p className="krateo-text krateo-text--secondary">{msg("krateoKeyHintAuthenticate")}</p>
                {authenticators !== undefined && shouldDisplayAuthenticators && (
                    <ul className="krateo-keys" data-krateo="key-list">
                        {authenticators.authenticators.map((authenticator, i) => {
                            const transports = (authenticator.transports.displayNameProperties ?? []).map(property => msgStr(property as never));
                            return (
                                <li key={authenticator.credentialId} id={`kc-webauthn-authenticator-item-${i}`}>
                                    <span className="krateo-key-name" id={`kc-webauthn-authenticator-label-${i}`}>
                                        {advancedMsg(authenticator.label)}
                                    </span>
                                    <span className="krateo-key-meta">
                                        {transports.join(", ")}
                                        {transports.length > 0 && " · "}
                                        {msg("webauthn-createdAt-label")}: {authenticator.createdAt}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}
                <ActionButton id={authButtonId} label={msgStr("webauthn-doAuthenticate")} />
            </div>
        </Template>
    );
}
