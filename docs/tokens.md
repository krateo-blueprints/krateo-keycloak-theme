---
type: Integration
title: krateo-keycloak-theme — design tokens
description: How the theme consumes the portal's design tokens: the pinned frontend version, the checksummed tokens file and logos, the expected JSON shape, and the CI gate.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [tokens, design, frontend]
timestamp: 2026-12-12T00:00:00Z
---

# Design tokens

No colour, size or typeface is typed into this repository. The portal's are consumed from a generated file.

## The pin

| File | What |
| --- | --- |
| `tokens/frontend-version` | the frontend release (`X.Y.Z`) the tokens and logos belong to |
| `tokens/tokens.json` | the generated tokens file of that release |
| `tokens/logos/logo_big.svg`, `logo_glyph.svg`, `favicon.svg` | `ui/src/assets/images/logo_big.svg`, `logo_glyph.svg` and `ui/public/favicon.svg` at that tag |
| `tokens/logos/logo_black.png` | `ui/src/assets/images/logo_black.png` at that tag: the dark-ink logo for a light ground (the account page's top bar) |
| `tokens/SHA256SUMS` | the sha256 of each of the above, recorded when the pin moved |

`hack/sync-tokens.sh` downloads the files for `frontend-version` and verifies them against `SHA256SUMS`;
`hack/sync-tokens.sh --update` records new sums: run it once when bumping `frontend-version` and commit the diff,
which is what a reviewer checks. The tokens file is the frontend's `design/tokens/krateo-tokens.json`, fetched from
`https://raw.githubusercontent.com/krateo-platformops/frontend/<tag>/design/tokens/krateo-tokens.json` and stored as
`tokens/tokens.json`.

`npm run check:tokens` (the `tokens` job of `lint`) fails when a file is missing, a sum differs, `schemaVersion` is not
`1`, or a key the theme reads is absent. `npm run gen` refuses to run otherwise.

## Status

Pinned to frontend 1.8.202, the first tag carrying the file (`tokens.json` sha256 `43c0dca2…9b89`). Unit tests and
the layout checks of `npm run gen:fixture` build from `test/fixtures`: sentinel values in a green family, deliberately
not the portal's palette; the e2e and the release build from the pinned tokens.

## The shape (the frontend's `design/tokens/README.md`)

`schemaVersion` moves only for a rename, a removal or a type change; new keys do not move it. The theme reads
the keys below and ignores the rest. `src/tokens/schema.ts` is the executable form of this table, and what the CI
gate checks.

```text
schemaVersion: 1
source: "ui/src/theme/tokens.ts"
color / colorDark         the palette, same keys in both
  background panelbg line border text gray faint lightgray primary
  error errorSoft success successSoft warning warningSoft info
  menubgstart menubgend onmenubg           (the band is menubgstart -> menubgend, in both modes)
semantic.light / .dark    { color-text-link, color-text-link-hover }  (the portal's KRATEO_SEMANTIC maps)
layout                    { headerHeight }  px number; the band's height
radius                    { md, xl }  px numbers
elevation / elevationDark { sm }  box-shadow strings
typography                { family, display, mono, weight: { bold, bolder } }
text                      { h3, body, body-sm, caption, label-sm }  px strings (the --krateo-text-* sizes)
antd.light / antd.dark    the portal's ThemeConfig from getAntdTheme(mode):
  algorithm: ["defaultAlgorithm"|"darkAlgorithm", "compactAlgorithm"]   names; a function cannot be JSON
  token:      { colorPrimary colorBorder colorBgContainer colorLink fontFamily controlHeight ... }
  components: { Button: { controlHeight fontWeight ... }, Input: { controlHeight borderRadius ... }, Layout: { headerHeight } ... }
```

`antd.*.token` and `antd.*.components` go to antd's `ConfigProvider` unchanged, so the theme follows the portal's
overrides when they change; only the algorithm names are interpreted. The band's height is `layout.headerHeight`.

Links are `semantic.<mode>["color-text-link"]`, hovering to `color-text-link-hover` (underlined), in both modes.

## What is generated from it

`npm run gen` (`scripts/gen.ts`) writes, all git-ignored:

- `src/generated/tokens.css`: custom properties named as the portal's (`--background-color`, `--line-color`,
  `--link-color`, `--elevation-sm` ...), light in `:root` and dark under `prefers-color-scheme`;
- `src/generated/tokens.json` and the logos, imported by the login theme;
- `src/email/`, the native email theme: `email/` with the `{{palette.primary}}`-style holes of the HTML templates
  (`palette`, `derived`, `radius`, `typography`, `text`, `layout`) filled from the light tokens (an unknown hole is a build error), and `resources/img/logo.png`, the band's logo
  rendered from `logo_big.svg` because mail clients do not draw SVG.
