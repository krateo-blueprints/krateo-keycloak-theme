#!/usr/bin/env bash
# Downloads the pinned frontend release's design tokens and logos into tokens/, and verifies them
# against the sha256 sums recorded in tokens/SHA256SUMS.
#
#   hack/sync-tokens.sh            download the files for tokens/frontend-version and verify them
#   hack/sync-tokens.sh --update   download, then RECORD their sums (do this once, when bumping the pin,
#                                  and commit the diff: the sums are what a reviewer checks)
#
# Sources, for the version V in tokens/frontend-version (the frontend's tags are plain X.Y.Z):
#   tokens.json    $TOKENS_URL, default https://github.com/krateo-platformops/frontend/releases/download/V/tokens.json
#                  (the generated tokens file the frontend publishes with each release; docs/tokens.md)
#   logo_big.svg   https://raw.githubusercontent.com/krateo-platformops/frontend/V/ui/src/assets/images/logo_big.svg
#   logo_glyph.svg https://raw.githubusercontent.com/krateo-platformops/frontend/V/ui/src/assets/images/logo_glyph.svg
#   favicon.svg    https://raw.githubusercontent.com/krateo-platformops/frontend/V/ui/public/favicon.svg
set -euo pipefail

cd "$(dirname "$0")/.."
update=false
[ "${1:-}" = "--update" ] && update=true

version="$(tr -d '[:space:]' < tokens/frontend-version)"
[ -n "$version" ] || { echo "tokens/frontend-version is empty" >&2; exit 1; }

repo="krateo-platformops/frontend"
tokens_url="${TOKENS_URL:-https://github.com/${repo}/releases/download/${version}/tokens.json}"
raw="https://raw.githubusercontent.com/${repo}/${version}"

mkdir -p tokens/logos
fetch() { # url dest
  echo "GET $1"
  curl --fail --silent --show-error --location --retry 3 --output "$2" "$1"
}
fetch "$tokens_url" tokens/tokens.json
fetch "$raw/ui/src/assets/images/logo_big.svg" tokens/logos/logo_big.svg
fetch "$raw/ui/src/assets/images/logo_glyph.svg" tokens/logos/logo_glyph.svg
fetch "$raw/ui/public/favicon.svg" tokens/logos/favicon.svg

files="tokens.json logos/logo_big.svg logos/logo_glyph.svg logos/favicon.svg"
if command -v sha256sum >/dev/null 2>&1; then sum() { sha256sum "$@"; }; else sum() { shasum -a 256 "$@"; }; fi

if [ "$update" = true ]; then
  (cd tokens && sum $files > SHA256SUMS)
  echo "recorded tokens/SHA256SUMS for frontend $version"
  exit 0
fi

[ -f tokens/SHA256SUMS ] || { echo "tokens/SHA256SUMS is missing: run hack/sync-tokens.sh --update and commit it" >&2; exit 1; }
if command -v sha256sum >/dev/null 2>&1; then
  (cd tokens && sha256sum --check --strict SHA256SUMS)
else
  (cd tokens && shasum -a 256 --check --strict SHA256SUMS)
fi
echo "tokens for frontend $version match tokens/SHA256SUMS"
