# Two patches beside R3 and R4

Neither is applied on this branch. Apply each with `git am`.

**The order: the forms patch before the CI patch.** Without it `newClassJourney.mjs` fails now and then, on pull requests that did nothing wrong: it types the next class or student while the page is still about to empty the form.

## admin-forms-keep-typing.patch (on main 7205e19b4; applies on R4 too)

Four places on Administration emptied or closed themselves only after the whole account list had reloaded, over what had been typed or opened meanwhile: the student form, the teacher email box, the class form, and the permanent-delete window. Each now does so as soon as the server answers, and only if it still holds what was sent. Nine tests: seven fail on main, all pass with it. Ledger box d, recorded in the patch.

With every reload of the account list held for 2 seconds, on R4, `newClassJourney.mjs` passes with this patch, and failed when only the student and teacher forms were mended. It needs no wait of its own.

## real-rules-journeys-in-ci.patch (on R4: two of the journeys exist only there)

The owner said yes on 27 December 2026 (Q621): it arrives with R4. One job, `real-rules-browser`, in `full-platform-suite.yml`, with one step per journey. Seconds on a 4-core machine with nothing else running, two runs each, all passing:

| Journey | Seconds |
|---|---|
| `test:real-rules-browser:emulator` | 36, 30 |
| `test:new-class-browser:emulator` | 48, 47 |
| `test:stored-copy-browser:emulator` | 166, 161 |
| `test:district-switches-browser:emulator` | 96, 98 |
| All four | 346, 336 |

So under 6 minutes, and about 7 with setup (an estimate: the job has not run on GitHub). It runs on every pull request, drafts too, and on main, one more runner each time. `docs/ci.md` has the new counts. A change to lessons or documents alone leaves it out, as it does the other emulator jobs. It is in the suite and not in a browser workflow because the rules, the functions and the app can each break these journeys, and no one browser area holds all three.

`tests/platform/realRulesJourneysInCi.test.mjs`, in the patch, holds the job to the folder: every `tests/browser/realRules/*Journey.mjs` has one script and is exactly one step, and the job's limit (45 minutes) is above its steps' together (36).
