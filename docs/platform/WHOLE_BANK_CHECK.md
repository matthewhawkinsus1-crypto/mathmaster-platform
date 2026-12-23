# The whole-bank check

**A safety test's list grows with this.** `tests/platform/operatorToolsOneOpener.test.mjs` names every script that reaches a module loaded by a computed name, and pins how many there are. It goes from 15 to 20. The five are:

| File | What it reads |
|---|---|
| `scripts/check-whole-bank.mjs` | the question banks and lessons in this repository; writes the key record only with `--accept-keys`, and a report only with `--out` |
| `scripts/lib/wholeBank/run.mjs` | the bank and draft files, by fixed paths |
| `scripts/lib/wholeBank/worker.mjs` | nothing itself: it answers the jobs `run.mjs` hands it |
| `scripts/lib/wholeBank/pathRows.mjs` | nothing itself: it marks a question it is given |
| `scripts/lib/wholeBank/lessonItems.mjs` | the lesson files, by the parity audit's list |

They are listed only because they use `scripts/lib/pathBankAnswerSweep.mjs` and `scripts/lib/gradingParityAudit/realItems.mjs`, which were on the list already and load this repository's own modules by path. None opens a project, a network or a secret. Every file starts with, or is started by, the operator load guard.

## What it cannot see

- **A wrong key that is already there, in most questions.** It can work out the answer from the question's words for only 369 of the 3,573 Path and exam rows. For about 1,500 more it compares the solution's last line with the marked answer, which finds a slip but not a mistake made in both.
- **So the rest were read.** On 23 December, 3,061 rows were solved one by one by separate AI sessions, not by people, that were not told the checker's findings. 70 wrong keys had been hidden among them, and all 70 were caught. One version of each row was read. The 774 answers that the content-fixes patches change were read the same way: 32 hidden, 32 caught, and nothing found wrong in a question they rewrote. `scripts/whole-bank-key-record.json` holds the answers as they stood, so any later change to one must be read before it passes.
- **A wrong answer in most lesson questions. Lessons are not held by the record.** It holds the Path, exam and secure Test questions only. A lesson answer that no rule can work out can change to a wrong one without this check going red. An audit planted four wrong answers in lessons, and three passed.
- What a figure shows, and algebra with letters in a solution.
- Whether a sentence is true, except where a rule was written for that question (`familyTruths.mjs`).
- Answers given in a tool that works its key out from the question's own numbers. Those are read as text only.

## Run it

```
node scripts/check-whole-bank.mjs                  the full check, about three minutes on four processors
node scripts/check-whole-bank.mjs --mode ci        about a minute and a half
node scripts/check-whole-bank.mjs --bank asvab     one bank
node scripts/check-whole-bank.mjs --accept-keys    after a question's words or key changed: it prints every
                                                   changed answer in full, then records them. READ them
```

`tests/platform/wholeBankCheck.test.mjs` runs the quick mode with the platform suite, on every pull request.

## What it does to each question

1. Walks every version its number ranges allow, or a spread of them when there are too many. Options that differ only in their numbers are compared across the whole range, up to a million combinations.
2. Has the server's own grader mark every option and every stored typed key. Exactly one option may be right.
3. Works the answer again from the question's words, with a reader that shares no code with any grader.
4. Works every sum in the solution, hints and feedback, and looks for doubled signs, unbalanced brackets, exponents printed wrong, numbers run together, blanks left unfilled and internal names.

## When it goes red

| It says | Do this |
|---|---|
| NEW, with a fault | Fix the question. |
| questions whose answer no rule can work out are new or changed | Run it with `--accept-keys`, read each printed answer, and commit `scripts/whole-bank-key-record.json`. It records only what it printed. A secure Test question is never printed: open its file, read it, and add `--secure-read`. `--accept-keys` refuses to run in CI: it says a person read the answers. |
| COULD NOT CHECK | The question does not generate or cannot be marked. Fix it. |

`scripts/whole-bank-known-faults.json` lists faults somebody already holds, with who. Take a line out when its fix lands. Never add one to get green.

For a secure Test the check prints the kind of fault only, never which Test or which question, because this repository and its CI log are public. To see which, run it on your own computer with `--out report.json`, and do not commit the report.

## The step for CI

For whoever owns `.github/`: in the platform suite's light jobs, after the shared setup,

```yaml
      - name: Whole-bank check
        run: node scripts/check-whole-bank.mjs --mode ci
```
