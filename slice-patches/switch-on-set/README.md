# The switch-on set: nine patches for the switches, and two small mends

Cut on main `39c9edb0c258` (tree `64c2a6711931`). With the nine: tree `5d1d63690d27`. With all eleven: tree `caa8338bd4b3`.

The owner's yes: Q912 to Q915 and Q917 to Q921, each only if its run with the switch on, the whole suite and audit seven pass. Q916 (`FOLD_LOOK_ALIKE_CHARACTERS`) is **not in the set**: with it on, an unworked division as an answer is marked right.

`git am -3` them in order. Any one can be left out; 0010 goes with 0004, 0011 with 0007, and 0011b with 0009. Two leave a clash in the ledger's papers only, so take the ready version from `if-one-is-left-out/`: without 0006, use its 0008; without 0001, use its 0009.

| Patch | Switch | What a person sees with it on | Goes out with |
|---|---|---|---|
| 0001, Q912 | `RECORD_RIGHT_BY_DOK` | Nothing. MathMaster starts to count right answers at each DOK level, from that day on. | functions, website |
| 0002, Q913 | `useToolRule` | On a Test, a tool a student opened and left as it was is "no answer yet", and the teacher's "left blank" and "In progress" counts agree. No score changes. A Test already open that day is read this way from its next save. | functions |
| 0003, Q914 | `recordScheduledRuns` | Nothing. Each scheduled job leaves a small record with no person in it: about 6,250 a day. | the Firestore index file first (it deletes old records), then functions |
| 0004, Q915 | `LESSON_LINK_CHECK` | A teacher who brings in a lesson with a web address in it is shown each one before saving, with Remove or Keep. Saving waits for the answer. It asks about the teacher's own pasted links too. None of the 63 lesson files here has one. | website |
| 0005, Q917 | `AUTHORING_CARDS` | "Copy" gives a longer text for an outside AI, and the built-in AI reads the same: how to write each kind of question, with an example. Lessons for Grades 6 to 8 and Algebra I are no longer offered questions from a later course. | website |
| 0006, Q918 | `TEACHING_SETTINGS` | Class Settings has "How new lessons start": a teacher chooses dates, sections, questions and minutes for new lessons, for all classes or one. Nothing chosen: today's values. | functions first, then website |
| 0007, Q919 | `recommendations` | A Test with released results has a button, "Test item analysis": how many answered and were right, by question and by TEKS. No student is named. The main administrator does not get it. | functions, website |
| 0008, Q920 | `YOUR_SCHOOL` | The main administrator, and no one else, gets a first tab in Administration: facts, counts, what is missing. | website |
| 0009, Q747, Q748, Q921 | `MOVING_EXPLANATIONS`, `CLASSWORK_NOTES` | Worked examples move on Next and Play. A teacher may tick fill-in-the-word note cards for a lesson; no lesson has them until then. | website |
| 0010 | none: a mend of 0004 | A teacher who answers a web link by keyboard stays in the list, and a line says when all are answered. | website |
| 0011 | none: a mend of 0007 | The Test item analysis writes "A.2A", not "texas:A.2A". | website |
| 0011b | none: a mend of 0009 | A crossed-out term in a moving example is easier to read. | website |

The bytes are the owner's Q932.

To turn any of them back: the one word to `false`, and the same release again.

## The order of the release

1. **Indexes**, for 0003 (below). The owner's yes: Q933, as a named step of Monday's release, with his typed yes there.
2. **Functions.** Before the website, for 0006: until they are out, "How new lessons start" says the choices could not load, and new lessons start as usual.
3. **Website.**

The release tool keeps this order. **Name the indexes yourself:** `node scripts/release-firebase.mjs --only indexes,functions,path-admin,hosting` shows the plan, and the same with `--execute` does it. By itself, the tool adds the indexes only if `firestore.indexes.json` changed since the live commit. It last changed on 26 December, so a later release can hide it.

## 0003: how its records are deleted after 14 days

