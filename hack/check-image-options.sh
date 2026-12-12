#!/usr/bin/env bash
# Asserts that the built image carries the build-time options of image/build-options: `kc.sh show-config`
# of the image must list every one with its value. Usage: hack/check-image-options.sh IMAGE
set -euo pipefail
cd "$(dirname "$0")/.."
image="${1:?usage: check-image-options.sh IMAGE}"

config="$(docker run --rm "$image" show-config 2>&1)"
echo "---- kc.sh show-config ----"
echo "$config"
echo "---------------------------"

status=0
while IFS= read -r line; do
  case "$line" in ''|'#'*) continue ;; esac
  name="${line%%=*}"
  value="${line#*=}"
  # show-config prints the effective configuration as `kc.<option> = <value>` lines.
  if echo "$config" | grep -Eq "(^|[[:space:]])kc\.${name}[[:space:]]*[=:][[:space:]]*${value}([[:space:]]|$)"; then
    echo "ok: ${name}=${value}"
  else
    echo "MISSING: ${name}=${value} is not in the image's configuration" >&2
    status=1
  fi
done < image/build-options
exit "$status"
