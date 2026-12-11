# Lane: rostering designs (outside ids, schools, memberships)

**Branch:** `claude/lane-rostering-designs`, cut from `claude/district-platform-phase2` at `2f46d89d`.
**Started:** 2026-12-10, on the owner's approval of the lane. **Lead:** the district platform lead ("District platform lead (2): the spine").
**Work:** three designs, documents only, then (on the lead's word of 2026-12-10) the memberships design's step-0 guard as **tests only**. No program code, rules or collections. The lead decides; each design lays out the options, recommends one, and ends with "Questions for the lead" and "What stays the owner's".

## Done

| # | Design | File |
| --- | --- | --- |
| 1 | The outside-ids lookup (`outsideIds`): where it lives, its key, what it holds, who writes it and when, link / retire / re-activate / re-point and the audit line, rules block and inventory, the stamp, export and purge, and the ids a roster export carries | `docs/plans/2026-12-10-outside-ids-lookup-design.md` |
| 2 | Schools as records: a `schools` collection, opaque `sch-` ids, the `school` field on class and student (`schools` on a teacher), where the current district's list comes from, existing records, and what must not be built yet | `docs/plans/2026-12-10-schools-as-records-design.md` |
| 3 | Memberships as records: four options (an enrolments collection; lists on the student; single fields kept as "primary" beside lists; records plus lists), their effect on the rules, the gradebook sync and the roster screens, a migration that changes nothing visible, the count of readers by two methods, and the smallest first step | `docs/plans/2026-12-10-memberships-as-records-design.md` |

**The count of readers** (design 3), measured at `2f46d89d` by plain text and by a syntax tree of 2,242 files: the methods agree exactly on files mentioning each field; reads of `assignedTeacherEmail` 64 in 31 files (tree; text 63 in 30); `classPeriod` 394 in 133 files (tree; text 320 in 109); `classId` 1,900 in 321 files (tree; text 1,590 in 251), of which roughly one in five is a student's class. 30 queries of the student records filter by one of the fields (29 server, 1 browser), the same by both methods. The scripts were run from a scratch folder and are described in the design so they can be repeated.

| 4 | **The lead's decisions of 2026-12-10**, recorded in each design under "Decided by the lead" with the reason and the option not taken | the three designs |
| 5 | **The step-0 guard, tests only** (memberships design M3): two ratchets, (a) 171 files naming `assignedTeacherEmail` or `classPeriod`, (b) 30 grades queries by the three fields in 16 files. 19 mutations, each red. Against `origin/main`: queries identical; files 169 (the spine moved the discipline form's field list into the profile). No open pull request changes either count; #766 edits three listed files | `tests/platform/singleClassGuard.test.mjs`, `tests/platform/helpers/singleClassScan.mjs` |

| 6 | **A fourth design, asked by the lead on 2026-12-10: a district's settings documents per district** (priorities item 21). Every reader and writer of the eight `settings` and three `disciplineStatus` documents, counted two ways (48 references in 22 files, the same lines by both); the three scheduled jobs that read them; which browser files are in a first load (5 of 6) and what an accessor costs (321 bytes gzip, measured on a minimal one); A (`districts/{id}/settings/{name}`) against a top-level collection; rules, export and purge, D7's tiers; a migration with dual writes and a dry-run copy; the smallest first step | `docs/plans/2026-12-10-district-settings-per-district-design.md` |

| 7 | **The lead's decisions on the settings design** (P1 to P7, recorded in it), and **its step-1 ratchet, tests only**: 48 references in 22 files, per file, may only go down; finds `teamsNotices` through its constant path array; 17 mutations, each red. Identical on `origin/main` (`f1d410d1`); open pull request #755 adds one reference (`latePassStore.mjs`, 2 to 3) | `tests/platform/settingsReachGuard.test.mjs`, `tests/platform/helpers/settingsReachScan.mjs` |

| 8 | **A fifth design, asked by the lead on 2026-12-10: identity keys and the sign-in address** (priorities item 15). Every place a typed id is looked up (34 references to the five identity collections in 4 files and 9 calls of `studentIdKey` in 3, both methods agreeing); the 11 whole-roster scans (text found 10), 4 of them identity lookups this removes; a sign-in key collection keyed by a fingerprint of district and typed id, against the outside-ids lookup (it refuses case folding) and the district inside every key; opaque ids for new accounts; the district before sign-in (address, class code, device, then the current district); the sign-in path's first-load room; a shadow migration; item 16 riding on the alias call; the smallest first step | `docs/plans/2026-12-10-identity-keys-and-sign-in-address-design.md` |

| 9 | **The lead's decisions on the identity design** (I1 to I7, recorded in it), and **its smallest first step, on the lead's authority: one pure module**, `functions/shared/studentSignInKey.mjs` (imports `studentIdKey`, imported by nothing), with 9 tests, 20 mutations each red | `functions/shared/studentSignInKey.mjs`, `tests/platform/studentSignInKey.test.mjs` |

| 10 | **A sixth design, asked by the lead on 2026-12-10: roles and how platform staff enter a district** (priorities item 17). The administrator recognised in code, counted two ways (`ROOT_ADMIN_EMAIL` 20 uses in 8 files; `requireRootAdmin` 31 calls in 6; `isRootAdminEmail` 56 in 18; the browser flag 121 in 32 files; `rootAdmin()` 97 times in the rules); the 31 administrator-only callables sorted 8 platform, 23 district; `platformAdmin` and `districtAdmin` claims through `signInClaims` and an allow-list; `enterDistrict` with a short-lived per-entry sign-in whose expiry the rules and the server read, so the 25 administrator-only district checks fall away; what a district admin does on day one; the order, nothing visible until the company account exists | `docs/plans/2026-12-10-roles-and-staff-access-design.md` |

| 11 | **The lead's decisions on the roles design** (R1 to R6, recorded in it), and **a one-page index of every design of 2026-12-10** on the spine: what each decides, what is built, what it waits for, in reading order | `docs/plans/2026-12-10-roles-and-staff-access-design.md`, `docs/plans/2026-12-10-designs-index.md` |

| 12 | **An audit of the tests that find backend code by its text**, asked by the lead on 2026-12-10, measured rather than read: 306 tests listed by a parser, each run with an instrument in five trees (main, unwrapped, spine, the export lane's wrapping on the spine, the export lane's head), and every flagged test confirmed by mutation. On the spine: rolePolicy blind to `managePlatformHealthReporting`. With the export lane's wrapping: rewardsWiring, rolePolicy, secureExamPauseClock and testCycleClassSittingsWiring blind; on its head, after its fixes: rewardsWiring line 30, liveChallengeServerSweep and askTeacherLifecycle blind. Recommendation: find functions by declaration (d), harness (b) for three kinds of claim, no wrapper strip (a), no more re-pinned markers (c) | `docs/plans/2026-12-10-text-pinned-tests-audit.md`, `scripts/audit-text-pinned-tests.mjs`, `scripts/lib/textPinnedTests.mjs`, `scripts/lib/textPinnedInstrument.mjs` |

| 13 | **The audit re-run on the export lane's strip (`0e5034168`), and a standing check**, asked by the lead on 2026-12-11. On that head every wrapping finding is closed (18 mutations caught; the examined text equals the unwrapped tree's); still open: rolePolicy's two unlisted admin callables, and its floor back at 8 (blind to `saveClass` losing its gate; the harness test still catches it). The check: one command, exit 1 on a new cut past its declaration, a search that fails only because of the wrapper, or a test it cannot judge; a baseline of 75 that may only go down; its test on fixtures, 30 mutations each caught. Not in the required gate | `scripts/check-text-pinned-tests.mjs`, `scripts/text-pinned-baseline.json`, `scripts/lib/textPinnedFindings.mjs`, `scripts/lib/textPinnedRun.mjs`, `tests/platform/textPinnedCheck.test.mjs`, `tests/platform/fixtures/textPinnedCheck/` |

**Gates before each push:** `npm ci`, `npm run lint`, `node --test tests/platform/ciPlan.test.mjs tests/platform/outboundServices.test.mjs tests/platform/districtDataMap.test.mjs`. Results are in the commit's push report to the lead.

## Next

Nothing queued: six designs, three guards (single-class, settings, and the sign-in key's tests), the index, the text-pinned tests audit and its standing check are done. Release check on the export lane's `809d61545` (2026-12-11): not clean, two new cuts past `loadWeeklyPathClassWeek` (no guarded mutation passes) and the older `getMyWeeklyPathCompletions` blind spot; recorded in the audit document. Then (lead, 2026-12-11) `functions-path-admin`: which tests read it as text (measured), ten gate mutations (removal caught; commented-out, not awaited, after the reads, in an unused helper, reads first and an authorization that refuses no one all pass), and a proposal: list the four names, scan both codebases, and replace its gate test with a behaviour test (a scratch prototype caught all ten); the standing check covers both codebases (`--backend`). Next: re-run the check on the export lane's next head. The fixes the audit recommends are the export lane's (it owns those tests); this lane changed no test. The lead tells the lanes before either ratchet merges; #755 and the settings ratchet must be reconciled by whichever merges second. The lead merges the designs with the next spine merge, and the guard only after telling the lanes. Each design's "Order of work" says what is built first; none of it is this lane's unless handed over.

## Needs the lead

All ten questions of the first push were answered on 2026-12-10 (recorded in the designs). Still open, none blocking: outside ids 5 (PIN sign-in keys not in this lookup) and 7 (one system label per LMS issuer); schools 5 (a student's school is one value) and 6 (a field on `teacherDirectory` is not a new email key); memberships 2 (`teacherEmails` holds emails until teachers have ids), 3 (keep or retire the single fields at the end), 6 (order of the passes over `grades`) and 7 (`m-` membership ids). Step 0's third part, a line in `AGENTS.md`, is not written: `AGENTS.md` is shared, so it is the lead's to add when the guard merges.

## Needs the owner

Each has a recommendation; none blocks the designs.

| | Question | Recommendation in one line |
| --- | --- | --- |
| 1 | Which campuses have MathMaster teachers today, and which teacher is at which | A short list from the owner, checked against the state's campus directory by whoever writes the records |
| 2 | Writing the school records, then the pass giving existing classes and students their school | Yes, after the district's record and stamping, each on its own day |
| 3 | The pass writing membership lists onto existing records | Yes, after the district backfill of the same collections, outside class hours |
| 4 | Putting any student in a second class | Not for the current district unless a teacher asks; for a new district only through an applied roster |
| 5 | Linking a real district's roster, and shipping a roster export | Only for a district on a roster connector that asks; an export only after schools exist |
| 6 | One grade, two sections (decided provisionally by the lead): the primary class's section unless the assignment was given only to the other class | Confirm it before the first district with a student in two math sections (none today) |

## Rules kept

Documents, tests for the two guards, and one pure module imported by nothing (the lead's go-ahead). Nothing written to production, no script run against a real project. Pushed only to this branch; no pull request; main not touched; no force-push or rebase.
