# After a miss, only the chosen option is red

Row 336 of the polish walk. It was withdrawn for a time while the question-screen lane held the row; that lane dropped its version in favour of this one, and the integrator gave it back. It stands on main `e9327740ce0d`. Nothing is merged or deployed, and nothing was written to production data.

**What was wrong:** after a student missed a choice question, every option they had not chosen was outlined in red, and the one they chose stayed blue. After a right answer the others were green.

**What changes:** only the chosen option takes the mark's colour, red or green. The others go back to the plain outline. It covers every marked choice question drawn by `src/MultiAnswerGrader.jsx`, not only exit tickets. No words, marks or grading change.

[Before and after](../../../slice-patches/two-small-faults/pictures/exit-ticket-miss-before-after.jpg)

## For the owner

**May this go live?** There is no switch, so students see it as soon as it merges. I recommend yes.

## The patch

| | |
| --- | --- |
| File | `slice-patches/two-small-faults/ONLY-THE-CHOSEN-OPTION.patch` |
| sha256 | `2fb149127bda1325049d3225d50eb2c3cb3164ed76990fbc368bcaee6cbdbfbf`, the same file as at `f3dfb7950` |
| Tree after, alone on `e9327740ce0d` | `4be11607864ae4d39fd1a0317cfec2b9a97d013e` |

It applied to this main unchanged, so nothing had to be re-cut.

## Checks, on main `e9327740ce0d`

| Check | Result |
| --- | --- |
| Full platform suite, this patch alone | 22,163 tests: 22,161 pass, 0 fail, 2 skipped |
| New tests | 4, all pass; 5 faults planted, all 5 red |
| Exit ticket miss in the made-up school: light, dark, phone | Only the chosen option is red; on main the other two were |
| The same in forced colours | Looks as on main: options that can no longer be pressed take the system's own disabled colour |
| axe on that screen | Nothing in light, forced colours or on the phone. One contrast finding in dark, the same on main |
| 200% text, laptop and phone | Nothing cut off, no sideways scroll |
| Network | Every request went to this machine; none refused |
| First load | 0 bytes added on sign-in, student home and teacher home, with file names held still |
| Lint, writing standard, switch ledger | Exit 0 |

The shared accessibility, forced colours and large text walks passed on main `5f52032a5c5c` and were not run again. They have no marked choice question, so my own check covers that screen.

**Not checked:** a real Chromebook or screen reader, and the emulator suites (no server file changes).
