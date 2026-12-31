---
type: Configuration
title: krateo-keycloak-theme — configuration
description: The per-installation settings (the installation name, the link to the privacy notice), the image's build-time options, and what the Keycloak custom resource must and must not set.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [configuration, keycloak]
timestamp: 2026-12-12T00:00:00Z
---

# Configuration

## Per installation

The installation's name is the realm's **display name** (`realm.displayName`, which the realm chart sets per install).
It is the chip after "to Krateo PlatformOps" on every login page, and "Sent by Krateo PlatformOps for <name>" in the
emails. It is shown only when it is non-empty **and** differs from the realm's own name; otherwise the line is just
"to Krateo PlatformOps". It is rendered as text (escaped). One image serves every installation.

In emails Keycloak hands the template only the display name (or the capitalised realm name when none is set), so the
realm's name is read from the realm URL and both forms are treated as "no name".

### A link to the privacy notice

An installation can show a link to its privacy notice on the sign-in pages. It is off by default. The link stands under the card of every page
of the login theme (sign-in, forgot password, set password, the second factor, the first sign-in through an outside provider, errors), reads
"Privacy notice" or "Informativa sulla privacy", and opens in a new tab, so a sign-in half done is not lost.

It is the realm attribute `krateoPrivacyNotice`, one JSON text, which the realm chart writes from `realm.privacyNotice` (in versions that have that value):

```json
{"default": "en", "urls": {"en": "https://www.example.com/privacy", "it": "https://www.example.com/it/privacy"}}
```

The page's language decides which address is used, then the language without its region (`pt` for `pt-BR`), then `default`. Only `https` addresses
without a user name are used; with the attribute missing, in another form, or without a usable address, there is no link. A theme older than this
setting ignores the attribute. The attribute is written into the sign-in pages, so it is public.

## Baked into the image

`image/build-options`: `health-enabled`, `metrics-enabled`, `db=postgres`. They cannot be set from the Keycloak
custom resource once `spec.image` is set; [image.md](image.md) has the sources and the one option that differs
per installation (`http-relative-path`).

## Never set

Do not add a `Cross-Origin-Opener-Policy` header at the ingress or in the realm's security headers for this
host: it severs `window.opener`, which the portal's step-up popup uses.
