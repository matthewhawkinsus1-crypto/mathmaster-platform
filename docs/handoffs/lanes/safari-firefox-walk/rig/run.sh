#!/usr/bin/env bash
# THE WHOLE WALK ON ONE ENGINE: bash run.sh <chromium|firefox|webkit>. Start the rig first: SCHOOL=1 bash start.sh
# Firefox and WebKit from a folder that is not the container's own: PW_ENGINES=<folder>. The block is proved in that engine first.
RIG=$(cd "$(dirname "$0")" && pwd); export ENGINE=${1:?engine} RIG_WORK=${RIG_WORK:-/tmp/mathmaster-rig}; L=$RIG_WORK/logs
"$RIG/in.sh" node "$RIG/seed.mjs" && "$RIG/in.sh" node "$RIG/prove.mjs" || exit 1
for SIZE in 1366x768 1024x768 390x844; do export SIZE
  "$RIG/in.sh" node "$RIG/walk.mjs" 'engine|teacher|storage|balance' > "$L/walk-$ENGINE-$SIZE-a.txt" 2>&1 &
  STEPS=b "$RIG/in.sh" node "$RIG/walk.mjs" 'grading|mathInput|warmUp' > "$L/walk-$ENGINE-$SIZE-b.txt" 2>&1 &
  STEPS=c "$RIG/in.sh" node "$RIG/walk.mjs" tools > "$L/walk-$ENGINE-$SIZE-c.txt" 2>&1 &
  wait; "$RIG/in.sh" node "$RIG/signin.mjs" > "$L/walk-$ENGINE-$SIZE-d.txt" 2>&1
done; grep -hE "steps ok| of 8 ok" "$L"/walk-"$ENGINE"-*.txt
