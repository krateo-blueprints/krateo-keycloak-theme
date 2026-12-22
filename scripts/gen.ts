/**
 * Generates everything that derives from the design tokens, so no token value is ever typed into the
 * source:
 *   src/generated/tokens.json   the validated tokens, imported by the login theme
 *   src/generated/tokens.css    CSS custom properties, light in :root and dark under prefers-color-scheme
 *   src/generated/*.svg         the logos
 *   src/email/                  the native email theme: email/ with its {{token}} holes filled, light only
 *   dist_account/krateo/account the native account theme: account/ plus its generated tokens.css, fonts and logos
 *                               (copied into the image by the Dockerfile; see scripts/lib/account.ts for why not the jar)
 *
 * Default: the pinned, checksum-verified files in tokens/. `--tokens FILE --logos DIR` builds from
 * other files and marks the output unpinned (the e2e uses the test fixture this way; a release never).
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import { Resvg } from "@resvg/resvg-js";

import { loadFrom, loadPinned, repoRoot, type TokensSource } from "./lib/tokens-source";
import { renderCss } from "./lib/css";
import { fillHoles } from "./lib/holes";
import { writeAccountTheme } from "./lib/account";

const { values } = parseArgs({ options: { tokens: { type: "string" }, logos: { type: "string" } } });

let source: TokensSource;
try {
    if (values.tokens !== undefined || values.logos !== undefined) {
        if (values.tokens === undefined || values.logos === undefined) throw new Error("--tokens and --logos go together");
        source = loadFrom(values.tokens, values.logos);
        console.warn(`::warning::building from UNPINNED tokens ${values.tokens}; the output is for tests, never a release`);
    } else {
        source = loadPinned();
    }
} catch (e) {
    console.error(`::error::${(e as Error).message}`);
    process.exit(1);
}
const { tokens } = source;

const generated = join(repoRoot, "src", "generated");
rmSync(generated, { recursive: true, force: true });
mkdirSync(generated, { recursive: true });
writeFileSync(join(generated, "tokens.json"), JSON.stringify({ ...tokens, pinned: source.pinned }, null, 2) + "\n");
writeFileSync(join(generated, "tokens.css"), renderCss(tokens));
for (const logo of ["logo_big.svg", "logo_glyph.svg", "favicon.svg"]) {
    cpSync(join(source.logosDir, logo), join(generated, logo));
}

// ---- email theme ----------------------------------------------------------------------------------
const emailSrc = join(repoRoot, "email");
const emailOut = join(repoRoot, "src", "email");
rmSync(emailOut, { recursive: true, force: true });

function copyTree(from: string, to: string): void {
    mkdirSync(to, { recursive: true });
    for (const name of readdirSync(from)) {
        const src = join(from, name);
        const dst = join(to, name);
        if (statSync(src).isDirectory()) copyTree(src, dst);
        else if (name.endsWith(".ftl") && from.endsWith("html")) writeFileSync(dst, fillHoles(readFileSync(src, "utf8"), tokens, src));
        else cpSync(src, dst);
    }
}
copyTree(emailSrc, emailOut);

// Mail clients do not render SVG, so the band's logo is a PNG drawn from the same logo_big.svg, at 2x
// the 24px it is shown at. It is served from the email theme's resources (url.resourcesUrl).
const logoSvg = readFileSync(join(source.logosDir, "logo_big.svg"));
const png = new Resvg(logoSvg, { fitTo: { mode: "height", value: 48 }, background: "rgba(0,0,0,0)" }).render().asPng();
const logoPng = join(emailOut, "resources", "img", "logo.png");
mkdirSync(dirname(logoPng), { recursive: true });
writeFileSync(logoPng, png);

if (!existsSync(join(emailOut, "theme.properties"))) throw new Error("email/theme.properties is missing");

// ---- account theme --------------------------------------------------------------------------------
writeAccountTheme({ repoRoot, tokens, logosDir: source.logosDir });
console.log(`generated from ${source.tokensFile} (${source.pinned ? "pinned" : "UNPINNED"})`);
