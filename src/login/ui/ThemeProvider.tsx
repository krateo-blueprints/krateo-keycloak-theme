import { type ReactNode, useSyncExternalStore } from "react";
import { ConfigProvider, theme as antdTheme, type ThemeConfig } from "antd";

import type { AntdMode } from "../../tokens/schema";
import { tokens } from "../../tokens";

const algorithms = {
    defaultAlgorithm: antdTheme.defaultAlgorithm,
    darkAlgorithm: antdTheme.darkAlgorithm,
    compactAlgorithm: antdTheme.compactAlgorithm
} as const;

/**
 * The portal's antd ThemeConfig for one mode. The portal's own overrides (token and components) go to
 * the ConfigProvider unchanged; only the algorithm names, which a JSON file cannot hold as functions,
 * are mapped to antd's own. That is what makes focus rings, hover steps and control sizes derive here
 * exactly as they do in the portal.
 */
export function toThemeConfig(mode: AntdMode): ThemeConfig {
    return {
        algorithm: mode.algorithm.map(name => algorithms[name]),
        token: mode.token as ThemeConfig["token"],
        components: mode.components as ThemeConfig["components"]
    };
}

const query = "(prefers-color-scheme: dark)";

function subscribe(onChange: () => void): () => void {
    const list = window.matchMedia(query);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
}

/** The visitor's own colour scheme. There is no toggle: the portal's saved choice lives on another origin. */
export function usePrefersDark(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(query).matches,
        () => false
    );
}

export function ThemeProvider(props: { children: ReactNode }) {
    const dark = usePrefersDark();
    return <ConfigProvider theme={toThemeConfig(tokens.antd[dark ? "dark" : "light"])}>{props.children}</ConfigProvider>;
}
