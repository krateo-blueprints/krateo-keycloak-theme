import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { keycloakify } from "keycloakify/vite-plugin";

import pkg from "./package.json" with { type: "json" };

// The one source of the theme's name, so the Dockerfile, the e2e and the docs cannot drift from it.
export default defineConfig({
    plugins: [
        react(),
        keycloakify({
            themeName: "krateo",
            themeVersion: pkg.version,
            groupId: "io.krateo.keycloak",
            artifactId: "krateo-keycloak-theme",
            // No account theme: the portal does not use Keycloak's account console.
            accountThemeImplementation: "none",
            // Keycloak 26.6 is in "all-other-versions"; the one jar has a fixed name so the Dockerfile
            // can COPY it without a glob.
            keycloakVersionTargets: {
                "22-to-25": false,
                "all-other-versions": "krateo-keycloak-theme.jar"
            },
            // Per-install values the image cannot know at build time. Read at runtime by Keycloak as
            // ${env.NAME}, and typed for the theme in src/kc.gen.tsx.
            environmentVariables: [{ name: "KRATEO_INSTALLATION_NAME", default: "" }]
        })
    ]
});
