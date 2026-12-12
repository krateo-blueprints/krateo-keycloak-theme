import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default tseslint.config(
    {
        ignores: [
            "node_modules",
            "dist",
            "dist_keycloak",
            "build_keycloak",
            "src/generated",
            "src/email",
            "src/kc.gen.tsx",
            "public",
            "playwright-report",
            "test-results",
            "screenshots"
        ]
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
        files: ["src/**/*.{ts,tsx}"],
        languageOptions: { globals: globals.browser },
        plugins: { "react-hooks": reactHooks },
        rules: { ...reactHooks.configs.recommended.rules }
    },
    {
        files: ["scripts/**/*.ts", "e2e/**/*.ts", "test/**/*.ts", "*.config.ts", "*.config.js"],
        languageOptions: { globals: globals.node }
    }
);
