# lifecycle-test-seeds-findable-questions.patch

From lane `claude/lane-ci-repair`, 23 December 2026, for the integrator:
`tests/integration/liveChallengeLifecycle.test.mjs`, run alone, fails 6 of 10 on main (the
built-in AI lane and audit ten both saw it). **A test fix; no product code, no workflow.**
Nothing here is applied to main.

| | |
| --- | --- |
| Base commit | `c9734b4b6bbe8f636b7e0d7e190248f4752cd60f` (main) |
| Tree after | `b331054268822fbc3e8f9a6aa1f54397bc6c5841` |
| sha256 of the patch | `0814c36295a59a0b23c3fb817444ff6c9dfd24551b6bebea21529229a5b77def` |

```
sha256sum slice-patches/lifecycle-test-seeds-findable-questions.patch
git checkout c9734b4b6bbe8f636b7e0d7e190248f4752cd60f
git apply --index slice-patches/lifecycle-test-seeds-findable-questions.patch
git write-tree          # b331054268822fbc3e8f9a6aa1f54397bc6c5841
```

## The cause: the test, not the product, and not a race

The test seeds three bank questions and then creates mixed Algebra I Live Challenges. It took
the first three seed questions that were "Algebra I", reading a question with no course as
Algebra I (`item.courseId || 'algebra1'`). The seed files are read in name order; the first is
`act_pathQuestionBank_seed.json`, and none of its 136 questions has a `courseId`. So it seeded
`mm_act_alg_1_linear-distribution_v21`, `mm_act_alg_2_quadratic-larger-root_v21` and
`mm_act_alg_3_radical-equation_v21`.

The server finds a mixed game's questions with `where('courseId', '==', 'algebra1')`
(`functions/liveChallengeFunctions.js`, `loadChallengeCandidates`). A document without the
field never matches. Put through every one of the server's other gates, all three pass
(active, eligible, any style, fit a 30 s round, issuable); the lookup alone leaves them out.
Zero candidates: "The secure Algebra I bank needs at least 3 usable questions before a Live
Challenge can start", six times.

**Does CI run it, and why is CI green?** Yes: `npm run test:challenge-finish` runs
`tests/integration/*.test.mjs`, 86 files, against one emulator, and other files seed Algebra I
questions with a `courseId` into the same bank. The lifecycle test was passing on their
questions. Run that way here, on main with the patch: 702 of 702.

It is the test's own doing in one more way: whether a question with no course should be
offered to an Algebra I game is the server's decision, and the server already says no.

## The fix

- `tests/integration/support/challengeBankCandidates.mjs` (new): the picking, moved out of the
  test. A candidate must carry the course itself (`serverFindsForCourse`) and be one Firestore
  stores as it is (`storesUnchanged`: some Algebra I seed questions hold an array directly
  inside an array, which Firestore refuses and the bank's real import rewrites; the first
  Algebra I question picked without this check failed to store).
- `tests/integration/liveChallengeLifecycle.test.mjs`: uses the picker, and after seeding asks
  the bank the way the server does and requires its three questions to be in the answer. With
  the old rule put back, the file now fails at once on that line, in CI too, not only alone.
- `tests/platform/liveChallengeLifecycleSeedsFindableQuestions.test.mjs` (new, 6 tests): the
  two rules, the picker on made-up questions, the picker on the real seeds, the wiring, and
  that the trap is still there (the first seed questions carry no course).

## Checks run, on a worktree of main with the patch

| Check | Result |
| --- | --- |
| The file alone, on main | 4 pass, 6 fail (the fault, reproduced) |
| The file alone, with the patch | 10 of 10 |
| `npm run test:challenge-finish`, with the patch | 702 of 702 |
| Old rule put back, the file alone | fails on "every seeded candidate is found by the server's course lookup" |
| New platform test | 6 of 6 |
| Planted faults | 13, each red (the first cut of the test left one green, reading the seed files in reverse order; the test now pins the order) |
| `npm run lint` | passed |

Not run: the full platform suite, a CI runner.

## Not changed

Other files in that suite also lean on the shared emulator (they store their own questions
with a course, which is why they pass alone or together); I did not audit each of the 86 for
passing only in company. ACT, TSIA2 and 80 digital SAT seed questions carry no `courseId`;
whether they should is a content question, not this test's.
