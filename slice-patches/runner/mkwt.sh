#!/bin/bash
# mkwt.sh <name> <commit>: a scratch worktree at <commit> with the working tree's changed and new files copied in when <commit> is HEAD.
set -e
S=${S:-/tmp/student-view-runs}; R=${R:-$(git -C "$(dirname "$0")" rev-parse --show-toplevel)}
cd $R; rm -rf $S/$1; git worktree prune; git worktree add -q --detach $S/$1 $2
# Hard-linked copies, not symlinks: the operator load guard (scripts/lib/operatorLoadGuard.mjs) resolves real paths and
# refuses a package outside the tree, and a CI job's npm ci through a symlink empties the checkout's own node_modules.
cp -al $R/node_modules $S/$1/node_modules; rm -rf $S/$1/functions/node_modules; cp -al $R/functions/node_modules $S/$1/functions/node_modules
if [ "$3" = "--with-tree" ]; then
  { git diff --name-only HEAD; git ls-files --others --exclude-standard; } | sort -u | while read f; do mkdir -p "$S/$1/$(dirname "$f")"; cp "$f" "$S/$1/$f"; done
fi
