# B: PREPARED, NOT APPROVED, NOT APPLIED

**This change is not on any branch.** It is a visible change for the current district, so it waits for the owner's yes. Nothing in this folder runs or is built: `B.patch` is a file, not applied.

- **Patch:** `B.patch`, two commits made with `git format-patch`, on the spine commit `1c86ad5e9` (fix A, the driver-only change). sha256 `421b5921dd6e0de2ff26232ad19ba89ea8cddb588b1220caf3cb87f81085f902`.
  1. `79c31bf31` Corrections: the answer that finishes a skill offers no "Try a fresh question".
  2. `ad9470259` Switch ledger: its 8 hunks, boxed (a) as PROPOSED, pending the owner's yes.
- **Apply, only after the yes:** `git am slice-patches/B-prepared-not-approved/B.patch` on `1c86ad5e9` or a descendant of it. Then change the ledger's "PROPOSED … not yet approved" wording to the date of the yes.

## The defect it fixes

A correct answer always closes a corrections question, so the screen offers "Try a fresh question", with focus on it. When that answer also finishes the skill, the card reloads and the next skill takes the screen by itself. For the length of that reload, the student is offered a fresh question on a skill that is already finished. A click, or Enter on the focused button, asks for it, and the server refuses: "That correction is already complete."

Reproduced in a real browser, against the emulators, on main `7309f4dc9`:
- With the question call slower than the card's reload, the red error shows over the next skill and is still there 16 s later: `defect-error-over-next-skill.png`. It stays until the next load or submit, because the refusal lands after the next skill's load has cleared the error.
- With a fast question call, the error clears when the next skill loads.
- The button also goes away by itself. That is what failed CI once on #785, and fix A tolerates it in the driver.

## What B changes

- When the answer finishes the skill, the screen says "Preparing your next question…" and offers no button. The closed-question note drops "Try a fresh one below".
- A question closed on a skill still under way offers "Try a fresh question" exactly as before.
- New: `src/platform/student/correctionNextStep.js`. Changed: `src/components/student/TestCycleCorrections.jsx`.

| Before (`before-hand-off.png`) | After (`after-hand-off.png`, retaken 2026-12-15 with the formula on screen) |
|---|---|
| "Slope from two points — corrected.", and below it "Try a fresh question" for a skill that is finished | The same moment: "Preparing your next question…", no button |

## Results (on `1c86ad5e9` + B)

- **Unit test:** `tests/platform/correctionNextStep.test.mjs`, 6 tests. Each of 5 deliberate breaks turns it red: always offering a fresh question, `>=` in place of `>`, the button drawn on a closed question alone, the feedback without the flag, no "Preparing" note. The existing corrections tests pass: 183 in all, with ciWorkflow and ciPlan.
- **Journey** (`tests/browser/testCycleLifecycleQa.mjs`): fix A's tolerance is removed. With the card's reload slowed 1.5 s during corrections, it checks at each hand-off that no fresh question is offered. Otherwise it clicks the button plainly, and it checks that no error is on screen. Green 3 times, 85 checks, 3 hand-offs each; after the check below was added, green twice more, 86 checks. Run against the screen without B, it is RED at "corrections: no error on screen — That correction is already complete."
- **The worked solution's formula at the hand-off** (added 2026-12-15, after the lead noticed the first after-picture's empty green line under "Why that works"). That line is a `<math-span>`. Formulas draw when they come on screen (`src/platform/math/ensureMathElementRenders.js`). Before B, the autofocused "Try a fresh question" scrolled the page, which brought the line on screen. With B nothing takes focus, so in the 768-pixel window the line sits below the fold. The full-page picture does not scroll, so the line was not drawn yet. In the browser with B, the line holds "120", and once scrolled into view it draws (27 by 24 pixels, read as "120"). Without B it draws the same. B does not blank it. The journey now scrolls the formula into view at the first hand-off, checks that it draws, and only then takes the picture. With the scroll left out, that check is red.
- **Lint:** passes.
- **First load:** B's code lands only in the lazily loaded TestCycleCard chunk; the file counts are unchanged (20 / 193 / 233). The first-load files grow by 9 to 26 bytes, which is the changed chunk's file name plus build-stamp noise (two builds of the same source already differ by 5 to 13 bytes). Within baseline.
- **Switch ledger:** clean, with the 8 hunks boxed (a) as proposed.
