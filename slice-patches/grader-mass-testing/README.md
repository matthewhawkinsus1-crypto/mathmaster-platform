# Grader mass testing

Four patches, stacked in this order on `f70b8c2cfa228c498e328668a3c350de8c8c9d25` (the head of `claude/monday-6-7-last`, tree `261cd45ad920a154e0321ec15759303b69171236`). Each applies with `git apply --index` on the tree before it; the trees below were checked that way in a clean checkout.

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `patch-1-grader-mass-test-harness.patch` | `ddc12fc4ad5d0da4283bc0be67df686cb1e338c15e0519c45c4921e89b13b431` | `05c582eccc73b3b7448ce67fb3c0c7932f1a61b7` |
| `patch-2-three-kinds-of-character-read.patch` | `1b3af8e873d752ba4265eeda90a866a052830aaf87187620b9c15294a2e649f2` | `333e6ec2dea5073fc75a069f46b32480972bba73` |
| `patch-3-interval-sign-may-stand-apart.patch` | `d506dea35ba512f39b33abf0dd8f1755efab58e869f8c9d1a58123271c5dc824` | `e6c81a784a922cc5e84e130db07852ecebd084b9` |
| `patch-4-path-system-reads-past-a-full-stop.patch` | `cd78c573ee66035e8e2ec5e94586e99e5a43a843ac16bb72eca72ca024f72e28` | `7972ea950248e5a3ea444865b278141fb774247e` |

Patch 3 does not need patch 2's code, only its test helper (`tests/platform/helpers/graderMendSwitches.mjs`) and the lane's ledger note.

## Patch 1: the generator and the harness (tests and a script only)

Nothing under `functions/` or `src/` is touched; nothing the application loads is added.

- `scripts/lib/graderMassTest/` and `scripts/mass-test-graders.mjs`: the generator of typed answers, the independent exact reader, the corpora (lessons, banks, secure tests, Step Algebra, systems, Solver Race, Graph the Line, single boxes) and the run.
- `tests/platform/graderMassTest.test.mjs` and `scripts/grader-mass-test-known.json`: a fixed slice of the run held to the causes found today.
- `docs/architecture/GRADER_MASS_TEST.md`: how it works. `docs/audits/2027-01-02-grader-mass-test.md`: the counts and the findings table.

## Patch 2: GM-1, GM-2, GM-3

`functions/shared/typedEntryGuard.mjs`: three switches, all **off**: `READ_HYPHENS_AS_MINUS`, `DROP_UNSEEN_CHARACTERS`, `READ_SLASH_LOOK_ALIKES`. Off, the text goes through untouched and every verdict is today's. On, a right answer that arrives with such a character is right in every grader.

**This file is in every student's first load.** The patch adds 1,473 bytes of source to it, most of it comment; what is left after the build strips comments is three constants and one short function (a few hundred bytes; the built size was not measured).

Tests (`tests/platform/graderMendCharacters.test.mjs`), written first and failing on the code before: off, today's verdicts pinned; each switch on, right in the secure close, Path, the assignment matcher, the device and the server, and in the literal, fraction, pair, system and table boxes; each switch only its own characters; wrong answers still wrong; every authored key and choice in the repository keeps its verdict.

## Patch 3: GM-4

`functions/shared/answerEquivalence.mjs`: one switch, **off**: `INTERVAL_SIGN_MAY_STAND_APART`. On, `[ - 3, inf)` is the key `[-3, inf)` in My Math Path, a secure test and the interval tools, as it already is in a lesson. Adds 772 bytes of source, most of it comment.

Tests (`tests/platform/graderMendIntervalSign.test.mjs`), written first and failing on the code before.

## Patch 4: GM-7

`functions/shared/pathToolContracts.mjs`: one switch, **off**: `PATH_SYSTEM_READS_PAST_A_FULL_STOP`. On, `(4, 7).` is the key `(4, 7)` in a My Math Path system question, as it already is in a lesson. It imports the full-stop rule from `typedEntryGuard.mjs`, which is already loaded wherever this file is. It also edits patch 2's test helper and patch 1's findings page, so it needs both.

Tests (`tests/platform/graderMendPathSystemFullStop.test.mjs`), written first and failing on the code before.

## Turning a switch on

Each changes verdicts students get, so each is the owner's decision. The browser and the server must turn one on in the same release. When one is on, its causes leave `scripts/grader-mass-test-known.json`.

## What was run

- `node --test` on the four new test files: all pass; the three mend tests fail without their code.
- `npm run test:platform` on the tip: see the lane's report to the integrator for the result.
- `npm run lint`: exit 0.
- `node scripts/switch-ledger.mjs --base origin/claude/monday-6-7-last`: every hunk has a box, all (b), none unexplained.
- The full mass run on the base (`docs/audits/2027-01-02-grader-mass-test.md`), and a quarter of it with the three character switches on: every GM-1, GM-2 and GM-3 finding gone in every grader.
- The existing real-items parity audit on the base: 0 disagreements.

## What was NOT run

- The browser suites (`tests/browser`), the emulator suites, a build, a deploy. The built size of the first load was not measured.
- The full mass run with `INTERVAL_SIGN_MAY_STAND_APART` on (its own test grades the cases in every grader).
- `tests/tools`.
- Nothing stored was read, regraded or repaired; the live site was never opened.
