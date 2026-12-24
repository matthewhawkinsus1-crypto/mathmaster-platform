#!/bin/bash
# The emulator and made-up students only. From anywhere:
#   bash run.sh same8 <checkout>                        the harness against itself, 8 students, record for record
#   bash run.sh time <checkout> <students> <ms> <out>   plan and run; ONLYRUN=1 leaves the plan out
#   bash run.sh check <checkout> <deleted> <staying> <ms> <out>   the tool's plan and run, then its check, timed, by itself
# <checkout> is a checkout with `npm ci` run in it and in its functions folder.
set -u
here=$(cd "$(dirname "$0")" && pwd); how=$1; export TREE=$(cd "$2" && pwd)
node="node --import ./tests/integration/support/emulatorTransactions.mjs '$here/profile.mjs'"
one() { (cd "$TREE" && NODE_OPTIONS=--max-old-space-size=7000 npx firebase emulators:exec --only firestore,auth --project demo-purge-profile --config "$here/firebase.json" "${cmd:-$node}" 2>&1 | grep -E '^##|^[a-zA-Z]+ +[0-9.]+ s|plan = run|asked|^done|^seeded|BAD|Error: [^l]' | grep -v Metadata); }
if [ "$how" = same8 ]; then
  export N=8 GAMES=8 SCALE=0.1 DELAY=0; out=$(mktemp -d)
  INDEX=1 OUT=$out/harness.json one; INDEX=0 OUT=$out/emulator.json one
  if [ -s "$out/harness.json" ] && cmp "$out/harness.json" "$out/emulator.json"; then echo "SAME: $(sha256sum < "$out/harness.json" | cut -c1-16)"; else echo DIFFERENT; exit 1; fi
elif [ "$how" = check ]; then
  export N=$3 GAMES=$3 STAY=$4 SCALE=${SCALE:-0.01} STAYSCALE=${STAYSCALE:-0.9} DELAY=$5 OUT=$6; rm -rf "$OUT.plan"; cmd="PART=make $node && PART=stay $node && PART=check $node"; one
else
  export N=$3 GAMES=$3 SCALE=${SCALE:-0.9} DELAY=$4 OUT=$5; one
fi
