import assert from "node:assert/strict";
import { test } from "node:test";
import { theme as antd } from "antd";

import { installationNameOf } from "../src/login/ui/installation";
import { toThemeConfig } from "../src/login/ui/ThemeProvider";
import { policyRules } from "../src/login/pages/LoginUpdatePassword";
import { parseTokens } from "../scripts/lib/tokens-source";

const tokens = parseTokens("test/fixtures/tokens.json");

test("the portal's antd overrides reach the ConfigProvider unchanged; algorithm names become antd's functions", () => {
    const light = toThemeConfig(tokens.antd.light);
    assert.deepEqual(light.algorithm, [antd.defaultAlgorithm, antd.compactAlgorithm]);
    assert.equal(light.token, tokens.antd.light.token);
    assert.equal(light.components, tokens.antd.light.components);
    const dark = toThemeConfig(tokens.antd.dark);
    assert.deepEqual(dark.algorithm, [antd.darkAlgorithm, antd.compactAlgorithm]);
});

test("the installation name is the realm's display name, when it adds to the realm's name", () => {
    assert.equal(installationNameOf({ name: "krateo" }), undefined);
    assert.equal(installationNameOf({ name: "krateo", displayName: null }), undefined);
    assert.equal(installationNameOf({ name: "krateo", displayName: "" }), undefined);
    assert.equal(installationNameOf({ name: "krateo", displayName: "   " }), undefined);
    assert.equal(installationNameOf({ name: "krateo", displayName: "krateo" }), undefined);
    assert.equal(installationNameOf({ name: "krateo", displayName: " acme-prod " }), "acme-prod");
});

test("password rules list what the realm policy sets and nothing else", () => {
    const i18n = { msgStr: (key: string, ...args: string[]) => [key, ...args].join(":") } as never;
    assert.deepEqual(policyRules(undefined, i18n), []);
    assert.deepEqual(policyRules({}, i18n), []);
    assert.deepEqual(policyRules({ length: 12, digits: 1, notUsername: true }, i18n), [
        "krateoPasswordRulesLength:12",
        "krateoPasswordRulesDigits:1",
        "krateoPasswordRulesNotUsername"
    ]);
});
