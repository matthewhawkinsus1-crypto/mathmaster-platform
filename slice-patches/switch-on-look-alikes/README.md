# Look-alike letters and digits (Q916): two patches, after the switch-on set

**Ready for audit seven**, with an audit of its own.

An "x" or a "2" that is pasted, or typed on some keyboards, can look right and still be another character. Today the answer is marked wrong. With `FOLD_LOOK_ALIKE_CHARACTERS` on, it is read as the plain letter or digit.

| Patch | What it does | A student sees |
|---|---|---|
| 0001 | Leaves the division sign out of the switch. The switch is still off. | nothing |
| 0002 | Turns the switch on. | `𝑥+1` for `x+1`, `４９` for `49` and `f′(x)` for `f'(x)` are right |

**Why 0001 comes first:** without it, an unworked division as an answer would become right. With it, a division sign is read exactly as it is today.

They go on the switch-on set as audit seven took it, with 0011b (tree `35e1a291921c`); tree after both: `b268e04dae57`. They also go on main `39c9edb0c258` without the set: tree `06a6663e695d`.

**Release:** functions and website together, or a student could be told "right" on the screen and "wrong" by the server. No rule, no index. No stored work is marked again. To turn it back: the one word to `false`, and the same release again.

## What was run

- **In the real answer boxes, in a browser:** nine answers, typed and pasted, in the lesson, My Math Path, secure Test and Live Challenge boxes (72 in all). What each box held was then marked by all five graders, with the switch off and on. The six look-alike answers go from wrong to right. The two divisions and the wrong answer stay as they are.
- **Every answer key and choice in the repository** that the switch touches keeps its verdict.
- The table audit three agreed has two rows changed by 0001 (`6\div2` for 3, `x\div2` for `x/2`): both now stay wrong, as today. One row is new: `540÷12` for 45, wrong.
- `responseInspectorReasons.test.mjs`: "the grader does not read these digits" is now shown with Arabic digits, which it still does not read. Full-width and mathematical digits are checked to be right, with nothing to explain.
- On tree `b268e04dae57`: the whole platform suite, 25,088 passed, 2 skipped, 0 failed; tools 2,165 passed; lint and the switch ledger clean. The database rules and the emulator suites are running.
- They also go on the Monday candidate with no clash and a clean ledger. They are not part of it.
- First load, on top of the set: 0 / 0 / 0 bytes.

## For the auditor to weigh

- **`x÷2` for `x/2` stays wrong**, though it is a right answer. That is how it is today, not something new.
- **The full-width slash `／` is read as "/"**, so it is marked as "/" is today.
- **Not exercised:** a real phone or a Japanese or Chinese keyboard, and one run from the box to the live server.
