# Lane: the company's own sign-in (Q685, Q686) and a coordinator's role (Q689), designs: status

**Branch:** `claude/lane-company-sign-in-design`. **Read from:** `9c9f13f819e7`. **Reports to:** the lanes lead. **Audit:** audit one.

## Now (29 December 2026)

| Piece | State |
| --- | --- |
| The design: `docs/plans/2026-12-29-company-sign-in.md` | Pushed. Audit one: TAKE, for the owner to read. **Changed since that TAKE:** its rows R1 and R3 are one row now (one label, `rulesUntil`), with the words about them in sections 3 and 10. **TAKE stands** on that change (`4a37a00ef565`), and the full rules suite ran on it: 612 of 612. That run is the only thing added since |
| The second design: `docs/plans/2026-12-29-coordinator-role.md` (Q689) | Pushed. **Audit one: TAKE, for the owner to read** (`136567fac1e3`). Asks for K1 to K13, R1 (shared with the company design), R5 and I2 (its section 10). Ten questions for the owner (its section 13) |
| Code, patches | None. This lane builds nothing |

## Track 3 (30 December 2026): the build, off

- **Base:** `ad2e1ba374aa`, tip of `claude/lane-after-release-set`. Auditor: the track's own.
- **Questions:** C1 to C10, posted by the lanes lead for the owner. None answered yet.
- **Patch 02, A-VISIT-IS-HELD-TO-ITS-LIST:** `785cc0ed45ca`, on 01 and track 2's 01 and 02. Audit: TAKE, once its whole platform suite ended green; it did (25,593 pass, 0 fail). **READY,** to land after track 2's 01 and 02.
- **Waits for the integrator:** one line in `firestore.rules`, `signedIn()` (lines 9 to 11), the label `rulesUntil`. Not touched.
- **Patch 01, A-VISIT-LEAVES-A-LINE:** `2526d8f0af28`, base to tree `24431d54103b`. Auditor's first word on `9651e11a5018`: TAKE WITH CHANGES, four. On this cut: **TAKE, nothing owed. READY.** Everything that was run, and what was not: `slice-patches/company-sign-in/README.md`.
- **On the integrator's newer end `d2941fbe7e47`,** after track 2's new 01 and its 02: both patches apply unchanged, last tree `d6272ff9178c`. Platform 26,210 pass, 0 fail, 2 skipped; callable 226, deletion 78, purge 53, rules 618, all pass. What was not run there is in the README.

## How the facts were read

- Read from the code on `9c9f13f819e7`. **This lane ran no test suite, emulator or browser**, and nothing against a live project.
- The rules count in section 3 comes from a script that expands each rule's helpers: 130 rules that let somebody in (79 for reading, 51 for writing). All 130 reach `signedIn()`, and all 51 also reach a role check. Audit one then ran the line in the rules emulator (its numbers are in section 3): all refused, and the rules suite 590 of 590.
- "256 functions, all inside the wrapper" is what `tests/platform/districtRequestCoverage.test.mjs` pins on that commit.

## Asked for, not written here

C1 to C9, R1, R2 and I1: section 10 of the design.

## For the new-district lane

Section 7 says how the two designs meet. That lane's files were not edited. Its section 1 table, steps T1 and T3, question 1 and X3 are changed by Q686.

## For the owner, through the lanes lead

Ten yes or no questions, section 13.

## Verdicts

**Audit one, 18:19 UTC: NOT YET.** All its corrections are made, for its second reading. Sent here directly: the log's fields as a visit sees them; a key per student in place of an account id; a district being set up, for a visit only (C2, C8); the visit's sign-in in its own tab; the three web addresses outside the function count. Through the lanes lead: "signed in yet", never when; a replacement only at the owner's terminal at launch, and only once the one leaving is off (question 10); the staff record read fresh for every administrator's act; who may not be appointed; the demo's made-up addresses and its own end; no second administrator from this account. 

**Audit one, 18:41 UTC: TAKE, for the owner to read** (`596f0de9b455`, sha256 `77040d95cf0a`). It ran R1 and R3 together. Added after that, at its word and with no new reading needed: its result, and that a demo sign-in's fullest saves are still to be run (section 10), and this verdict on the status line.

**Audit one, 21:14 UTC, on `1f3f3acff5fb`: both TAKE, for the owner to read.** `coordinator-role.md` sha256 `136567fac1e38254f5f0206618fe3363694f72b4491e8d2ecec558799e9bcf06`; `company-sign-in.md` sha256 `c93cf2ef1862e68939370f735b9be3f1de7756d9a230e816cf2feec05cb483b0`. Both texts are left as they were taken, their own status lines included, so this page holds the verdict.

## Polish notes

None: no screen was opened.
