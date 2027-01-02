#!/usr/bin/env bash
# The base of these patches: step 1 of the launch line joined with Monday's official list, as the launch line's own
# lane joined it (slice-patches/step-1-held/README.md on claude/lane-after-release-set), tree 05447ce8c30d.
#   bash REBUILD-THE-BASE.sh <a clone> <a new folder>      makes a worktree there. Changes no branch and pushes nothing.
set -eu; cd "$1"; OUT=$2
export GIT_AUTHOR_NAME=lane GIT_AUTHOR_EMAIL=lane@example.invalid GIT_COMMITTER_NAME=lane GIT_COMMITTER_EMAIL=lane@example.invalid
git fetch -q origin main claude/lane-after-release-set claude/lane-support-records
LIST=$(git show 4d3e5f378:slice-patches/monday-candidate/PROVISIONAL-LIST.tsv); P=$(mktemp)
git worktree add --detach "$OUT" 39c9edb0c258 > /dev/null 2>&1; cd "$OUT"
# 1. Monday's official list, each patch checked by its sha256 and its tree.
tail -n +2 <<< "$LIST" | while IFS=$'\t' read -r branch patch sum tree; do
  git fetch -q origin "$branch"; for c in $(git log --format=%H FETCH_HEAD -- "$patch"); do
    git show "$c:$patch" > "$P" 2> /dev/null || continue; [ "$(sha256sum < "$P" | cut -c1-64)" = "$sum" ] && break; done
  [ "$(sha256sum < "$P" | cut -c1-64)" = "$sum" ] || { echo "no such patch: $patch"; exit 1; }
  git apply -3 --index "$P" 2> /dev/null; [ "$(git write-tree | cut -c1-12)" = "$tree" ] || { echo "another tree after $patch"; exit 1; }
done
git commit -qm "Monday's official list"; MONDAY=$(git rev-parse HEAD); git log -1 --format='Monday, tree %T (7f01064137d2)'
# 2. Step 1's end with main joined. Only ledger records clash; main's stand.
git checkout -q --detach 293a25167f; git merge -q --no-commit 39c9edb0c258 > /dev/null 2>&1 || true
git checkout -q --theirs -- docs/plans/switch-ledger/functions/lib docs/plans/switch-ledger/functions/shared/districtTenancy.mjs.json 2> /dev/null || true
git add -A; git commit -qm "step 1 with main"; STEP=$(git rev-parse HEAD)
# 3. git's own merge of the two, its marks named as that lane's were, and that lane's join.
MERGED=$( (git merge-tree --write-tree "$STEP" "$MONDAY" || true) | head -1); git read-tree -u --reset "$MERGED"
grep -rlE '^(<<<<<<<|>>>>>>>) ' . --exclude-dir=node_modules --exclude-dir=.git | xargs sed -i -E "s/^<<<<<<< $STEP/<<<<<<< 7c4226509691/; s/^>>>>>>> $MONDAY/>>>>>>> f4c1ddd99602edc975805c9558a4ce856786d8e2/"
git add -A; echo "merged, tree $(git write-tree) (23964c69a1a2)"
git show origin/claude/lane-after-release-set:slice-patches/step-1-held/REHEARSAL-JOIN-WITH-MONDAYS-LIST.patch > "$P"
[ "$(sha256sum < "$P" | cut -c1-12)" = db6a38c2f57f ] || { echo "that lane's join has changed"; exit 1; }
git apply --index "$P"; git commit -qm "base: step 1 with Monday's list"; git log -1 --format='THE BASE, tree %T (05447ce8c30d)'
