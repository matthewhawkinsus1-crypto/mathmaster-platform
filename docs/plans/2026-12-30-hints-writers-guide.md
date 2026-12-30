# Writing hints: the one-page guide

For the lanes and auditors of track 15. The limits are the owner's ([WRITING_STANDARD.md](../platform/WRITING_STANDARD.md)); the model is the grade 6 to 8 set (`HINTS-GRADES-6-TO-8` on `claude/lane-content-fixes`).

**The form.** Each question family has one hint written for it, in `supportHints`. If a family has several versions, each version has a hint that fits it. The hint names the first move, or asks the question that leads to it.

**Why one hint, not three.** My Math Path shows the first hint after the second miss. With three tries, the third miss closes the question. Only a student with extra tries as a support would see a second hint, and one good hint serves them too. A second hint must be as safe as the first.

**Where a hint is never seen.** A question answered only by picking a choice allows one try in My Math Path, so its hint is not shown there. That is all of ACT, TSIA2 and ASVAB, 498 of the 664 SAT families, 266 of the 693 in grades 6 to 8, and 6 in Algebra I. The same hint can still show where a teacher puts the question in an assignment. There it can be opened before any try, so it must be safe with no work done.

**A lesson question may have up to three.** One is open from the start and one more opens after each try.

| Rung (lessons) | What it may say |
| --- | --- |
| 1 | What to look at, or what a word means |
| 2 | The first move, without doing it |
| 3 | The next move, or how to check. Never the last step |

**Voice.** Speak to the student, in plain words. Say "the bottom number" when the question does not test the word "denominator". One idea in each sentence. Do not say "just" or "simply".

**Length.** At most 20 words and two sentences, with no sentence over 15 words. A formula in `$` signs counts as one word. That is about two lines on a Chromebook.

**Never.**
- The answer, a part of it, or the name of the right choice.
- The reason a box asks for. When the question is "What is wrong with this work?", the hint asks the student to test the work. It does not say what is wrong.
- A point to plot, on a graph question.
- A number the student is meant to find. "Divide both sides by 4" is wrong when finding the 4 is the question.
- A sentence that would fit any question ("Use the relationship shown").
- "Rises", "add" or "to the right" when the drawn number can be negative.
- A row, point or choice by its position, unless every draw keeps it there.

**Test that it cannot leak.**
1. Read the hint beside at least three draws: `node slice-patches/lane-t15-hints/check-hints.mjs algebra1 --sheet <family id>`.
2. Run the check for the course. It makes 30 draws of each version and compares the hint with each key, including the points and values a graph asks for. It also finds 1/2 written as 0.5, and an equation written with other spaces.
3. Read each flag yourself. "What is $x$ when $y$ is 0?" is flagged when 0 is also the answer, and may be fine. Reword it if you can. If you keep it, give the reason in the test.
4. The check cannot see an answer given in words: "four" for 4, "up 3 for every 1" for a slope of 3, or the reason a choice is right. Only a reader can, so read every family in the course, not only the flagged ones. In Algebra I, 48 of the 208 families with no flag needed a new hint.
5. Add each family to the course's test, then break it: put the answer in one hint, copy one hint to four families, and make one too long. Each break must turn the test red.

**What the auditor gets.** The `--sheet` output for every changed family, in three lists: the drawn questions with their graphs and boxes, then the hints, then the keys. The auditor works each question by hand before reading on, then answers three questions. Is the hint true for every number that can be drawn? Does it help with the first move? Could a student write the answer from the hint alone?

**What a change to a bank carries.** Change the drafts and both copies of the bank (`seed/` and `functions/seeds/`). Raise `familyVersion` by one. Do not change a prompt, number, key or accepted answer.

**What a patch leaves out.** The files a tool writes: the release identity (`functions-path-admin/release/`, `src/platform/path/pathReleaseManifest.generated.js`), the coverage manifest, `long-explanations.txt`, and the switch-ledger records. They would clash between lanes. A patch carries its hints, its tests, any recorded test numbers they move, and its own note in `docs/plans/switch-ledger/notes/`.

- **To test, and to join:** apply and commit the patches, then run `node slice-patches/lane-t15-hints/rebuild.mjs --base <commit under the patches> --name <your patch>`. Commit what it stages. One run serves several hint patches.
- **Without that run, some tests are red**, the release artifact and the ledger among them. Run the suites on the rebuilt tree.
- **It stops** if `--base` is not under your commit, if a file is deleted or moved, if anything but banks, drafts, lessons, tests and documents changed, if a bank or a draft changes in more than its hints and versions, if the two copies differ, if a draft was left behind by its bank, or if a family whose hints changed is not exactly one version up. Two patches can each raise a family to the same number, and git joins that without a clash.
- **It writes no box for a file it does not know,** and ends with an error. A lesson patch touches no such file.
- **Report** the tree without the rebuilt files, and the release id after them. The rebuilt tree differs on every run, because it holds the build time.
- **If your patch clashes** with a bank another patch changed, do not merge by hand. Keep your hints as data, as in `algebra1-hints.mjs`, and let the script write them.

**Two things around a bank hint** (found by the exams lane). Write letters plainly, "x" and not "$x$": Pre-Flight warns a teacher about `$` in a hint once the question is in an assignment. And some built lesson files copy exam hints and versions, so those lessons are built again after the patch goes in. No lesson copies an Algebra I hint that changed here.

**When a student sees it.** Never on merging. A bank hint arrives only when the question bank is published. A lesson hint arrives only when a teacher imports the file again. Both wait for the owner's yes.

**Leave alone.** An older lesson hint that is too long: lessons are shortened only when the owner says so, lesson by lesson.
