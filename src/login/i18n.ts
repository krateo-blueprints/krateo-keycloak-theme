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
            // Keycloak's own text is "Back to Login": the portal says "sign in". The entity is how Keycloak writes the quote mark.
            backToLogin: "&laquo; Back to sign in",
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
            krateoLogoutBack: "Back to Krateo",
            logoutOtherSessions: "Sign out from other devices",
            emailInstructionUsername: "Enter your username and we will send you instructions on how to create a new password.",
            showPassword: "Show password",
            hidePassword: "Hide password",
            usb: "USB",
            nfc: "NFC",
            bluetooth: "Bluetooth",
            internal: "Internal",
            unknown: "Unknown",
            "requiredAction.CONFIGURE_RECOVERY_AUTHN_CODES": "Generate Recovery Codes",
            "requiredAction.webauthn-register-passwordless": "Register a passkey"
        },
        it: {
            // Italian, in the portal's words ("Accedi", "a Krateo PlatformOps") and its form: "tu", or the impersonal imperative.
            // The apostrophe is always the typographic one (’, U+2019), never the ASCII one: Keycloak reads these texts as message formats,
            // where a lone ' swallows what follows it (test/i18n-languages.test.ts refuses the ASCII one).
            // The same keys as `en`, one for one (the same test): a key missing here would show a different text, or none.
            doLogIn: "Accedi",
            doLogout: "Esci",
            doForgotPassword: "Password dimenticata?",
            passwordNew: "Nuova password",
            proceedWithAction: "Continua",
            backToLogin: "&laquo; Torna all’accesso",
            krateoActionsTitle: "Completa la configurazione del tuo account",
            krateoActionsAnd: "e",
            krateoActionVerifyEmail: "verifica la tua email",
            krateoActionUpdatePassword: "scegli una password",
            krateoActionConfigureTotp: "configura la tua app di autenticazione",
            krateoActionUpdateProfile: "completa il tuo profilo",
            krateoInfoContinue: "Continua con l’accesso",
            krateoToProduct: "a Krateo PlatformOps",
            krateoExpiredTitle: "Questa pagina è scaduta",
            krateoExpiredBody: "L’accesso ha richiesto troppo tempo oppure hai usato il tasto Indietro.",
            krateoExpiredRestart: "Ricomincia",
            krateoExpiredContinue: "Continua l’accesso",
            cookieNotFoundMessage:
                "Forse hai già effettuato l’accesso o scelto una nuova password in un’altra scheda. La tua password non ha alcun problema. Ricomincia dall’applicazione. Se succede ancora, consenti i cookie per questo sito.",
            loginProfileTitle: "Aggiorna i tuoi dati",
            loginIdpReviewProfileTitle: "Controlla i tuoi dati",
            updateProfileMessage: "Controlla i tuoi dati per continuare.",
            confirmLinkIdpTitle: "Hai già un account",
            confirmLinkIdpContinue: "Aggiungi {0} al mio account",
            confirmLinkIdpReviewProfile: "Rivedi i miei dati",
            linkIdpMessage: "Conferma il tuo indirizzo email per aggiungere {0} al tuo account.",
            federatedIdentityExistsMessage: "Non è stato possibile completare l’accesso. Chiedi aiuto al tuo amministratore.",
            krateoProfileContinue: "Continua",
            krateoLinkBody: "Esiste già un account con questi dati. Puoi aggiungere {0} a quell’account, oppure rivedere prima i tuoi dati.",
            krateoLinkEmailTitle: "Controlla la tua email",
            krateoLinkEmailBody:
                "Abbiamo inviato un’email per confermare che {1} su {0} ti appartiene, così potrà essere aggiunto al tuo account {2}.",
            krateoLinkEmailHelp: "Apri il link nell’email. Se non è arrivata, o hai già confermato in un altro browser, usa il pulsante qui sotto.",
            krateoLinkEmailContinue: "Continua",
            reauthenticate: "Conferma di essere tu per continuare.",
            krateoSigningInAs: "Accesso come {0}.",
            krateoNotYou: "Non sei tu?",
            krateoOtpStep: "Passaggio 2 di 2",
            krateoOtpTitle: "Verifica aggiuntiva richiesta",
            krateoOtpBody: "Inserisci il codice a 6 cifre della tua app di autenticazione per continuare.",
            krateoOtpLabel: "Codice monouso",
            krateoOtpVerify: "Verifica",
            // The same three texts, word for word, as in English (test/totp-message.test.ts): a locked account must not be told apart.
            // After the first sentence the wording is the portal's own (app.auth.second-factor.refused-code-once).
            invalidTotpMessage:
                "Il codice non ha funzionato. Ogni codice funziona una sola volta, quindi attendi il successivo: può volerci fino a 30 secondi.",
            accountTemporarilyDisabledMessageTotp:
                "Il codice non ha funzionato. Ogni codice funziona una sola volta, quindi attendi il successivo: può volerci fino a 30 secondi.",
            accountPermanentlyDisabledMessageTotp:
                "Il codice non ha funzionato. Ogni codice funziona una sola volta, quindi attendi il successivo: può volerci fino a 30 secondi.",
            configureTotpMessage: "Il tuo account richiede un secondo passaggio all’accesso. Configura ora un’app di autenticazione.",
            missingTotpMessage: "Inserisci il codice della tua app di autenticazione.",
            missingTotpDeviceNameMessage: "Dai un nome all’app di autenticazione.",
            "error-reset-otp-missing-id": "Scegli un’app di autenticazione.",
            "requiredAction.CONFIGURE_TOTP": "Configura un’app di autenticazione",
            "otp-display-name": "App di autenticazione",
            "otp-help-text": "Inserisci il codice della tua app di autenticazione.",
            "otp-reset-description": "Quale app di autenticazione vuoi rimuovere?",
            "webauthn-display-name": "Chiave di sicurezza o passkey",
            "webauthn-help-text": "Accedi con una chiave collegata a questo dispositivo, oppure salvata nel telefono o nel browser.",
            "webauthn-passwordless-display-name": "Chiave di sicurezza o passkey",
            "webauthn-passwordless-help-text": "Accedi con una chiave collegata a questo dispositivo, oppure salvata nel telefono o nel browser.",
            "webauthn-login-title": "Usa la tua chiave di sicurezza",
            "webauthn-registration-title": "Registra una chiave di sicurezza",
            "webauthn-available-authenticators": "Le tue chiavi di sicurezza",
            "webauthn-createdAt-label": "Aggiunta",
            "webauthn-doAuthenticate": "Usa la chiave di sicurezza",
            doRegisterSecurityKey: "Registra la chiave di sicurezza",
            "webauthn-unsupported-browser-text":
                "Questo browser non può usare le chiavi di sicurezza. Prova con un altro browser, oppure chiedi a un amministratore.",
            "webauthn-registration-init-label": "Chiave di sicurezza",
            "webauthn-registration-init-label-prompt": "Dai un nome a questa chiave di sicurezza, per distinguere le tue chiavi",
            "webauthn-error-title": "Problema con la chiave di sicurezza",
            "webauthn-error-registration": "Non è stato possibile registrare la chiave di sicurezza. Riprova, oppure chiedi a un amministratore.",
            "webauthn-error-api-get":
                "L’accesso con la chiave di sicurezza non è riuscito. Riprova, usa un altro metodo se disponibile, oppure chiedi a un amministratore.",
            "webauthn-error-different-user":
                "Questa chiave di sicurezza appartiene a un altro account. Usa la chiave di questo account, oppure ricomincia l’accesso.",
            "webauthn-error-auth-verification":
                "Non è stato possibile verificare la chiave di sicurezza. Riprova, usa un altro metodo se disponibile, oppure chiedi a un amministratore.",
            "webauthn-error-register-verification":
                "Non è stato possibile verificare la nuova chiave di sicurezza. Riprova, oppure chiedi a un amministratore.",
            "webauthn-error-user-not-found":
                "Nessun account corrisponde a questa chiave di sicurezza. Usa un altro metodo se disponibile, oppure chiedi a un amministratore.",
            "webauthn-error-api-not-allowed":
                "Non ha funzionato: la richiesta è stata annullata o è scaduta, oppure non è stata trovata nessuna chiave di sicurezza corrispondente. Controlla che la chiave sia collegata, poi riprova. Se non hai una chiave a portata di mano, usa un altro metodo se disponibile, oppure chiedi a un amministratore.",
            "webauthn-error-api-invalid-state":
                "Questa chiave di sicurezza è già registrata. Usa un’altra chiave, oppure chiedi a un amministratore.",
            "webauthn-error-api-security":
                "Il browser ha rifiutato la richiesta per motivi di sicurezza. Controlla di essere sul sito giusto, poi riprova, oppure chiedi a un amministratore.",
            "webauthn-error-duplicated-device": "Esiste già una chiave di sicurezza con questo nome. Scegli un altro nome.",
            "webauthn-error-user-not-present": "Tocca la chiave di sicurezza quando richiesto, poi riprova.",
            "webauthn-error-user-not-verified": "La chiave di sicurezza richiede il tuo PIN o la tua impronta. Riprova e conferma sulla chiave.",
            "webauthn-error-bad-origin": "Non è stato possibile verificare la chiave di sicurezza. Riprova, oppure chiedi a un amministratore.",
            "webauthn-error-bad-rpid": "Non è stato possibile verificare la chiave di sicurezza. Riprova, oppure chiedi a un amministratore.",
            "webauthn-error-bad-challenge": "La richiesta alla chiave di sicurezza è scaduta. Riprova.",
            "webauthn-error-bad-signature": "Non è stato possibile verificare la chiave di sicurezza. Riprova, oppure chiedi a un amministratore.",
            "passkey-login-title": "Usa la tua chiave di sicurezza",
            "passkey-available-authenticators": "Le tue chiavi di sicurezza",
            "passkey-unsupported-browser-text":
                "Questo browser non può usare chiavi di sicurezza o passkey. Prova con un altro browser, oppure chiedi a un amministratore.",
            "passkey-doAuthenticate": "Usa la chiave di sicurezza",
            "passkey-createdAt-label": "Aggiunta",
            "passkey-autofill-select": "Seleziona una chiave di sicurezza o una passkey",
            doTryAnotherWay: "Prova un altro metodo",
            loginChooseAuthenticator: "Scegli come verificare",
            deleteCredentialTitle: "Rimuovi {0}",
            deleteCredentialMessage: "Vuoi rimuovere {0}? Non potrai più usare questo metodo per accedere.",
            doConfirmDelete: "Rimuovi",
            krateoOtpLost: "Hai perso la tua app di autenticazione? Usa un altro metodo, oppure chiedi a un amministratore di reimpostarla.",
            krateoOtpLostNoOther: "Hai perso la tua app di autenticazione? Chiedi a un amministratore di reimpostarla.",
            krateoKeyHintAuthenticate:
                "Collega la chiave di sicurezza e toccala quando richiesto. Non hai una chiave a portata di mano? Usa un altro metodo se disponibile, oppure chiedi a un amministratore.",
            krateoKeyHintRegister:
                "Collega la chiave di sicurezza, premi Registra, poi tocca la chiave quando richiesto. Se ora non puoi farlo, chiedi a un amministratore.",
            krateoTotpTitle: "Configura la tua app di autenticazione",
            krateoTotpStep1: "Installa un’app di autenticazione sul telefono, come {0}.",
            krateoTotpStep2: "Inquadra questo codice QR con l’app.",
            krateoTotpStep3: "Inserisci il codice a 6 cifre mostrato dall’app.",
            krateoTotpCannotScan: "Non riesci a inquadrarlo? Inserisci questa chiave",
            krateoTotpKeyIntro: "Nell’app, scegli di aggiungere un account con una chiave di configurazione e digita questa chiave.",
            krateoTotpCode: "Codice a 6 cifre",
            krateoTotpNameOptional: "Nome per questo dispositivo (facoltativo)",
            krateoTotpName: "Nome per questo dispositivo",
            krateoTotpFinish: "Termina la configurazione",
            krateoCopy: "Copia",
            krateoCopied: "Copiato",
            krateoOtpCancel: "Annulla e chiudi questa finestra",
            krateoOtpBack: "Torna a {0}",
            krateoOtpBackPlain: "Indietro",
            krateoPasswordRulesLength: "Almeno {0} caratteri",
            krateoPasswordRulesMaxLength: "Al massimo {0} caratteri",
            krateoPasswordRulesDigits: "Cifre: almeno {0}",
            krateoPasswordRulesLowerCase: "Lettere minuscole: almeno {0}",
            krateoPasswordRulesUpperCase: "Lettere maiuscole: almeno {0}",
            krateoPasswordRulesSpecialChars: "Caratteri speciali: almeno {0}",
            krateoPasswordRulesNotUsername: "Non deve coincidere con il nome utente",
            krateoPasswordRulesNotEmail: "Non deve coincidere con il tuo indirizzo email",
            krateoSetPasswordTitle: "Imposta la tua password",
            krateoSetPasswordSubmit: "Imposta la password e continua",
            krateoLogoutTitle: "Esci",
            krateoLogoutQuestion: "Vuoi uscire?",
            krateoLogoutBack: "Torna a Krateo",
            logoutOtherSessions: "Esci dagli altri dispositivi",
            emailInstructionUsername: "Inserisci il tuo nome utente e ti invieremo le istruzioni per creare una nuova password.",
            showPassword: "Mostra password",
            hidePassword: "Nascondi password",
            usb: "USB",
            nfc: "NFC",
            bluetooth: "Bluetooth",
            internal: "Interno",
            unknown: "Sconosciuto",
            "requiredAction.CONFIGURE_RECOVERY_AUTHN_CODES": "Genera i codici di recupero",
            "requiredAction.webauthn-register-passwordless": "Registra una passkey"
        }
    })
    .build();

type I18n = typeof ofTypeI18n;

/**
 * The languages this theme has its own texts for (the keys of withCustomTranslations above; test/i18n-languages.test.ts keeps the two in step).
 * Any other language the realm lists shows Keycloak's own texts for Keycloak's keys and the English ones for this theme's.
 */
export const customLanguages: readonly string[] = ["en", "it"];

export { useI18n, type I18n };
