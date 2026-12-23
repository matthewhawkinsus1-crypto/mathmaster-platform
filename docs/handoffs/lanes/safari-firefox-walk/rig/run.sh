#!/bin/sh
# ONE COMMAND PER ENGINE: run.sh <chromium|firefox|webkit> [folder of the engines]. Needs harness.sh, serve-school.mjs and rig.sh up.
# First the block is shown to hold in this engine; only then is a page of the build opened.
E=$1; export ENGINE=$E; [ -n "$2" ] && export PW_ENGINES=$2; D=<scratch>/rig; L=<scratch>/logs; W=<scratch>/walk
$D/in.sh harness.pid env REQUEST_LOG=$L/block-$E.jsonl node $D/blockcheck.mjs || exit 1
for size in 1366x768 1024x768 390x844; do export SIZE=$size
  $D/in.sh harness.pid env REQUEST_LOG=$L/req-$E.jsonl node $D/walk.mjs $W 'engine|teacher|storage|balance' > $L/walk-$E-$size-a.txt 2>&1 &
  $D/in.sh harness.pid env REQUEST_LOG=$L/req-$E.jsonl STEPS=b node $D/walk.mjs $W 'grading|mathInput|warmUp' > $L/walk-$E-$size-b.txt 2>&1 &
  $D/in.sh harness.pid env REQUEST_LOG=$L/req-$E.jsonl STEPS=c node $D/walk.mjs $W tools > $L/walk-$E-$size-c.txt 2>&1 &
  wait; $D/in.sh ns.pid env REQUEST_LOG=$L/req-$E.jsonl node $D/signin.mjs $W > $L/walk-$E-$size-d.txt 2>&1
done; grep -hE "steps ok| ok$" $L/walk-$E-*.txt
