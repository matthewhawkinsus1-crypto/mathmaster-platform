#!/usr/bin/env bash
# THE TREE TRACK 10 WALKS, built from the pushed branches. NEVER TO BE LANDED: ledger records are left out.
#   bash make-tree.sh <a clean checkout, detached> <scratch folder>
# Ends with the tree's hash; it must be 223c3cfe13e9.
set -u; T=$1; S=$2/walk-tree-parts; REPO=$(git -C "$T" rev-parse --git-common-dir); mkdir -p "$S"; cd "$T" || exit 1
g() { git --git-dir="$REPO" "$@"; }; [ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "not clean"; exit 1; }
ex() { mkdir -p "$S/$1"; g fetch -q origin "$2" 2>/dev/null; g archive "$3" "$4" | tar x -C "$S/$1"; }
ex 0 claude/lane-after-release-set 225bf1b91d64 slice-patches/launch-trial-other-side
ex 77 claude/lane-goal-setting-build "${R77:-9e63cf830dab8e2c839116550f427e3780dc7b2d}" slice-patches/on-after-release-set
ex 78 claude/lane-review-teacher-first-hour "${R78:-023a8600817561941f44e989aedc14b633969564}" slice-patches/row-55-over-the-trial
ex 79 claude/track-demo "${R79:-7922ead973b27dd3dd97a0b1e7506b14034a7be4}" slice-patches/track-demo-on-launch-line
ex 81 claude/lane-polish-student-screens "${R81:-6447d689351c0fabc156ca4d0b28bbf682676742}" slice-patches/student-screens/on-launch-line-recut
ex 82 claude/lane-polish-fixes-question-screen "${R82:-5e69da4e9d2e402a4130d7488d5dc0d559e937fd}" slice-patches/on-track-3-launch-line
ex 83 claude/lane-polish-fixes-assignments-library "${R83:-652aa520641bfbe9f9643f7dfb2cb9f06131ca0a}" slice-patches/track-sleek-look-on-launch-line
git switch -q --detach 225bf1b91d64; X='docs/plans/switch-ledger/*'
one() { git apply --index $2 "$1" 2>/dev/null || git apply --index --3way $2 "$1" >/dev/null 2>&1; if [ -n "$(git ls-files -u)" ] || ! git diff --quiet; then git reset -q --hard; echo "  left out: ${1##*/}"; return; fi; git diff --cached --quiet || git commit -qm "${1##*/}"; }
set_() { echo "== $1"; shift; for f in "$@"; do one "$f" "--exclude=$X"; done; }
P=$S/0/slice-patches/launch-trial-other-side; for f in $(ls $P/*.patch | LC_ALL=C sort | grep -v '/01-'); do git apply --index "$f" || exit 1; done; git commit -qm trial; echo "trial list: $(git rev-parse HEAD^{tree} | cut -c1-12), must be 0dfd339e0660"
D=$S/83/slice-patches/track-sleek-look-on-launch-line; set_ 83 $(ls $D/0*.patch | LC_ALL=C sort) $(ls $D/step-2/*.patch | LC_ALL=C sort) $(ls $D/SERVER*.patch $D/WORKFLOW*.patch | LC_ALL=C sort)
set_ 81 $(ls $S/81/slice-patches/*/*/*.patch | LC_ALL=C sort); D=$S/82/slice-patches/on-track-3-launch-line; set_ 82 $D/1-ONE-TRY-SAID-ONCE-AFTER-ROW-30.patch $(ls $D/2*.patch $D/3*.patch 2>/dev/null)
set_ 78 $(ls $S/78/slice-patches/row-55-over-the-trial/*.patch | LC_ALL=C sort); set_ 77 $(ls $S/77/slice-patches/*/*.patch); set_ 79 $(ls $S/79/slice-patches/track-demo-on-launch-line/*.patch | LC_ALL=C sort)
python3 - <<'Y'
p='vite.config.js'; s=open(p).read(); a="import { NEW_STUDENT_VIEW } from './src/platform/student/newStudentViewSwitch.js'\n"; b="    define: {\n"; assert s.count(a)==1==s.count(b)
s=s.replace(a,"import { DEMO_FRONT } from './src/platform/demo/demoFrontSwitch.js'\nimport { DEMO_STUDENT_FIRST_FIVE } from './src/demo/firstFive/demoStudentFirstFiveSwitch.js'\n"+a)
open(p,'w').write(s.replace(b,b+"      'globalThis.__DEMO_FRONT__': JSON.stringify(DEMO_FRONT),\n      'globalThis.__DEMO_STUDENT_FIRST_FIVE__': JSON.stringify(DEMO_STUDENT_FIRST_FIVE),\n"))
Y
git commit -qam "row 79's two switch lines, by hand"; echo "END TREE $(git rev-parse HEAD^{tree})"
