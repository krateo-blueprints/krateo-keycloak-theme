import assert from "node:assert/strict";
import { test } from "node:test";

import { customTranslations, type Translations } from "./lib/i18n-source";

// Keycloak words a locked account's refusal like a wrong code on purpose, so that nobody can tell an account is locked.
// The theme overrides that text, so the three keys must stay identical, in every language the theme has texts for (the page test checks the
// locked account's page too).
const translations = customTranslations();
const KEYS = ["invalidTotpMessage", "accountTemporarilyDisabledMessageTotp", "accountPermanentlyDisabledMessageTotp"] as const;

/** The text each key is set to in a language. A key that is not set is absent. */
function texts(all: Translations, language: string): Map<string, string> {
    const out = new Map<string, string>();
    for (const key of KEYS) {
        const text = all[language]?.[key];
        if (text !== undefined) out.set(key, text);
    }
    return out;
}

const WORDS: Record<string, RegExp[]> = {
    en: [/Each code works only once/, /up to 30 seconds/],
    it: [/Ogni codice funziona una sola volta/, /fino a 30 secondi/]
};

test("the theme has the languages these checks know the words of", () => {
    assert.deepEqual(Object.keys(translations).sort(), Object.keys(WORDS).sort(), "a new language needs its words here too");
});

for (const language of Object.keys(WORDS)) {
    test(`${language}: the wrong-code message and both locked-account messages are the same text`, () => {
        const found = texts(translations, language);
        assert.deepEqual([...found.keys()], [...KEYS], "every key is set (a missing one would fall back to Keycloak's own, different text)");
        const distinct = new Set(found.values());
        assert.equal(distinct.size, 1, `the three texts differ: ${JSON.stringify([...found])}`);
        const [text] = [...distinct];
        for (const words of WORDS[language]!) assert.match(text!, words);
    });
}

test("the Italian text is not the English one (control: the languages are told apart)", () => {
    assert.notEqual(texts(translations, "it").get("invalidTotpMessage"), texts(translations, "en").get("invalidTotpMessage"));
});

test("control: the check detects a text that differs and a key that is missing, in any language", () => {
    for (const language of Object.keys(WORDS)) {
        const differing = structuredClone(translations);
        differing[language]!.accountTemporarilyDisabledMessageTotp = "Your account is locked";
        assert.equal(new Set(texts(differing, language).values()).size, 2);
        const missing = structuredClone(translations);
        delete missing[language]!.accountPermanentlyDisabledMessageTotp;
        assert.equal(texts(missing, language).size, 2);
    }
});
