import { useState } from "react";
import type { JSX } from "keycloakify/tools/JSX";
import type { LazyOrNot } from "keycloakify/tools/LazyOrNot";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import type { UserProfileFormFieldsProps } from "keycloakify/login/UserProfileFormFieldsProps";
import type { PageProps } from "keycloakify/login/pages/PageProps";

import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";
import { profileClasses } from "../ui/profileClasses";
import { SubmitButton } from "../ui/fields";

type Props = PageProps<Extract<KcContext, { pageId: "idp-review-user-profile.ftl" }>, I18n> & {
    UserProfileFormFields: LazyOrNot<(props: UserProfileFormFieldsProps) => JSX.Element>;
    doMakeUserConfirmPassword: boolean;
};

/** idp-review-user-profile.ftl: the first sign-in through another sign-in system. The details that system gave, to check and complete. */
export default function IdpReviewUserProfile(props: Props) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes, UserProfileFormFields, doMakeUserConfirmPassword } = props;
    const { url, messagesPerField } = kcContext;
    const { msg, msgStr } = i18n;
    const { kcClsx } = getKcClsx({ doUseDefaultCss: false, classes: profileClasses });
    const [submittable, setSubmittable] = useState(false);

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            displayMessage={messagesPerField.exists("global")}
            displayRequiredFields
            headerNode={msg("loginIdpReviewProfileTitle")}
        >
            <form className="krateo-form krateo-profile" id="kc-idp-review-profile-form" action={url.loginAction} method="post">
                <UserProfileFormFields
                    kcContext={kcContext}
                    i18n={i18n}
                    kcClsx={kcClsx}
                    onIsFormSubmittableValueChange={setSubmittable}
                    doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                />
                <SubmitButton id="kc-profile-continue" label={msgStr("krateoProfileContinue")} disabled={!submittable} />
            </form>
        </Template>
    );
}
