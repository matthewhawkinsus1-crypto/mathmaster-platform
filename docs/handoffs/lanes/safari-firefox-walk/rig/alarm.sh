#!/usr/bin/env bash
# alarm.sh: proves the REACHED alarm (alarm.mjs), then that a CI command cannot end with 0 after it rang (ci-node/node).
# Needs no running rig. RIG_TREE as in start.sh. Exit 1 on any miss.
RIG=$(cd "$(dirname "$0")" && pwd); export RIG_TREE=${RIG_TREE:-$(cd "$RIG/../../../../.." && pwd)}; RIG_WORK=$(mktemp -d); export RIG_WORK REQUEST_LOG=$RIG_WORK/logs/browser.jsonl; mkdir -p "$RIG_WORK/logs"; bad=0
unshare -n -m -p -f --mount-proc --kill-child python3 "$RIG/network.py" bash "$RIG/sealed.sh" timeout 180 node "$RIG/alarm.mjs" || bad=1
T=$RIG_WORK/t; mkdir -p "$T/tests/browser"; cd "$T" || exit 1; echo > warm.mjs
try() { echo "$2" > tests/browser/x.mjs; RIG=$T RIG_NODE=$(command -v node) RIG_LIMIT=20 RIG_STEP=s bash "$RIG/ci-node/node" tests/browser/x.mjs > /dev/null 2>&1; local got=$?; [ $got = "$1" ] && echo "ok   $3: exit $got" || { echo "FAIL $3: exit $got, wanted $1"; bad=1; }; }
try 9 "console.log('!!! REACHED x'); process.exit(0)" 'the alarm rang and the driver ended itself with 0'
try 0 "console.log('fine')" 'no alarm, passed'
try 3 "process.exit(3)" 'no alarm, failed: its own number is kept'
rm -rf "$RIG_WORK"; [ $bad = 0 ] && echo 'the alarm is proved' || echo 'THE ALARM IS NOT PROVED'; exit $bad
