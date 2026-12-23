import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The sentence on the error page of a first sign-in through a provider that cannot be completed: it is the theme's own, a literal without
// placeholders (Keycloak would fill them in), and it says what to do next.
const source = readFileSync("src/login/i18n.ts", "utf8");
const sentence = (src: string) => /^\s*federatedIdentityExistsMessage:\s*"((?:[^"\\]|\\.)*)",\s*$/m.exec(src)?.[1];

test("the theme words a first sign-in that cannot be completed itself, without placeholders", () => {
    const text = sentence(source);
    assert.ok(text, "the key is set as one string literal");
    assert.doesNotMatch(text, /[{}']/);
    assert.match(text, /administrator/);
});

test("control: a missing key and a placeholder are both seen", () => {
    assert.equal(sentence(source.replace(/^\s*federatedIdentityExistsMessage:.*$/m, "")), undefined);
    assert.match(sentence(source.replace(/(federatedIdentityExistsMessage: )".*"/, '$1"The {0}"'))!, /[{}]/);
});
