import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Keycloak words a locked account's refusal like a wrong code on purpose, so that nobody can tell an account is locked.
// The theme overrides that text, so the three keys must stay identical (the page test checks the locked account's page too).
const source = readFileSync("src/login/i18n.ts", "utf8");
const KEYS = ["invalidTotpMessage", "accountTemporarilyDisabledMessageTotp", "accountPermanentlyDisabledMessageTotp"] as const;

/** The text each key is set to: a string literal, or the const it names. A key that is not set is absent. */
function texts(src: string): Map<string, string> {
    const consts = new Map<string, string>();
    for (const m of src.matchAll(/^const (\w+) = "((?:[^"\\]|\\.)*)";$/gm)) consts.set(m[1]!, m[2]!);
    const out = new Map<string, string>();
    for (const key of KEYS) {
        const m = new RegExp(`^\\s*${key}:\\s*(?:"((?:[^"\\\\]|\\\\.)*)"|(\\w+))\\s*,?\\s*$`, "m").exec(src);
        if (!m) continue;
        const text = m[1] ?? consts.get(m[2]!);
        if (text !== undefined) out.set(key, text);
    }
    return out;
}

test("the wrong-code message and both locked-account messages are the same text", () => {
    const found = texts(source);
    assert.deepEqual([...found.keys()], [...KEYS], "every key is set (a missing one would fall back to Keycloak's own, different text)");
    const distinct = new Set(found.values());
    assert.equal(distinct.size, 1, `the three texts differ: ${JSON.stringify([...found])}`);
    const [text] = [...distinct];
    assert.match(text!, /Each code works only once/);
    assert.match(text!, /up to 30 seconds/);
});

test("control: the check detects a text that differs and a key that is missing", () => {
    const differing = source.replace(/^(\s*accountTemporarilyDisabledMessageTotp:).*$/m, '$1 "Your account is locked",');
    assert.notEqual(differing, source);
    assert.equal(new Set(texts(differing).values()).size, 2);
    const missing = source.replace(/^\s*accountPermanentlyDisabledMessageTotp:.*$/m, "");
    assert.equal(texts(missing).size, 2);
});
