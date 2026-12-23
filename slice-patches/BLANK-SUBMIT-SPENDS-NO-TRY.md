# BLANK-SUBMIT-SPENDS-NO-TRY, cut again on the Geometry tool

Submit does nothing until something is entered, and the server refuses an empty response from any
device: no try, no grade, no evidence. **Box (a): every student sees it, so it needs the owner's own yes
before it merges.**

| | |
| --- | --- |
| Base | main `32a5b9bb4` + GEOMETRY-A (`7f70be831`) + TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE (`4b26140bd`), tree `dc6c914121ffe4ac72f90e9d919d95fe0ac2b1cb` |
| Head | `84ab53bb079777d3d66ee2ca831f41bf690cadaa` |
| Tree after it | `8be7a00bddabf190d4d25be83fc83d7c67b1e8fa` |
| sha256 | `c4c01f4a84a85f5946c3bfa3f020d004ca06cdb34766028a48f816b27b4fc69a` |
| Files | 165 |

It replaces `0002` in `docs/handoffs/lanes/blank-submit/`. The two patches behind it, cut again to follow it:

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `BLANK-ATTEMPTS-COUNT.patch` | `0a49a322739b48024331b545cd2d2d6ae4e4701a071307c5c2e976524afa16e9` | `e4315a0f40cf1e8685a0ee03036c11375fdc8a0e` |
| `TEST-BLANK-IS-UNANSWERED.patch` | `7de843fded3c4f2dec0237e492acf6cd56230bf2573c656e70a7462a8038d1dc` | `b72e5610d058f8b0c11b2a3b4877336276655bb8` |

## What is new since `0002`

- The Geometry tool (`planeFigures`) says what counts as blank.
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

## Checks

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

## Merging onto a newer main

Main has moved to `870b3d781`. A trial merge conflicts only in two ledger records
(`functions/mathPathFunctions.js.json`, `functions/testCycleFunctions.js.json`). Keep both sides' lines, then
run `node scripts/switch-ledger.mjs --base origin/main --head HEAD --write-pending`.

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

## One test to take with it

`TEST-REGRADE-BLANK-FIXTURE.patch` (base `84ab53bb0`, head `6ac4da7b64f9`, sha256
`9a6d1d3f32b6068916908eddeb797cbc1dae429dc6106cda277d94b4778bffef`), test only, one fixture. The Classroom
re-grade report's emulator test holds an old attempt whose answer box was never shown. It is blank, so today's
server records none, and five of that file's tests stopped at that line. This was missed when this patch was
delivered. The fixture is now seeded as the old record it is; every expected result is unchanged.
