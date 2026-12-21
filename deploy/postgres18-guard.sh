#!/bin/sh
set -eu

# These fixed paths are the mounts in both supported Compose files. Other
# projects, volumes and overrides are not discoverable here; operators must
# identify their installation before using the fresh-install override.
mode=${1:?Expected start or initialize}
shift
legacy=/basic/legacy
target=/var/lib/postgresql
cluster=/var/lib/postgresql/18/docker
marker="$cluster/.basic-init-complete"
lock="$target/.basic-init-attempt"

fail() { echo "Basic PostgreSQL 18: $*" >&2; exit 1; }
[ "${PGDATA:-}" = "$cluster" ] || fail 'unexpected PGDATA; use a reviewed custom procedure'
[ -d "$legacy" ] && [ -d "$target" ] || fail 'required storage mount is missing'
legacy_entries=$(ls -A "$legacy") || fail 'could not inspect legacy storage'
[ -z "$legacy_entries" ] || fail 'legacy storage is populated; do not initialize or start this target'

case "$mode" in
  initialize)
    [ "${BASIC_PG18_FRESH_INSTALL:-}" = 'confirmed-no-existing-basic-database' ] || fail 'fresh-install confirmation required'
    target_entries=$(ls -A "$target") || fail 'could not inspect PostgreSQL 18 storage'
    [ -z "$target_entries" ] || fail 'target storage is not empty; inspect it before any recovery'
    # The image drops privileges before reading init scripts. Stage only these
    # hooks inside the container, leaving restrictive host permissions intact.
    init=/docker-entrypoint-initdb.d
    if [ "${POSTGRES_USER:-}" = basic_admin ]; then
      install -o postgres -m 0400 /basic/db-init.sh "$init/basic.sh" || fail 'cannot stage production role initialization'
    fi
    install -o postgres -m 0500 /basic/postgres18-ready.sh "$init/zz-basic-ready.sh" || fail 'cannot stage the completion hook'
    # mkdir is atomic: only one initializer can claim this fresh volume. The
    # attempt record remains even after failure, so an interrupted init cannot
    # be retried as if the target were fresh.
    mkdir "$lock" || fail 'another initialization has already claimed this target'
    target_entries=$(ls -A "$target") || fail 'could not recheck PostgreSQL 18 storage'
    [ "$target_entries" = '.basic-init-attempt' ] || fail 'target changed during initialization'
    ;;
  start)
    [ -d "$lock" ] && [ ! -L "$lock" ] || fail 'initialization attempt record is missing or invalid'
    [ -d "$target/18" ] && [ ! -L "$target/18" ] && [ -d "$cluster" ] && [ ! -L "$cluster" ] || fail 'PG18 cluster is missing or invalid'
    [ -f "$cluster/PG_VERSION" ] && [ ! -L "$cluster/PG_VERSION" ] || fail 'PG18 cluster is missing; follow the fresh-install or recovery instructions'
    [ "$(cat "$cluster/PG_VERSION")" = '18' ] || fail 'target is not a PostgreSQL 18 cluster'
    [ -f "$marker" ] && [ ! -L "$marker" ] || fail 'initialization marker is missing; inspect the incomplete target'
    control=$(pg_controldata "$cluster") || fail 'could not read cluster identity'
    identity=$(printf '%s\n' "$control" | sed -n 's/^Database system identifier:[[:space:]]*//p')
    case "$identity" in ''|*[!0-9]*) fail 'cluster identity is invalid' ;; esac
    [ "$(cat "$marker")" = "basic-postgres18-initialization-complete-v1:$identity" ] || fail 'initialization marker does not match this cluster'
    ;;
  *) fail 'unknown startup mode' ;;
esac
exec /usr/local/bin/docker-entrypoint.sh "$@"
