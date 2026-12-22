import { i18nBuilder } from "keycloakify/login";
import type { ThemeName } from "../kc.gen";

/** @see https://docs.keycloakify.dev/features/i18n */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- ofTypeI18n is used only as a type (typeof ofTypeI18n)
const { useI18n, ofTypeI18n } = i18nBuilder
    .withThemeName<ThemeName>()
    .withCustomTranslations({
        en: {
            // The portal's own wording for what Keycloak words a little differently.
            doLogIn: "Sign in",
            doLogout: "Log out",
            doForgotPassword: "Forgot password?",
            passwordNew: "New password",
            proceedWithAction: "Continue",
            krateoActionsTitle: "Finish setting up your account",
            krateoActionsAnd: "and",
            krateoActionVerifyEmail: "verify your email",
            krateoActionUpdatePassword: "choose a password",
            krateoActionConfigureTotp: "set up your authenticator app",
            krateoActionUpdateProfile: "complete your profile",
            krateoInfoContinue: "Continue to sign in",
            krateoToProduct: "to Krateo PlatformOps",
            krateoOtpStep: "Step 2 of 2",
            krateoOtpTitle: "Additional verification required",
            krateoOtpBody: "Enter the 6-digit code from your authenticator app to continue.",
            krateoOtpLabel: "One-time code",
            krateoOtpVerify: "Verify",
            krateoOtpLost: "Lost your authenticator? Ask a platform admin to reset it.",
            // A refused one-time code: the sign-in and step-up code page and the authenticator set-up page. Keycloak words a locked account
            // with the same text on purpose, so that nobody can tell an account is locked: all three keys MUST stay identical
            // (test/totp-message.test.ts, and the locked-account case in e2e/theme.spec.ts).
            // (Keycloakify reads these as string literals to write the theme's server-side messages: no constant, no template.)
            invalidTotpMessage: "That code didn't work. Each code works only once, so wait for the next one. It can take up to 30 seconds.",
            accountTemporarilyDisabledMessageTotp:
                "That code didn't work. Each code works only once, so wait for the next one. It can take up to 30 seconds.",
            accountPermanentlyDisabledMessageTotp:
                "That code didn't work. Each code works only once, so wait for the next one. It can take up to 30 seconds.",
            krateoOtpCancel: "Cancel and close this window",
            krateoPasswordRulesLength: "At least {0} characters",
            krateoPasswordRulesMaxLength: "At most {0} characters",
            krateoPasswordRulesDigits: "Digits: at least {0}",
            krateoPasswordRulesLowerCase: "Lowercase letters: at least {0}",
            krateoPasswordRulesUpperCase: "Uppercase letters: at least {0}",
            krateoPasswordRulesSpecialChars: "Special characters: at least {0}",
            krateoPasswordRulesNotUsername: "Must not be your username",
            krateoPasswordRulesNotEmail: "Must not be your email address",
            krateoSetPasswordTitle: "Set your password",
            krateoSetPasswordSubmit: "Set password and continue",
            krateoLogoutTitle: "Log out",
            krateoLogoutQuestion: "Do you want to log out?",
            krateoLogoutBack: "Back to Krateo"
        }
    })
    .build();

type I18n = typeof ofTypeI18n;

export { useI18n, type I18n };
