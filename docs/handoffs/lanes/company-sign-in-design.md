# Lane: the company's own sign-in, design (Q685, Q686): status

**Branch:** `claude/lane-company-sign-in-design`. **Read from:** `9c9f13f819e7`. **Reports to:** the lanes lead. **Audit:** audit one.

## Now (29 December 2026)

| Piece | State |
| --- | --- |
| The design: `docs/plans/2026-12-29-company-sign-in.md` | Pushed, for audit one |
| Code, patches | None. This lane builds nothing |

## How the facts were read

- Read from the code on `9c9f13f819e7`. **No test suite, emulator or browser was run**, and nothing against a live project.
- The rules count in section 3 comes from a script that expands each rule's helpers: 130 rules that let somebody in (79 for reading, 51 for writing). All 130 reach `signedIn()`, and all 51 also reach a role check. That shows the check is reached, not that it always decides: the first test in section 11 is the proof.
- "256 functions, all inside the wrapper" is what `tests/platform/districtRequestCoverage.test.mjs` pins on that commit.

## Asked for, not written here

C1 to C9, R1, R2 and I1: section 10 of the design.

## For the new-district lane

Section 7 says how the two designs meet. That lane's files were not edited. Its section 1 table, steps T1 and T3, question 1 and X3 are changed by Q686.

## For the owner, through the lanes lead

Nine yes or no questions, section 13.

## Verdicts

None yet.

## Polish notes

None: no screen was opened.
