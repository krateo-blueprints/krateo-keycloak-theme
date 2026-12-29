import { readdirSync, readFileSync } from "node:fs";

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

/** A messages object of Keycloakify's default set (messages_defaultSet/<language>.js): `const messages = {...};` followed by the export. */
export function keycloakifyDefaults(language: string, root = "node_modules/keycloakify/login/i18n/messages_defaultSet"): Record<string, string> {
    const source = readFileSync(`${root}/${language}.js`, "utf8");
    const start = source.indexOf("const messages = {");
    const end = source.indexOf("\n};", start);
    if (start < 0 || end < 0) throw new Error(`${root}/${language}.js is not in the form const messages = {...};`);
    return new Function(`return (${source.slice(start + "const messages = ".length, end + 2)});`)() as Record<string, string>;
}

/** Every .ts and .tsx file under a directory, with its source. */
export function sourceFiles(dir: string): { file: string; source: string }[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const path = `${dir}/${entry.name}`;
        if (entry.isDirectory()) return sourceFiles(path);
        return /\.tsx?$/.test(entry.name) ? [{ file: path, source: readFileSync(path, "utf8") }] : [];
    });
}

/**
 * The message keys the pages use, found in their source: the first argument of msg, msgStr, advancedMsg and advancedMsgStr when it is a string
 * literal, and every other string literal that is the name of a key somewhere in `known` (a key held in a constant, a prop or a table).
 */
export function usedKeys(files: { source: string }[], known: Set<string>): Set<string> {
    const used = new Set<string>();
    for (const { source } of files) {
        for (const m of source.matchAll(/\b(?:msg|msgStr|advancedMsg|advancedMsgStr)\(\s*["']([^"'\\]+)["']/g)) used.add(m[1]!);
        for (const m of source.matchAll(/["']([^"'\\\s]+)["']/g)) if (known.has(m[1]!)) used.add(m[1]!);
    }
    return used;
}

/**
 * What is wrong with the texts of `keys` in one language: no text of its own (the page would show the English one or the bare key), an empty
 * one, or the same words as English where the language has other words (`sameAsEnglish` lists the keys where equal is right).
 */
export function textProblems(
    keys: Iterable<string>,
    texts: Record<string, string>,
    english: Record<string, string>,
    sameAsEnglish: Set<string>
): string[] {
    const problems: string[] = [];
    for (const key of keys) {
        const text = texts[key];
        if (text === undefined || text.trim() === "") problems.push(`${key}: no text`);
        else if (text === english[key] && !sameAsEnglish.has(key)) problems.push(`${key}: the same words as English`);
    }
    return problems.sort();
}
