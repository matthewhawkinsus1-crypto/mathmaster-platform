#!/usr/bin/env bash
# in.sh <command...>: runs it inside the rig's sealed network, with the same guards.
RIG=$(cd "$(dirname "$0")" && pwd); export RIG_TREE=${RIG_TREE:-$(cd "$RIG/../../../../.." && pwd)} RIG_WORK=${RIG_WORK:-/tmp/mathmaster-rig}
P=$(head -1 "$RIG_WORK/pids" 2>/dev/null); kill -0 "$P" 2>/dev/null || { echo "the rig is not running: bash $RIG/start.sh"; exit 1; }
. "$RIG/clean.sh"; exec nsenter -t "$P" -n "$@"
