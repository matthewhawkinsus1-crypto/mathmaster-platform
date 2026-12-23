#!/usr/bin/env bash
# apply-in-order.sh <base commit> <patch> [<patch> ...]
# Applies each patch by itself on the base, reads its exit code at once, and STOPS at the first one that fails.
# Prints the tree after each. Works in an index of its own: no checkout, branch or file of yours is touched.
# EXPECT=<tree> also compares the last tree and fails if it differs.
set -u
base=$1; shift
index=$(mktemp -u); export GIT_INDEX_FILE=$index; trap 'rm -f "$index"' EXIT
git read-tree "$base" || exit 2
for patch in "$@"; do
  git apply --cached "$patch"
  code=$?
  if [ "$code" -ne 0 ]; then echo "STOPPED: exit $code from ${patch##*/}; nothing after it was tried"; exit 1; fi
  tree=$(git write-tree) || exit 2
  echo "exit 0  ${tree:0:12}  ${patch##*/}"
done
if [ -n "${EXPECT:-}" ]; then
  case "$tree" in "$EXPECT"*) echo "MATCHES $EXPECT" ;; *) echo "DIFFERS: expected $EXPECT, got $tree"; exit 1 ;; esac
fi
