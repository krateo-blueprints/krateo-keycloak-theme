import type { Tokens } from "../../src/tokens/schema";

/**
 * Fills the `{{path}}` holes of an email template from the light tokens, e.g. `{{palette.primary}}`,
 * `{{semantic.color-text-link}}`, `{{typography.display}}`, `{{radius.xl}}`. An unknown path is an
 * error: a template can never ship with a hole open or a value guessed.
 */
export function fillHoles(template: string, tokens: Tokens, origin: string): string {
    return template.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_hole, path: string) => {
        const [head, ...rest] = path.split(".");
        const all = tokens as unknown as Record<string, unknown>;
        const root: unknown =
            head === "palette" || head === "semantic" || head === "elevation" ? (all[head] as Record<string, unknown>)["light"] : all[head ?? ""];
        let value: unknown = root;
        for (const key of rest) value = (value as Record<string, unknown> | undefined)?.[key];
        if (typeof value !== "string" && typeof value !== "number") {
            throw new Error(`${origin}: {{${path}}} is not a token the file defines`);
        }
        return String(value);
    });
}
