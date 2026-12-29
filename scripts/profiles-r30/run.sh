#!/usr/bin/env bash
# Disposable Linux x64 cluster, private socket only.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
tmp=$(mktemp -d /tmp/r30XXXXXXXX)
bin="$tmp/node_modules/@embedded-postgres/linux-x64/native/bin"
cleanup() {
  if [[ -f "$tmp/db/postmaster.pid" ]]; then
    "$bin/pg_ctl" -D "$tmp/db" -m fast stop || return 1
  fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
npm install --prefix "$tmp" --ignore-scripts --no-audit --no-fund @embedded-postgres/linux-x64@17.12.0-beta.19 pg@8.23.1
(cd "$bin/../lib"; for file in libicu*.60.2; do ln -s "$file" "${file%.2}"; done)
"$bin/initdb" -D "$tmp/db" -A trust -E UTF8 --locale=C >/dev/null
"$bin/pg_ctl" -D "$tmp/db" -l "$tmp/log" -o "-k $tmp -h ''" start
node acceptance.mjs "$tmp" "${1:?V166 source directory}"
