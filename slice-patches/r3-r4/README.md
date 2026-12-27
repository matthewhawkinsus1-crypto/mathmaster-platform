# Three patches beside R3 and R4

None is applied on this branch. Apply each with `git am`.

**The order: both form patches before the CI patch.** Without them `newClassJourney.mjs` fails now and then, on pull requests that did nothing wrong: it types the next class or student while the page is still about to empty the form.

## account-forms-keep-typing.patch (on main 7205e19b4; applies on R4 too)

Administration's student form and teacher email box empty as soon as the account is made, not after the whole account list has reloaded, so what is typed for the next person is kept. Its four tests: three fail on main, all pass with it. Ledger box d, recorded in the patch.

## class-form-keeps-typing.patch (on main 7205e19b4; applies on R4 too)

The same fault in Classes & rosters, found by the audit of the patch above: the form that saves a class emptied itself after the reload, over the next class typed or another class opened with Edit. The same mend. Four tests: three fail on main, all pass with it. Ledger box d, recorded in the patch. The two form patches touch different files and go in either order.

With every reload of the account list held for 2 seconds, on R4: `newClassJourney.mjs` fails with the first patch alone and passes with both. It needs no wait of its own.

## real-rules-journeys-in-ci.patch (on R4: two of the journeys exist only there)

**The owner is asked before this one: it changes a workflow.** One job, `real-rules-browser`, in `full-platform-suite.yml`, with one step per journey. Seconds on a 4-core machine with nothing else running, two runs each, all passing:

| Journey | Seconds |
|---|---|
| `test:real-rules-browser:emulator` | 36, 30 |
| `test:new-class-browser:emulator` | 48, 47 |
| `test:stored-copy-browser:emulator` | 166, 161 |
| `test:district-switches-browser:emulator` | 96, 98 |
| All four | 346, 336 |

So under 6 minutes, and about 7 with setup (an estimate: the job has not run on GitHub). It runs on every pull request, drafts too, and on main, one more runner each time. `docs/ci.md` has the new counts. A change to lessons or documents alone leaves it out, as it does the other emulator jobs. It is in the suite and not in a browser workflow because the rules, the functions and the app can each break these journeys, and no one browser area holds all three.

`tests/platform/realRulesJourneysInCi.test.mjs`, in the patch, holds the job to the folder: every `tests/browser/realRules/*Journey.mjs` has one script and is exactly one step, and the job's limit (45 minutes) is above its steps' together (36).
