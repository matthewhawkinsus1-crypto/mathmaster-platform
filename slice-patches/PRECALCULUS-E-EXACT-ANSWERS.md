# PRECALCULUS-E-EXACT-ANSWERS: delivery note

Piece E of the plan: a typed box marked by exact maths, behind `NEW_COURSES`, which ships **off**. It follows the owner's answers to Q190 (`docs/plans/2026-12-22-reading-trig-logs-and-sums.md` on the lane branch). On top of `GEOMETRY-C-DRAWINGS`.

- **Base:** tree `4e2930d912de172ae056b702314d73187ed6cd12` (my local commit `d925fc8bce43132e1e8796de5ecb178254dd6036`). To make it, on main `32a5b9bb41f4`, in this order:
  1. `NUMBER-BOX-ACCEPTS-OWN-UNIT` (`6bca9446…`), giving tree `65b64997974b`, on `claude/lane-answer-checker-survey`;
  2. `PATH-BOX-OPTIONS-SHUFFLED` (`9d24ef47…`), giving tree `9b6373a0836f`, on `claude/lane-box-options-shuffle-build`;
  3. `PATH-KEEPS-TYPED-ANSWER` (`a916fb11…`), giving tree `fd95865970f1`, on `claude/lane-review-student-chromebook-day`;
  4. GEOMETRY-A, A2, B and C, which go on with no conflict.
- **Patch:** `slice-patches/PRECALCULUS-E-EXACT-ANSWERS.patch` (9 commits). `git am` on the base gives the same tree.
- **Head commit:** `72ff0b1c7e0a32f5ceb2b4038ff373a1176be88d`; **tree:** `4a4930af868e5bf936281fe5416bbea080014401`.
- **sha256:** `be561ffd8fba7fc0d728b7e1489874584ff81101e9c00a57e9ca424430a0adb9`.

## Beside the other lanes in `functions/lib/mathPath.js`

Three patches from other lanes land first. **No function is changed by both sides**, and the code went together with no conflict; only the ledger's record for that file collided, and it was written again with both sides in it.

| Patch | Functions it changes there |
|---|---|
| NUMBER-BOX-ACCEPTS-OWN-UNIT | `fieldUnitPolicy` |
| PATH-BOX-OPTIONS-SHUFFLED | `instantiateQuestion`, `normalizeResponseFields`; adds `boxOptionOrder`, `inIssuedOrder` |
| PATH-KEEPS-TYPED-ANSWER | none: it changes the student's screen only |
| **This one** | `answerFormOf`, `gradeResponse`, `gradePathToolResponse`; adds `exactStatuses` |

They do meet in use: `normalizeResponseFields` calls `answerFormOf`, and `gradeResponse` marks every other box through the unit reading. The tests of all four pass together.

## What it is

An ordinary answer box with two settings: `"answerForm": "exactAnswer"` and `"exactAnswer": { "angles": "radians", "ask": "value" }`. `angles` is always written. `ask` is one of:

| `ask` | The answer must be |
|---|---|
| `anyForm` | any equal expression |
| `value` | a number with no function left, such as √3/2 |
| `simplified` | no more functions than the key |
| `oneLog`, `expandedLogs` | one logarithm; or no log of a product, quotient, power or root |
| `sum` | written with ∑ |
| `solutions` | a list, such as π/6 + 2πn, 5π/6 + 2πn, in any order and any equal form |

`functions` and `inside` can narrow it further, so that a question's own expression typed back is not its answer.

## For the grading audit: the verdicts

The code is `functions/shared/exactMath/`. It compares exactly, never by decimals or sample points, so there is **no tolerance**. A decimal such as 0.866 is not √3/2.

| Verdict | When | What happens |
|---|---|---|
| right | equal, and in the form asked for | right |
| form | equal, but not in that form: `ln(x²y)` where the logs were to be expanded | not right; after the try the student reads "This is equal to the answer, but it is not yet in the form asked for", and the teacher's view says the same |
| wrong | proven not equal | not right |
| unread | two meanings (`sin x²`, `sin 2 · x`), unfinished, undefined (`1/0`, `ln(−2)`), or not settled | held at the box with a reason, no try used. If one reaches the server: in a lesson the response is held for the teacher; on My Math Path it is refused with nothing spent |

The line that holds an entry before it is sent reads the student's entry and never the key.

**Pairs worth trying first:**

| Typed | Key | Verdict |
|---|---|---|
| `1/√2` | `√2/2` | right |
| `√(2−√3)` | `(√6−√2)/2` | right |
| `(1−cos x)/sin x` | `tan(x/2)` | right: equal wherever both are defined |
| `ln(x²−1)` | `ln(x−1)+ln(x+1)` | right: equal wherever both are defined |
| `ln(1−x)` | `ln(x−1)` | wrong: never both defined |
| `ln(x²)` | `2ln(x−1)` | wrong |
| `±π/3+2πn` | `π/3+2πn, 5π/3+2πn` | right |
| `π/6, 5π/6` | `π/6+2πn, 5π/6+2πn` | wrong |
| `sin 20°` | `cos 50°` | unread: the exact value is not settled |

**Pairs known to change verdict in use:** none. No question has the setting. With the switch off, Pre-Flight refuses it, a lesson submission is held for the teacher, and the Path refuses it.

## For the screen audit

The keypad under the box follows what the box asks for, not its key. `sum` typed, or the ∑ key, gives a sum with `k =` already in place. On a phone the pad has the digits. It works in a lesson, on My Math Path and in the Live Challenge's field question; the last was not driven in a browser.

Ten example questions: `docs/plans/new-courses/teacher-import/Exact_Answers.json` (P.2P, P.4A, P.5D, P.5G, P.5M, P.5N).

## What ran

| Check | Result |
|---|---|
| Off build against main with the three patches above | all 782 files of `dist/` byte for byte the same (all but Vite's own manifest); first load within its baseline |
| Full platform suite, on the final commit's code | 22,215 tests, 22,213 pass, 0 fail, 2 skipped |
| An independent judge | 4,500 random pairs (exact values, trig, logs), each verdict checked against decimals: all agree, none left open |
| Switch ledger | exit 0; every hunk box (b) |
| Lint | exit 0 |
| A test that changed | `typedEntryScreens.test.mjs` pins the text of the Live Challenge line that decides when an answer can be locked in. With the switch on, that line also sends an exact answer's settings. The test now pins both: today's line, word for word as before, once the switched piece is taken out, and the new line exactly. It also runs the piece both ways: off, it adds nothing |
| Planted faults | 56, all red, after tests were added for those that first came back green |
| Time on long or steep entries | under 1.5 s each, tested |
| Browser (`tests/browser/exactAnswers.mjs`, switch on) | pass: 21 typed on a laptop, 4 tapped on a phone's pad, 6 held in a lesson and on My Math Path |

## Not done, not checked

- **A secure Test takes no such box yet.** The owner's rule is that on a Test an unread answer is held for the teacher, and a Test has nowhere to show the teacher one. Pre-Flight refuses the box there until it has.
- Not read: inverse trig, i, infinity, matrices, integrals, derivatives.
- On My Math Path the student is not told that an equal answer is only in the wrong form; the lesson tells them after the try.
- `sqrt3/2` typed without leaving the root is √(3/2). The box shows it, as in today's boxes.
- Assigning one in the running app was not driven here; the import, Pre-Flight and marking were run in tests.
- No emulator, deploy or production project. No teacher or student has tried it. The example questions need a teacher's review.
