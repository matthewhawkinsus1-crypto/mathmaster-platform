#!/usr/bin/env bash
# in.sh <command...>: runs it inside the rig's sealed network, with the same guards. The saved process number only says
# where to look: after a restart it may be anyone's. sealed.sh asks the network itself, every time, before anything runs.
RIG=$(cd "$(dirname "$0")" && pwd); export RIG_TREE=${RIG_TREE:-$(cd "$RIG/../../../../.." && pwd)} RIG_WORK=${RIG_WORK:-/tmp/mathmaster-rig}
[ $# -gt 0 ] || { echo "in.sh: no command given" >&2; exit 97; }
P=$(head -1 "$RIG_WORK/pids" 2>/dev/null); [[ "$P" =~ ^[0-9]+$ ]] && kill -0 "$P" 2>/dev/null || { echo "REFUSED: the rig is not running: bash $RIG/start.sh" >&2; exit 97; }
. "$RIG/clean.sh"; exec nsenter -t "$P" -n env -u NODE_OPTIONS bash "$RIG/sealed.sh" env NODE_OPTIONS="$NODE_OPTIONS" "$@"
