import type { Tokens } from "../../src/tokens/schema";
import { modeView } from "./view";

/**
 * Fills the `{{path}}` holes of an email template from the light tokens, e.g. `{{palette.primary}}`,
 * `{{derived.link}}`, `{{typography.display}}`, `{{radius.xl}}`, `{{text.h3}}`, `{{layout.headerHeight}}`.
 * An unknown path is an error: a template can never ship with a hole open or a value guessed.
 */
export function fillHoles(template: string, tokens: Tokens, origin: string): string {
    const light = modeView(tokens, "light");
    const scope: Record<string, unknown> = {
        palette: light.palette,
        derived: light.derived,
        radius: tokens.radius,
        typography: tokens.typography,
        text: tokens.text,
        layout: { headerHeight: tokens.layout.headerHeight }
    };
    return template.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_hole, path: string) => {
        let value: unknown = scope;
        for (const key of path.split(".")) value = (value as Record<string, unknown> | undefined)?.[key];
        if (typeof value !== "string" && typeof value !== "number") {
            throw new Error(`${origin}: {{${path}}} is not a token the file defines`);
        }
        // the holes sit inside style="..." attributes: a font stack's double quotes become single ones
        return String(value).replaceAll('"', "'");
    });
}
