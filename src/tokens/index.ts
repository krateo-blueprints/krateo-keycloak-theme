import generated from "../generated/tokens.json";
import type { Tokens } from "./schema";

/** The portal's design tokens, validated by scripts/gen.ts against src/tokens/schema.ts. */
export const tokens = generated as unknown as Tokens & { pinned: boolean };
