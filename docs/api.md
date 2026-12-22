---
type: API
title: krateo-keycloak-theme — pages, markers and message keys
description: The Keycloak pages and emails the theme draws, the data attributes the tests assert, and the custom message keys.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [api, keycloak, theme]
timestamp: 2026-12-12T00:00:00Z
---

# Pages, markers and message keys

## Login pages drawn by the theme

`login.ftl`, `login-otp.ftl`, `login-update-password.ftl`, `logout-confirm.ftl`, `login-reset-password.ftl`,
`error.ftl`, `info.ftl`, `login-verify-email.ftl`. Any other page id renders Keycloakify's `DefaultPage` in
the same frame.

## Markers

The pages are drawn by the theme's React bundle, so these are attributes of the rendered DOM:

| Attribute | On | Meaning |
| --- | --- | --- |
| `data-krateo-theme="krateo"` | the page root | the page is this theme's |
| `data-krateo-page="<pageId>"` | the page root | the Keycloak page id (`login.ftl`) |
| `data-krateo="card"`, `"band"` | the card, the 64px band | |
| `data-krateo="installation-line"` | the "to Krateo PlatformOps" line | |
| `data-krateo="popup-cancel"` | the cancel link of the one-time-code page | drawn only when `window.opener` is set |
| `data-krateo="password-rules"` | the realm's password policy under the new-password field | |

The emails carry `data-krateo-email="frame"`, `"band"` and `"button"`.

## Custom message keys (English)

`krateoToProduct`, `krateoOtp*`, `krateoPasswordRules*`, `krateoSetPassword*`, `krateoLogout*`, and overrides
of Keycloak's `doLogIn`, `doLogout`, `doForgotPassword` and `passwordNew` to the portal's wording
(`src/login/i18n.ts`). A refused one-time code (`invalidTotpMessage`, on the sign-in, step-up and authenticator set-up pages) says why that often happens: each code works only once, wait for the next one. Keycloak words a
locked account's refusal like a wrong code on purpose, so `accountTemporarilyDisabledMessageTotp` and `accountPermanentlyDisabledMessageTotp` carry the identical text (a unit test and the page test keep them so). The theme
ships English only; every other language keeps Keycloak's own texts. Email messages are in `email/messages/messages_en.properties`
(`krateoActions*`, `krateoReset*`, `krateoVerify*`).

## Email templates

| Keycloak email | Template | Subject |
| --- | --- | --- |
| execute actions | `executeActions.ftl` | Finish setting up your Krateo account |
| password reset | `password-reset.ftl` | Reset your Krateo password |
| address verification | `email-verification.ftl` | Confirm your Krateo account request |

Every other Keycloak email (the event notifications, organisation invites) falls back to Keycloak's base
templates inside the Krateo frame (`template.ftl`).

## Account console

The account theme (`krateo`, type `account`) is Keycloak's own account console (`parent=keycloak.v3`) with
the portal's look, and nothing else. Its `theme.properties` sets only the stylesheets, the logo, the favicon
and the title (`Krateo account`). The pages, their behaviour and the dark-mode switch stay Keycloak's.

| What | Where it comes from |
| --- | --- |
| colours, type, menu sizes | `css/tokens.css`, generated from `tokens/` (light under `:root`, dark under Keycloak's `pf-v5-theme-dark`) |
| top bar | not coloured: `antd.*.components.Layout.headerBg`, a hairline below |
| side menu | dark in both modes (`semantic.*.color-nav-background`); the current entry has a bar in dark mode's primary |
| logo | `logo_black.png` on the light bar; `logo_big.svg`, drawn for a dark ground, under dark mode |
| fonts | the login theme's fontsource set, copied into the theme (no font CDN) |

A realm uses it with `accountTheme: krateo`. Groups and Resources stay off, as Keycloak leaves them unless the
realm enables them.
