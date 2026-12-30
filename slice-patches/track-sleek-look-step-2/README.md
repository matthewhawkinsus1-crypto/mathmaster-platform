# Track 3, step 2: new polish on the Library and Assignments, after the READY line

**To be cut again on the launch line's tip, with the READY line; these files stay as they were audited until then.**

**It does not touch the READY line** (`../track-sleek-look/`, website end `2d06479e6cf5`, full end `dfe325c7aaab`). These four go after its 0103 and before its SERVER files: `git am slice-patches/track-sleek-look-step-2/0*.patch`. Each file holds two commits, the change and its ledger records.

| File | Claimed as | What | sha256 | Tree after | Owner | First load so far, against `2d06479e6cf5` |
| --- | --- | --- | --- | --- | --- | --- |
| `01-LIBRARY-OPENS-ITS-LESSON.patch` | item 3 | a lesson pressed in the Library opens in Assignments at that lesson | `09f7502387e7207f458e63c10d8d59dde041d5f8a766a6b680dfa4ce3b4ae053` | `1e6170b18aa5eaf89309f47d614a26427bcabf3b` | O49, 25 December | 0 / +1 / +1 |
| `02-MOVE-TO-FOLDER-SAYS-IF-IT-FAILED.patch` | item 4 | Move to Folder says so when the save is refused (polish walk row 277) | `fd48af3b816f1f11847013ce86c45446e207c335d47007ecfb5ada29f0dd4dcc` | `5f4bb540c5586ba11f756ba105f7a97596738686` | yes, Q710, 30 December | 0 / 0 / -1 |
| `03-PLANE-SPACE-NAMED-IN-CASE-REVIEW.patch` | item 1 | the case review knows Plane Space by name; nobody sees it while the tool is off | `5082ee7fe7cb3b29c876351dd36edb2fcea35f6ce2d6696e2e961f0c4234ae69` | `e06f76b83a4524a4a1f20930311e7a9cb1a46f21` | none needed | 0 / +1 / +2 |
| `04-LIBRARY-FOLDER-SAID.patch` | item 5 | the Library's chosen folder is told to a screen reader; nothing changes to the eye | `cf2b11dbcb7ee2c5d0147c05ca3c004b3cc1f30948c619892ccb5d4d8cb5ae5a` | `dabaf773401130e12c5f82eeae583b293220ce09` | none needed | 0 / +1 / +2 |

**Website end `dabaf773401130e12c5f82eeae583b293220ce09`. Full end, with the line's SERVER-01 to 23 and WORKFLOW-01 and 02 after them, as they are: `9a1be2058fc0bbf2e079b0fe843d945375d4cc65`.** Ledger from `c7d76ab2144f` in one step: 0 after each file and at the full end.

**First load** (`measure.mjs`, sign-in / student Home / teacher Home, gzip bytes): 138,273 / 662,938 / 787,230 before; 138,273 / 662,939 / 787,232 after all four: **1 and 2 bytes more; the owner's yes, Q710, 30 December.** At the full end 138,273 / 662,936 / 787,229, against 662,936 / 787,230 on the READY full end.

**No switch:** each shows as soon as it lands. **Nothing under `functions/`, in the rules or in `.github/`.**

**Ran on the full end, 30 December 2026:** the whole suite, 25,641 tests, 25,639 pass, 0 fail, 2 skipped; `tests/tools` 2,201 of 2,201; lint 0. browser jobs `teacher`, `teacher-new-view`, `app-urls`, `polish-screens`, `polish-screens-2`: 5 of 5 pass, every command 0, in the sealed rig. **Not run:** the emulator suites, the other browser jobs.

**Pictures of 02 for the owner** (`pictures/`): the made-up school, the save refused on purpose, at 1366 by 768 and 390 by 844. Usual view: Assignments, a lesson's three dots, Move to Folder, Save Folder. New view: Plan, Assignments, then the same. The notice shows and the folder box stays open in all four. The first try at the new view failed because the scratch script looked for a place called Assignments in the bar; it is under Plan. Only that script was changed.

**Audit three, 30 December, 04:49 UTC:** 01 and 03 CONFIRMED; 02 CONFIRMED, TAKE once the owner says yes; 04 TAKE.

## Against the older cuts (`../assignments-library/`)

- **01**, from `AFTER-THE-FOURTH-SET-THREE.patch`: it meets track 2 at the top of `assignmentsTabView.jsx`. Track 2's lines stay as they are; ours stand beside them. Its note no longer says HELD. Two of track 2's ledger records are joined with ours, both reasons kept.
- **02**, from `MOVE-TO-FOLDER-SAYS-IF-IT-FAILED.AFTER-THE-TWO.patch`, and **03**, from `AFTER-THE-FOURTH-SET-THREE.patch`: the same lines; ledger records made again.
- **04 is new.** Its one test is red with any one of the three marks taken out, and when an unchosen folder says "false".
- **Not here:** "The review before assigning speaks of the lesson in front of it". It waits for the integrator's word on `LessonPreflightModal.jsx`.
