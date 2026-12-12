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

| Setting | Where | Effect |
| --- | --- | --- |
| `KRATEO_INSTALLATION_NAME` | environment variable of the Keycloak pod | the chip after "to Krateo PlatformOps" on every login page, and "Sent by Krateo PlatformOps for <name>" in the emails. Unset or blank: left out. |

With the operator it is set on the pod template; see
[../examples/keycloak-operator](../examples/keycloak-operator/README.md). It is read at runtime (Keycloak's
`${env.NAME}` in the theme's properties), so one image serves every installation.

## Baked into the image

`image/build-options`: `health-enabled`, `metrics-enabled`, `db=postgres`. They cannot be set from the Keycloak
custom resource once `spec.image` is set; [image.md](image.md) has the sources and the one option that differs
per installation (`http-relative-path`).

## Never set

Do not add a `Cross-Origin-Opener-Policy` header at the ingress or in the realm's security headers for this
host: it severs `window.opener`, which the portal's step-up popup uses.
