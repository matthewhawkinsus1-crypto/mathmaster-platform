# BLANK-SUBMIT-SPENDS-NO-TRY, cut again on main

Submit does nothing until something is entered, and the server refuses an empty response from any
device: no try, no grade, no evidence. **Box (a): every student sees it, so it needs the owner's own yes
before it merges.**

| | |
| --- | --- |
| Base | main `df50a21a8c9c`, tree `1219022437d2` |
| Tree after it | `4f386c0aa1c95b752b22cbb730ced56e83e4f150` |
| sha256 | `809756063734b8ce32b9baac32d80b86ec2121205487cc41d07a786bcbb22b93` |
| Files | 167 |

It replaces every earlier cut. Its merge is the owner's, by number.

## What changed in this cut

- **Joined with late answers (#958, on main).** Main holds an answer that arrives after the close until the teacher
  decides. An empty one is refused as empty instead, so no teacher is asked to decide on nothing
  (`refuseEmptyLate` in `functions/gradingFunctions.js`, with a server test). In the save line waiting work is told
  before an empty answer, with a test that has both.
- **Both Homes now load less than main, not more.** The rules for what an empty answer is sat in the tools'
  declarations, which Home loads. They have a file of their own (`functions/shared/serverGrading/blankRules.mjs`),
  and so has the code that binds a tool's graders (`toolGraderBinding.mjs`). Both load with a question. A test keeps
  them out of the first load, and another fails for a tool without a rule.
- No rule changed: each moved as it was. The declarations are main's again.
- A tool that is new after this must add its rule in `blankRules.mjs`.

## First load (bytes as written / as downloaded, on main `df50a21a8`)

| | Main | This patch | Change, downloaded |
| --- | --- | --- | --- |
| Sign in | 431,876 / 137,063 | 431,876 / 137,075 | +12 |
| Student home | 2,170,790 / 707,080 | 2,168,553 / 706,245 | -835 |
| Teacher home | 2,519,860 / 821,799 | 2,517,625 / 820,949 | -850 |

The cut before added 1,655 to student Home and 1,651 to teacher Home.

## Checks on this cut

- Full platform suite: 22,913 tests, 22,911 pass, 2 skipped, 0 failed. `tests/tools`: 2,035 of 2,035.
- Lint 0, the build passes, the switch ledger is clean.
- Emulator, no failure: 139 of 139 for the submission files, 133 of 133 for the callable boundaries.
- Browser: 95 driver and journey files of the student gate, its neighbours and the screens where a student presses
  Submit, `blankSubmit.mjs` among them. All pass. Five needed a second run: four with a server of their own that I had
  not started at first, and one with more time than a shared machine gave it.
- Audit ten: TAKE.

## With the other patches

- **HOME-WITHOUT-GRADERS** (new-courses lane, `1048ef8f899b`, not final): this patch goes on top with no clash and gives
  tree `6b6a558d4f70` on main `df50a21a8`. The two patches' own tests, 65 of 65. Student Home is 808 bytes less with
  this patch there, teacher Home 796 less. Neither patch needs the other.
- **To land, use the cut in [after-polish-set-a](after-polish-set-a/README.md)**, with `GREYED-SUBMIT-IS-REACHABLE`,
  `BLANK-ATTEMPTS-COUNT` and `TEST-BLANK-IS-UNANSWERED` on top of it.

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

## Checks on the first cut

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

