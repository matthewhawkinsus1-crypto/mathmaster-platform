# With every switch off, what changes for today's district: the spine as a whole (2026-12-14)

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

The audit lane's read of the spine `05bd691ea` against `main` `7a5d4732a`, done in one pass over the whole spine
rather than lane by lane. The spine has since moved to `2474b5de0`, which changes nothing under `functions/` or
`src/` (`git diff --stat 05bd691ea 2474b5de0 -- functions src` is empty), so everything here holds for it.
Nothing was written to any project. The evidence is in the audit lane's scratch space and is not committed.

## The answer

**With every switch off, nothing changes for today's district except two kinds of change, both on record:**
- the 26 box (a) hunks, all approved by the owner (decisions 65 and 69);
- the 160 box (d) hunks, which are fixes and change behaviour on purpose.

For the 32 box (c) hunks and the 105 box (b) hunks, I found no input where the off path differs from today's,
with one exception: the dead code and lists the bundler now drops. I read every box (c) hunk, and every box (b)
hunk where the switch is not checked first on the path. The browser side is settled by the build itself (below).

Three things the owner should see before any of this reaches `main`:
1. **"Nothing changes" is the ledger's (b) and (c), not the spine.** Box (d) is 160 hunks of fixes, and they
   act with every switch off. An example is `linkGoogleAccount`. A refused link no longer leaves an alias. An
   already-linked id is now counted, so 8 retries lock linking for 10 minutes, with today's lock message.
   `docs/plans/2026-12-11-what-changes-with-every-switch-off.md` is where those are listed for the owner. This
   audit did not re-check box (d).
2. **Decision 65 writes outside MathMaster.** Box (a), `functions/lib/weeklyPathSync.js`: where weekly
   Path to Classroom is on, a student who never opened My Path now gets a 0 in Google Classroom (the owner's
   sentence: "counts as 0 sessions"). Before, such a student got no grade there.
3. **A new feature switch makes every stored district record invalid.** This is a finding, not a switches-off
   change. The spine adds `pilotReport` to `DISTRICT_FEATURES`. `districtRecordProblems` requires every feature
   to be stored as true or false. So a record written by `main`'s code is valid on `main` and invalid on the
   spine: "features.pilotReport must be true or false." This was checked by building `main`'s record and judging
   it with both validators.
   - With every switch off, nothing on the server reads the records, so nothing changes today.
   - But any record written before a feature is added fails readiness line 1. That blocks the rules flag tool
     (step 6) for that district, and once `knownDistrictsFromRecords` is on it fails every scheduled job's run.
   - The break plan writes today's district's record at its step 21. If it is written by code older than the
     code that later adds a feature, it goes invalid on that release.
   - **Recommendation (the lead's or the owner's):** either read a missing feature as off, or make "add a
     feature" also rewrite each record with the record writer, and say so in AGENTS.md.

## 1. Box (c) and box (b): read hunk by hunk

The ledger script, run on the spine against `main`, gives: 80 files, 323 hunks; (a) 26, (b) 105, (c) 32,
(d) 160, (e) 0. These are this read's numbers; the lead's "31 and about 94" were older.

**What the ledger does not count.** It takes out the district stamp call and the request wrapper before it
diffs (`withoutDistrictWiring`), so those appear in no box. With every switch off:
- `withCallerDistrict` reads nothing. It decides the district as `callerDistrictId(auth)`, as before, and a
  label no account can carry today is the only way it could differ.
- `withRecordDistrict` acts on nothing.
- `withEachDistrict` runs the one current district once.
- The district they set is read only by `jobWalkScope.js`, behind `scopeJobWalks`.
- No function installs the district guard.
- `stamp(place, record)` returns the record itself.

These wrappers are identity apart from an extra await.

**Box (c), all 32 hunks:**
- Comment-only hunks: `districtGuard.js`, `districtSignIn.js`, `districtTenancy.mjs` +112.
- A signature only: `districtStamp.js` +23.
- `districtRequest.js` audit items 8 and 9 (5 hunks): the one current district, known and listed once, takes
  the same single-district path.
- `programDistrictIds()`: callers only filter it.
- `rolePolicy.mjs`: the same callables need the root administrator; the browser's copy of the lists is dropped.
- `districtFeatures` / `districtFeatureGate` / `districtLaterScreens`: `pilotReport` is false for every district.
- `rosterContract.mjs` (6 hunks): the message words change. The Grade Export screen's chunk carries this code,
  but `readRecord` runs only for roster connectors, and today's district has none.
- `rosterMembership.rosterFiltersForClasses`: used by the pilot gatherer and by the anchors (switch on).
- The deletion's `pilotMembers` stage (2 hunks): two `listDocuments` reads, no write, with no pilot today.
- KG13 (`resolveSignedInRole`): the root administrator's staff record is read now (one more read). The claims
  are the same: `signInClaimsFor` ignores the record with the claim off, and the administrator is never given
  `assignmentRepairer`.
- The board's work-history code (`committedWorkSteps.js`, 5 hunks): checked line by line against `main`. Same
  predicate, same entry, same 80-step cap.

**Box (b), where the switch is not the first thing:**
- `linkGoogleAccount` +336, +355, +398: every new read is inside `if (fromAccount)`. The off-path changes in
  that function are the box (d) hunks +362, +368 and +409 (point 1 above), and the ledger says so.
- `listClasses` → `loadClasses(db, null)`: the same whole-collection read as `main`.
- Live Challenge LC3–LC5: `inAnotherDistrictFor` answers "never" when off; the roster filter keeps every row;
  the invitation read is inside `if (inAnotherDistrict.active)`.
