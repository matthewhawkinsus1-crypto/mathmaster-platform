# What is done and what is left, on the road to two districts

**Date:** Friday 2026-12-18. **For:** the owner. **By:** the first-release readiness lane. **Status:** a summary for reading, not a go-ahead. It changes no code, rule or setting.

**Where it comes from.** The Steps page (`docs/plans/2026-12-17-owner-steps-to-two-districts.md`), brought up to date with the decisions page on the working branch at `78b02d734` (`docs/commercial/owner-decisions.md`). Each date below is the Steps page's own. Where the sources give no date, this page gives none.

## The short answer

**Nothing in the code holds the first release.** `main` is `33782fbd1` and its CI run passed. The release tool has been rehearsed against a stand-in project (see `docs/plans/2026-12-18-release-rehearsal.md`). What is left before it is yours: your steps 1 to 4 below, done or knowingly skipped; a time outside class hours; and your own yes, typed in the terminal.

**If the release goes out on Saturday 19 December**, the December steps get room to breathe. The January dates do not move. They are fixed by school days (each switch needs real school days before the next one) and by parts that are not built yet.

## Each step: done, waiting on your yes, or not built

"Waiting on your yes" means the thing is built and only your word or your own action is missing.

| # | Step | Date in the sources | State today | Earlier if the release is Sat 19 Dec? |
|---|---|---|---|---|
| 1 | Read the rules history in the console | before step 9 | **Waiting on you** (a look, nothing to approve) | Already possible today |
| 2 | Count teachers who sign in with a password and an unverified address | before step 9 | The read-only report tool is **built** and on `main` (#813). **Waiting on your yes** to run it against production | Already possible today |
| 3 | Count `examQuestionBank` | before step 9 | **Waiting on you** (a look) | Already possible today |
| 4 | Read the `studentListScoped` flag | before step 9 | **Waiting on you** (a look) | Already possible today |
| 5 | Name the deletion person and the second reader | before step 13 | **Waiting on you** | Already possible today |
| 6 | Id block, training accounts, who gets them | before Mon 28 Dec | **Waiting on you** | Already possible today |
| 7 | Merge #808 and #809 | — | **Done** (both merged 17 Dec) | — |
| 8 | Add the new address in two consoles | today or the break | **Waiting on you** (changes production settings) | Already possible today |
| 9 | **The first release** | done by about Mon 21 Dec | Built and rehearsed. **Waiting on your yes** | **Yes.** Saturday is outside class hours |
| 10–12 | Backup, restore test, purge rehearsal on a scratch copy | after step 9 | Built. **Waiting on you** | **Yes.** They start once the release is out. They take about three working days |
| 13 | **The production purge** | your yes **no later than Wed 23 Dec** | Built. **Not approved to run** | Your yes could come earlier once 10 to 12 pass. Wed 23 Dec stays the latest day |
| 14 | Training inside the first district | from Mon 28 Dec | Built (the existing screens). Waits on steps 6 and 13 | Not shown by the sources. No earlier date is written |
| 15 | The first district's record | from about Mon 28 Dec | Built. Waits on steps 9 and 13 | Only if step 13 runs earlier |
| 16 | R1: stamping | before Tue 5 Jan | The switch change is **not built** | More room before 5 Jan, once it is built |
| 17 | Settings copy and backfill | after step 16 | Built | Follows step 16 |
| 18 | R2: the sign-in label | before Tue 5 Jan, with a made-up class overnight | The switch change is **not built** | More room before 5 Jan |
| 19 | **Re-roster the first district** | **before Tue 5 Jan** | By hand. The pasted-list screen is merged but switched off | More room before 5 Jan |
| 20 | R3: the browser carries its district | before Tue 5 Jan | The switch change is **not built** | More room before 5 Jan |
| 21–22 | Label existing accounts, then backfill one hour later | after step 20 | Built | Follow step 20 |
| 23 | Tell teachers to reload | by Mon 4 Jan | A message | — |
| 24 | No switch changes while classes are in session | Tue 5 to Fri 8 Jan | A rule | **No.** These are school days |
| 25 | R4: the lists ask by district | after the last class on Fri 8 Jan | The switch change is **not built** | **No.** It comes after that school week |
| 26 | The company account and hardware key | by about 12 Jan | Yours to create. The one-line code change waits for it (**not built**) | **Yes.** It waits on nothing but you |
| 27 | **Rules enforcement**: the promotion slice, the rules deploy, the flag | **week of 12 Jan** | The promotion slice is **not built** (planned about Mon 11 Jan) | **No.** It needs step 25 live first |
| 28 | `scopeJobWalks` | midweek, week of 12 Jan | The switch change is **not built** | **No.** It needs real school days reading READY first |
| 29 | `claimRequired` | Tue 19 Jan | The switch change is **not built** | **No.** It needs two or three school days with real sign-ins first |
| 30 | Your own account becomes a district administrator | week of 19 Jan | Slice R is open (#811), not merged. A2 (A2a, B1 to B7) and A3 (C1 to C3, N1, W2) are built as patches on the roles lane and passed by the first audit, **not merged**. The district-administrator screens (patch S) are approved by you, built, and passed by the first audit, behind a switch that is off, **not merged**. All of these wait behind slice R | **No** |
| 31 | **The demo district** | **about Mon 25 Jan** | The people writer is built, on the working branch, not on `main`. Its first run is your yes | **No.** It needs enforcement (27) and the training people removed |
| 32 | **The real second district** | **week of 26 Jan**, "no slack" | Several parts **not built**: the roster import for a second district; the script that appoints a district's first administrator (not recorded as built). **Built, not merged:** A2, A3 and the screens (patches on the roles lane, passed by the first audit, waiting behind slice R); slice R (#811) and the messaging-switches script (#816), both open | **No** |
| 33 | Lawyer, agreement, insurance quote | before the real second district signs | Yours | **Yes.** It waits on nothing in the code |
| 34 | Staff entry through the app | February | **Not built** | **No** |

**Not on this road, for completeness: the restroom pass.** Steps 1 to 4 (the teacher's side without the settings form) are on the working branch, behind switches that are off. The four settings-form changes, T1 to T4, are approved by you and being built. None of it is on `main` or in the first release.

## Why the January dates cannot come forward

- **School days between switches.** The plan watches each change under real classes before the next one. There are no switch changes from Tue 5 to Fri 8 Jan. The lists switch over (step 25) after the last class on Fri 8 Jan. Enforcement (step 27) needs step 25 live. `scopeJobWalks` and `claimRequired` each need real school days reading READY first. Releasing on 19 Dec adds no school days.
- **Parts not built.** The switch changes R1 to R7, the promotion slice and the roster import for a second district are not built. Slices A2 and A3 and the district-administrator screens are built as patches but not merged, and wait behind slice R; slice R and the messaging-switches script are open, not merged. An earlier release does not build them.
- **The purge decision.** Your yes is needed **no later than Wed 23 Dec** for training to start Mon 28 Dec. The backup, the restore test and the rehearsal (steps 10 to 12) come first, from the released commit. A release on Saturday lets them start sooner, so your yes can be asked with a day or two in hand rather than on the last day. It does not make the yes for you, and the latest day stays Wed 23 Dec.
- **Re-rostering is the hard limit.** Every real student is created again, by hand, before classes on Tue 5 Jan. An earlier release and an earlier purge give that more days.

## What a release on Saturday 19 December needs from you

1. Steps 1 to 4 done, or your word that you skip them knowingly.
2. `main` stays at `33782fbd1` (no merge before the release unless you name it; #815 merges after it, by your earlier word).
3. A time with no Live Challenge game running.
4. Your own yes, typed in the terminal, just before the deploy command (the operator plan, section 3.4).
