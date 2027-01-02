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
  # main and the preview each added a stand-in at the same place (#944, #901): keep both. Where both declare
  # the same exported name, the preview's line wins (it falls back to main's value outside the demo school).
  for f in $(git -C "$co" diff --name-only --diff-filter=U); do
    # A journey script both changed is not part of the demo school: keep main's.
    case $f in *Journeys.mjs|*journeys.mjs|*Walk.mjs|*Widths.mjs|*/submitWhatIsShown.mjs|*/newStudentView.vite.config.mjs) git -C "$co" checkout -q HEAD -- "$f"; continue ;; esac
    case $f in tests/browser/teacherWorkflow/fakeFunctions.js|tests/browser/teacherWorkflow/fixture.js|tests/browser/teacherWorkflow/fakeAuth.js|tests/browser/teacherWorkflow/fakeFirestore.js|tests/browser/teacherWorkflow/vite.config.mjs) ;; *) echo "overlay clash in $f" >&2; exit 1 ;; esac
    python3 - "$co/$f" <<'PY'
import re, sys
path = sys.argv[1]
def both(match):
    ours, theirs = match[1], match[2]
    # The demo's block is main's with a chain carried further: take the demo's.
    if theirs.startswith(ours.rstrip().removesuffix(' : null;')):
        return theirs
    # The stand-in database: where main already declares all the demo's names, main's block is the newer one.
    declared = re.findall(r'^export const (\w+)', theirs, re.M)
    if path.endswith('fakeFirestore.js') and declared and all(re.search(r'^export const %s\b' % name, ours, re.M) for name in declared):
        return ours
    # main now has a stand-in of the same name as one of the demo's: the demo's replaces it.
    if any(re.search(r'\b%s:\s*\(' % key, ours) for key in re.findall(r'^  (\w+):\s*\(', theirs, re.M)):
        return theirs
    for name in re.findall(r'^export const (\w+)', theirs, re.M):
        ours = re.sub(r'^export const %s\b.*\n' % name, '', ours, flags=re.M)
    open_entry = ours.strip() and not re.search(r'(\},|\}|;)\s*$', ours) and re.search(r'=>\s*\{', ours)
    return ours + ('  },\n' if open_entry else '') + theirs
text, count = re.subn(r'^<<<<<<< ours\n(.*?)^=======\n(.*?)^>>>>>>> theirs\n', both, open(path).read(), flags=re.S | re.M)
seen = set()
def once(match):
    names = [n.strip() for n in match[1].split(',') if n.strip()]
    fresh = [n for n in names if n.split()[-1] not in seen]
    seen.update(n.split()[-1] for n in fresh)
    if len(fresh) == len(names): return match[0]
    return 'import { %s } from %s;\n' % (', '.join(fresh), match[2]) if fresh else ''
text = re.sub(r'^import \{([^}]*)\} from (\S+);\n', once, text, flags=re.M)
open(path, 'w').write(text)
sys.exit(0 if count else 1)
PY
    node --check "$co/$f"
  done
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
