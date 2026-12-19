#!/usr/bin/env bash
set -euo pipefail
cd /tmp/claude-0/s/014434138360/scratchpad/wt-r3
R3_SWITCH=true  npx vite build --config ../r3-check/vite.r3.config.mjs
R3_SWITCH=false npx vite build --config ../r3-check/vite.r3.config.mjs
