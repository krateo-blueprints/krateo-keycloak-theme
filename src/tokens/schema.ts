/**
 * The shape of tokens/tokens.json: the Krateo portal's design tokens, the frontend's
 * design/tokens/krateo-tokens.json (generated from ui/src/theme/tokens.ts, committed there, published at
 * each release tag; see docs/tokens.md).
 *
 * Every key this theme reads is listed here, and only those: the file carries more (chart palettes, the
 * sidebar, the navigation band), and a key the theme does not use is not checked. A key the theme reads
 * that the file lacks, or a schemaVersion other than 1, fails `npm run check:tokens` in CI before any
 * page is built. Per the frontend's policy, schemaVersion moves only for a rename, a removal or a type change.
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
    "onmenubg",
    "menuitem",
    "menuitembg"
] as const;

/** The portal's KRATEO_SEMANTIC_LIGHT / _DARK keys this theme reads. */
export const semanticKeys = ["color-text-link", "color-text-link-hover", "color-nav-background"] as const;

export const textKeys = ["h3", "body", "body-sm", "caption", "label-sm"] as const;

const record = <K extends readonly string[]>(keys: K) =>
    z.object(Object.fromEntries(keys.map(k => [k, cssValue])) as Record<K[number], z.ZodString>).loose();

/** antd's algorithms, by the names the frontend writes them under (`theme.<name>`). */
export const algorithmNames = ["defaultAlgorithm", "darkAlgorithm", "compactAlgorithm"] as const;

/**
 * The portal's antd ThemeConfig for one mode (`getAntdTheme(mode)`). `token` and `components` go to the
 * ConfigProvider unchanged, which is what makes focus rings, hover steps and control sizes derive exactly
 * as in the portal; only `algorithm` (names, because a JSON file cannot hold functions) is interpreted.
 */
export const antdModeSchema = z.object({
    algorithm: z.array(z.enum(algorithmNames)).min(1),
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
            Input: z.object({ controlHeight: z.number(), borderRadius: z.number() }).loose(),
            Layout: z.object({ headerBg: cssValue }).loose(),
            Menu: z.object({ itemHeight: z.number(), itemBorderRadius: z.number(), fontSize: z.number() }).loose()
        })
        .loose()
});

export const tokensSchema = z.object({
    schemaVersion: z.literal(1),
    color: record(paletteKeys),
    colorDark: record(paletteKeys),
    semantic: z.object({ light: record(semanticKeys), dark: record(semanticKeys) }),
    layout: z.object({ headerHeight: z.number() }).loose(),
    radius: z.object({ md: z.number(), xl: z.number() }).loose(),
    elevation: z.object({ sm: cssValue }).loose(),
    elevationDark: z.object({ sm: cssValue }).loose(),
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
