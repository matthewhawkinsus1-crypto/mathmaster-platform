#!/bin/bash
# exactbuild.sh <repo dir> <out dir>: the build budget:exact makes, kept.
set -e
cd "$1"
VITE_MATHMASTER_GIT_SHA=000000000000 VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z node node_modules/vite/bin/vite.js build --outDir "$2" --emptyOutDir > "$2.log" 2>&1
