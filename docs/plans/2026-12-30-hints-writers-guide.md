# Writing hints: the one-page guide

For the lanes and auditors of track 15. The limits are the owner's ([WRITING_STANDARD.md](../platform/WRITING_STANDARD.md)); the model is the grade 6 to 8 set (`HINTS-GRADES-6-TO-8` on `claude/lane-content-fixes`).

**The form.** Each question family has one hint written for it, in `supportHints`. If a family has several versions, each version has a hint that fits it. The hint names the first move, or asks the question that leads to it.

**Why one hint, not three.** My Math Path shows the first hint after the second miss, and most questions allow three tries. The third miss closes the question, so a second hint would never be seen.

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
- A number the student is meant to find. "Divide both sides by 4" is wrong when finding the 4 is the question.
- A sentence that would fit any question ("Use the relationship shown").
- "Rises", "add" or "to the right" when the drawn number can be negative.
- A row, point or choice by its position, unless every draw keeps it there.

**Test that it cannot leak.**
1. Read the hint beside at least three draws: `node slice-patches/lane-t15-hints/check-hints.mjs algebra1 --sheet <family id>`.
2. Run the check for the course. It makes 30 draws of each version and compares the hint with each key.
3. Read each flag yourself. "What is $x$ when $y$ is 0?" is flagged when 0 is also the answer, and may be fine. Reword it if you can. If you keep it, give the reason in the test.
4. The check cannot see a hint that gives the answer in words ("up 3 for every 1" for a slope of 3). Only a reader can.
5. Add each family to the course's test, then break it: put the answer in one hint, copy one hint to four families, and make one too long. Each break must turn the test red.

**What the auditor gets.** The `--sheet` output for every changed family: the drawn question, its boxes, the hint, and the key last. The auditor works the question by hand before reading the key, then answers three questions. Is the hint true for every number that can be drawn? Does it help with the first move? Could a student write the answer from the hint alone?

**What a change to a bank carries.** Change the draft and both copies of the bank (`seed/` and `functions/seeds/`). Raise `familyVersion` by one. Do not change a prompt, number, key or accepted answer.

**When a student sees it.** Never on merging. A bank hint arrives only when the question bank is published. A lesson hint arrives only when a teacher imports the file again. Both wait for the owner's yes.

**Leave alone.** An older lesson hint that is too long: lessons are shortened only when the owner says so, lesson by lesson.
