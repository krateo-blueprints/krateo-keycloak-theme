import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

/**
 * The tokens are never typed into the source: every colour in the theme and the email templates comes
 * from tokens/tokens.json at build time. This is the guard that keeps a hand-copied value out.
 */
const roots = ["src", "email", "account"];
const skip = new Set(["generated", "email", "account", "kc.gen.tsx"]);
const colour = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;

function* files(dir: string, top = false): Generator<string> {
    for (const name of readdirSync(dir)) {
        if (top && skip.has(name) && dir === "src") continue;
        const path = join(dir, name);
        if (statSync(path).isDirectory()) yield* files(path);
        else if (/\.(ts|tsx|css|ftl|properties)$/.test(name) && name !== "kc.gen.tsx") yield path;
    }
}

test("no hex, rgb() or hsl() literal in the theme source or the email templates", () => {
    const offenders: string[] = [];
    for (const root of roots) {
        for (const file of files(root, true)) {
            readFileSync(file, "utf8")
                .split("\n")
                .forEach((line, i) => {
                    // an anchor in a URL or a CSS id selector is not a colour: the literals here are all #rrggbb forms.
                    if (colour.test(line)) offenders.push(`${file}:${i + 1}: ${line.trim()}`);
                });
        }
    }
    assert.deepEqual(offenders, []);
});
