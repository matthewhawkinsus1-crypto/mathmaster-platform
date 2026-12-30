# A part never done, on the student's own TEAMS card

The owner said yes (Q711). One patch, on `4be36a3b6949fde5d3e85ef23196ca739345da8b` (tree `876ccf5dc8ba`).

| Patch | Tree after it | sha256 |
|---|---|---|
| `0001-The-TEAMS-card-counts-a-part-never-done-as-missing-a.patch` | `247203f94616198e75e7ae7509535bffcd691cfe` | `429c19798d7a330cc03f49deb95c92a5a0f2699ff2746d7ca4120da268766541` |

What a student and a teacher see is in `docs/plans/switch-ledger/notes/teams-card-part-never-done.md` (in the patch). Server functions only: `functions/shared/myTeamsGrades.mjs`. No switch, no rule, no index, nothing to run on stored records.

First load: +0 / +0 / +0 bytes (sign-in / student Home / teacher Home), by `slice-patches/first-load-bytes/measure.mjs`: 138,273 / 663,035 / 789,202 before and after.

## Checks

- The new test file, `tests/platform/myTeamsRecoveryOnlyCard.test.mjs`, reads the card against what the publish itself writes. Before the mend its first two tests were red: the parts said "turned in", and the estimate was 80 where it is now 32.
- Switch ledger: every hunk has a box. Lint: no errors.
- Audit six: TAKE.
- Full platform suite on `4be36a3b6`: 25,572 tests, 25,549 green, 2 skipped, 21 red, none from this patch. Twenty need commit signing, which the test sandbox lacks; their files are green outside it (59 of 59). One, `recordsWithoutDistrict`, is red on the plain base too and is mended on the launch line (`5e8730b0c`).
- CI jobs run here and green: Live Challenge finish, family emails, student, student grade journeys, teacher, teacher new view, isolation, classes. The audits job had one red step, the colours of the goals page's printed copy: it is the base's, and the after-release lane has mended it.
- On `dbba8e702` the patch applies clean (tree `2d9646d6d69179360a2caa6ff6bf8138afa3a326`), and the 197 tests round it are green.
- Not run here: the other 49 of the 58 CI job runs. Five of those were covered by hand: the full suite (its four parts) and the switch ledger.

No test was changed, skipped or loosened.

## The second patch: a finished make-up counts again (Q725)

The owner said yes. It goes on straight after the first, as **one step**: the student's card and what Sync sends then change together.

| Patch | Base | Tree after both | sha256 |
|---|---|---|---|
| `0002-A-finished-make-up-counts-in-TEAMS-after-a-Recovery-.patch` | `ef61311633798149f5414dc0a6e8cdbf02545402` with 0001 (`7a94ff418802`) | `19ec32dccd67721ae96f815a605f102aaa118c01` | `72a6f7e6fbb3990948cc469284caeadffd6370cbcb128f83b3d4403823089a62` |

Between 28 December 2026 and this release, a student who did only a Recovery and then finished the teacher's make-up got nothing for it in TEAMS, where a student who did nothing at all got the make-up score. It came with `b1f0f3d2e`, part of #1024: green on the commit before, red from it on. The make-up rules raised a part only for the older of the two reasons a part can be never done; now both are read in one place, by the rules and by the card.

- `functions/shared/teamsMakeupRules.mjs` and `functions/shared/myTeamsGrades.mjs`, server only. The first patch's separate state for such a part goes away.
- First load: +0 / +0 / +0 bytes, 138,273 / 663,035 / 789,202 before and after.
- The failing test is now `tests/platform/teamsMakeupAfterRecoveryOnly.test.mjs`, green. The first patch's test that the card promises no raise is turned round: the promise is now kept.
- Google Classroom has no make-up raise, so nothing changes there.

### For a teacher

Nothing to do. The published grades are rebuilt every 30 minutes, 6:00 to 22:00 Central, so the first rebuild after the release puts the make-up score in, one finished since 28 December too, and the next Sync fills the blank. No grade the sync already sent is sent again. A code, a cleared cell and a higher number in TEAMS stay. **One case to know:** where a teacher typed a lower number by hand into such a blank, the next Sync raises it to the make-up score, as that rule does for every student.

### How a read-only count would confirm it

Read, for each class with a make-up rule that raises, the stored `teamsSyncTargets` and the class's `teamsSyncClasses` record, and run `applyTeamsMakeupRules` over them in memory, before and after this patch, writing nothing. The difference in `raised` is the number of parts that will be filled. Nobody has run it: it needs production data.

### Checks of the second patch

Every ledger hunk has a box; lint and the colour audit pass; 1,091 tests round TEAMS and Recovery pass. The whole suite on tree `19ec32dccd67`: 25,578 tests, 25,556 pass, 2 skipped, 20 red. Those 20 need commit signing, which the offline runner lacks; their four files pass outside it, 59 of 59.

These nine jobs pass: audits and builds, both Firestore certification jobs (with the Classroom push drain and re-grade report suites), student grade journeys (with both TEAMS make-up journeys), TEAMS family emails, teacher, student, teacher new view, and live challenge finish. The other jobs were not run.

Audit six: TAKE, with nothing owed.