- **The rule** is already in `firestore.indexes.json` on main (since 26 December), not in this patch. Whether a release has already put it out, this lane cannot see.
- **To see whether it is on:** `gcloud firestore fields ttls list --project mathmaster-aleks`. It is on when `scheduledJobRuns` / `expireAt` reads `ACTIVE`.
- **To put it out:** the release tool with `indexes` named, as above. The step it runs is `firebase deploy --only firestore:indexes --project mathmaster-aleks --non-interactive`. Whoever runs the release runs it, in the owner's terminal. Without `--force` it deletes no index. It puts out everything in that file, so also the rule for `studentGoalWords`, which has nothing to delete while student goals are off, and any index not yet out.
- **How long until it acts:** ten minutes or more to turn on. After that a record goes within about a day of its 14 days (Google's words: "typically deleted within 24 hours").
- **Records written before it** are covered: each carries its own date, and the rule reads the date.
- **A week with the switch on and no rule:** nothing breaks and nobody sees anything. About 6,250 records a day for one district, so 43,750 in the week. Each is about a third of a kilobyte, and its automatic index entries come to about ten times that (audit seven's sum, by Firestore's size rules): some 145 MB for the week, and about 290 MB once the 14-day rule holds it level. They stay until the rule is on, and then go in their turn.

## What was run with the switch on

| Switch | How | Result |
|---|---|---|
| 0001 | platform and emulator tests; the averages of 600 made-up students, on and off | the same averages |
| 0002 | platform and emulator tests | green |
| 0003 | 14 of the 17 jobs, for real, on the emulator | each leaves one record and moves nothing else |
| 0004 | my own walk: a lesson file with two links, laptop and phone, light and dark | works; the keyboard lost its place, which 0010 mends (`lessonLinksJourneys.mjs`, red before it, green after) |
| 0005 | every card's example compiled and answered; the longest text is 157,680 letters, the server takes 240,000 | green |
| 0006 | `startingValuesJourneys.mjs` | green, 0 findings |
| 0007 | my own walk: made-up answers, counted by the server's own code, shown on the real screen; the callable's own tests | works; the TEKS were written "texas:A.2A", which 0011 mends (test red before it, green after) |
| 0008 | `yourSchoolJourneys.mjs` | green, 0 findings |
| 0009 | `classworkNotes.mjs`, `stepAlgebraReplayMoving.mjs`, `planeReplayMoving.mjs` | green, 0 findings |

**Never exercised with the switch on:**

- 0002: the Test screens in a browser.
- 0003: the jobs `finishAccessMoves`, `purgeExpiredLessonImports` and `reduceStudentAnswerHistory`.
- 0005: a real AI writing a lesson from the longer text.
- 0007: the button and the server's answer in one run, end to end.
- All: a real school.

**0009, as it goes:** a teacher cannot yet see who filled in the notes, and the simpler wording (Q749), "Watch it" (Q765) and the 34 new examples (Q884) are not in it.

## Checks on the whole set

On the tree with all eleven, `caa8338bd4b3`, after a clean install, 31 December:

| Check | Result |
|---|---|
| Platform tests, all | 25,086 passed, 2 skipped, 0 failed |
| Tool tests | 2,165 passed |
| Database rules | 590 passed |
| Emulator tests in one run (`tests/integration/*.test.mjs`) | 870 passed |
| Account separation (callable isolation, callable boundaries) | 5 and 168 passed |
| Lint, switch ledger, data map | clean |
| Every rules and emulator suite in CI's four groups, as CI runs them | 36 of 36 steps, 1,240 tests passed, 0 failed |

These numbers are for 0001 to 0011. The Monday candidate, which has this set in it, runs all of CI's browser checks. It found two that fail on this set and pass on main: `stepAlgebraReplay.mjs` and `planeReplay.mjs`, both written for the still worked example. **0011b mends that.** With it the tree is `35e1a291921c`.

What 0011b does:

- The two checks run in a server of their own with the switch off, and pass there in full (1,074 lines). That is the example a student gets if the switch is turned back off.
- What they hold is asked of the moving example too, as audit seven wished: the lesson's own moves in order, each from the line before; the check in the first equation; "Step 1 of 4" on the shortened example; each graph's points, line and shading; what a screen reader hears; an edge in forced colours; contrast in both themes; 200% text at 320 px; the keyboard; Read aloud.
- They found one real fault. In the light theme a crossed-out term faded to 3.4:1 contrast. It now fades less and stays at 4.5:1 or more. That is the one line of the app that changes.

**With 0011b:** the whole platform suite, 25,088 passed, 2 skipped, 0 failed. It ran on the first cut of 0011b; the last cut (tree `35e1a291921c`) differs only in the two moving browser checks. On that tree: all four browser checks, the 3,346 platform tests that read browser scripts or CI files, lint and the switch ledger, all clean. Tools, rules and the emulator suites were not run again: 0011b changes no file they read. First load is as below, to the byte.

**Audit seven: TAKE for the whole set** (31 December): 0001 to 0011 with 0011b, tree `35e1a291921c`, and 0012 once the keypad set is on main. 0009 and 0011b go together or not at all.

**One limit, for after Monday, tests only:** for six plane examples (`planerw`, `planestd`, `planeps`, `planethree`, `planehz`, `planeaxis`) the exact moves are held only by the still check. The moving check is to hold them too.

First load, compressed, sign-in / student Home / teacher Home, each patch on top of the ones before it:

| Patch | Bytes |
|---|---|
| 0001, 0002, 0003, 0005, 0010, 0011 | 0 / 0 / 0 |
| 0004 | -1 / -1 / 0 |
| 0006 | +17 / +953 / +1,457 |
| 0007 | 0 / 0 / +1 |
| 0008 | +152 / +319 / +529 |
| 0009 | +17 / +1,726 / +1,741 |
| **All** | **+185 / +2,997 / +3,728** |

## With the keypad set

Once the keypad set is on main, add `after-the-keypad-set/0012` last, **in the same pull request as 0010**, or main is red between the two. That set asks every browser check to use one guarded browser, and `lessonLinksJourneys.mjs` (0010) is newer than it. Without 0012, 2 of the 9 tests in `browserScriptsStayOnThisMachine.test.mjs` fail. With it, 9 of 9 pass, and the check itself passes on a laptop and a phone. It changes nothing in the app.

## Pictures

All names and answers are made up: [web links](pictures/web-links-laptop.png) ([phone](pictures/web-links-phone.png)), [Test item analysis](pictures/test-item-analysis-laptop.png) ([phone](pictures/test-item-analysis-phone.png)), [How new lessons start](pictures/how-new-lessons-start-laptop.png) ([phone](pictures/how-new-lessons-start-phone.png)), [Your school](pictures/your-school-laptop.png) ([phone](pictures/your-school-phone.png)), [note cards](pictures/note-cards-laptop.png) ([the teacher's side](pictures/note-cards-teacher.png)), [a moving example](pictures/moving-example-laptop.png), [a moving graph](pictures/moving-graph-laptop.png).
