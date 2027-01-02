# Grader mass testing

Four patches, stacked in this order on `f70b8c2cfa228c498e328668a3c350de8c8c9d25` (the head of `claude/monday-6-7-last`, tree `261cd45ad920a154e0321ec15759303b69171236`). Each applies with `git apply --index` on the tree before it; the trees below were checked that way in a clean checkout.

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `patch-1-grader-mass-test-harness.patch` | `77fe280019f9a38694449c32ec58836cfcd4ea72c6c05482f0061b9a23651806` | `c299fbf7cedbd470b431ac44dd8374e4b875a50a`|
| `patch-2-three-kinds-of-character-read.patch` | `ae3b2e2354df77f1e612616de18f92d164d14dc5c8fecbce3ceaf1be1bd65a1a` | `c887b9200ad6f5fad1840678b985673f62e48a57`|
| `patch-3-interval-sign-may-stand-apart.patch` | `d506dea35ba512f39b33abf0dd8f1755efab58e869f8c9d1a58123271c5dc824` | `783a5c0afccc41eaddfb8f7b811bace30a1fb3d9`|
| `patch-4-path-system-reads-past-a-full-stop.patch` | `72bcf3a042252907747ee5d4e761c4a7e4d00027157f00c6875e23e7447db4c6` | `38a171c84cb145665738c73e0f9f0a9fbaea83ad`|

Patches 3 and 4 do not need patch 2's code, only its test helper (`tests/platform/helpers/graderMendSwitches.mjs`). Patch 2 carries the lane's ledger note for all three mends. The branch's own commits took a longer road to the same final tree (the harness was first under `scripts/` and was moved); the patches are cut from the final tree by file group.

## Patch 1: the generator and the harness (tests only)

Nothing under `functions/`, `src/` or `scripts/` is touched; nothing the application loads is added. The harness is under the tests because it reads the lessons through the parity audit's reader, which the operator tools guard pins by number for files under `scripts/`; that list is untouched.

- `tests/platform/helpers/graderMassTest/` (its command is `cli.mjs` there): the generator of typed answers, the independent exact reader, the corpora (lessons, banks, secure tests, Step Algebra, systems, Solver Race, Graph the Line, single boxes) and the run.
- `tests/platform/graderMassTest.test.mjs` and `tests/platform/helpers/graderMassTest/known.json`: a fixed slice of the run held to the causes found today.
- `docs/architecture/GRADER_MASS_TEST.md`: how it works. `docs/audits/2027-01-02-grader-mass-test.md`: the counts and the findings table.

## Patch 2: GM-1, GM-2, GM-3

`functions/shared/typedEntryGuard.mjs`: three switches, all **off**: `READ_HYPHENS_AS_MINUS`, `DROP_UNSEEN_CHARACTERS`, `READ_SLASH_LOOK_ALIKES`. Off, the text goes through untouched and every verdict is today's. On, a right answer that arrives with such a character is right in every grader.

**This file is in every student's first load.** The patch adds 1,473 bytes of source to it, most of it comment; what is left after the build strips comments is three constants and one short function (a few hundred bytes; the built size was not measured).

Tests (`tests/platform/graderMendCharacters.test.mjs`), written first and failing on the code before: off, today's verdicts pinned; each switch on, right in the secure close, Path, the assignment matcher, the device and the server, and in the literal, fraction, pair, system and table boxes; each switch only its own characters; wrong answers still wrong; every authored key and choice in the repository keeps its verdict.

## Patch 3: GM-4

`functions/shared/answerEquivalence.mjs`: one switch, **off**: `INTERVAL_SIGN_MAY_STAND_APART`. On, `[ - 3, inf)` is the key `[-3, inf)` in My Math Path, a secure test and the interval tools, as it already is in a lesson. Adds 772 bytes of source, most of it comment.

Tests (`tests/platform/graderMendIntervalSign.test.mjs`), written first and failing on the code before.

## Patch 4: GM-7

`functions/shared/pathToolContracts.mjs`: one switch, **off**: `PATH_SYSTEM_READS_PAST_A_FULL_STOP`. On, `(4, 7).` is the key `(4, 7)` in a My Math Path system question, as it already is in a lesson. It imports the full-stop rule from `typedEntryGuard.mjs`, which is already loaded wherever this file is.

Tests (`tests/platform/graderMendPathSystemFullStop.test.mjs`), written first and failing on the code before.

## Turning a switch on

Each changes verdicts students get, so each is the owner's decision. The browser and the server must turn one on in the same release. When one is on, its causes leave `tests/platform/helpers/graderMassTest/known.json`.

## What was run

- `node --test` on the four new test files: all pass; the three mend tests fail without their code.
- `npm run test:platform` on the tip: see the lane's report to the integrator for the result.
- `npm run lint`: exit 0.
- `node scripts/switch-ledger.mjs --base origin/claude/monday-6-7-last`: every hunk has a box, all (b), none unexplained.
- The full mass run on the base (`docs/audits/2027-01-02-grader-mass-test.md`).
- The full mass run again in a scratch copy with all four switches on (217,876 typed answers): right answers marked wrong fall from 19,120 verdict rows to 1,508, every one of those left in a tool box (GM-6) or GM-4b; no new cause appears; no wrong answer is marked right; the screen and the server still never differ.
- The existing real-items parity audit on the base: 0 disagreements.

## What was NOT run

- The browser suites (`tests/browser`), the emulator suites, a build, a deploy. The built size of the first load was not measured.
- `tests/tools`.
- Nothing stored was read, regraded or repaired; the live site was never opened.
