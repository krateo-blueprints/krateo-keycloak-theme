import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The sentence on the error page of a first sign-in through a provider that cannot be completed: it is the theme's own, a literal without
// placeholders (Keycloak would fill them in), and it says what to do next. One per language, English first.
const source = readFileSync("src/login/i18n.ts", "utf8");
const sentences = (src: string) =>
    [...src.matchAll(/^\s*federatedIdentityExistsMessage:\s*"((?:[^"\\]|\\.)*)",\s*$/gm)].map(m => m[1]);

test("the theme words a first sign-in that cannot be completed itself, without placeholders, in each language", () => {
    const texts = sentences(source);
    assert.equal(texts.length, 2, "the key is set as one string literal per language");
    for (const text of texts) assert.doesNotMatch(text, /[{}']/);
    assert.match(texts[0], /administrator/);
    assert.match(texts[1], /amministratore/);
});

test("control: a missing key and a placeholder are both seen", () => {
    assert.equal(sentences(source.replace(/^\s*federatedIdentityExistsMessage:.*$/gm, "")).length, 0);
    assert.equal(sentences(source.replace(/^\s*federatedIdentityExistsMessage:.*$/m, "")).length, 1);
    assert.match(sentences(source.replace(/(federatedIdentityExistsMessage: )".*"/, '$1"The {0}"'))[0], /[{}]/);
});
