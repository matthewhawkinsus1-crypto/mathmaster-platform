# Track 5: putting the platform into maintenance (`claude/lane-t05-maintenance`)

**Base:** `ad2e1ba374aa7a25847181ff51889fd07c052b81`, tree `e0e6a530627c`. Pieces 1 and 2 are cut: `slice-patches/lane-t05-maintenance/README.md` holds the patches, their sha256 and trees. **Audit: TAKE on both at `10ad407e6`, nothing owed** (`docs/handoffs/lanes/audit-t05.md` on `claude/lane-audit-t15c`). The whole unit suite has since passed: READY.

## 0. Since 2 January 2027

The owner said yes to M1 to M6 (Q1003 to Q1008). M7 is held until patch 5 below is audited.

**Four pieces cut, all off, NOT READY** (no audit yet, whole suite running): `slice-patches/lane-t05-maintenance/on-launch-line/README.md`, base `b27256ecaeb3`. The company account (Q1005), the words (Q1006, Q1007) with the listener, a closing that reaches every clock, the button (Q1004).

On a recommendation, not yet the owner's:

- **M8.** When a closing runs late, may the closed screen say "It is taking longer than planned." in place of the return time? Recommend yes.

## 1. It is already built, and on the base, switched off

The design is `docs/plans/2026-12-28-maintenance-mode.md`; the owner said yes to its nine questions (Q661 to Q669). Not built twice here.

| Part | Where | State |
| --- | --- | --- |
| The server refuses, the jobs wait | `functions/lib/maintenance.js`, `holdWhileClosed` | off |
| The notice and the closed screen | `src/platform/maintenance/`, `src/app/shell/Closing.jsx`, `SHOW_MAINTENANCE` | off |
| Close, confirm, extend, reopen | `scripts/maintenance-mode.mjs`: a command for the owner's terminal, a dry run by default | closes nothing while the server's switch is off |

The two switches are turned on once, by a release. After that one database record closes and opens everything, with no release.

## 2. Every door, with it closed (read on the base; the counts are from `districtRequestCoverage.test.mjs`)

| Door | Closed |
| --- | --- |
| Student signs in with ID and PIN, or by Google for the first time | Refused, with the sentence and the return time |
| Student whose Google sign-in already says who they are | Gets in, meets the closed screen |
| Teacher signed in before the closing who reloads | Told who they are, nothing written, meets the closed screen |
| Teacher signing in afresh | Refused |
| Root administrator, and the private list of made-up accounts | Let in |
| 260 callables | 258 refused before they run; `platformBuildInfo` and `maintenanceStatus` stay open |
| 17 scheduled jobs | All wait, and the log says "held" |
| 12 programs that run on a saved record | Always run: a held one would be lost |
| Google's return from the Classroom permission page | A page that says closed |
| 2 links from Google Classroom | Only send the person on; the closed screen meets them |
| 4 Path release functions (second server package, root administrator only) | Open |
| What a page saves by itself | Covered by the closed screen; the owner's Q669 decides the rest |
| Cloud Storage and the Realtime Database, from a browser | Always refused, closed or not |

## 3. The scheduled jobs while closed

From each job's schedule and the design's section 3. "Catches up" was read, not yet tested job by job: piece 1 tests it.

| Job | When | After reopening |
| --- | --- | --- |
| `finalizeStudentResponseCheckpoints`, `closeOverdueLiveChallengeRounds`, `drainClassroomPushQueue` | every minute | Next minute |
| `finishAccessMoves`, `queueClassroomGradeCheckpoints`, `queueClassroomSectionGradeCheckpoints`, `expireStaleStudentPresence`, `deleteExpiredStudentSpotlightFrames`, `finalizeAbandonedSecureExams` | every 5 minutes | Next run |
| `submitDisciplineFormsOnSchedule` | every 10 minutes, 07:00 to 18:00 | Next run in those hours |
| `retryLiveChallengeAchievementJobs` | every 15 minutes | Next run |
| `publishTeamsSyncTargetsOnSchedule` | every 30 minutes, 06:00 to 22:00 | Next run in those hours |
| `purgeExpiredLessonImports`, `expireAskTeacherQuestions` (03:17), `prunePlatformHealth` (03:41), `reduceStudentAnswerHistory` (04:23) | nightly | That night is skipped; the next night |
| `publishWeeklyPathGrades` | Monday 07:00 | **Skipped for the week**, so the tool refuses a planned closing over it |

## 4. Gaps found

Gaps were found. Detail with the owner.

## 5. Plan

1. **Tests only:** the whole database compared before and after a closing, then the same work goes in once; and every scheduled job held, then caught up.
2. **The tool names the skipped jobs.**
3. After the owner's answers: what they ask for.

## 6. What was run

| What | Result |
| --- | --- |
| Callable isolation, emulators, whole | 8 of 8. The first whole run failed 3, all in the new file: a set-up fault, mended, and patch 01 cut again |
| Scheduled jobs, emulator, whole | 30 of 30 |
| Rules, emulator, whole | 617 of 617 |
| Whole unit suite, in four shards | 25,571 tests: 25,569 passed, none failed, 2 skipped (they need the emulator; not this lane's file) |
| Switch ledger, in one step from `9c9f13f819e7` | 0 on the base and on the branch |
| Lint | exit 0 |
| Broken on purpose | 10 breaks, 10 red |
| `tests/browser/maintenanceNotice.mjs`, on the base (its own harness; it blocks every non-local request) | 22 of 22 |

One earlier run of the unit suite was stopped at a one-hour limit with 19,904 passed and none failed; it is not counted.

**Not run by this lane:** a build (the auditor compared both: 830 files, the same), the other emulator jobs, the real-rules browser job, the audits-and-builds job apart from lint.

## 7. Questions for the owner (sent to the lanes lead, 30 December 2026; none answered)

M1 to M7, in the message of the same hour.

1. **M1.** Detail with the owner.
2. **M2.** Should you also have a button on the Administration page to close and open, with the same checks as the typed command? Recommend yes.
3. **M3.** Detail with the owner.
4. **M4.** Are these the right words on the closed screen: "MathMaster is closed for an update. It should be back by 12:30 AM. Leave this page open. Your work is still here, under this message, and the page opens again by itself."? Recommend yes.
5. **M5.** Are these the right words before it: "MathMaster closes for an update at 10:30 PM, and should be back by 12:30 AM. Submit or save your work before then."? Recommend yes.
6. **M6.** Should closing one district alone wait until a second district is really using MathMaster? Recommend yes.
7. **M7.** May both switches go on in a release after 8 January, with one short practice closing on an evening before it is used for real? Recommend yes.
