#!/bin/bash

set -euo pipefail

PROJECT_DIR="${PROJECT_DIR:-/var/www/buildmyschool}"
PHP_BIN="${PHP_BIN:-php}"
NPM_BIN="${NPM_BIN:-npm}"
ENABLE_LIVE_DEV_MODE="${ENABLE_LIVE_DEV_MODE:-false}"

cd "${PROJECT_DIR}"

if [ "${ENABLE_LIVE_DEV_MODE}" != "true" ] && [ -f .env ]; then
    LIVE_DEV_ENV_FLAG="$(grep -E '^ENABLE_LIVE_DEV_MODE=' .env | tail -n 1 | cut -d= -f2- | tr -d '\r' | tr -d '"')"

    if [ -n "${LIVE_DEV_ENV_FLAG}" ]; then
        ENABLE_LIVE_DEV_MODE="${LIVE_DEV_ENV_FLAG}"
    fi
fi

run_backend_refresh() {
    echo "[developer-editor-watch] backend refresh: $(date -Is)" >&2

    if ! "${PHP_BIN}" artisan optimize:clear --no-interaction; then
        echo "[developer-editor-watch] backend refresh failed" >&2
    fi
}

run_frontend_refresh() {
    if [ "${ENABLE_LIVE_DEV_MODE}" = "true" ]; then
        echo "[developer-editor-watch] skipping build because live dev mode is enabled" >&2
        return 0
    fi

    if [ -f public/hot ]; then
        echo "[developer-editor-watch] skipping build because Vite hot file exists" >&2
        return 0
    fi

    echo "[developer-editor-watch] frontend rebuild: $(date -Is)" >&2

    if ! "${NPM_BIN}" run build; then
        echo "[developer-editor-watch] frontend rebuild failed" >&2
    fi
}

handle_change() {
    local path="$1"
    echo "[developer-editor-watch] change detected: ${path}" >&2

    case "${path}" in
        */resources/js/*|*/resources/css/*|*/resources/views/*|*/package.json|*/package-lock.json|*/vite.config.ts|*/tsconfig.json|*/tailwind.config.js|*/tailwind.config.ts|*/postcss.config.js|*/postcss.config.cjs|*/postcss.config.mjs)
            run_backend_refresh
            run_frontend_refresh
            ;;
        */app/*|*/bootstrap/*|*/config/*|*/database/*|*/routes/*|*/tests/*|*/artisan|*/composer.json|*/composer.lock)
            run_backend_refresh
            ;;
    esac
}

inotifywait \
    --monitor \
    --recursive \
    --quiet \
    --event close_write,create,move,delete \
    --exclude '(^|/)(node_modules|vendor|storage|bootstrap/cache|public/build)(/|$)' \
    --format '%w%f' \
    app bootstrap config database resources routes tests artisan composer.json composer.lock package.json package-lock.json vite.config.ts tsconfig.json \
| while IFS= read -r changed_path; do
    [ -n "${changed_path}" ] || continue
    handle_change "${changed_path}"
done
