#!/usr/bin/env bash
set -euo pipefail
cd /tmp/claude-0/s/014434138360/scratchpad/wt-r4
R4_QUERIES=true  npx vite build --config ../r4-check/vite.r4.config.mjs
R4_QUERIES=false npx vite build --config ../r4-check/vite.r4.config.mjs
