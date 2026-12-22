import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { DangerButton, SecondaryButton } from "../ui/fields";

/** delete-credential.ftl: asks before a factor is removed. Remove (danger) first, Cancel under it. */
export default function DeleteCredential(props: PageProps<Extract<KcContext, { pageId: "delete-credential.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;
    const { msg, msgStr } = i18n;
    const { url, credentialLabel } = kcContext;

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={false}
            headerNode={msg("deleteCredentialTitle", credentialLabel)}
        >
            <p className="krateo-text" id="kc-delete-text">
                {msg("deleteCredentialMessage", credentialLabel)}
            </p>
            <form className="krateo-form" action={url.loginAction} method="post">
                <DangerButton id="kc-accept" name="accept" label={msgStr("doConfirmDelete")} />
                <SecondaryButton id="kc-decline" name="cancel-aia" value="true" label={msgStr("doCancel")} />
            </form>
        </Template>
    );
}
