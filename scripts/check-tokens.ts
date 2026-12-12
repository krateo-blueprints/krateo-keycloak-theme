/**
 * CI gate: the pinned tokens file and logos exist, match tokens/SHA256SUMS, belong to the version in
 * tokens/frontend-version, and carry every key the theme reads (src/tokens/schema.ts).
 */
import { loadPinned } from "./lib/tokens-source";

try {
    const source = loadPinned();
    console.log(`tokens OK: frontend ${source.tokens.frontendVersion}, ${source.tokensFile}`);
} catch (e) {
    console.error(`::error::${(e as Error).message}`);
    process.exit(1);
}
