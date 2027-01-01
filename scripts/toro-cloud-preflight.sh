#!/usr/bin/env bash
# Read-only by default; only explicit clean-default fast-forward may move HEAD.
set -uo pipefail
export GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0

fail() { printf 'TORO CLOUD: %s\n' "$1" >&2; exit "${2:-2}"; }
sync=0
case "${1:-}" in
  ""|--check) ;;
  --sync-clean-defaults) sync=1 ;;
  *) fail "Uso: bash scripts/toro-cloud-preflight.sh [--check|--sync-clean-defaults]" ;;
esac
[[ $# -le 1 ]] || fail "Argumentos adicionales no permitidos"
# Prevent on-demand object downloads in partial clones during read-only checks.
[[ "$sync" == 1 ]] || export GIT_NO_LAZY_FETCH=1
command -v git >/dev/null && command -v node >/dev/null && command -v npm >/dev/null && command -v date >/dev/null || fail "Faltan Git, Node o npm"
root=$(git rev-parse --show-toplevel 2>/dev/null) || fail "Checkout TORO no disponible"
cd "$root" || fail "No se puede entrar al checkout"
origin=$(git config --get remote.origin.url) || fail "No existe origin"
case "$origin" in
  https://github.com/Dramcatcherst/Toro-OS|https://github.com/Dramcatcherst/Toro-OS.git|git@github.com:Dramcatcherst/Toro-OS.git|ssh://git@github.com/Dramcatcherst/Toro-OS.git) ;;
  *) fail "Origin no coincide con TORO; resolver el binding autorizado sin mostrar credenciales" ;;
esac
head=$(git rev-parse --verify HEAD) || fail "HEAD no disponible"
branch=$(git symbolic-ref --quiet --short HEAD) || branch=DETACHED
dirty=$(git status --porcelain --untracked-files=all) || fail "Estado del checkout desconocido"
printf 'TORO CLOUD: rama=%s HEAD=%s estado=%s\n' "$branch" "$head" "$(if [[ -n "$dirty" ]]; then echo CAMBIOS_LOCALES; else echo LIMPIO; fi)"
# Never reset, stash, clean, checkout another branch, push or install anything here.
advertised=$(git ls-remote --exit-code origin refs/heads/main) || fail "No se comprobó main remoto; conservar checkout y marcar vigencia desconocida"
main=${advertised%%$'\t'*}
[[ "$main" =~ ^([0-9a-f]{40}|[0-9a-f]{64})$ && "$advertised" == "$(printf '%s\trefs/heads/main' "$main")" ]] || fail "Respuesta de main remoto inválida"
if [[ "$sync" == 1 ]]; then
  git fetch --quiet --no-tags origin refs/heads/main:refs/remotes/origin/main || fail "No se pudo actualizar la referencia remota; conservar HEAD"
  fetched=$(git rev-parse --verify refs/remotes/origin/main) || fail "No se pudo resolver main descargado"
  [[ "$fetched" == "$main" ]] || fail "Main cambió durante la descarga; conservar HEAD y comprobar otra vez" 1
elif ! git cat-file -e "$main^{commit}" 2>/dev/null; then
  printf 'TORO CLOUD: main_observado=%s\n' "$main"
  fail "Main remoto no está en los objetos locales; checkout no verificado. Solo la sincronización autorizada puede descargarlo" 1
fi
printf 'TORO CLOUD: main_observado=%s\n' "$main"

review=0
if [[ "$head" == "$main" ]]; then
  printf 'TORO CLOUD: HEAD coincide con main\n'
elif git merge-base --is-ancestor "$head" "$main"; then
  if [[ "$sync" == 1 && -z "$dirty" && ( "$branch" == main || "$branch" == work ) ]]; then
    latest_status=$(git status --porcelain --untracked-files=all) || fail "Estado previo al avance desconocido"
    latest_head=$(git rev-parse --verify HEAD) || fail "HEAD previo al avance desconocido"
    latest_branch=$(git symbolic-ref --quiet --short HEAD) || fail "Rama previa al avance desconocida"
    [[ -z "$latest_status" && "$latest_head" == "$head" && "$latest_branch" == "$branch" ]] || fail "Cambió el checkout; no sincronizar" 1
    git update-ref "refs/backup/toro-cloud/$head" "$head" || fail "No se pudo conservar referencia de recuperación"
    git merge --ff-only "$main" || fail "Fast-forward no aplicado; revisar checkout" 1
    head=$(git rev-parse --verify HEAD) || fail "HEAD posterior desconocido"
    [[ "$head" == "$main" ]] || fail "HEAD posterior distinto; revisar" 1
    printf 'TORO CLOUD: avance limpio verificado a %s\n' "$head"
  else
    printf 'TORO CLOUD: checkout atrasado; cambios, rama o modo impiden sincronizar automáticamente\n'
    review=1
  fi
elif git merge-base --is-ancestor "$main" "$head"; then
  printf 'TORO CLOUD: trabajo local/propio por delante; conservar y comparar antes de integrar\n'
else
  printf 'TORO CLOUD: ascendencia divergente o incompleta; conservar y reconciliar\n'
  review=1
fi
if [[ "$branch" == DETACHED || ( "$branch" == main && "$head" != "$main" ) ]]; then
  printf 'TORO CLOUD: HEAD no apto para iniciar cambios normales; resolver rama\n'
  review=1
fi
if [[ -n "$dirty" ]]; then
  printf 'TORO CLOUD: trabajo existente detectado; no iniciar otro cambio sin resolver la propiedad\n'
  review=1
fi
# Reuse the canonical verifier; it checks the working documents against one remote revision.
[[ -f scripts/verify-general-plan.mjs && -f package.json ]] || fail "Verificador canónico ausente"
npm run --silent plan:verificar -- --documentos
result=$?
case "$result" in
  0) ;;
  1) fail "Documentos distintos; preservar y revisar la diferencia" 1 ;;
  *) fail "Verificación documental incompleta; no afirmar vigencia" ;;
esac
[[ "$review" == 0 ]] || fail "Revisión de checkout pendiente" 1
# Do not certify an old marker or a checkout that changed during verification.
# The verifier separately reads remote main, so require the same advertised main again.
advertised=$(git ls-remote --exit-code origin refs/heads/main) || fail "No se pudo confirmar main al cierre"
[[ "$advertised" == "$(printf '%s\trefs/heads/main' "$main")" ]] || fail "Main cambió durante el preflight; repetir por la revisión nueva" 1
final_head=$(git rev-parse --verify HEAD) || fail "HEAD final desconocido"
final_branch=$(git symbolic-ref --quiet --short HEAD) || fail "Rama final desconocida" 1
final_dirty=$(git status --porcelain --untracked-files=all) || fail "Estado final desconocido"
[[ "$final_head" == "$head" && "$final_branch" == "$branch" && -z "$final_dirty" ]] || fail "Checkout cambió durante el preflight; preservar trabajo" 1
observed_at=$(date -u +%Y-%m-%dT%H:%M:%SZ) || fail "Fecha de comprobación no disponible"
mode=check
[[ "$sync" == 0 ]] || mode=sync-clean-defaults
printf 'TORO CLOUD: preflight documental comprobado; no acredita permisos ni runtime productivo\n'
printf 'TORO_PREFLIGHT_OK_V2 head=%s main=%s branch=%s mode=%s observed_at=%s\n' "$head" "$main" "$branch" "$mode" "$observed_at"
