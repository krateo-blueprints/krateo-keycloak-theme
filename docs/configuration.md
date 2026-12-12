---
type: Configuration
title: krateo-keycloak-theme — configuration
description: The one per-installation setting (the installation name), the image's build-time options, and what the Keycloak custom resource must and must not set.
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

## Baked into the image

`image/build-options`: `health-enabled`, `metrics-enabled`, `db=postgres`. They cannot be set from the Keycloak
custom resource once `spec.image` is set; [image.md](image.md) has the sources and the one option that differs
per installation (`http-relative-path`).

## Never set

Do not add a `Cross-Origin-Opener-Policy` header at the ingress or in the realm's security headers for this
host: it severs `window.opener`, which the portal's step-up popup uses.
