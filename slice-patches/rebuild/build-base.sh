#!/bin/bash
# build-base.sh <new worktree dir> [R5 [R6 [R7]]]
#
# Builds the base the last three switches are cut on, in a new git worktree, and then any of R5, R6, R7 named:
#   main e281c2f33
#   + R1' R2 R3 R4, the first-release lane's gated re-cut (claude/lane-first-release-readiness at 9b10d8032a,
#     slice-patches/recut-e281c2f33/)
#   + R5-PRE + R5-PRE2, this lane's two fixes (each cut on bare main, so each meets R1 to R4 in switch-ledger records only:
#     accountsFunctions.js.json, lib/districtStamp.js.json and shared/districtTenancy.mjs.json; union-ledger.py keeps
#     both sides' entries, sorted by key, as the ledger tool writes them. Any other conflict stops the script.)
#
# Run from a clone that has fetched both branches. Nothing is pushed, merged or deployed. The check is the TREE
# printed after each step (commit ids depend on the committer's name), against slice-patches/README.md.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); W=$1; shift
READY=9b10d8032a; MINE=${MINE:-origin/claude/lane-last-three-switches}
git worktree add -q --detach "$W" e281c2f33c483529aae51ee86dcca6b5aaa9e33f; cd "$W"
for r in R1 R2 R3 R4; do
  git show $READY:slice-patches/recut-e281c2f33/$r.patch | git am -q --committer-date-is-author-date
  echo "$r tree $(git rev-parse HEAD^{tree})"
done
for p in r5-pre/R5-PRE r5-pre2/R5-PRE2; do
  T=$(mktemp); git show $MINE:slice-patches/$p.patch > $T
  if ! git am -q -3 --committer-date-is-author-date $T >/dev/null 2>&1; then
    C=$(git diff --name-only --diff-filter=U)
    for f in $C; do case $f in docs/plans/switch-ledger/*.json) ;; *) echo "NOT A LEDGER RECORD: $f"; exit 1;; esac; done
    python3 "$HERE/union-ledger.py" $C; git add $C; git am -q --continue
  fi
  rm -f $T
  echo "$(basename $p) tree $(git rev-parse HEAD^{tree})"
done
for r in "$@"; do
  d=$(echo $r | tr 'R' 'r')
  git show $MINE:slice-patches/$d/$r.patch | git am -q --committer-date-is-author-date
  echo "$r tree $(git rev-parse HEAD^{tree})"
done
