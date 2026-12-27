# Approved work of 23 and 24 December, cut again on the main of 27 December

Main `7205e19b49f0`. Four screen patches in this order, one commit each, and one server patch by itself on main. Nothing here is on main already, but one line of #947 (below).

| File | From | Owner's yes to merge | sha256 | Tree after it | First load, gzip: sign-in / student Home / teacher Home |
| --- | --- | --- | --- | --- | --- |
| `1-TYPED-SETS-AND-BARS-970.patch` | #970 | Q340, Q400 | `105c3b8b523541ba5791aab30914956595793bc0b08cf8f7609f05c83dd59a2f` | `e7658d15ccbc0613bed4e34a118229eafcaf1584` | -4 / +3 / -3 |
| `2-STATE-TEST-WORDS-971.patch` | #971 | Q353, Q381 | `77c68f029824065b829ffd3d914cd139786a7f17155416af773a5becf690789f` | `9fc7725e7a2d5e59d399524fb30482f5568b25e3` | -1 / -31 / -53 |
| `3-SHORTER-HINTS-972.patch` | #972 | Q354, Q393 | `6c269775ed64519c2c3caf0ddc9e0e28213269933b7b7bd511f0bb39d0d388ff` | `1a1161e35ba55adc3c3f9bb3228929d2baf784fd` | +1 / -21 / -3 |
| `4-ACCESSIBILITY-GAPS-947.patch` | #947 | Q287 | `63e1445500a8b95890937e8404d10a80e65461aadf7eda79e90a3cad1b9bbacf` | `da7ea79fec9101ea309d2218cf6658604d8402ea` | +4 / +17 / +58 |
| `SERVER-LAB-NAMED-BY-ITS-LESSON-987.patch` | #987 | Q431; its functions release is a separate yes | `622cde43468458f28a3bcd1f403036368379c45df68902b8f584fe3447dc1011` | `286330690c0381d2ba18a494dcc1499c2132860d` on main alone | none, no screen file |

All four together against main: sign-in 0, student Home -32, teacher Home -1 bytes. All five together: tree `c9db758ff29c`. The first three each apply on main alone; the fourth needs the first (one ledger record file).

## What changed against what the owner approved

Every added and removed line of the product was compared with the pull request's. The words are the same.

- **#970:** none.
- **#971:** the two notes in the standards file moved with the file main has since split: `functions/shared/texasStandardFacts.mjs`. No screen reads them.
- **#972:** none in the product. Main has since replaced two of the lessons a test's saved hints come from, so that saved copy was made again: 33 records, in their hints alone.
- **#947:** one of its eight marks already stops on main, so that line is left out. The PDF must still not be described as PDF/UA.
- **#987:** none.
- In each note, the line that waited for the owner now gives the yes.

## The lanes lead's rows

None of rows 21, 22, 30, 39, 42, 59 and 60 holds any of this. They share files: 21 and 59 `TexasStandardsDashboard.jsx`, 30 `App.css` and `LiveChallengeStudent.jsx`, 39 `MathInput.jsx`, 60 `esSupport.js`, 22 one test helper.

Tried on rows 65, 66, 59, 39 and 30 in the lead's order (tree `75540ee679c3`): the code and tests of all five join by themselves. Three ledger record files clash (`App.css`, `MathInput.jsx`, `TexasStandardsDashboard.jsx`): keep both sides' records. Row 21's words for the dashboard and row 60's Spanish lines apply after these. Whichever lands second is cut again for its records.

## Checks

- Ledger from main: 0 at each step and in one step; 0 for #987 alone. Lint 0, theme colors pass, build and first-load budget pass.
- Browser checks that come with them, clean, and failing on main's code: `mathEntryContract` (190), `accessibilityLessonNotesPdf`, `accessibilityReportGaps`.
- #987: its 16 emulator tests pass.
- Running: the whole unit suite on the four and on #987, every emulator suite on #987, and nine browser jobs on the four, with both halves of `polish-screens`.
