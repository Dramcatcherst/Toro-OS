#!/usr/bin/env bash
# Only for explicitly configured provisioning/maintenance in a trusted checkout.
# SessionStart never calls this installer.
set -euo pipefail
export GIT_OPTIONAL_LOCKS=0 GIT_TERMINAL_PROMPT=0
stop() { echo "TORO setup: $1" >&2; exit 2; }
[[ $# -eq 1 && "$1" == --ensure-deps ]] || stop "Uso: bash scripts/toro-cloud-setup.sh --ensure-deps"
[[ "$(git rev-parse --show-toplevel)" == "$PWD" ]] || stop "Ejecutar en la raíz verificada"
[[ "$(node -p 'process.versions.node.split(".")[0]')" == 24 ]] || stop "Se requiere Node 24"
[[ ! -e .npmrc && ! -L .npmrc ]] || stop "Revisar configuración npm local"
for file in package.json package-lock.json scripts/toro-cloud-preflight.sh scripts/verify-general-plan.mjs; do
  [[ -f "$file" && ! -L "$file" ]] || stop "Falta un archivo regular de instalación"
done
[[ ! -L node_modules ]] || stop "Directorio de dependencias enlazado"
branch=$(git symbolic-ref --quiet --short HEAD) || stop "HEAD separado"
[[ "$branch" == main || "$branch" == work ]] || stop "Conservar rama propia"
head=$(git rev-parse --verify HEAD)
# A clean work branch ahead of main can pass the general preflight. It must
# never trigger installation here. Require a fresh, matching receipt.
report=$(bash scripts/toro-cloud-preflight.sh --check) || stop "Preflight incompleto. Conservar checkout"
[[ "$(grep -c '^TORO_PREFLIGHT_OK_V2 ' <<<"$report")" == 1 ]] || stop "Recibo ambiguo"
grep -q "^TORO_PREFLIGHT_OK_V2 head=$head main=$head branch=$branch mode=check observed_at=" <<<"$report" || stop "Se requiere main vigente"
npm_version=$(npm --version)
runtime=$(node -p '[process.version, process.platform, process.arch, process.versions.modules].join("/")')
fingerprint() {
  { printf '%s\n' "$runtime" "$npm_version" 'ci-v1'; sha256sum package.json package-lock.json; } | sha256sum
}
expected=$(fingerprint)
stamp=node_modules/.toro-cloud-deps-v1
lock=node_modules/.package-lock.json
valid_tree() {
  [[ -f "$lock" && ! -L "$lock" && -x node_modules/.bin/next && -x node_modules/.bin/vitest && -x node_modules/.bin/eslint ]] &&
    npm ls --depth=0 --include=dev --offline >/dev/null 2>&1
}
manifest() {
  printf '%s\n' "$expected"
  sha256sum "$lock"
}
unchanged() {
  [[ "$(git rev-parse --verify HEAD)" == "$head" && "$(git symbolic-ref --short HEAD)" == "$branch" ]] || return 1
  local status current
  status=$(git status --porcelain --untracked-files=all) || return 1
  current=$(fingerprint) || return 1
  [[ -z "$status" && "$current" == "$expected" ]]
}
if [[ -f "$stamp" && ! -L "$stamp" && -f "$lock" && ! -L "$lock" ]] &&
   cmp -s "$stamp" <(manifest) && valid_tree; then
  unchanged || stop "Checkout modificado"
  echo "TORO_DEPS_REUSED"
  exit 0
fi
unchanged || stop "Checkout modificado antes de la instalación"
npm ci --include=dev --prefer-offline --no-audit --no-fund
valid_tree && unchanged || stop "Dependencias o checkout sin verificar"
tmp=$(mktemp node_modules/.toro-deps.XXXXXXXX)
trap 'rm -f -- "$tmp"' EXIT
manifest >"$tmp"
mv -fT -- "$tmp" "$stamp"
echo "TORO_DEPS_INSTALLED"
