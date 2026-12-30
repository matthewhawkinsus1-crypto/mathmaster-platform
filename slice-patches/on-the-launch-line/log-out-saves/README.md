# Log Out waits for the answer a student has just typed

**NEEDS THE OWNER'S YES (Q777). Not to be placed before it.** For the end of the launch list's third step. What was found: [WHAT-WAS-FOUND.md](../real-rules-wait/WHAT-WAS-FOUND.md), part 2.

Log Out in a lesson sent the last draft but signed out without waiting, so an answer typed in the last 2.5 seconds was not saved to the server. Now Log Out waits for that save, 2 seconds at most, then signs out whether or not it was saved.

**What a student sees:** the lesson goes at once, as before. If something is still being saved, the screen says **"Saving your work…"**, then the sign-in screen comes. With nothing left to save, and for a teacher, Log Out is as it was. The words are new, and are part of the owner's yes.

| Patch | sha256 | On | Tree after |
|---|---|---|---|
| `LOG-OUT-SAVES-THE-LAST-DRAFT-on-main.patch` | `d4ea2038a651` | main `23f5bdcca7c9` | `70e957d622c1` |
| `LOG-OUT-SAVES-THE-LAST-DRAFT-for-step-3.patch` | `f542f9c7bbf0` | the third step's end, `313c3a765a16` (list at `afc3f8d44`) | `06c626807dc2`; after 61, `a3bc42248c7e` |

On the list as it is at `eb49e40c0`, one tests-only patch more, it goes on unchanged: `9272dd36de06`; after 61, `479b064191a2`; ledger 0.

One or the other, never both: the same change in `src/`, joined by hand only in the workflow file and one ledger file. The held new-view switch (`4d8191449905`) still goes on after it.

## In a real browser, with the real rules

New journey `npm run test:log-out-saves-browser:emulator`, a ninth step of the CI job `real-rules-browser` (seventh on main; the job's limit goes up by as much as the step's, 8 minutes or more).

| | Main | With the patch |
|---|---|---|
| Answer typed, then Log Out at once: on the server | **no** | yes; signed out in about 0.25 s |
| The same answer on another Chromebook | **empty** | there |
| The next student on that page | own Home, nothing of it | the same |
| A save that never gets an answer | signed out | signed out in 2.4 s; the answer is still on that Chromebook |
| Answer submitted, then Log Out at once | graded once | graded once |

Passing with the patch: on the third step, `shared-device-supports`, `shared-device-sign-out`, `late-sign-in-answer`, `stored-copy`, `real-rules`, `student-first-sign-in`; on main, the four of these it has that were run (`shared-device-supports`, `stored-copy`, `real-rules`, `late-sign-in-answer`).

## First load, built both ways

| Bytes added | As written | As downloaded |
|---|---|---|
| Sign-in, main / third step | 48 / 48 | 28 / 27 |
| Student Home, main / third step | 395 / 384 | 155 / 204 |
| Teacher Home, main / third step | 395 / 384 | 155 / 204 |

**This adds to the first load, so it needs the owner's yes too.** The size check passes on the third step.

## Checks

- Ledger 0 and lint 0 on all ends; its hunks are boxed (a).
- Related tests: main 4,819, third step 5,097. Two failed on each for this patch, a pinned line and a count of journeys; both tests are updated and pass. On the third step six built-in AI tests also fail here, with and without the patch: this checkout lacks the package `@anthropic-ai/sdk`.
- Five new platform tests; four changes that break the wait each turn one red, and a fifth (no limit on tries) never ends. No test name removed. No full run, and the other CI browser jobs were not run.

## Not covered

- A session that ends another way, by Log Out in another tab or when the visit's time runs out, does not wait. The answer stays on that Chromebook.
- A Recovery's answers are sent as they are typed, by code of their own; Log Out does not wait for one still on its way. Read in the code, not tried.
