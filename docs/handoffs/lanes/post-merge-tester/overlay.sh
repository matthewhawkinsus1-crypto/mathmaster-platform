#!/bin/sh
# Lay the demo school harness (not on main yet) over a throwaway checkout of main.
#   sh overlay.sh <repo> <checkout> [commit-ish]    <checkout> is created at <commit-ish> (default origin/main)
# Nothing here is committed to the product.
set -e
repo=$1; co=$2; ref=${3:-origin/main}
base=c874fbe1d                               # main commit the harness was cut from
from=origin/claude/preview-new-student-view  # newest demo school
git -C "$repo" fetch -q origin main claude/preview-new-student-view
git -C "$repo" worktree add -q --detach "$co" "$ref"
if git -C "$co" cat-file -e HEAD:scripts/demo-school.mjs 2>/dev/null; then
  echo "main has the demo school now: use it and retire this overlay" >&2; exit 2
fi
git -C "$repo" diff --binary $base $from -- tests/browser/teacherWorkflow scripts/demo-school.mjs \
  scripts/lib/previewReviewMyWork.mjs scripts/lib/studentHomeOnDemand.mjs \
  scripts/lib/previewLiveChallenge.mjs scripts/lib/demoSchoolPreviewPage.mjs > "$co.overlay.patch"
git -C "$co" apply --3way "$co.overlay.patch" || {
  # main and the preview each added a stand-in at the same place (since #944): keep both.
  python3 - "$co/tests/browser/teacherWorkflow/fakeFunctions.js" <<'PY'
import re, sys
path = sys.argv[1]
text, count = re.subn(r'^<<<<<<< ours\n(.*?)^=======\n(.*?)^>>>>>>> theirs\n', lambda m: m[1] + ('  },\n' if m[1].strip() and not m[1].rstrip().endswith('},') else '') + m[2], open(path).read(), flags=re.S | re.M)
open(path, 'w').write(text)
sys.exit(0 if count == 1 else 1)
PY
  test -z "$(git -C "$co" diff --name-only --diff-filter=U | grep -v fakeFunctions.js)"
  node --check "$co/tests/browser/teacherWorkflow/fakeFunctions.js"
}
# main's own switch config for the new view, not the preview's.
git -C "$co" checkout -q HEAD -- tests/browser/teacherWorkflow/newStudentView.vite.config.mjs
# Tabs share one school with &together=1 (the preview shares only with &states=1, which also changes the school).
sed -i "s/const sharedByTabs = new URLSearchParams(window.location.search).get('states') === '1';/const sharedByTabs = ['states', 'together'].some((key) => new URLSearchParams(window.location.search).get(key) === '1');/" \
  "$co/tests/browser/teacherWorkflow/fakeFirestore.js"
grep -q "'states', 'together'" "$co/tests/browser/teacherWorkflow/fakeFirestore.js"
# &together walk only: a read whose path holds window.__mmFailRead fails, to see the screens' error words.
sed -i "/^export const getDoc = async (ref) => {/a\\  if (globalThis.__mmFailRead \&\& ref.path.includes(globalThis.__mmFailRead)) throw new Error('harness: read failed');" "$co/tests/browser/teacherWorkflow/fakeFirestore.js"
grep -q "__mmFailRead" "$co/tests/browser/teacherWorkflow/fakeFirestore.js"
(cd "$co" && npm ci --no-audit --no-fund >/dev/null)
