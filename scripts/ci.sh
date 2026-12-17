#!/usr/bin/env bash
# Every check before a push: install, typecheck, lint, unit tests, build.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
if command -v mise >/dev/null 2>&1; then eval "$(mise env -s bash 2>/dev/null)" || true; fi
PNPM="pnpm"
command -v pnpm >/dev/null 2>&1 || PNPM="corepack pnpm"

echo "== install";   $PNPM install --frozen-lockfile --silent
echo "== typecheck"; $PNPM exec tsc --noEmit
echo "== lint";      $PNPM exec biome check .
echo "== tests";     $PNPM exec vitest run
echo "== build";     $PNPM exec vite build
echo "== ok: dist/index.html"