- `disciplineFormBatch.js`: the new refusal is behind `requestDistrictFromAccount`.
- `districtStamp` (KG14 / SI1): `requestAwaitsDistrict()` is false when off, so it is the same stamp.
- `districtTenancy` +435, +446, +473: each is asked only with the switch on.
- Code loaded only by the pilot callables, or by nothing: `pilotReportGatherer`, `shared/pilotReport.mjs`,
  `studentTraces` (the name in `studentSharedRecordScrub.js` is an unrelated function).

**The browser: built, not read.** I built `main` and the spine with the stamp held fixed
(`VITE_MATHMASTER_GIT_SHA=000000000000`, `VITE_MATHMASTER_BUILT_AT=2026-01-01T00:00:00.000Z`) and compared every
output file, with the content hashes in file names taken out.
- Every chunk is byte-identical except these ten:
  - `MyMathPathApp`, `WeeklyPathControls`, `WeeklyPathGradePanel`: box (a) decision 65, and box (d), the
    render-loop fix;
  - `TexasStandardsDashboard`: box (a) decision 69;
  - `StepByStepAlgebraCore`: box (c), the moved code above;
  - `workspaceAssignmentActions`: identical apart from renamed variables, except one change. Duplicate drops the
    source's `district`, which is box (d). No assignment carries one today.
  - `assignmentAiService`: the `pilotReport` switch, false;
  - `districtConnectorCatalog`: the `rosterContract` words;
  - `rolePolicy`: the lists dropped;
  - `.vite/manifest.json`.
- So every `src/` hunk in box (b), and every one behind `BROWSER_CARRIES_DISTRICT` or `QUERIES_ASK_BY_DISTRICT`,
  builds to today's bytes.

## 2. Box (a): 26 hunks, each with its decision

| Decision (`docs/commercial/owner-decisions.md`) | Hunks | Where |
|---|---|---|
| **65**: My Path's weekly goal fixed when the week starts; a never-opened week counts 0; a mid-week joiner counts from the next week (decided 2026-12-12, 13:28 and 13:39 UTC) | 22 | `functions/lib/weeklyPathFreezeInputs.js`, `weeklyPathHistory.js`, `weeklyPathSync.js` (2), `functions/mathPathFunctions.js` (2), `functions/shared/weeklyPathHistory.mjs` (4), `MyMathPathProgress.jsx`, `WeeklyPathControls.jsx` (3), `WeeklyPathGradePanel.jsx`, `progressPresentation.js` (4), `weeklyPathGradebook.js`, `weeklyPathJoinedWeek.js` |
| **69**: TEKS & Mastery's Student Matrix and Item Analysis fill from today's assignments, on that screen only (decided 2026-12-12, 17:11 UTC) | 4 | `TexasStandardsDashboard.jsx` (3), `teksDashboardAssignments.js` |

**None is without a decision.**

## 3. The eight added functions: what each writes in production, every switch off

| Function | Fires on | Every switch off | Once `requestDistrictFromAccount` and `stampNewWrites` are on (break steps F 22, G 26) |
|---|---|---|---|
| `stampCreatedResponseCheckpoint`, `stampCreatedPresence`, `stampCreatedAskTeacherQuestion`, `stampCreatedSpotlightFrame` | every create in `studentResponseCheckpoints`, `presence`, `askTeacherQuestions`, `liveSpotlightFrames` | **Nothing read, nothing written**: returns "off" at once. It is still one function call for every created document, frequent for checkpoints and presence, and it is billed. | One read each of `grades/{student}` and `classes/{class}` (kept a minute), then an update of the new record's `district`. A different district is overwritten and logged. No anchor: logged, not written. |
| `recordWeeklyPathClassWeekGoals` (decision 65) | every write to `settings/weeklyPathGoals` | **Writes:** for each class whose goal the write changed, it creates one `weeklyPathClassWeekGoals/{classKey}__{weekKey}` holding `{ classKey, weekKey, before, recordedAt }`, the class's goal from before the change. Create-only: the week's first change is kept. It holds no student data. Browsers have no rule for the collection, and it is read by the goal loader. | The same, stamped with the district. |
| `createPilot`, `storePilotWeeks` (decision 67) | a call | `requireTeacher` reads the caller's staff record, then the call is refused (the feature is off). Nothing written. | The same: the switch is the district's `pilotReport` feature, off everywhere. |
| `getPilotReport` (decision 67) | a call | The same: one teacher check, then refused. | The same. |

The deletion's `forgetStudentInPilots` (not a new function, box (c)) runs two `listDocuments` reads, with no
pilot today.

## 4. First load, exact bytes

These are gzip level 9, as `scripts/check-first-load-budget.mjs` measures, on both fixed-stamp builds.

| Entry | `main` 7a5d4732a | spine 05bd691ea | Difference |
|---|---|---|---|
| signIn | 133,492 | 133,491 | **−1** |
| studentHome | 680,437 | 680,026 | **−411** |
| teacherHome | 795,271 | 794,864 | **−407** |

- Every entry has the same files, in the same number.
- The whole difference is `assets/rolePolicy-*.js`: 909 raw bytes and 408 gzip bytes smaller. The
  administrative lists are marked pure and dropped from the browser.
- Every other first-load file is the same length raw. Its gzip moves by 1 to 4 bytes because the content hashes
  in the file names it imports changed.
- The first load does not grow anywhere.
