import { theme, type ThemeConfig } from "antd";

import type { AntdMode, Mode, Tokens } from "../../src/tokens/schema";

const algorithms = {
    defaultAlgorithm: theme.defaultAlgorithm,
    darkAlgorithm: theme.darkAlgorithm,
    compactAlgorithm: theme.compactAlgorithm
} as const;

/** The portal's antd ThemeConfig for one mode, with the algorithm names turned into antd's functions. */
export function toThemeConfig(mode: AntdMode): ThemeConfig {
    return {
        algorithm: mode.algorithm.map(name => algorithms[name]),
        token: mode.token as ThemeConfig["token"],
        components: mode.components as ThemeConfig["components"]
    };
}

/**
 * What the build needs from the tokens, per mode. Links are the portal's semantic `color-text-link` and
 * `color-text-link-hover`. The ink on a primary button is the Button's `colorTextLightSolid` override when the portal
 * sets one (dark mode does) and antd's own default otherwise, so it is read from the same ThemeConfig, never typed.
 */
export type ModeView = {
    palette: Record<string, string>;
    elevation: Record<string, string>;
    derived: { primary: string; onPrimary: string; link: string; linkHover: string };
};

export function modeView(tokens: Tokens, mode: Mode): ModeView {
    const antdMode = tokens.antd[mode];
    const design = theme.getDesignToken(toThemeConfig(antdMode));
    const buttonInk = (antdMode.components.Button as Record<string, unknown>)["colorTextLightSolid"];
    const semantic = tokens.semantic[mode];
    return {
        palette: (mode === "dark" ? tokens.colorDark : tokens.color) as Record<string, string>,
        elevation: (mode === "dark" ? tokens.elevationDark : tokens.elevation) as Record<string, string>,
        derived: {
            primary: antdMode.token.colorPrimary,
            onPrimary: typeof buttonInk === "string" ? buttonInk : design.colorTextLightSolid,
            link: semantic["color-text-link"],
            linkHover: semantic["color-text-link-hover"]
        }
    };
}
