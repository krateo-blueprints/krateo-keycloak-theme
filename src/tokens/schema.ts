/**
 * The shape of tokens/tokens.json: the Krateo portal's design tokens, generated from the frontend's
 * ui/src/theme/tokens.ts and published with each frontend release (see docs/tokens.md).
 *
 * Every key this theme reads is listed here, and only those: the file may carry more (the portal's
 * chart palettes, the sidebar), and a key the theme does not use is not checked. A key the theme
 * reads that the file lacks fails `npm run check:tokens`, in CI, before any page is built.
 */
import { z } from "zod";

const cssValue = z.string().min(1);

/** The portal's `color` / `colorDark` keys this theme reads. */
export const paletteKeys = [
    "background",
    "panelbg",
    "line",
    "border",
    "text",
    "gray",
    "faint",
    "lightgray",
    "primary",
    "error",
    "errorSoft",
    "success",
    "successSoft",
    "warning",
    "warningSoft",
    "info",
    "menubgstart",
    "menubgend",
    "onmenubg"
] as const;

/** The portal's KRATEO_SEMANTIC_LIGHT / _DARK keys this theme reads. */
export const semanticKeys = [
    "color-action-primary",
    "color-action-primary-hover",
    "color-action-primary-active",
    "color-action-on-primary",
    "color-border-focus",
    "color-border-strong",
    "color-text-link",
    "color-text-link-hover",
    "color-text-secondary",
    "color-text-muted"
] as const;

export const elevationKeys = ["sm"] as const;

export const textKeys = ["h3", "body", "body-sm", "caption", "label-sm"] as const;

const record = <K extends readonly string[]>(keys: K) =>
    z.object(Object.fromEntries(keys.map(k => [k, cssValue])) as Record<K[number], z.ZodString>).loose();

/**
 * The portal's antd ThemeConfig for one mode. `algorithm` is the portal's list of antd algorithm
 * names (a JSON file cannot hold functions); the theme maps each name to antd's own function.
 * `token` and `components` are handed to the ConfigProvider unchanged, which is what makes focus
 * rings, hover steps and control sizes derive exactly as in the portal.
 */
export const antdModeSchema = z.object({
    algorithm: z.array(z.enum(["default", "dark", "compact"])).min(1),
    token: z
        .object({
            colorPrimary: cssValue,
            colorBorder: cssValue,
            colorBgContainer: cssValue,
            colorLink: cssValue,
            fontFamily: cssValue,
            controlHeight: z.number()
        })
        .loose(),
    components: z
        .object({
            Button: z.object({ controlHeight: z.number(), fontWeight: z.number() }).loose(),
            Input: z.object({ controlHeight: z.number(), borderRadius: z.number() }).loose()
        })
        .loose()
});

export const tokensSchema = z.object({
    schema: z.literal(1),
    frontendVersion: z.string().min(1),
    palette: z.object({ light: record(paletteKeys), dark: record(paletteKeys) }),
    semantic: z.object({ light: record(semanticKeys), dark: record(semanticKeys) }),
    elevation: z.object({ light: record(elevationKeys), dark: record(elevationKeys) }),
    radius: z.object({ md: z.number(), xl: z.number() }).loose(),
    layout: z.object({ headerHeight: z.number() }).loose(),
    typography: z
        .object({
            family: cssValue,
            display: cssValue,
            mono: cssValue,
            weight: z.object({ bold: z.number(), bolder: z.number() }).loose()
        })
        .loose(),
    text: record(textKeys),
    antd: z.object({ light: antdModeSchema, dark: antdModeSchema })
});

export type Tokens = z.infer<typeof tokensSchema>;
export type Mode = "light" | "dark";
export type AntdMode = z.infer<typeof antdModeSchema>;
