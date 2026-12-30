# A part never done, on the student's own TEAMS card

**Waits for the owner's yes.** One patch, on `4be36a3b6949fde5d3e85ef23196ca739345da8b` (tree `876ccf5dc8ba`).

| Patch | Tree after it | sha256 |
|---|---|---|
| `0001-The-TEAMS-card-counts-a-part-never-done-as-missing-a.patch` | `247203f94616198e75e7ae7509535bffcd691cfe` | `429c19798d7a330cc03f49deb95c92a5a0f2699ff2746d7ca4120da268766541` |

What a student and a teacher see is in `docs/plans/switch-ledger/notes/teams-card-part-never-done.md` (in the patch). Server functions only: `functions/shared/myTeamsGrades.mjs`. No switch, no rule, no index, nothing to run on stored records.

First load: +0 / +0 / +0 bytes (sign-in / student Home / teacher Home), by `slice-patches/first-load-bytes/measure.mjs`: 138,273 / 663,035 / 789,202 before and after.

## Checks

- The new test file, `tests/platform/myTeamsRecoveryOnlyCard.test.mjs`, reads the card against what the publish itself writes. Before the mend its first two tests were red: the parts said "turned in", and the estimate was 80 where it is now 32.
- Switch ledger: every hunk has a box. Lint: no errors.
- The full platform suite and the jobs that read this card are running.

No test was changed, skipped or loosened.
