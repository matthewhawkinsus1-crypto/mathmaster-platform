# The Test lifecycle driver's "Try a fresh question" press no longer races

Patch: `slice-patches/test-cycle-fresh-question-press-does-not-race.patch`
sha256: `fddaa288c6beab0a80bf0e08d8040523880d4c7b2ada6f3da2aa1bce283134d8`
Base: the firm base, commit `0ebb7031917ed283e6f5aa3ebf93d7661b2333ce` (tree 62ee00308b54)
Tree after: `ae3f7cfe324814cf3111cbeeb0f4ad1170e85d62`. Also applies on main d459c897b.
Tests only. Claimed and OK'd by the integrator (Q288). Independent of my other patches.

## The fault

`tests/browser/testCycleLifecycleQa.mjs`, the corrections loop: it looked for
"Try a fresh question", saw it, then pressed it. Once on main (d459c897b, run
51618263931) the press timed out; the re-run passed.

Cause, from `src/components/student/TestCycleCorrections.jsx`: the button shows
when a question closes. When that same answer finished the skill, the page
loads the next skill's question by itself and clears the button; when it
finished the corrections, the page becomes the retest card. So the button can
go between the look and the press. The page is right; the driver's
look-then-press was the race.

I did not reproduce the failure myself. Audit four did: with the page's
move-on delayed 2 s and a 3 s pause before the press, the old driver fails with
the same "locator.click: Timeout 30000ms"; the new driver passes its 81 checks
and meets "gone" four times. Audit four: TAKE, nothing owed.

## The change

- `tests/browser/support/pressUnlessGone.mjs` (new): press with a 5 s limit;
  if the press fails and the button is no longer on the page, that is 'gone'
  and fine; if it is still there, the press's own error is thrown.
- The driver uses it. The loop's purpose is still checked after it, unchanged:
  the retest must open within 30 s.

What it gives up: nothing that was checked. Before, "seen, then gone" failed
after 30 s; that was the race, not a finding. "There and cannot be pressed"
still fails, in 5 s instead of 30.

## Checks

- `tests/platform/pressUnlessGone.test.mjs`: 6 of 6; with the test that pins
  the pass-3 drivers in CI, 108 of 108. Lint 0.
- The driver itself, once, with the change: exit 0, 81 checks passed, 0 findings, 112 s.
- Faults 8 of 8 red: a stuck button forgiven; gone made a failure again; the
  press waiting the default 30 s; pressed without looking; a closed page
  throwing; the old look-then-press back; the retest no longer required; the
  button never pressed.
- Not run: any full suite. The vanishing button is proven with a stand-in
  button in the platform test, not in a browser.
