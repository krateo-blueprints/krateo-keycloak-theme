---
type: Architecture
title: krateo-keycloak-theme — overview
description: What the krateo theme draws, how it stays the portal's sign-in without copying its values, and why the image is augmented at build time.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [architecture, keycloak, theme]
timestamp: 2026-12-12T00:00:00Z
---

# Overview

## What it draws

A login theme and an email theme, both named `krateo`.

The login theme draws these Keycloak pages itself: `login.ftl`, `login-otp.ftl` (the one-time code, which the
portal's step-up popup lands on), `login-update-password.ftl`, `logout-confirm.ftl`,
`login-reset-password.ftl`, `error.ftl`, `info.ftl` and `login-verify-email.ftl`. Every other page is
Keycloakify's default page, inside the same frame: the band, the card and the heading.

The email theme sends three emails: the one that sets up an account (Keycloak's *execute actions*:
verify the address, set a password, and, when asked, set up an authenticator app), the password reset, and the address confirmation. Each has an HTML and a
plain-text part.

## Shape of the card

A form-first 400px card on the plain background; a 64px band with the brand gradient carrying the logo at
24px; radius 12, a 1px line border, the small elevation. The title is Syne 700 22px, with the line "to
Krateo PlatformOps" under it (and the installation's name when one is configured). Controls are 32px, radius 4,
14px, the primary button weight 600 with no shadow. The micro-labels are JetBrains Mono, uppercase. The faces
are bundled, so no font CDN is reached.

## Where the values come from

Nothing in the source states a colour, a size or a typeface. The frontend publishes its design tokens, and
the theme is generated from them: CSS custom properties for the card, and the portal's antd `ThemeConfig`
handed unchanged to a `ConfigProvider`, so focus rings, hover steps and control sizes derive here exactly as in
the portal. The email templates take their literal inline styles from the same tokens at build time. A test
fails on any colour literal in the source. See [tokens.md](tokens.md).

Light and dark come from one token set and follow the visitor's `prefers-color-scheme`; there is no toggle,
because the portal's saved choice lives on another origin.

## The image

`kc.sh build` runs at image build time, with the build-time options the deployment uses, so the Keycloak
Operator can start the image with `--optimized` (it does by default for a custom image). Build-time options
set in the Keycloak custom resource are ignored for such an image, which is why they are baked in and checked in
CI. See [image.md](image.md).

## What the theme never does

It never sets a `Cross-Origin-Opener-Policy` header or anything else that severs `window.opener`: the portal's
step-up popup depends on it. The e2e asserts the header is absent while `Content-Security-Policy` and
`X-Frame-Options` are present, and that `window.opener` survives Keycloak's pages.
