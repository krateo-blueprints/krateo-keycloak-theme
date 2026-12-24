import assert from "node:assert/strict";
import { test } from "node:test";
import { theme as antd } from "antd";

import { installationNameOf } from "../src/login/ui/installation";
import { toThemeConfig } from "../src/login/ui/ThemeProvider";
import { actionsSentence } from "../src/login/ui/actionsCopy";
import { policyRules } from "../src/login/pages/LoginUpdatePassword";
import { parseTokens } from "../scripts/lib/tokens-source";
import { customTranslations } from "./lib/i18n-source";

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
    assert.equal(installationNameOf({ name: "krateo", displayName: "Krateo" }), undefined);
    assert.equal(installationNameOf({ name: "krateo", displayName: "KRATEO" }), undefined);
    assert.equal(installationNameOf({ name: "krateo", displayName: "Krateo prod" }), "Krateo prod");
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

test("required actions read as plain English, joined with 'and'; other aliases keep Keycloak's label", () => {
    const messages = {
        msgStr: (key: string) =>
            ({
                krateoActionVerifyEmail: "verify your email",
                krateoActionUpdatePassword: "choose a password",
                krateoActionConfigureTotp: "set up your authenticator app",
                krateoActionUpdateProfile: "complete your profile",
                krateoActionsAnd: "and"
            })[key] ?? key,
        advancedMsgStr: (key: string) => `[${key}]`
    } as never;
    assert.equal(actionsSentence(["VERIFY_EMAIL"], messages), "Verify your email.");
    assert.equal(actionsSentence(["VERIFY_EMAIL", "UPDATE_PASSWORD"], messages), "Verify your email and choose a password.");
    assert.equal(
        actionsSentence(["VERIFY_EMAIL", "UPDATE_PROFILE", "CONFIGURE_TOTP"], messages),
        "Verify your email, complete your profile and set up your authenticator app."
    );
    assert.equal(
        actionsSentence(["TERMS_AND_CONDITIONS", "UPDATE_PASSWORD"], messages),
        "[requiredAction.TERMS_AND_CONDITIONS] and choose a password."
    );
});

test("required actions read as plain Italian from the theme's own texts, joined with 'e'", () => {
    const it = customTranslations().it!;
    const messages = { msgStr: (key: string) => it[key] ?? key, advancedMsgStr: (key: string) => `[${key}]` } as never;
    assert.equal(actionsSentence(["VERIFY_EMAIL"], messages), "Verifica la tua email.");
    assert.equal(actionsSentence(["VERIFY_EMAIL", "UPDATE_PASSWORD"], messages), "Verifica la tua email e scegli una password.");
    assert.equal(
        actionsSentence(["VERIFY_EMAIL", "UPDATE_PROFILE", "CONFIGURE_TOTP"], messages),
        "Verifica la tua email, completa il tuo profilo e configura la tua app di autenticazione."
    );
});
