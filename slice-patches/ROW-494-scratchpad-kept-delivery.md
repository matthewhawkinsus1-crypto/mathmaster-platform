# ROW-494: a saved scratchpad drawing is there when it is opened again

Polish walk row 494. The integrator, 16:41 UTC: the owner said yes (Q319). No server change.

**For the owner:** in My Math Path, Corrections and Recovery, a drawing a student saves with "Save & Close" is still there when they open the scratchpad again.

| | |
| --- | --- |
| Patch | `ROW-494-scratchpad-kept.patch` |
| sha256 | `0bb49da8a669b5d317b750280b4d205a404a9ffc934d87b744e19dd7901a1fd1` |
| Base | `main` `c31cb695c453`, cut again from `39656e05` to put Q319 in the ledger records and the note; code and tests are the same |
| Resulting tree | `99b657502079f86a64e63cf69d2445b03280d679` |
| Changed | `QuestionEngine.jsx`, `SectionRecoveryRunner.jsx` |

## What it does

The question engine already held the pages it had just saved, and dropped them on opening because these screens answered "nothing saved". It now opens them again, for the same question only. Recovery also keeps each question's pages while the student moves between questions.

**The limit, for the owner:** the drawing is in the page's memory only. A reload, or leaving the screen, still loses it, and the teacher does not see it. The secure Test patch has the same limit.

## Checks

`tests/browser/scratchpadKept.mjs`, at 1366 and 390, a line drawn with the mouse:

| | main | with the patch |
| --- | --- | --- |
| Path, Corrections, Recovery: close and open again | blank | the drawing |
| Recovery: another question and back | blank | the drawing |
| The next question | blank | blank, also when the same question is dealt again |
| A drawing in local or session storage | none | none |

- 26 checks pass; on main's code 8 miss. My first cut failed the "same question dealt again" check in My Math Path; the pages are now tied to the question's own draft key.
- `tests/platform/scratchpadKept.test.mjs`: 2 pass; with main's code put back, 2 fail. They read the source; the behaviour is held by the browser driver, which the CI step below runs.
- Ledger exit 0, its test 14 of 14, lint 0.
- First load, compressed / written: student Home +4 / 0 bytes, teacher Home -9 / 0, sign-in -3 / 0.
- Full platform suite, on the earlier cut: 22,219 tests, 22,217 pass, 0 fail, 2 skipped (the two always skipped).
- Firestore reads added: none.

## Its CI step

`ROW-494-CI-scratchpad-check.patch` (sha256 `8fd79a0cd266625f2456876ada35b615e3cd67ef4b7a5242d5be45cb80e083a5`) lands on this patch in the same pull request. It runs the browser driver in the `app-urls` job, and runs that job when only the driver changes. Nothing under `src` or `functions` changes. On main `c31cb695c453` both give tree `141cdf60e9731273218db85a4adbe753dc7d712d`, and with `EXIT-TICKET-TIMING-NEVER-SET` on top `f4473536bb5fd46c79b1f36b7de0d2d124813cb9`. The driver takes about 70 seconds and passed on every cut; the step has not run on GitHub.

## Meets other patches

Source applies cleanly with `TEST-SCRATCHPAD-KEEPS-DRAWING`, `VERDICT-IN-THE-STRIP`, `BELL-OFFLINE-ANSWER-WORDS` and Recovery's cut 1 (alone, and in the one-pull-request form); ledger records conflict with the last three. Recovery's cut 6 needs its own base, so it was not tried on this one. `SV-6-2` and pull requests #925 and #934 were not tried.

## Not checked, or not covered

- My Math Path was the real player and Corrections its real question frame, each on its own page with a made-up question. Recovery was the whole app.
- Drawing by touch, a real server, dark mode.
