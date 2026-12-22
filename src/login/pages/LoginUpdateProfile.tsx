import { useState } from "react";
import type { JSX } from "keycloakify/tools/JSX";
import type { LazyOrNot } from "keycloakify/tools/LazyOrNot";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import type { UserProfileFormFieldsProps } from "keycloakify/login/UserProfileFormFieldsProps";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { profileClasses } from "../ui/profileClasses";
import { SecondaryButton, SubmitButton } from "../ui/fields";

type Props = PageProps<Extract<KcContext, { pageId: "login-update-profile.ftl" }>, I18n> & {
    UserProfileFormFields: LazyOrNot<(props: UserProfileFormFieldsProps) => JSX.Element>;
    doMakeUserConfirmPassword: boolean;
};

/** login-update-profile.ftl: the realm's user profile as a form (the UPDATE_PROFILE required action). Continue is primary; Cancel only where Keycloak offers it. */
export default function LoginUpdateProfile(props: Props) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes, UserProfileFormFields, doMakeUserConfirmPassword } = props;
    const { messagesPerField, url, isAppInitiatedAction } = kcContext;
    const { msg, msgStr } = i18n;
    const { kcClsx } = getKcClsx({ doUseDefaultCss: false, classes: profileClasses });
    const [submittable, setSubmittable] = useState(false);

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayRequiredFields
            headerNode={msg("loginProfileTitle")}
            displayMessage={messagesPerField.exists("global")}
        >
            <form className="krateo-form krateo-profile" id="kc-update-profile-form" action={url.loginAction} method="post">
                <UserProfileFormFields
                    kcContext={kcContext}
                    i18n={i18n}
                    kcClsx={kcClsx}
                    onIsFormSubmittableValueChange={setSubmittable}
                    doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                />
                <SubmitButton id="kc-profile-continue" label={msgStr("krateoProfileContinue")} disabled={!submittable} />
                {isAppInitiatedAction && <SecondaryButton name="cancel-aia" value="true" label={msgStr("doCancel")} />}
            </form>
        </Template>
    );
}
