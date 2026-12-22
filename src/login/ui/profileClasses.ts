import type { ClassKey } from "keycloakify/login";

/**
 * Keycloakify's user-profile form (every attribute of the realm's user profile: text, select, radio, checkbox, multivalued)
 * is drawn with these class names instead of PatternFly's, so the fields take the theme's own look (theme.css, ".krateo-profile").
 */
export const profileClasses = {
    kcFormGroupClass: "krateo-field",
    kcLabelWrapperClass: "krateo-label",
    kcInputWrapperClass: "krateo-input-wrap",
    kcInputClass: "krateo-input",
    kcInputErrorMessageClass: "krateo-field-error",
    kcInputGroup: "krateo-input-group",
    kcFormPasswordVisibilityButtonClass: "krateo-reveal",
    kcInputHelperTextBeforeClass: "krateo-hint-line",
    kcInputHelperTextAfterClass: "krateo-hint-line",
    kcInputClassRadio: "krateo-choices",
    kcInputClassRadioInput: "krateo-choice-input",
    kcInputClassRadioLabel: "krateo-choice-label",
    kcInputClassCheckbox: "krateo-choices",
    kcInputClassCheckboxInput: "krateo-choice-input",
    kcInputClassCheckboxLabel: "krateo-choice-label",
    kcFormGroupHeader: "krateo-group-header"
} satisfies { [key in ClassKey]?: string };
