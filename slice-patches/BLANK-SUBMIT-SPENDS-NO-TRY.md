# BLANK-SUBMIT-SPENDS-NO-TRY, cut again on main

Submit does nothing until something is entered, and the server refuses an empty response from any
device: no try, no grade, no evidence. **Box (a): every student sees it, so it needs the owner's own yes
before it merges.**

| | |
| --- | --- |
| Base | main `60a4f37aa616` |
| Tree after it | `6c4353a9bfcdad64009a764558f4be068e8bf880` |
| sha256 | `425eed29f0d16b19d6ae81f336ff06312d8824e06bfefdb601fcfa74b17a1e6a` |
| Files | 164 |

It replaces every earlier cut. Cut again on 24 December 2026 for the owner's Q375 ("goes first"). Its merge is
a later question to the owner. The patch file is byte for byte the one first cut on `498674247c56`.

## What changed in this cut

- **It stands alone.** The cut before followed the Geometry tool and TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE. Neither
  is on main, so the Geometry tool's blank rule and its name in one test are left out. `declareTool` refuses a
  tool without a rule, so that tool must bring its own when it lands.
- The one-line fixture that was `TEST-REGRADE-BLANK-FIXTURE.patch` is inside it.
- No app or server line was written by hand for this cut: only two CI lists and the ledger's records conflicted.

`GREYED-SUBMIT-IS-REACHABLE`, `BLANK-ATTEMPTS-COUNT` and `TEST-BLANK-IS-UNANSWERED` are cut again on top, in that order.

## Checks on this cut

- Full platform suite: 22,573 tests, 22,571 pass, 2 skipped, 0 failed. `tests/tools`: 2,031 of 2,031.
- Lint 0, the build passes, the switch ledger is clean.
- Emulator, no failure: 139 of 139 for the submission files, 113 of 113 for the callable boundaries, 152 of 152
  for Path, Live Challenge, Corrections and secure Tests, and 5 of 5 for the Path choice report, run by its own
  script.
- Browser: 74 drivers of the student gate and its neighbours, `blankSubmit.mjs` among them, two secure Test drivers,
  and 16 journey and check files where a student presses Submit. All pass. One driver ran out of time while the
  machine was shared and passes by itself. `secureAccessParity` passed on the base before and was not run again.
- Audit ten: TAKE, nothing owed.

## First load (bytes as written / as downloaded, fixed build stamp)

| | Main | This patch | Change, downloaded |
| --- | --- | --- | --- |
| Sign in | 431,838 / 137,019 | 431,838 / 137,023 | +4 |
| Student home | 2,169,887 / 706,569 | 2,173,268 / 708,224 | +1,655 |
| Teacher home | 2,518,584 / 821,140 | 2,521,965 / 822,791 | +1,651 |

The budget check passes with no baseline raised.

## What is new since `0002`

- A tool behind a switch that is off must say so too, by a generated test.
- Recovery Practice's refusal has its own test through the Recovery action. The page had said it was run;
  it was not until now.
- **The save line.** A page opened before the release can still queue an empty answer. When the server
  dropped it, the page said the assignment was "no longer available", which is false. It now says "Nothing
  was entered, so no try was used. Enter an answer first."

## For the release notes

> A student whose MathMaster page was open before this release may, after pressing Submit with nothing
> entered, still read that the assignment is no longer available. It is. No try was used and no work was
> lost. Reloading the page puts the right words there.

## Checks on the cut before

- Full platform suite at this head: 22,135 tests, 22,133 pass, 2 skipped, 0 failed.
- `tests/tools`: 2,032 of 2,032. Lint 0. The build passes.
- Switch ledger 0, measured from main `32a5b9bb4`. Measured from `4b26140bd` it is not 0: the Geometry
  tool's own file is new against main, so its record covers the whole file.
- Emulator callables (assignment, Path, Live Challenge, Recovery, graph rush, line graph): 62 of 62, run
  before the save-line commits, which change page code only.
- Browser: `tests/browser/blankSubmit.mjs` passes, and so does the Geometry tool's driver, with its switch
  on, at both sizes.
- Five planted faults turned the tests red: Path, assignment and Recovery refusals, the Geometry rule, the
  save line.
- The two patches behind it: their own tests 25 of 25, the count tool on the emulator 2 of 2, lint 0,
  ledger 0. The full suite was not run again on them.

## Known gap

A tool that already greyed its own Submit (for example Response Formats, Radical Workshop, Matrix Lab, Open
Sort Board) keeps the browser's `disabled`, as it does today: Tab skips that button and the spoken line is
not heard. The words show and no try can be spent. The question frame lane found it.
`GREYED-SUBMIT-IS-REACHABLE`, on top of this, fixes it.

## Not checked

- The false sentence on a page opened before the release cannot be fixed from here (see above).

## To settle when GEOMETRY-A6 lands

Audit eight: `useBlankSubmitRef` removes `aria-disabled` when the work stops being blank, even if the tool set it
itself in the same step. No tool does today. Shapes on the Plane will: Submit is then faded and does nothing, but a
screen reader is not told. The clean-up should put back what the tool asked for.

## When #958 lands

It meets this patch in `App.jsx`, `durableActionOutbox.js`, `saveStatusModel.js` and `submitAndFinish.test.mjs`. Keep
both sides. In the save line, waiting work is told first: `held` wins over `blank` when one tally has both. The
join goes back to audit ten.
