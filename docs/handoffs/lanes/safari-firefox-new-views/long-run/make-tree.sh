#!/usr/bin/env bash
# make-tree.sh <new folder>: the integrator's end d2941fbe7e47 with patches 1 to 8, 10 and 11 on it, for the long runs.
# Base commit for ci.mjs --base: the line "base" it prints. Run it from a checkout of claude/lane-safari-firefox-new-views.
set -euo pipefail
HERE=$(cd "$(dirname "$0")/../../../../.." && pwd); P=$HERE/slice-patches/safari-firefox-new-views; D=slice-patches/launch-trial-other-side
git -C "$HERE" fetch -q origin claude/lane-after-release-set
T=$(mktemp -d); git -C "$HERE" archive 0efb9ca4b $D | tar -x -C "$T"
git -C "$HERE" worktree add -q --detach "$1" 6899d1248; cd "$1"
for f in $(LC_ALL=C ls "$T/$D" | grep '\.patch$' | awk '{n=substr($0,1,2)+0; if (n>=34 && n<=61) print}'); do git apply --index --whitespace=nowarn "$T/$D/$f"; done
[ "$(git write-tree)" = d2941fbe7e4735fd6c5717ee00671ca00f8e0e61 ] || { echo "not the integrator's end"; exit 1; }
git -c commit.gpgsign=false commit -qm "the integrator's end"; echo "base $(git rev-parse HEAD)"
for f in "$P"/1-*.patch "$P"/on-end-d2941fbe7e47/2-*.patch "$P"/on-end-d2941fbe7e47/3-*.patch "$P"/4-*.patch "$P"/5-*.patch "$P"/6-*.patch "$P"/7-after-3-*.patch "$P"/8-*.patch "$P"/10-*.patch "$P"/11-*.patch; do git apply --index "$f"; done
git -c commit.gpgsign=false commit -qm "patches 1 to 8, 10 and 11"; T12=$(git rev-parse HEAD^{tree} | cut -c1-12); echo "tree $T12"; [ "$T12" = 1e40dec09b85 ]
