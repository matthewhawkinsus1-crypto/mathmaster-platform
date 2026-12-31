# Look-alike letters and digits (Q916): four patches, after the switch-on set

**The third cut, for audit seven** (31 December, 23:00 UTC). The audit has taken 0001 and 0002. It held the switch over one case, a grouped number with a full-width comma in the literal and table boxes: 0003 is new and mends that. **Not ready until the audit takes 0003 and 0004 and the runs below are in.** Not part of Monday's release.

An "x" or a "2" that is pasted, or typed on some keyboards, can look right and still be another character. Today the answer is marked wrong. With `FOLD_LOOK_ALIKE_CHARACTERS` on, it gets the mark its plain spelling gets, right or wrong.

| Patch | What it does | A student sees | sha256 | Tree after |
|---|---|---|---|---|
| 0001 | Leaves the division sign out of the switch. Still off. Taken by audit seven, unchanged. | nothing | `58559452725b` | `18b623d8ed46` |
| 0002 | Reads the look-alikes before any grading rule reads the answer. Still off. Taken, unchanged. | nothing | `35d34a33dabd` | `0782cc2f9bd2` |
| 0003 | The same for the literal and table boxes, and inside the two rules that read the text themselves. Still off. | nothing | `a15bc0330074` | `d6877b96d155` |
| 0004 | Turns the switch on. | `𝑥+1` for `x+1`, `４９` for `49` and `f′(x)` for `f'(x)` are right | `54aa03243726` | `1520cdebaf27` |

They go on the switch-on set with 0011b (tree `35e1a291921c`). They also go, with a clean ledger, on main `39c9edb0c258` alone (`1d3182600d4a`) and on the provisional Monday tree (`7e0d4b5ca14c`).

**The fault, and the mend.** `2𝑥(-5)` was right for `2x-5`, where `2x(-5)` is wrong. The rules that refuse such an answer read the text as typed, and only the comparison after them read the look-alikes. The fold now sits in `typedEntryGuard.mjs`, in the first step every typed-answer grader takes. The screen's own check for an unfinished answer uses the same step, so `12＋` is held back like `12+` and costs no try.

**Release:** functions and website together, or a student could be told "right" on the screen and "wrong" by the server. No rule, no index. No stored work is marked again. To turn it back: the one word to `false`, and the same release again.

**First load** on top of the set: 0 / +331 / +331 bytes, compressed (sign-in / student Home / teacher Home). The first cut added none; the fold now sits in a file that every student loads first. It is inside the budget, and no baseline is changed.

## What was run on this cut

- **5,921 answer keys from the repository's own files**, each with up to ten spellings, right and wrong, in five disguises: 120,480 disguised answers in all five graders, and again in the literal, table, fraction, pair and system boxes. None is marked differently from its plain spelling. With 0002 taken out, 1,114 wrong answers of a smaller run of 24,061 turned right.
- **Every comparison the shared modules export** (140 of them), asked directly with plain and disguised answers. This was before the last of 0003, and it found one path beside the audit's: the rule that keeps an answer's form, when it is called directly. 0003 mends it. Three others mark some answers right that their plain spelling is not, but they do so with the switch off as well, so they are not part of this.
- **Switch off:** 37,013 answers in all five graders, every mark the same as before the patches.
- **Tests, each seen to fail without its mend:** disguised answers in the five graders and the single boxes; the two rules asked directly; `12＋` held back on the screen like `12+`; a key that itself holds a curly quote.
- Near tests 154 of 154; lint and the switch ledger clean.
- The whole platform suite, tools, rules and the emulator suites: running.

## Earlier, on the first cut

- In the real answer boxes, in a browser: nine answers, typed and pasted, in the lesson, My Math Path, secure Test and Live Challenge boxes. Not repeated on this cut.
- `6\div2` for 3 and `x\div2` for `x/2` stay wrong, as today; `540÷12` for 45 is a new row, wrong.
- `responseInspectorReasons.test.mjs`: "the grader does not read these digits" is shown with Arabic digits.

## For the auditor to weigh

- **`x÷2` for `x/2` stays wrong**, though it is a right answer. That is how it is today.
- **A case-sensitive box** compares text as written. Its key is now read plain as well, or a key with a curly quote would refuse itself (`mathPath.js`, one line).
- **Not exercised:** a real phone or a Japanese or Chinese keyboard, and one run from the box to the live server.
