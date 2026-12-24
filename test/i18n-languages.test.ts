import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { customTranslations, keyDiff, placeholders, properties } from "./lib/i18n-source";

const translations = customTranslations();
const en = translations.en!;
const it = translations.it!;

// The languages the login theme has texts for are the keys of withCustomTranslations. A key missing in one of them shows a different text there (a
// Keycloak key falls back to Keycloak's own wording) or none at all (the key of this theme's own: the page throws), so every language has every key.
test("login: Italian has exactly the keys English has", () => {
    assert.ok(en && it, "both languages are present");
    assert.deepEqual(keyDiff(Object.keys(en), Object.keys(it)), { missing: [], extra: [] }, "keys that are in one language and not in the other");
    assert.ok(Object.keys(en).length > 100, "control: the keys were found");
});

test("login: every Italian text keeps the placeholders of its English text, and is not empty", () => {
    for (const [key, text] of Object.entries(it)) {
        assert.notEqual(text.trim(), "", `${key} is empty`);
        assert.equal(placeholders(text), placeholders(en[key]!), `${key}: the placeholders differ`);
    }
});

test("login: the languages exported for the pages are the languages that have texts", () => {
    const exported = /export const customLanguages: readonly string\[\] = \[([^\]]*)\];/.exec(readFileSync("src/login/i18n.ts", "utf8"));
    assert.ok(exported, "src/login/i18n.ts exports customLanguages");
    assert.deepEqual([...exported[1]!.matchAll(/"([^"]+)"/g)].map(m => m[1]).sort(), Object.keys(translations).sort());
});

// Keycloak reads a theme's messages as message formats: a lone ASCII apostrophe opens a quotation and swallows the text after it. Keycloakify doubles
// the ones it finds in the login texts, but the email files are written by hand and read as they are. Italian is full of apostrophes (l’, un’, dell’):
// every one of them is the typographic ’, which a message format leaves alone, in both places.
const ASCII_APOSTROPHE = /'/;

test("login: no Italian text holds an ASCII apostrophe", () => {
    const wrong = Object.entries(it).filter(([, text]) => ASCII_APOSTROPHE.test(text));
    assert.deepEqual(wrong, [], "use the typographic apostrophe (’)");
    assert.ok(
        Object.values(it).some(text => text.includes("’")),
        "control: the Italian texts do use ’"
    );
});

const emailDir = "email/messages";
const emailLanguages = readdirSync(emailDir)
    .map(f => /^messages_(.+)\.properties$/.exec(f)?.[1])
    .filter((l): l is string => l !== undefined)
    .sort();

/** Lines of a messages file whose value holds an apostrophe that is not doubled: what a message format would eat. */
function loneApostrophes(file: string): string[] {
    return [...properties(file)].filter(([, value]) => /(^|[^'])'([^']|$)/.test(value)).map(([key]) => key);
}

test("email: Italian has exactly the keys English has, with the same placeholders", () => {
    const enMail = properties(`${emailDir}/messages_en.properties`);
    const itMail = properties(`${emailDir}/messages_it.properties`);
    assert.deepEqual(keyDiff([...enMail.keys()], [...itMail.keys()]), { missing: [], extra: [] });
    for (const [key, text] of itMail) {
        assert.notEqual(text.trim(), "", `${key} is empty`);
        assert.equal(placeholders(text), placeholders(enMail.get(key)!), `${key}: the placeholders differ`);
    }
    assert.ok(enMail.size > 40, "control: the keys were found");
});

test("email: no message holds a lone apostrophe, and Italian holds none of the ASCII kind", () => {
    for (const language of emailLanguages) {
        assert.deepEqual(
            loneApostrophes(`${emailDir}/messages_${language}.properties`),
            [],
            `messages_${language}.properties: an apostrophe a message format would eat`
        );
    }
    const ascii = [...properties(`${emailDir}/messages_it.properties`)].filter(([, v]) => ASCII_APOSTROPHE.test(v)).map(([k]) => k);
    assert.deepEqual(ascii, [], "use the typographic apostrophe (’) in Italian");
});

test("email: the Italian file is valid UTF-8 and its apostrophes arrive as U+2019", () => {
    const bytes = readFileSync(`${emailDir}/messages_it.properties`);
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    assert.ok(!text.includes("\uFFFD"));
    assert.ok(text.includes("l\u2019"), "control: the typographic apostrophe is in the file");
});

test("email: theme.properties lists exactly the languages that have a messages file", () => {
    const line = /^locales=(.*)$/m.exec(readFileSync("email/theme.properties", "utf8"));
    assert.ok(line, "email/theme.properties has a locales line");
    assert.deepEqual(
        line[1]!
            .split(",")
            .map(l => l.trim())
            .sort(),
        emailLanguages
    );
});

test("control: the apostrophe checks see a wrong one", () => {
    assert.deepEqual(
        [
            ...new Map([
                ["a", "l'account"],
                ["b", "l''account"],
                ["c", "l’account"],
                ["d", "'"]
            ])
        ]
            .filter(([, v]) => /(^|[^'])'([^']|$)/.test(v))
            .map(([k]) => k),
        ["a", "d"]
    );
    assert.ok(ASCII_APOSTROPHE.test("dell'account") && !ASCII_APOSTROPHE.test("dell’account"));
});

test("control: a missing key, an extra key and a changed placeholder are seen", () => {
    assert.deepEqual(keyDiff(["a", "b"], ["b", "c"]), { missing: ["a"], extra: ["c"] });
    const parsed = customTranslations('x.withCustomTranslations({ en: { a: "one {0}", b: "two" }, it: { a: "uno" } }).build()');
    assert.deepEqual(keyDiff(Object.keys(parsed.en!), Object.keys(parsed.it!)), { missing: ["b"], extra: [] });
    assert.notEqual(placeholders(parsed.en!.a!), placeholders(parsed.it!.a!));
});
