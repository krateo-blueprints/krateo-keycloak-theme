#!/usr/bin/env bash
# Starts the image under test the way the Keycloak Operator does (`--verbose start --optimized`, options as
# KC_* variables; the email events listener sends only the two notices the theme draws), against the job's Postgres, on the host network so it reaches the Postgres and the mail
# sink on localhost. Extra `docker run` arguments go before the image.
# Usage: e2e/start-keycloak.sh IMAGE [docker run args...]
set -euo pipefail
image="${1:?usage: start-keycloak.sh IMAGE [docker run args...]}"
shift

docker rm -f keycloak >/dev/null 2>&1 || true
docker run -d --name keycloak --network host \
  -e KC_DB=postgres \
  -e KC_DB_URL_HOST=localhost -e KC_DB_URL_PORT=5432 -e KC_DB_URL_DATABASE=keycloak \
  -e KC_DB_USERNAME=keycloak -e KC_DB_PASSWORD=keycloak-e2e \
  -e KC_HTTP_ENABLED=true -e KC_HOSTNAME_STRICT=false \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin-e2e \
  -e KC_SPI_EVENTS_LISTENER__EMAIL__INCLUDE_EVENTS=UPDATE_CREDENTIAL,REMOVE_CREDENTIAL \
  "$@" \
  "$image" --verbose start --optimized

for _ in $(seq 1 90); do
  if curl --silent --fail --output /dev/null http://localhost:9000/health/ready; then
    echo "keycloak is ready"
    exit 0
  fi
  if [ "$(docker inspect -f '{{.State.Running}}' keycloak)" != "true" ]; then
    break
  fi
  sleep 2
done
echo "keycloak did not become ready" >&2
docker logs keycloak >&2 || true
exit 1
