import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { fontCss, renderAccountTokensCss } from "../scripts/lib/account";
import { parseTokens } from "../scripts/lib/tokens-source";

const fixture = parseTokens("test/fixtures/tokens.json");

// The account theme has no bundler, so it lists its fonts itself. It must be the login theme's set, or the two
// pages of one sign-in drift apart in type.
test("the account theme bundles exactly the login theme's fonts", () => {
    const login = [...readFileSync("src/login/fonts.ts", "utf8").matchAll(/^import "([^"]+)";$/gm)].map(m => m[1]);
    assert.ok(login.length > 0, "control: the login theme's font imports were found");
    assert.deepEqual([...fontCss].sort(), login.sort());
});

test("tokens.css: light under :root, dark under Keycloak's own dark-mode class, values from the tokens", () => {
    const css = renderAccountTokensCss(fixture);
    const light = /^:root \{([^}]*)\}/m.exec(css)?.[1] ?? "";
    const dark = /^:root\.pf-v5-theme-dark \{([^}]*)\}/m.exec(css)?.[1] ?? "";
    assert.ok(light && dark, "both blocks are present");

    const value = (block: string, name: string) => new RegExp(`--${name}: ([^;]+);`).exec(block)?.[1];
    assert.equal(value(light, "krateo-nav-bg"), fixture.semantic.light["color-nav-background"]);
    assert.equal(value(dark, "krateo-nav-bg"), fixture.semantic.dark["color-nav-background"]);
    assert.equal(value(light, "krateo-header-bg"), fixture.antd.light.components.Layout.headerBg);
    assert.equal(value(dark, "krateo-header-bg"), fixture.antd.dark.components.Layout.headerBg);
    assert.equal(value(light, "krateo-nav-item-current-bg"), fixture.color.menuitembg);
    // The side menu is dark in both modes, so its accent is dark mode's primary in both blocks.
    assert.equal(value(light, "krateo-nav-accent"), fixture.antd.dark.token.colorPrimary);
    assert.equal(value(dark, "krateo-nav-accent"), fixture.antd.dark.token.colorPrimary);
    // Discriminating control: the two modes really differ in the fixture, so the equalities above are not vacuous.
    assert.notEqual(fixture.semantic.light["color-nav-background"], fixture.semantic.dark["color-nav-background"]);
    assert.notEqual(fixture.antd.light.components.Layout.headerBg, fixture.antd.dark.components.Layout.headerBg);
});

test("the hand-written stylesheet names only variables tokens.css defines", () => {
    const sheet = readFileSync("account/resources/css/krateo-account.css", "utf8");
    const defined = new Set([...renderAccountTokensCss(fixture).matchAll(/--(krateo-[\w-]+):/g)].map(m => m[1]));
    const used = new Set([...sheet.matchAll(/var\(--(krateo-[\w-]+)\)/g)].map(m => m[1]));
    assert.ok(used.size > 0, "control: the stylesheet uses krateo variables");
    assert.deepEqual(
        [...used].filter(v => !defined.has(v)),
        []
    );
});
