import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { tokensSchema, type Tokens } from "../../src/tokens/schema";

export const repoRoot = resolve(import.meta.dirname, "..", "..");

/** The files hack/sync-tokens.sh downloads, relative to tokens/. */
export const syncedFiles = ["tokens.json", "logos/logo_big.svg", "logos/logo_glyph.svg", "logos/favicon.svg"] as const;

export type TokensSource = {
    tokensFile: string;
    logosDir: string;
    /** true: the pinned, checksum-verified files. false: an explicit --tokens file (test fixture). */
    pinned: boolean;
    tokens: Tokens;
};

const sha256 = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex");

/** Every problem with the files, as lines. Empty when the pinned set is complete and verified. */
export function pinProblems(tokensDir = join(repoRoot, "tokens")): string[] {
    const problems: string[] = [];
    const versionFile = join(tokensDir, "frontend-version");
    const version = existsSync(versionFile) ? readFileSync(versionFile, "utf8").trim() : "";
    if (!version) problems.push("tokens/frontend-version is missing or empty");

    const sumsFile = join(tokensDir, "SHA256SUMS");
    const sums = new Map<string, string>();
    if (!existsSync(sumsFile)) {
        problems.push("tokens/SHA256SUMS is missing (hack/sync-tokens.sh --update records it)");
    } else {
        for (const line of readFileSync(sumsFile, "utf8").split("\n")) {
            const m = /^([0-9a-f]{64})\s+\*?(\S+)$/.exec(line.trim());
            if (m) sums.set(m[2]!, m[1]!);
        }
    }

    for (const rel of syncedFiles) {
        const file = join(tokensDir, rel);
        if (!existsSync(file)) {
            problems.push(`tokens/${rel} is missing (run hack/sync-tokens.sh)`);
            continue;
        }
        const want = sums.get(rel);
        if (want === undefined) problems.push(`tokens/SHA256SUMS has no entry for ${rel}`);
        else if (sha256(file) !== want) problems.push(`tokens/${rel} does not match its sha256 in tokens/SHA256SUMS`);
    }
    return problems;
}

/** Parse and validate a tokens file; the error lists every missing or malformed key. */
export function parseTokens(file: string): Tokens {
    let json: unknown;
    try {
        json = JSON.parse(readFileSync(file, "utf8"));
    } catch (e) {
        throw new Error(`${file}: not valid JSON (${(e as Error).message})`);
    }
    const result = tokensSchema.safeParse(json);
    if (!result.success) {
        const lines = result.error.issues.map(i => `  ${i.path.join(".") || "(root)"}: ${i.message}`);
        throw new Error(`${file} does not match the shape the theme reads (docs/tokens.md):\n${lines.join("\n")}`);
    }
    return result.data;
}

export function loadPinned(): TokensSource {
    const tokensDir = join(repoRoot, "tokens");
    const problems = pinProblems(tokensDir);
    if (problems.length > 0) throw new Error(`pinned tokens are not usable:\n${problems.map(p => `  ${p}`).join("\n")}`);
    const tokensFile = join(tokensDir, "tokens.json");
    const tokens = parseTokens(tokensFile);
    const version = readFileSync(join(tokensDir, "frontend-version"), "utf8").trim();
    if (tokens.frontendVersion !== version) {
        throw new Error(`tokens/tokens.json is from frontend ${tokens.frontendVersion}, tokens/frontend-version pins ${version}`);
    }
    return { tokensFile, logosDir: join(tokensDir, "logos"), pinned: true, tokens };
}

export function loadFrom(tokensFile: string, logosDir: string): TokensSource {
    return { tokensFile: resolve(tokensFile), logosDir: resolve(logosDir), pinned: false, tokens: parseTokens(tokensFile) };
}
