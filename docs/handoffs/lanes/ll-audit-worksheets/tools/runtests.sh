#!/bin/bash
# runtests.sh <worktree> <out> [node flags --] <files…>: runs only named platform or tools test files.
# "node --test" with an empty list runs every test in the tree, so an empty list, a name that is no file,
# or a file outside tests/platform and tests/tools stops here and nothing runs.
W=$1; O=$2; shift 2; F=(); while [[ "${1:-}" == --test-* ]]; do F+=("$1"); shift; done
cd "$W" && [ -f package.json ] && [ -d tests/platform ] || { echo "REFUSED: $W is no checkout" >&2; exit 97; }
[ $# -gt 0 ] || { echo "REFUSED: no test files named" >&2; exit 97; }
for f in "$@"; do [ -f "$f" ] && [[ "$f" =~ ^tests/(platform|tools)/[A-Za-z0-9._-]+\.test\.mjs$ ]] || { echo "REFUSED: $f" >&2; exit 97; }; done
exec node --test --test-reporter=tap "${F[@]}" "$@" > "$O" 2>&1
