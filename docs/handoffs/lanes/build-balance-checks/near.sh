#!/bin/bash
# Runs a computed list of platform or tools tests. An empty list would make node run every test file in the tree,
# the emulator suites included, so this stops unless the list has names and each is a plain test file.
[ $# -gt 0 ] || { echo "STOPPED: empty list of tests"; exit 64; }
for f in "$@"; do
  case "$f" in *..*) ok=;; tests/platform/*.test.mjs|tests/tools/*.test.mjs) ok=1;; *) ok=;; esac
  [ "$ok" ] && [ -f "$f" ] || { echo "STOPPED: not a platform or tools test file: '$f'"; exit 64; }
done
exec ${NODE:-node} --test "$@"
