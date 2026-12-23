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
            krateoExpiredTitle: "This page has expired",
            krateoExpiredBody: "Your sign-in took too long or you went back.",
            krateoExpiredRestart: "Start again",
            krateoExpiredContinue: "Continue sign-in",
            // A sign-in page left open while the sign-in went on elsewhere (a new password set from the mail in another tab, for example), or cookies
            // switched off: Keycloak cannot tell the two apart. The page shows it under krateoExpiredTitle (Error.tsx).
            cookieNotFoundMessage:
                "You may have signed in or chosen a new password in another tab. Nothing is wrong with your password. Start again from the application. If this keeps happening, allow cookies for this site.",
            // People who arrive from their own sign-in system, and the profile form (keys are Keycloak's where the text is only reworded).
            loginProfileTitle: "Update your details",
            loginIdpReviewProfileTitle: "Check your details",
            updateProfileMessage: "Please check your details to continue.",
            confirmLinkIdpTitle: "You already have an account",
            confirmLinkIdpContinue: "Add {0} to my account",
            confirmLinkIdpReviewProfile: "Review my details",
            linkIdpMessage: "Confirm your email address to add {0} to your account.",
            // The error page of a first sign-in through a sign-in system that cannot be completed: one sentence, and what to do next.
            federatedIdentityExistsMessage: "This sign-in could not be completed. Please ask your administrator for help.",
            krateoProfileContinue: "Continue",
            krateoLinkBody: "An account with these details already exists. You can add {0} to it, or review your details first.",
            krateoLinkEmailTitle: "Check your email",
            krateoLinkEmailBody: "We sent an email to confirm that {1} on {0} is yours, so it can be added to your {2} account.",
            krateoLinkEmailHelp:
                "Open the link in the email. If it did not arrive, or you already confirmed it in another browser, use the button below.",
            krateoLinkEmailContinue: "Continue",
            // Keycloak asks again for the password, a code or a key after a while: one sentence that is true for all of them.
            reauthenticate: "Please confirm it’s you to continue.",
            krateoSigningInAs: "Signing in as {0}.",
            krateoNotYou: "Not you?",
            krateoOtpStep: "Step 2 of 2",
            krateoOtpTitle: "Additional verification required",
            krateoOtpBody: "Enter the 6-digit code from your authenticator app to continue.",
            krateoOtpLabel: "One-time code",
            krateoOtpVerify: "Verify",
            // A refused one-time code: the sign-in and step-up code page and the authenticator set-up page. Keycloak words a locked account
            // with the same text on purpose, so that nobody can tell an account is locked: all three keys MUST stay identical
            // (test/totp-message.test.ts, and the locked-account case in e2e/theme.spec.ts).
            // (Keycloakify reads these as string literals to write the theme's server-side messages: no constant, no template.)
            invalidTotpMessage: "That code didn't work. Each code works only once, so wait for the next one. It can take up to 30 seconds.",
            accountTemporarilyDisabledMessageTotp:
                "That code didn't work. Each code works only once, so wait for the next one. It can take up to 30 seconds.",
            accountPermanentlyDisabledMessageTotp:
                "That code didn't work. Each code works only once, so wait for the next one. It can take up to 30 seconds.",
            // The second-factor pages, in one vocabulary: "authenticator app", "security key" ("security key or passkey" once, on the choice page), "code".
            // Plain next steps on every error: try again, another way, ask an administrator. No apostrophes: Keycloak reads these as message formats.
            configureTotpMessage: "Your account needs a second step at sign-in. Set up an authenticator app now.",
            missingTotpMessage: "Please enter the code from your authenticator app.",
            missingTotpDeviceNameMessage: "Please give the authenticator a name.",
            "error-reset-otp-missing-id": "Please choose an authenticator app.",
            "requiredAction.CONFIGURE_TOTP": "Set up an authenticator app",
            "otp-display-name": "Authenticator app",
            "otp-help-text": "Enter the code from your authenticator app.",
            "otp-reset-description": "Which authenticator app should be removed?",
            "webauthn-display-name": "Security key or passkey",
            "webauthn-help-text": "Sign in with a key connected to this device, or one saved in your phone or browser.",
            "webauthn-passwordless-display-name": "Security key or passkey",
            "webauthn-passwordless-help-text": "Sign in with a key connected to this device, or one saved in your phone or browser.",
            "webauthn-login-title": "Use your security key",
            "webauthn-registration-title": "Register a security key",
            "webauthn-available-authenticators": "Your security keys",
            "webauthn-createdAt-label": "Added",
            "webauthn-doAuthenticate": "Use security key",
            doRegisterSecurityKey: "Register security key",
            "webauthn-unsupported-browser-text": "This browser cannot use security keys. Try another browser, or ask an administrator.",
            "webauthn-registration-init-label": "Security key",
            "webauthn-registration-init-label-prompt": "Give this security key a name, so you can tell your keys apart",
            "webauthn-error-title": "Security key problem",
            "webauthn-error-registration": "The security key could not be registered. Try again, or ask an administrator.",
            "webauthn-error-api-get":
                "Signing in with the security key did not work. Try again, use another way if one is offered, or ask an administrator.",
            "webauthn-error-different-user": "This security key belongs to another account. Use the key for this account, or restart sign-in.",
            "webauthn-error-auth-verification":
                "The security key could not be verified. Try again, use another way if one is offered, or ask an administrator.",
            "webauthn-error-register-verification": "The new security key could not be verified. Try again, or ask an administrator.",
            "webauthn-error-user-not-found": "No account matches this security key. Use another way if one is offered, or ask an administrator.",
            "webauthn-error-api-not-allowed":
                "That did not work: the request was cancelled or timed out, or no matching security key was found. Check that your key is connected, then try again. With no key at hand, use another way if one is offered, or ask an administrator.",
            "webauthn-error-api-invalid-state": "This security key is already registered. Use a different key, or ask an administrator.",
            "webauthn-error-api-security":
                "The browser refused the request for security reasons. Check that you are on the right site, then try again, or ask an administrator.",
            "webauthn-error-duplicated-device": "A security key with this name already exists. Choose another name.",
            "webauthn-error-user-not-present": "Touch your security key when it asks, then try again.",
            "webauthn-error-user-not-verified": "Your security key needs your PIN or fingerprint. Try again and confirm it on the key.",
            "webauthn-error-bad-origin": "The security key could not be verified. Try again, or ask an administrator.",
            "webauthn-error-bad-rpid": "The security key could not be verified. Try again, or ask an administrator.",
            "webauthn-error-bad-challenge": "The security key request expired. Try again.",
            "webauthn-error-bad-signature": "The security key could not be verified. Try again, or ask an administrator.",
            "passkey-login-title": "Use your security key",
            "passkey-available-authenticators": "Your security keys",
            "passkey-unsupported-browser-text": "This browser cannot use security keys or passkeys. Try another browser, or ask an administrator.",
            "passkey-doAuthenticate": "Use security key",
            "passkey-createdAt-label": "Added",
            "passkey-autofill-select": "Select a security key or passkey",
            doTryAnotherWay: "Try another way",
            loginChooseAuthenticator: "Choose how to verify",
            deleteCredentialTitle: "Remove {0}",
            deleteCredentialMessage: "Do you want to remove {0}? You will no longer be able to use it to sign in.",
            doConfirmDelete: "Remove",
            krateoOtpLost: "Lost your authenticator app? Use another way, or ask an administrator to reset it.",
            krateoOtpLostNoOther: "Lost your authenticator app? Ask an administrator to reset it.",
            krateoKeyHintAuthenticate:
                "Connect your security key and touch it when it asks. No key at hand? Use another way if one is offered, or ask an administrator.",
            krateoKeyHintRegister:
                "Connect your security key, press Register, then touch the key when it asks. If you cannot do this now, ask an administrator.",
            krateoTotpTitle: "Set up your authenticator app",
            krateoTotpStep1: "Install an authenticator app on your phone, such as {0}.",
            krateoTotpStep2: "Scan this QR code with the app.",
            krateoTotpStep3: "Enter the 6-digit code the app shows.",
            krateoTotpCannotScan: "Can’t scan? Enter this key",
            krateoTotpKeyIntro: "In the app, choose to add an account with a setup key, and type this key.",
            krateoTotpCode: "6-digit code",
            krateoTotpNameOptional: "Name for this device (optional)",
            krateoTotpName: "Name for this device",
            krateoTotpFinish: "Finish set-up",
            krateoCopy: "Copy",
            krateoCopied: "Copied",
            krateoOtpCancel: "Cancel and close this window",
            krateoOtpBack: "Back to {0}",
            krateoOtpBackPlain: "Back",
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
