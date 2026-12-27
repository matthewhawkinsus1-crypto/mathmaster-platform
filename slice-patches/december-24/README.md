# Approved work of 23 and 24 December, cut again on the main of 27 December

Main `7205e19b49f0`. Four screen patches in this order, one commit each, and one server patch by itself on main. Nothing here is on main already, but one line of #947 (below).

| File | From | Owner's yes to merge | sha256 | Tree after it | First load, gzip: sign-in / student Home / teacher Home |
| --- | --- | --- | --- | --- | --- |
| `1-TYPED-SETS-AND-BARS-970.patch` | #970 | Q340, Q400 | `105c3b8b523541ba5791aab30914956595793bc0b08cf8f7609f05c83dd59a2f` | `e7658d15ccbc0613bed4e34a118229eafcaf1584` | -4 / +3 / -3 |
| `2-STATE-TEST-WORDS-971.patch` | #971 | Q353, Q381 | `77c68f029824065b829ffd3d914cd139786a7f17155416af773a5becf690789f` | `9fc7725e7a2d5e59d399524fb30482f5568b25e3` | -1 / -31 / -53 |
| `3-SHORTER-HINTS-972.patch` | #972 | Q354, Q393 | `6c269775ed64519c2c3caf0ddc9e0e28213269933b7b7bd511f0bb39d0d388ff` | `1a1161e35ba55adc3c3f9bb3228929d2baf784fd` | +1 / -21 / -3 |
| `4-ACCESSIBILITY-GAPS-947.patch` | #947 | Q287 | `fc7289bc4e9243c1670d12d0ef28152817136fbe1397340475354e771019eb53` | `14f1e5c1881ef82684d5e5d193895c5a60bca329` | +4 / +17 / +58 |
| `SERVER-LAB-NAMED-BY-ITS-LESSON-987.patch` | #987 | Q431; its functions release is a separate yes | `622cde43468458f28a3bcd1f403036368379c45df68902b8f584fe3447dc1011` | `286330690c0381d2ba18a494dcc1499c2132860d` on main alone | none, no screen file |

All four together against main: sign-in 0, student Home -32, teacher Home -1 bytes. All five together: tree `ef35af76dcef`. The first three each apply on main alone; the fourth needs the first (one ledger record file).

## What changed against what the owner approved

Every added and removed line of the product was compared with the pull request's. The words are the same.

- **#970:** none.
- **#971:** the two notes in the standards file moved with the file main has since split: `functions/shared/texasStandardFacts.mjs`. No screen reads them.
- **#972:** none in the product. Main has since replaced two of the lessons a test's saved hints come from, so that saved copy was made again: 33 records, in their hints alone.
- **#947:** one of its eight marks already stops on main, so that line is left out. The PDF must still not be described as PDF/UA. It changes the spoken name of the button "Combine with another account…", and a check main got since, `combineSameNumberJourneys.mjs`, looked for the old name: that check now looks for the new one, one line.
- **#987:** none.
- In each note, the line that waited for the owner now gives the yes.

## The lanes lead's rows

None of rows 21, 22, 30, 39, 42, 59 and 60 holds any of this. They share files: 21 and 59 `TexasStandardsDashboard.jsx`, 30 `App.css` and `LiveChallengeStudent.jsx`, 39 `MathInput.jsx`, 60 `esSupport.js`, 22 one test helper.

Tried on rows 65, 66, 59, 39 and 30 in the lead's order (tree `75540ee679c3`): the code and tests of all five join by themselves. Three ledger record files clash (`App.css`, `MathInput.jsx`, `TexasStandardsDashboard.jsx`): keep both sides' records. Row 21's words for the dashboard and row 60's Spanish lines apply after these. Whichever lands second is cut again for its records.

## Checks

- Ledger from main: 0 at each step and in one step; 0 for #987 alone. Lint 0, theme colors pass, build and first-load budget pass.
- Browser checks that come with them, clean, and failing on main's code: `mathEntryContract` (190), `accessibilityLessonNotesPdf`, `accessibilityReportGaps`.
- #987, tree `286330690c03`: the whole unit suite, 24,716 and 2,165 tests, 0 fail, 2 skipped as on main. 43 of 44 emulator scripts pass, its own 16 tests among them; the 44th, `profile:live-challenge-standings`, measures speed and is refused by the operator load guard on main too.
- The four, on `da7ea79fec91` (the end tree before that one test line): the whole unit suite, 24,722 and 2,165 tests, 0 fail, 2 skipped. The 344 near tests again on the end tree: 0 fail.
- Nine browser jobs on `da7ea79fec91`: both halves of `polish-screens`, `browser-accessibility-ratchet`, `browser-accessibility-keyboard-and-names`, `student-runtime`, `pass3-student-journeys-2`, `student-teaching`, `step-algebra-operand`, `teacher-new-view`. Four steps were red at first:
  - Combining accounts: a true clash with #947, mended as above. Clean on `14f1e5c1881e`; clean on main and on the first three.
  - `browser-accessibility-ratchet`: one screen of 95 did not open in time while the unit suite ran beside it. The whole job again, alone: clean.
  - Review My Work: this machine's server refused two files from a linked package folder. With the folder allowed: clean.
  - The operand race, a nightly step: cut off by a 25-minute limit of the lane's own, no wrong result before it. Again in full, 200 runs: clean.
- Not run: the other browser jobs.

## Audit six, 27 December, 17:06 UTC: TAKE all five, nothing owed

Its one condition, the operand race, was already clean.

## On the next main, `54ecf00dcbd1`

Files 1, 2 and 3 as they are; 4 and the server patch from `on-next-main/`. Each was cut again for one ledger record file, with both sides' records kept; no other added or removed line differs. Cut after the audit's reading.

| Step | sha256 | Tree |
| --- | --- | --- |
| 1, 2, 3 | as above | `12ef87db035b`, `64a8448c3a0e`, `4182c1db6dc9` |
| `on-next-main/4-ACCESSIBILITY-GAPS-947.patch` | `c301b4bbe203ffe9815d7c6294af40e42be230c3e6d574d0018e3abcc903355d` | `977187236621a38fe4ef119c7d867796d9c803fe` |
| `on-next-main/SERVER-LAB-NAMED-BY-ITS-LESSON-987.patch` | `0f4fa1ed4df6b95b9727a757b010dbc8ea089684fdaf619e2856547b2a87bc89` | `df7571457e4d0f1e1938656d7e8bff3918fb90f5` by itself |

Ledger 0 at each step. With all five and `after-release/STEP-KEPT-AS-THE-STUDENT-LEAVES.patch`: tree `6da5c28d6bd7`, ledger 0, 2,357 near tests, 0 fail. The whole unit suite and the browser jobs have not run on these trees.
