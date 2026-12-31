import type { ExtendKcContext } from "keycloakify/login";
import type { PasswordPolicies } from "keycloakify/login/KcContext";
import type { KcEnvName, ThemeName } from "../kc.gen";

export type KcContextExtension = {
    themeName: ThemeName;
    properties: Record<KcEnvName, string> & {};
    // The realm attribute of that name, only where the realm has it (keycloakify/privacy-notice.ftl).
    realm: { krateoPrivacyNotice?: string };
};

// Keycloak puts `passwordPolicies` in every login page's data model once a user is known (the update
// password page's among them); Keycloakify's own typing declares it only on the profile pages.
export type KcContextExtensionPerPage = {
    "login-update-password.ftl": { passwordPolicies?: PasswordPolicies };
};

export type KcContext = ExtendKcContext<KcContextExtension, KcContextExtensionPerPage>;
