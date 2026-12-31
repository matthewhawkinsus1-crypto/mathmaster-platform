# Look-alike letters and digits (Q916): three patches, after the switch-on set

**The second cut, for audit seven** (31 December, 22:45 UTC). The audit took 0001 and held the switch: a wrong answer in disguise became right. 0002 is new and mends that. **Not ready until the audit takes it and the runs below are in.** Not part of Monday's release.

An "x" or a "2" that is pasted, or typed on some keyboards, can look right and still be another character. Today the answer is marked wrong. With `FOLD_LOOK_ALIKE_CHARACTERS` on, it gets the mark its plain spelling gets, right or wrong.

| Patch | What it does | A student sees | sha256 | Tree after |
|---|---|---|---|---|
| 0001 | Leaves the division sign out of the switch. Still off. Taken by audit seven, unchanged. | nothing | `58559452725b` | `18b623d8ed46` |
| 0002 | Reads the look-alikes before any grading rule reads the answer. Still off. | nothing | `35d34a33dabd` | `0782cc2f9bd2` |
| 0003 | Turns the switch on. | `𝑥+1` for `x+1`, `４９` for `49` and `f′(x)` for `f'(x)` are right | `b995a13b26da` | `31b5acb7b78f` |

They go on the switch-on set with 0011b (tree `35e1a291921c`). They also go, with a clean ledger, on main `39c9edb0c258` alone (`6b9302245ac3`) and on the provisional Monday tree (`8bc8dbe4dd9c`).

**The fault, and the mend.** `2𝑥(-5)` was right for `2x-5`, where `2x(-5)` is wrong. The rules that refuse such an answer read the text as typed, and only the comparison after them read the look-alikes. The fold now sits in `typedEntryGuard.mjs`, in the first step every typed-answer grader takes. The screen's own check for an unfinished answer uses the same step, so `12＋` is held back like `12+` and costs no try.

**Release:** functions and website together, or a student could be told "right" on the screen and "wrong" by the server. No rule, no index. No stored work is marked again. To turn it back: the one word to `false`, and the same release again.

**First load** on top of the set: 0 / +330 / +329 bytes, compressed (sign-in / student Home / teacher Home). The first cut added none; the fold now sits in a file that every student loads first. It is inside the budget, and no baseline is changed.

## What was run on this cut

- **5,921 answer keys from the repository's own files**, each with up to ten spellings, right and wrong, in five disguises: 120,480 disguised answers in all five graders. None differs from its plain spelling. The same sweep with the mend taken out: 1,114 of 24,061 wrong answers turn right.
- **Switch off:** 37,013 answers in all five graders, every mark the same as before the patches.
- **New tests:** 16 answers in six disguises against their plain spelling, `2x(-5)`, `1, 250` and `5(4)^(n-1)` among them; the same for the literal, fraction, pair, system and table boxes and the partial credit of a set; a key that itself holds a curly quote.
- Near tests 84 of 84; lint and the switch ledger clean.
- The whole platform suite, tools, rules and the emulator suites: running.

## Earlier, on the first cut

- In the real answer boxes, in a browser: nine answers, typed and pasted, in the lesson, My Math Path, secure Test and Live Challenge boxes. Not repeated on this cut.
- `6\div2` for 3 and `x\div2` for `x/2` stay wrong, as today; `540÷12` for 45 is a new row, wrong.
- `responseInspectorReasons.test.mjs`: "the grader does not read these digits" is shown with Arabic digits.

## For the auditor to weigh

- **`x÷2` for `x/2` stays wrong**, though it is a right answer. That is how it is today.
- **A case-sensitive box** compares text as written. Its key is now read plain as well, or a key with a curly quote would refuse itself (`mathPath.js`, one line).
- **Not exercised:** a real phone or a Japanese or Chinese keyboard, and one run from the box to the live server.
