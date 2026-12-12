import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { renderCss } from "../scripts/lib/css";
import { fillHoles } from "../scripts/lib/holes";
import { parseTokens } from "../scripts/lib/tokens-source";
import { tokensSchema } from "../src/tokens/schema";

const fixture = "test/fixtures/tokens.json";
const tokens = parseTokens(fixture);

test("the fixture has every key the theme reads", () => {
    assert.equal(tokensSchema.safeParse(JSON.parse(readFileSync(fixture, "utf8"))).success, true);
});

test("a missing key is named in the error", () => {
    const json = JSON.parse(readFileSync(fixture, "utf8"));
    delete json.palette.dark.primary;
    delete json.antd.light.components.Button;
    const result = tokensSchema.safeParse(json);
    assert.equal(result.success, false);
    const paths = result.success ? [] : result.error.issues.map(i => i.path.join("."));
    assert.ok(paths.includes("palette.dark.primary"), paths.join(", "));
    assert.ok(paths.includes("antd.light.components.Button"), paths.join(", "));
});

test("a wrong schema version is refused", () => {
    const json = JSON.parse(readFileSync(fixture, "utf8"));
    json.schema = 2;
    assert.equal(tokensSchema.safeParse(json).success, false);
});

test("css: light in :root, dark under prefers-color-scheme, mode-independent values once", () => {
    const css = renderCss(tokens);
    const [light, dark] = css.split("@media (prefers-color-scheme: dark)");
    assert.ok(light && dark);
    assert.match(light, new RegExp(`--primary-color: ${tokens.palette.light.primary};`));
    assert.match(dark, new RegExp(`--primary-color: ${tokens.palette.dark.primary};`));
    assert.match(light, /--header-h: 64px;/);
    assert.doesNotMatch(dark, /--header-h/);
    assert.match(light, /--elevation-sm: /);
    assert.match(light, /color-scheme: light dark;/);
});

test("email holes are filled from the light tokens", () => {
    const out = fillHoles("a {{palette.primary}} b {{ semantic.color-text-link }} c {{radius.xl}} d {{typography.weight.bold}}", tokens, "t");
    assert.equal(
        out,
        `a ${tokens.palette.light.primary} b ${tokens.semantic.light["color-text-link"]} c ${tokens.radius.xl} d ${tokens.typography.weight.bold}`
    );
});

test("an unknown email hole is an error, never a guess", () => {
    assert.throws(() => fillHoles("{{palette.nope}}", tokens, "template.ftl"), /palette\.nope/);
});
