---
type: Runbook
title: krateo-keycloak-theme — release
description: How a release ships: a plain-semver tag on a main commit that passed lint and e2e publishes the image to GHCR.
resource: oci://ghcr.io/krateo-blueprints/krateo-keycloak
tags: [release, ghcr]
timestamp: 2026-12-12T00:00:00Z
---

# Release

The theme's version is `package.json`'s `version`; the Keycloak version is the base image's tag in the
`Dockerfile`. The image is `ghcr.io/krateo-blueprints/krateo-keycloak:<keycloak version>-<theme version>`.

1. Bump `version` in `package.json` (and the base image's tag and digest together, when Keycloak moves).
2. Merge to `main`; `lint` and `e2e` run on the merge commit.
3. Tag that commit with the plain semver of `package.json` (`0.1.1`, no `v`).

`release.yaml` then refuses unless the tag is on `main`, equals the theme version, and the commit has a
successful `lint` and `e2e` run; it builds from the **pinned tokens** (it fails while `tokens/` is missing or
unverified), and pushes `linux/amd64` and `linux/arm64`. Pull requests build the image but never push it.
`release-notes` writes the release notes on the same tag.
