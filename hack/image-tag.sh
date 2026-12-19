#!/usr/bin/env bash
# Prints the image's tag, `<keycloak version>-<theme version>` (for example 26.6.3-0.1.2): the Keycloak version is the
# base image's tag in the Dockerfile, the theme version is package.json's. With --check VERSION it also
# fails unless VERSION (a release tag) equals the theme version.
set -euo pipefail
cd "$(dirname "$0")/.."
keycloak="$(sed -n 's|^FROM quay.io/keycloak/keycloak:\([0-9][0-9.]*\)@sha256:[0-9a-f]\{64\}.*$|\1|p' Dockerfile)"
[ -n "$keycloak" ] || { echo "Dockerfile: FROM must be quay.io/keycloak/keycloak:<version>@sha256:<digest>" >&2; exit 1; }
theme="$(node -p "require('./package.json').version")"
if [ "${1:-}" = "--check" ]; then
  [ "${2:-}" = "$theme" ] || { echo "release tag ${2:-<none>} is not package.json's version $theme" >&2; exit 1; }
fi
echo "${keycloak}-${theme}"
