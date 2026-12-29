import assert from "node:assert/strict";
import { test } from "node:test";

import { customTranslations, keycloakifyDefaults, sourceFiles, textProblems, usedKeys } from "./lib/i18n-source";

// The languages the realm may offer this theme's pages in are the ones it has texts for; a key a page uses that has no text of its own in one of
// them shows the English words (or the bare key) there. The list of keys is not kept by hand: it is read from the pages' source, so a page that
// starts using a key is checked the moment it does.
const languages = ["en", "it"];
const custom = customTranslations();
const defaults = Object.fromEntries(languages.map(l => [l, keycloakifyDefaults(l)]));
const texts = Object.fromEntries(languages.map(l => [l, { ...defaults[l], ...custom[l] }]));

// The same words in both languages on purpose: the field names (and the ways to sign in named after them), which are the same word in Italian, and the
// names of how a key connects.
const sameAsEnglish = new Set([
    "email",
    "password",
    "username",
    "password-display-name",
    "auth-username-form-display-name",
    "usb",
    "nfc",
    "bluetooth"
]);

const known = new Set(languages.flatMap(l => Object.keys(texts[l]!)));
const files = sourceFiles("src/login");
const fromPages = usedKeys(files, known);

// Keys no page writes out as a literal, so the scan cannot see them. Each is a family Keycloak fills in at run time:
//  - requiredAction.<alias>: the page asks for the label of each action in a link (the friendly ones are in actionsCopy.ts, the rest come from here)
//  - <name>-display-name, <name>-help-text: the ways the page "Try another way" and the selection list offer, named by the server
//  - the names of the transports of a security key (usb, nfc, bluetooth, internal, unknown): WebauthnAuthenticate.tsx reads them from the server
const dynamic = new Set<string>([
    ...[...known].filter(key => key.startsWith("requiredAction.") || /-display-name$|-help-text$/.test(key)),
    "usb",
    "nfc",
    "bluetooth",
    "internal",
    "unknown"
]);
const keys = new Set([...fromPages, ...dynamic]);

test("login: Keycloakify's default texts were found in every language", () => {
    for (const language of languages) {
        const count = Object.keys(defaults[language]!).length;
        assert.ok(count > 250, `only ${count} default texts were read for ${language}: the file was not read as it is written`);
    }
});

test("login: the scan finds the keys the pages use", () => {
    assert.ok(fromPages.size > 60, `only ${fromPages.size} keys were found in src/login`);
    for (const key of ["doLogIn", "doForgotPassword", "showPassword", "hidePassword", "logoutOtherSessions", "emailInstructionUsername"]) {
        assert.ok(fromPages.has(key), `${key} is used by a page and the scan did not find it`);
    }
});

test("login: every key a page uses has its own text in every language", () => {
    for (const language of languages) {
        assert.deepEqual(textProblems(keys, texts[language]!, texts.en!, language === "en" ? keys : sameAsEnglish), [], `language ${language}`);
    }
});

test("login: the check turns red for a key without a text of its own", () => {
    const withoutOne = { ...texts.it! };
    delete withoutOne.showPassword;
    assert.deepEqual(textProblems(keys, withoutOne, texts.en!, sameAsEnglish), ["showPassword: no text"]);
    const asEnglish = { ...texts.it!, hidePassword: texts.en!.hidePassword! };
    assert.deepEqual(textProblems(keys, asEnglish, texts.en!, sameAsEnglish), ["hidePassword: the same words as English"]);
    assert.deepEqual(textProblems(keys, { ...texts.it!, internal: "  " }, texts.en!, sameAsEnglish), ["internal: no text"]);
});

test("login: the keys of the families Keycloak fills in are in the list", () => {
    const families = [
        "requiredAction.CONFIGURE_RECOVERY_AUTHN_CODES",
        "requiredAction.webauthn-register-passwordless",
        "otp-display-name",
        "webauthn-display-name",
        "internal"
    ];
    for (const key of families) {
        assert.ok(keys.has(key), key);
    }
});
