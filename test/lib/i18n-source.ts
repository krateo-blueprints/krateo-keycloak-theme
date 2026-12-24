import { readFileSync } from "node:fs";

export type Translations = Record<string, Record<string, string>>;

/**
 * The object src/login/i18n.ts passes to withCustomTranslations, read the way Keycloakify reads it when it writes the theme's message files:
 * it cuts the argument out of the source and evaluates it, so every value must be a string literal (a constant or a template would not survive).
 */
export function customTranslations(source = readFileSync("src/login/i18n.ts", "utf8")): Translations {
    const call = "withCustomTranslations(";
    const start = source.indexOf(call);
    if (start < 0) throw new Error("no withCustomTranslations( in the source");
    let depth = 0;
    let end = -1;
    for (let i = start + call.length - 1; i < source.length; i++) {
        const c = source[i]!;
        if (c === '"' || c === "'" || c === "`") {
            // a string literal: skip to its closing quote
            for (i++; source[i] !== c; i++) if (source[i] === "\\") i++;
        } else if (c === "/" && source[i + 1] === "/") {
            while (i < source.length && source[i] !== "\n") i++;
        } else if (c === "/" && source[i + 1] === "*") {
            i = source.indexOf("*/", i + 2) + 1;
        } else if (c === "(") {
            depth++;
        } else if (c === ")" && --depth === 0) {
            end = i;
            break;
        }
    }
    if (end < 0) throw new Error("the argument of withCustomTranslations( does not close");
    return new Function(`return (${source.slice(start + call.length, end)});`)() as Translations;
}

/** A .properties file as Keycloak reads it for this theme: key=value lines (comments and blank lines skipped), UTF-8. */
export function properties(path: string): Map<string, string> {
    const out = new Map<string, string>();
    for (const line of readFileSync(path, "utf8").split("\n")) {
        if (line.trim() === "" || line.trimStart().startsWith("#")) continue;
        const eq = line.indexOf("=");
        if (eq < 0) throw new Error(`${path}: a line that is neither a comment nor key=value: ${line}`);
        out.set(line.slice(0, eq), line.slice(eq + 1));
    }
    return out;
}

/** The numbered placeholders of a message, sorted and without repeats: "{1} on {0} {0}" is "{0},{1}". */
export function placeholders(text: string): string {
    return [...new Set(text.match(/\{\d+\}/g) ?? [])].sort().join(",");
}

/** The keys `other` lacks and the keys it adds, against `base`. */
export function keyDiff(base: string[], other: string[]): { missing: string[]; extra: string[] } {
    return { missing: base.filter(k => !other.includes(k)), extra: other.filter(k => !base.includes(k)) };
}
