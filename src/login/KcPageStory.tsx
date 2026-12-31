import { createGetKcContextMock } from "keycloakify/login/KcContext";
import type { KcContextExtension, KcContextExtensionPerPage } from "./KcContext";
import { kcEnvDefaults } from "../kc.gen";

const kcContextExtension: KcContextExtension = {
    themeName: "krateo",
    properties: { ...kcEnvDefaults },
    realm: {}
};
const kcContextExtensionPerPage: KcContextExtensionPerPage = {
    "login-update-password.ftl": { passwordPolicies: { length: 12, digits: 1, notUsername: true } }
};

/** Mock Keycloak contexts for `npm run dev` (see src/main.tsx): no Keycloak needed to see a page. */
export const { getKcContextMock } = createGetKcContextMock({
    kcContextExtension,
    kcContextExtensionPerPage,
    overrides: {},
    overridesPerPage: {}
});
