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
| `tokens/SHA256SUMS` | the sha256 of each of the above, recorded when the pin moved |

`hack/sync-tokens.sh` downloads the files and verifies them against `SHA256SUMS`. `hack/sync-tokens.sh --update`
records new sums: run it once when bumping `frontend-version` and commit the diff, which is what a reviewer
checks. `TOKENS_URL` overrides the tokens file's URL (default
`https://github.com/krateo-platformops/frontend/releases/download/<version>/tokens.json`, the frontend owner's
to confirm).

`npm run check:tokens` (the `tokens` job of `lint`) fails when a file is missing, a sum differs, the file's
`frontendVersion` is not the pin, or a key the theme reads is absent. `npm run gen` refuses to run otherwise.

## Status

At the time of the first version the frontend does not publish the file yet, so `tokens/` holds only
`frontend-version` (the latest release, as a starting point to be bumped to the first release that publishes
`tokens.json`). `lint`'s `tokens` job is red for that reason alone, and `release.yaml` cannot publish. Everything
else builds from `test/fixtures` (`npm run gen:fixture`): sentinel values in a green family, deliberately not the
portal's palette.

## The expected shape

`schema` is `1`. The theme reads the keys below and ignores any other. `src/tokens/schema.ts` is the executable
form of this table, and what the CI gate checks.

```text
schema: 1
frontendVersion: "<X.Y.Z>"             must equal tokens/frontend-version
palette.light / palette.dark            the frontend's `color` / `colorDark`
  background panelbg line border text gray faint lightgray primary
  error errorSoft success successSoft warning warningSoft info
  menubgstart menubgend onmenubg
semantic.light / semantic.dark          the frontend's KRATEO_SEMANTIC_LIGHT / _DARK (without the `--krateo-` prefix)
  color-action-primary color-action-primary-hover color-action-primary-active color-action-on-primary
  color-border-focus color-border-strong color-text-link color-text-link-hover
  color-text-secondary color-text-muted
elevation.light / elevation.dark        { sm }  box-shadow values
radius                                  { md, xl }  px numbers
layout                                  { headerHeight }  px number
typography                              { family, display, mono, weight: { bold, bolder } }
text                                    { h3, body, body-sm, caption, label-sm }  CSS lengths (the `text-*` base tokens)
antd.light / antd.dark                  the frontend's lightTheme / darkTheme ThemeConfig, as JSON:
  algorithm: ["default"|"dark", "compact"]      the algorithm NAMES (a function cannot be JSON)
  token:      { colorPrimary colorBorder colorBgContainer colorLink fontFamily controlHeight ... }   all of it
  components: { Button: { controlHeight fontWeight ... }, Input: { controlHeight borderRadius ... } ... }  all of it
```

`antd.*.token` and `antd.*.components` are handed to antd's `ConfigProvider` unchanged, whatever they hold, so
the theme follows the portal's overrides when they change. Only the algorithm names are interpreted.

## What is generated from it

`npm run gen` (`scripts/gen.ts`) writes, all git-ignored:

- `src/generated/tokens.css`: custom properties named as the portal's (`--background-color`, `--line-color`,
  `--krateo-color-text-link`, `--elevation-sm` ...), light in `:root` and dark under `prefers-color-scheme`;
- `src/generated/tokens.json` and the logos, imported by the login theme;
- `src/email/`, the native email theme: `email/` with the `{{palette.primary}}`-style holes of the HTML templates
  filled from the light tokens (an unknown hole is a build error), and `resources/img/logo.png`, the band's logo
  rendered from `logo_big.svg` because mail clients do not draw SVG.
