#!/bin/bash
# full.sh <tag>: the platform suite in four parts, in lb3; a part that ended is kept
S=/tmp/claude-0/s/849138938132/scratchpad; t=$1; cd $S/lb3 && git checkout -q -f --detach "$t" || exit 97; shopt -s nullglob; L=(tests/platform/*.test.mjs); [ ${#L[@]} -gt 1000 ] || { echo "REFUSED: ${#L[@]} test files" >> $S/ev/full.log; exit 97; }
for s in 1 2 3 4; do [ -f $S/ev/full.$t.$s.ok ] && continue; timeout 3600 bash $S/runtests.sh . $S/ev/full.$t.$s --test-concurrency=3 --test-shard=$s/4 "${L[@]}"; c=$?; echo "$t shard $s exit $c $(grep -E '^# (tests|pass|fail|skipped)' $S/ev/full.$t.$s | tr '\n' ' ') $(grep '^not ok' $S/ev/full.$t.$s | head -5)" >> $S/ev/full.log; touch $S/ev/full.$t.$s.ok; done; echo "done $t" >> $S/ev/full.log
