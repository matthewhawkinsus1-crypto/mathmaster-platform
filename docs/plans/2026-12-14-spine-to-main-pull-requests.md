# From the working branch to main: the pull requests, in order

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-14. **For:** the owner, who approves each pull request himself, and the lead, who cuts them. **Status:** a plan, in use. This page itself opened nothing.

**Where the series stands (2026-12-17, brought up to date from `git log origin/main` and the decisions page; the lead ruled this update on 2026-12-17):** `main` is `dc69e97c5` and nothing is deployed. Every slice B to L is on `main`, and so are J, O, T, U, W, A2, D1, S6 and M (rows below). On the working branch, the January page is on `main` with M. What is not on `main`: N, P (its server and browser part), P1, Q, R, S, V, KG24, and a slice for the two district list indexes (X, being cut). Where this page and the owner's decisions page differ, the decisions page wins, the later decision over the earlier (the lead, 2026-12-17).

**Must be fixed before** (the lead, 2026-12-16, from the connectors lane's outage hunt and the export lane's real-shape sweep, each confirmed by the audit):

| Before | Item | What | Who | Where it stands |
|---|---|---|---|---|
| Break step G 26 | A1 | Readiness refuses `requestDistrictFromAccount` while classes, class codes or staff records carry no district (line 14) | switches lane | On the spine lane (`c6f1086b6`) |
| Break step G 26 | J's cut | J is one function, `stampCreatedAskTeacherQuestion` | export lane | On the spine |
| Break step G 26 | J1 | `scopeJobWalks` waits for `BROWSER_CARRIES_DISTRICT` and `issueDistrictClaim`: it moves from G 28 to January step 4a | report lane (`jobWalksReadiness` and its comment, in `districtTenancy.mjs`); switches lane (the January order, the break plan) | Documents on the spine lane (`886b57706`); the readiness rule with the report lane |
| January step 8 | D1 | `purge-students --assume-current-district` no longer takes every unstamped roster row as the named district's | connectors lane | Being written |
| January step 8 | A2 | A teacher's own staff record is no longer stamped from its own absence | report lane | With the report lane |
| January step 8 | C1 | A record under a student's row follows the row's classes | switches lane | On the spine lane (`20b19165c`) |
| January step 8 | D3, D4, D5 | The backfill from anchors: authoring drafts (D3), rows pointing at library or deleted assignments (D4), a student in no class (D5); and the fixtures rebuilt in real writers' shapes | export lane | D3 and D5 on the spine; D4 with the export lane |
| January step 8 | D6 | `classes` and `teacherDirectory` backfilled (typed) to zero before a second district's record: readiness line 14 READY | switches lane | Line 14 on the spine lane; step 8 of the January order says so |
| January step 8 | D2 | The record writer refuses an active second district while `stampNewWrites` is on and `requestDistrictFromAccount` off | switches lane | On the spine lane |
| January step 8 | P1 | `recordWeeklyPathClassWeekGoals` stamps from the class's district | report lane | Being placed |
| January step 8 | the rules flag | Readiness with `--expect enforced=true`, line 7 READY, before the second district's record | the owner, at step 8 | A step of the January order |
| Closed by step 6 | C3 | No code for January: the draft rules close it when enforcement goes on | — | — |
| Parked | D7, D8 | Until before any district purge | — | — |

**Merged** (each with its pull request number and merge commit on `main`; the owner's words are on the decisions page):
- **#779**, the unverified-email rules (`8ad03f2df`). Its rules are not deployed, so merging changed nothing in production.
- **A**, #780 (`644199b57`).
- **C**, #781 (`38609ae08`).
- **B**, #782 (`7309f4dc9`). Its rules are not deployed.
- **D**, #784 (`5e38fb903`, 2026-12-15). Its rules are not deployed.
- **F**, #785 (`53943fb2b`, 2026-12-15).
- **W**, #790 (`3170010e9`, 2026-12-15). From here the ledger's answer is printed, and a merged pull request's records fail nothing in the next one.
- **H** (with H2 and H3), #783 (`4d763c71f`, 2026-12-16).
- **G**, #786 (`8ac892132`).
- **U**, #787 (`4004a76d2`).
- **E**, #788 (`0bc715219`).
- **I**, #789 (`71838b7e1`).
- **#794**, the freeze driver's test fix (`1c4a3e5ce`).
- **T**, #793 (`ae250b639`).
- **K with K2**, #791 (`c16f8f2d8`).
- **L**, #792 (`9865dcece`).
- **P's rules strand, the class-joined rules**, #796 (`4ed887360`). It changes the deployed rules file and takes effect only at the owner's rules deploy.
- **O** (decision 69), #795 (`bb371248e`).
- **The rehearsal's CI wiring**, #797 (`88f2b6c1a`).
- **J** (one function, `stampCreatedAskTeacherQuestion`), #798 (`f1804bbb2`).
- **A2**, #799 (`c0801f902`).
- **D1**, #800 (`9d03545cc`).
- **The CI-reading slice**, #801 (`119759fe8`).
- **S6** (rehearsal section 6), #802 (`883f57fd6`).
- **M** (the two-district draft rules, the flag tool and the January page), #803 (`dc69e97c5`). `firestore.rules`, the rules in force, is not touched.

**Open:** none known on 2026-12-17. Check GitHub before relying on this.

**Waiting for the owner's yes, each its own (nothing else is opened):**
- **N**: the browser carries its district (being cut).
- ~~**X: the two district list indexes**~~ **withdrawn (the lead, 2026-12-17).** No pull request carried the two composite indexes the January page's step 5 needs; they are now inside slice **N**. The first release after N merges creates them (`release-firebase` plans `firestore:indexes` as step 1); both must show Enabled before January step 5.
- **P**, the server and browser part, and **P1**.
- **KG24**: the typed-answer grading finding, in the break-rehearsal findings.
- **Q**: the pilot report, alone.
- **R**, **S**, **V**.

**Not yet open:** the rest, being cut by their lanes.

**What can be cut next** (dated: checked 2026-12-15, 07:30 UTC; the status above supersedes it). On `main`: #779, A, B, C. Open: D, E, F, G, H, U. In order:
1. **T** (documents): ready. It depends on nothing.
2. **O** (decision 69): ready, on C (merged). The owner's yes is needed to merge it, not to cut it.
3. **J** (the creation stamp, list 1: one function since 2026-12-16): ready, on C. Cut it now and open it last before the break, because of its per-record cost.
4. **I** (deletion and the purge tool): ready on C plus H. H is open but red, with H2 coming, so I is cut on H's branch.
5. **K** (district wiring, part 1): ready on C plus H, the same as I.
6. **P**:
   - The rules strand is already cut and green alone on `main`.
   - The server and browser part can be cut on C. Opening and merging it is blocked by the owner's yes to the two lines and his item 11.
7. **R** (demo school and seeder): blocked by O, which is not cut yet. It needs H too, which is open.
8. **Q** (pilot report): blocked by I, which is not cut yet. F is open. It ships alone, after January (decision 67).
9. **L** (sign-ins, lists, Live Challenge): blocked by K.
10. **M** (draft rules and the flag tool): blocked by K. #779, B and C are merged, and D and H are open.
11. **N** (the browser carries its district): blocked by M.
12. **S** (break rehearsal): blocked by I, K, L, M and N. It comes last.
13. **V** (decision 74): blocked by the owner's approval of its wording. Its rules touch `modelingLabDefinitions`, one of D's key-rule statements, so it is cut on D (open).

So the queue does not stall behind K: T, O, J, I and the P server part can all be cut now. K is the one that unblocks L, M, N and S.

**How a slice reaches a pull request.**
1. The slice's lane cuts it on `main` alone and runs its checks.
2. The patch goes to the lead (`slice-patches/<letter>.patch` on the lane's branch, with its tree sha).
3. The audit verifies it and says take.
4. The lead opens the pull request; it is never merged without the owner's yes.

**Merges went one at a time, until W** (the lead, 2026-12-15; ended by #790). Every open slice with ledger records (D, E, F, G, U) conflicts with every other in one file: the generated blocks of `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`. A slice with no records (H) conflicts with none. So after each merge, before the next:
1. The lead merges `main` into the next pull request, takes that pull request's side of the generated blocks, and runs `npm run ledger:switches -- --write`.
2. The merged slice's records are now on `main`, so the next pull request's check reports them gone. It runs `--write-pending --prune` too.
3. The lead re-runs the ledger, pushes, and waits for the whole suite to pass again before merging.

Two merges were never queued on the same `main`. **Slice W ended this (#790, 2026-12-15).** It is the ledger check itself, so the audit reviews it, and it needs the owner's yes. Once W is on `main`:
- the answer is printed by the check and shown in the CI job's summary, not kept in the document;
- a merged pull request's records are `main`'s own, so they fail nothing in the next pull request;
- after W merges, each open slice merges `main` once and takes `main`'s document. That is the last conflict of this kind.

Until W merges, the rule above stands.

**What is being split.** The working branch ("the spine") at `05bd691ea` is `main` (`7a5d4732a`, pull request #778) plus everything since. The counts below are against `7a5d4732a`.

`main` is now `8ad03f2df`, #779 merged, and the spine `128bc0e75` is a merge of it with its tree unchanged. #779 changed only the rules, their tests and one document. So against `8ad03f2df` the counts below are the same, less #779's files. The ledger counts, the function list and the first-load figures are re-checked on `8ad03f2df` under "How this plan was checked". Since `main`, the spine has:
- 409 commits;
- 814 changed files: 302 documents, 222 changed operator scripts (204 of them by one import line only), 12 new scripts, and the rest;
- 323 changes ("hunks") under `functions/` and `src/`, each already boxed in the switch ledger (`docs/plans/switch-ledger/`, one record per source file):
  - (a) 26 owner-approved visible changes;
  - (b) 105 behind a switch that is off;
  - (c) 32 that change nothing for today's district;
  - (d) 160 fixes;
  - (e) none unexplained.

**What "no change" covers, and what the owner is choosing.** "Nothing changes with every switch off" holds only for boxes (b) and (c). The other two boxes are changes the owner chooses to release:
- the 160 (d) hunks are fixes that act with every switch off, on purpose;
- the 26 (a) hunks are the owner-approved visible changes: 22 cite decision 65 and 4 cite decision 69.

So every pull request that carries (a) or (d) hunks says in plain words what it changes, in the table and in its section. None of them is presented as "no change".

**The spine moved on while this was written.** The plan was cut at `05bd691ea`; the spine is now `2474b5de0`, with the same ledger counts. Before any pull request is cut, the record sort is run again on the spine of the day, and any new record is placed.

Every hunk below is named by its ledger record: the file, and the record's `at` (the hunk's place in the spine's file, `+line,count`). The proposed series uses each of the 323 records exactly once. That was checked by a script that sorts every record into its pull request by what it says and stops on any record left over or counted twice.

## For the owner: what you would notice, and what each one needs from you

Merging a pull request changes nothing in production. Code reaches teachers and students only at the next release. A rules change takes effect only when you deploy the rules yourself.

| # | What it is | What you would notice, as a teacher | Needs from you first | Earliest |
|---|---|---|---|---|
| **#779** (**merged, `8ad03f2df`**) | The security rules ignore an email that was never verified | Nothing | Merged with your yes. Still to do: **you deploy the rules** | Done |
| **A** (**merged, #780**) | Tests that were failing because of the date | Nothing. These are tests | Done | Done |
| **B** (**merged, #782; rules not deployed**) | Nobody can change the shared question bank from a browser | Nothing | Your yes; **you deploy the rules**; one console look: how many documents `examQuestionBank` holds | Now |
| **C** (**merged, #781**) | Bookkeeping for the list of changes | Nothing | Done | Done |
| **D** (**merged, #784; rules not deployed**) | A browser can't label a record with another district | Nothing | Your yes; **you deploy the rules** | Now, after C |
| **E** (**merged, #788**) | Grades keep going to Google Classroom when one assignment fails | Nothing. If an assignment had a problem, the others' grades still arrive | Your yes | Now |
| **F** (**merged, #785**) | Four small server fixes; pages a little lighter | Nothing | Your yes | Now |
| **G** (**merged, #786**) | My Math Path stops retrying a stuck week over and over | Nothing | Your yes | Now |
| **H** (**merged, #783**) | Safety guard on the tools run by hand | Nothing | Your yes | Before the break |
| **I** (**merged, #789**) | Deleting students safely, and the purge tool | Nothing until a student is deleted. Then a deletion that stops partway finishes when it is run again | Your yes | Before the break |
| **K** (**merged, #791, with K2**) | District groundwork, part 1 | Nothing | Your yes | Before the break |
| **L** (**merged, #792**) | District groundwork, part 2 | Nothing | Your yes | Before the break |
| **U** (**merged, #787**) | A district record stays valid when a feature is added later | Nothing | Your yes | Before the break |
| **J** (**merged, #798, `f1804bbb2`**) | The creation stamp (one function) | Nothing | Done. It is deployed with the next functions release; from then a small charge for each new ask-teacher question | Done |
| **M** (**merged, #803, `dc69e97c5`**) | The finished two-district rules (a draft file), the flag tool and the January page | Nothing | Done. In January step 6, **you deploy these rules** and run the tool | Done |
| **N** | The browser labels what it saves with its district | Nothing | Your yes (being cut) | Before January step 2 |
| ~~**X**~~ | Withdrawn 2026-12-17: the two district list indexes are inside **N** | Nothing | Your yes to N. The first release after N merges creates the indexes; both must show Enabled before January step 5 | Before January step 5 |
| **O** (**merged, #795, `bb371248e`**) | TEKS & Mastery uses today's lessons (decision 69) | **Yes, from the next release.** The Student Matrix and Item Analysis show my class's graded TEKS lessons where they said "0 question records" | Done | At the next release |
| **P** | The weekly My Path goal is fixed when the week starts (decision 65) | **Yes, and in Google Classroom.** Where weekly Path to Classroom is on, a student who never opened My Path gets a 0 in Classroom for that week. A student who joined mid-week shows "Joined this class this week: not graded until next week." | **Your yes to the two lines; your item 11** (which teachers have automatic publishing on); **you deploy the rules** | After those three |
| **Q** | The pilot report (decision 67) | Nothing (it is off) | Your yes; it ships alone | After January |
| **R** | The demo school, for the video | Nothing | Your yes | When wanted |
| **S** | The break rehearsal, as tests | Nothing | Your yes (S6, #802, `883f57fd6`, is merged) | Last |
| **T** (**merged, #793**) | Documents | Nothing | Your yes | Any time |
| **V** | Modelling labs keep their scoring targets (decision 74) | **Yes**, in a modelling lab (wording to come) | **Your yes to the wording** | After that yes |

### Safe to merge today, with no deploy

- **#779, A and B** are safe to merge today. A is tests only. #779 and B change only the rules and their tests, so merging them changes nothing in production until you deploy the rules.
- **D** is safe once C is merged. C is bookkeeping only, and D's one code line needs C's record format.
  - D's rules, too, change nothing until you deploy them.
  - Its code line (the Duplicate fix) reaches teachers at the next release. A duplicated assignment carries no district today, so nobody sees it.
- **A rules deploy sends the whole rules file as it is on `main`.** So it carries every merged rules pull request at once (#779, B and D, if all are merged).
  - Each is safe in force alone or together.
  - Normal sign-ins, the path simulator's read of the shared bank, and every save a browser makes today are decided as before. Each pull request's tests show that.

## For the lead: the same series, in detail

"Today's district" means every switch as it ships. "Rules" means the Firestore security rules. Merging a pull request that changes the rules does not put them in force: the owner deploys the rules separately.

| # | What it is | Why it goes now | What it changes for today's district, every switch off | New server functions | Rules to deploy | Earliest |
|---|---|---|---|---|---|---|
| **#779** (merged, `8ad03f2df`; not deployed) | An unverified email decides nothing in the rules | Fixes a hole open on `main` today | **A fix:** a teacher sign-in with an unverified email is refused where it matched a teacher by address. Normal sign-ins: nothing | None | **Yes** | Now |
| **A** (merged as #780) | Tests that read the calendar | One test is red on `main` since 14 Dec; three more go red on 1 Jan | Nothing (tests only) | None | No | Now |
| **B** (merged as #782) | No browser may write the shared question banks | Any teacher can rewrite every student's Path questions today | **A fix:** no teacher can change the shared bank or read the exam answer keys from a browser. Nobody's screens change | None | **Yes** | Now |
| **C** (merged as #781) | The switch ledger's new form | Every later pull request needs it | Nothing (tooling) | None | No | Now |
| **D** (merged as #784) | A browser may write only its own district, plus the Duplicate fix | Must be in force before any record is stamped (break step F) | **A fix:** a browser can no longer write another district's value. No browser writes one today, so nobody notices | None | **Yes** | Now |
| **E** (merged as #788) | Google Classroom grade jobs: one bad assignment no longer stops the run | A fix for today | **A fix:** grades for the other assignments reach Classroom when one assignment fails, and the failure is named | None | No | Now |
| **F** (merged as #785) | Four small server fixes, and a smaller first load | Fixes for today | **Fixes:** an audit entry is never lost; the Honors repair trusts only a verified email; pages load about 400 bytes lighter | None | No | Now |
| **G** (merged as #786) | My Math Path stops retrying a failed week on every redraw | A fix for today | **A fix:** a student's My Path no longer retries a failing week's save in a loop | None | No | Now |
| **H** (merged as #783) | The operator tools' safety guard, and the tools' audit fixes | Break plan P1 | Nothing (tools, not the app) | None | No | Before ~20 Dec |
| **I** (merged as #789) | Deleting students: re-runnable, a dry run, many at once; and the purge tool | Break plan P2, P3 | **Fixes**, seen only when a student is deleted: a stopped deletion finishes when run again; a dry run first | None | No | Before ~20 Dec |
| **K** (merged as #791) | District wiring, part 1: scheduled jobs, each record's own district, readiness and backfill tools | Break steps C, F, G | Nothing behind its switches; **one fix:** a district list that cannot be read is logged before the job fails | None | No | Before the break's step C |
| **L** (merged as #792) | District wiring, part 2: first sign-ins, class lists, Live Challenge | Break step G 26 | **One fix:** a mistyped student id at a Google link leaves no stray alias. The rest is behind switches | None | No | Before break step G |
| **U** (merged as #787) | A district record without a newly added feature stays valid (from the pilot lane; not on the spine yet) | Before any district record is written in production (break step F 21) | **A fix:** a missing feature reads as off | None | No | Before break step F |
| **J** (merged as #798, `f1804bbb2`) | The creation stamp (one function: `stampCreatedAskTeacherQuestion`) | Break plan P5. Last before the break, since it costs a billed call per new question and does nothing until then | **A cost, no change:** each new question to a teacher fires a trigger that returns at once | **List 1:** `stampCreatedAskTeacherQuestion` alone | No | Last before the break |
| **M** (merged as #803, `dc69e97c5`) | The two-district draft rules as finished, and the tool that turns them on | January step 6 | Nothing (the draft is deployed by nothing yet) | None | No (draft only) | Before 12 Jan |
| **N** | The browser carries its district, and its lists ask by district | January steps 2 and 5 | Nothing (switches off) | None | No | Before January step 2 |
| **O** (merged as #795, `bb371248e`) | TEKS & Mastery fills from today's lessons (decision 69) | The owner's decision | **Visible to teachers:** the Student Matrix and Item Analysis fill from today's lessons | None | No | When the owner says |
| **P** | My Path weekly goal fixed at the week's start (decision 65) | The owner's decision | **Visible, and written outside MathMaster:** where weekly Path to Classroom is on, a student who never opened My Path gets a **0 in Google Classroom** where before they got no grade; two new lines | **List 2:** `recordWeeklyPathClassWeekGoals` | **Yes** | After the owner's yes to the two lines and his item 11 |
| **Q** | The pilot report (decision 67) | The owner's decision | Nothing: each callable reads once and refuses while its switch is off, as it is for every district | **List 3:** `createPilot`, `getPilotReport`, `storePilotWeeks` | No | After January |
| **R** | The demo school and the demo district seeder | The owner's video | Nothing (a demo page and a test) | None | No | When wanted |
| **S** | The break rehearsal suite | Proves the whole plan in the emulators | Nothing (tests only) | None | No | Last |
| **T** (merged as #793) | Documents | Records of decisions and designs | Nothing | None | No | Any time |

The table's rows are in merge order; the letters are names only (J comes after L and U). Each new server function is added in its own pull request, one named list at a time, as the owner asked (decision 65): J's four, then P's one, then Q's three. The owner said yes to each list on 2026-12-12: the four creation stamps; `recordWeeklyPathClassWeekGoals` under decision 65; the pilot's three under decision 67, which also requires "released on their own, not mixed into another batch". Each pull request's description repeats its list.

## What `main` should get first, because `main` is exposed today

1. **#779, an unverified email decides nothing** (rules). Already open. A teacher sign-in whose email was changed to another teacher's address, unverified, would be treated by the rules as that teacher. In production, email enumeration protection closes the route (the owner checked on 2026-12-13); #779 makes the rules refuse it on their own. Its server-side twin, the Honors repair naming its teacher only by a verified email, is in F.
2. **A, the calendar tests.** Measured here, on `main`'s own code:
   - `tests/platform/studentPathOptions.test.mjs` fails today: 1 of 6, "teacher overrides reach the shared assembly". The fix is `2cbdf044b`.
   - `tests/platform/assignmentNavigator.test.mjs`, `studentHomeTimedCard.test.mjs` and `studentWhen.test.mjs` pass today but each fails one case with the clock set to 2 January 2027.
   - The spine's four files, put on `main` unchanged with `main`'s code, pass at today's date, at 2 January 2027 and at 22 April 2027.
3. **B, the shared question banks** (rules). On `main`, any signed-in teacher may create, change or delete any question in `pathQuestionBank`. The server reads that bank for every district's My Math Path and Live Challenge, so one teacher could change questions and answers for every student. The same teacher can also read and rewrite `examQuestionBank`, the exam answer keys. This is the widest exposure on the list. The owner's one console look (count `examQuestionBank`) is in `docs/plans/2026-12-13-shared-banks.md`.
4. **D, a district value on a write** (rules). On 11 kinds of record the browser creates or saves whole, `main`'s rules let it write any `district`, another district's included. Nothing on `main` acts on that field while the switches are off. The scoped job walks, the district export and the district purge all read it, so it must be in force before break step F stamps records, and before any of those tools runs against a second district. It ships with the Duplicate fix (one hunk, below), as the rules lane's page requires.
5. **The other fixes with an effect today**, in E, F and G:
   - E: one refused assignment no longer stops the whole Classroom checkpoint pass, and a class's pushes and its state are written together;
   - F: an assignment's read-scope change and its audit entry are written together, and the Honors repair names its teacher only by a verified email;
   - G: My Path no longer retries a failing week's save on every redraw.
   - SI4, a guessed student id leaving a Google-link alias, is low and partly old. It cannot be lifted out of L alone (see "What cannot be separated").

## What should wait

- **For January, not before the break:**
  - **M**: the draft rules are deployed only at January step 6, and the flag tool is used only then.
  - **N**: the browser switches go on at January steps 2 and 5.
  - Both may merge any time before their step. Nothing gains from them earlier, and N is the largest change to files the browser loads first.
- **After January:** Q, the pilot report. Its switch stays off through January ("Not in January", the January page). Decision 67 also requires it to ship alone.
- **On the owner's word:**
  - O and P change what people see.
  - P also waits for the owner's yes to its two lines: "You joined this class during this week, so this week is not graded." and "Joined this class this week: not graded until next week." They were shown to the owner on 2026-12-12 and are still awaited.
  - P changes the deployed rules (`classJoinedAt`).
- **Late, on purpose:** J, the creation stamps. They are the last pull request before the break: deployed earlier, they cost a billed call per new record and do nothing.
- **Last:** S, the break rehearsal suite. It drives the real tools of H, I, K, L, M and N, so it can only pass once they are all on `main`.
- **Not code:** no switch goes on in any of these pull requests. Every switch flip is its own later release, in the order of `docs/plans/2026-12-14-january-switch-order.md`.

## How each pull request is verified alone on `main`

The rules lane's method, for every pull request, before it is opened:
1. A worktree of `main` with the slice applied, and nothing else.
2. `npm run lint`, `npm run test:rules` in full, and `npm run test:platform` in full (all four shards).
3. **First-load bytes, exact** (`npm run budget:exact`, the fixed stamp), against `main`'s. These were measured here on `7a5d4732a` twice and again on `8ad03f2df`, identically:
   - sign-in 136,826;
   - student home 706,953;
   - teacher home 821,787.
4. **The function list** against `main`, for both codebases:
   - `node scripts/functions-manifest.mjs --compare origin/main`, and again with `--dir functions-path-admin`.
   - It must print exactly the pull request's list, or "identical".
   - For the whole spine it prints exactly the eight `added` lines and nothing removed. The path-admin codebase is identical.
5. `npm run ledger:switches`. Every hunk of the slice must have its box, and no recorded hunk may be missing. The slice carries only its own records.
   - **A slice that brings ledger records also brings its notes:** `docs/plans/switch-ledger/notes/<slice name>.md`, saying why each hunk has its box and which test holds it (`AGENTS.md`, the ledger section). F carries `server-fixes.md`, G (as G2) `my-path-freeze.md`, and every later slice its own.
6. `node scripts/check-text-pinned-tests.mjs`.
7. The emulator suites the slice adds or changes, each named below. **And a slice that touches deployed functions runs every emulator suite that exercises them, on `main` + the slice, before it is sent** (the lead, 2026-12-15, after E). Shards and rules alone are not enough: E passed both and still broke `test:district-jobs:emulator`.
8. For a rules change: the isolation tables (`tests/rules/districtIsolationMatrix*.expected.json`) are regenerated, and the cells that move are exactly the slice's.

**After each merge,** the spine merges `main`. Since W, the ledger records of that pull request stay live on `main` (listed as the base's, failing nothing) until a documents-only commit moves them to `docs/plans/switch-ledger/on-main/pr<N>.json`, with the file's sha256 added to `ON_MAIN_SHA256` in `tests/platform/switchLedger.test.mjs`, as `AGENTS.md` says. #784 and #785 were moved inside W.

**Where the spine and a slice disagree on a shared file,** the earlier pull request takes only its own lines, and the last pull request that touches the file takes the spine's text whole. The shared files are listed in each section, and the full list is under "What cannot be separated". A test-file edit that only makes sense once a later pull request has brought the file rides with that later pull request.

## The pull requests

Box counts are the ledger's, for the slice's hunks under `functions/` and `src/`. Rules, scripts and tests carry no boxes. Where a source file is shared with another pull request, its hunks are listed by the record's `at`.

### #779 (merged as `8ad03f2df`; rules not yet deployed): an unverified email decides nothing in the rules

- **Paths:**
  - `firestore.rules` and `firestore.rules.district-draft`: `verifiedEmail()` and its 45 uses in each;
  - `tests/rules/unverifiedEmailRules.test.mjs` (new);
  - `tests/rules/serverOnlyCollectionsRules.test.mjs`, `tests/platform/liveChallengeReport.test.mjs`, `tests/rules/helpers/districtIsolationRunner.mjs`;
  - `docs/plans/2026-12-13-unverified-email-rules.md`.
- **Today's district:** nothing for anyone signed in normally. 115 isolation cells move, all for a teacher whose token says `email_verified: false`, all from allowed to refused.
- **Boxes:** none (no `functions/` or `src/` file).
- **Rules:** yes. Indexes, workflow, first load: no. **Depends on:** nothing.
- **Verified:** as described in #779: four shards, `test:rules`, the function list identical (267), the first load within baseline.

### A (open, not merged: `claude/calendar-tests`, `c5112a988`): tests that read the calendar

- **Paths:** `tests/platform/studentPathOptions.test.mjs`, `assignmentNavigator.test.mjs`, `studentHomeTimedCard.test.mjs`, `studentWhen.test.mjs`. These are the spine's texts, from `2cbdf044b` and `f50b7ee0a`. The source code behind them is `main`'s: the spine put the wait lines' code back to it (`f50b7ee0a`).
- **Today's district:** nothing. Tests only.
- **Rules, indexes, workflow, first load:** no. **Depends on:** nothing.
- **Verified here:** the four files on `main` pass at today's date, at 2 January 2027 and at 22 April 2027, while `main`'s own files fail as listed above. The clock was moved by a preload loaded for the check only, not committed.
- Two more clock fixes are in emulator suites that other slices also change. Neither was run against `main` by date, so they ride with their slices:
  - `tests/integration/myPathJourney/weeksAndBoundaries.test.mjs` and `journeyHarness.mjs` (`c8981486c`) go with P;
  - `tests/integration/districtJobs/clockDates.mjs` and `tests/platform/districtJobsClockDates.test.mjs` (`b6129181c`) go with K.

### B: no browser may write the shared question banks

- **Paths:**
  - `firestore.rules`: the `pathQuestionBank` and `examQuestionBank` blocks only;
  - `firestore.rules.district-draft`: the same two blocks;
  - `tests/rules/sharedBankRules.test.mjs` (new);
  - `tests/firestore-rules.test.mjs`: the bank cases;
  - `tests/rules/districtIsolationMatrix.expected.json` and `.enforced.expected.json`: the bank cells;
  - `tests/platform/districtRulesDraft.manifest.json`, regenerated;
  - `docs/plans/2026-12-13-shared-banks.md`.
  - The spine's commit `ffe42209b` also edits `tests/rules/districtKeyOnEveryWrite.test.mjs`. That test arrives with M, so the edit rides there.
- **Today's district:**
  - Teachers, administrators and the root administrator still read the shared bank. The path simulator's whole-bank read is kept, and a test makes it.
  - No browser writes either bank. Nothing in `src/` writes them; the server's releases and callables are not bound by rules.
  - 64 cells move in today's table, all from allowed to refused.
- **Boxes:** none.
- **Rules:** yes. Indexes, workflow, first load: no. **Depends on:** nothing.

### C (merged as #781): the switch ledger's new form

- **Paths:**
  - `scripts/switch-ledger.mjs`, `scripts/lib/switchLedgerRecords.mjs` (new), `scripts/lib/switchLedgerHunks.mjs`, `tests/platform/switchLedger.test.mjs`;
  - `docs/plans/switch-ledger-classes-pr777.json` and `docs/plans/switch-ledger-classes.json` renamed to `docs/plans/switch-ledger/on-main/pr777.json` and `pr778.json`;
  - `docs/plans/switch-ledger/notes/README.md`;
  - the ledger document (`docs/plans/2026-12-11-what-changes-with-every-switch-off.md`), with its generated blocks written for an empty live record;
  - `AGENTS.md`: the section "The switch ledger";
  - `.github/workflows/full-platform-suite.yml`: the one comment line naming the records' place.
- **Today's district:** nothing. Tooling and documents.
- **Why first:** `main` still keeps one record file. Run on `main`, the ledger reports "213 recorded hunks are no longer in the diff". Every later pull request with a `functions/` or `src/` hunk brings its records in the per-file form, so this goes before D.
- **Rules, indexes, first load:** no. **Workflow:** one comment line. **Depends on:** nothing.

### D: a browser may write only its own district, and the Duplicate fix

- **Paths:**
  - `firestore.rules`: `browserDistrictKeyAllowed()` and its 18 create and update statements on 11 collections;
  - `firestore.rules.district-draft`: the same;
  - `src/app/teacher/workspaceAssignmentActions.js`: **only** the record at `+1236,4` (box d: Duplicate drops the source's `district`). Its other five hunks are N's;
  - `tests/rules/browserDistrictKeyRules.test.mjs` (new), `tests/platform/duplicateAssignmentDistrict.test.mjs` (new), `tests/platform/helpers/recordingFirebase.mjs` (new);
  - `tests/rules/districtIsolationMatrix.expected.json` and `districtIsolationMatrix.test.mjs`, `districtIsolationHandChecks.test.mjs`, `attendanceHistoryAuthorizationRules.test.mjs` (new), `tests/platform/attendanceHistoryAuthorization.test.mjs`. All are the spine's commits `83d3e841e`, `84314c523` and `910c5fd01`;
  - **its own ledger record** for `workspaceAssignmentActions.js` `+1236,4`. The audit found that `main` with D fails the ledger check without it, so D sits on C and carries the record;
  - `docs/plans/2026-12-13-browser-district-key.md` is no longer in D: it moved to T;
  - `83d3e841e` also edits `tests/rules/districtListQueries.test.mjs`, which arrives with M.
- **Today's district:** nothing.
  - No browser writes `district` on `main`: the code that would does not exist there.
  - A write with no `district` key is decided exactly as before.
  - A duplicated assignment carries no district, as it does today.
- **Boxes:** d 1.
- **Rules:** yes. Indexes, workflow, first load: no. `workspaceAssignmentActions.js` is not in the first load. **Depends on:** C.
- **Order with stamping:** the rule and the Duplicate fix together, before any assignment is stamped (break step F 22 or the backfill).

### E: Classroom grade jobs (decision 63, the audit's items 10 and 11)

- **Paths:** `functions/classroomFunctions.js` (only `+3999,2` to `+4247,2`, 13 records), `functions/classroomSectionEntry.js` (10), `functions/lib/classroomCheckpointScan.js` (2), `functions/lib/classroomPushQueue.js` (5).
- **Tests:** `tests/platform/classroomCheckpointScans.test.mjs`, `classroomPushPacing.test.mjs`, `helpers/checkpointSchedulerFirestore.mjs`, `helpers/sectionPassbackHarness.mjs`, and the scheduler cases of `districtStamping.test.mjs` and `districtStampStoredUnmerged.test.mjs` (both shared). These come from `70b1a6c2e` and `58bd30bc1`.
- **Today's district:**
  - A refused or failing assignment is set aside, and the run fails at the end naming it. Before, one such assignment stopped the whole pass.
  - A class's pushes and its checkpoint state are written in one transaction.
- **Boxes:** d 30.
- **Rules, indexes, workflow, first load:** no. **Functions:** identical. **Depends on:** C.
- **Ledger notes:** `docs/plans/switch-ledger/notes/classroom-jobs.md`, inside the slice.
- **E2, on E** (`22639a638`): the two twoDistricts pass-A expectations in `tests/integration/districtJobs/districtJobs.test.mjs`, which E's code changes (see item 10 under "What cannot be separated"). The suite on `main` + E fails without E2 (7 of 8) and passes with it (8 of 8).

### F: four small server fixes, and a smaller first load

- **Paths:**
  - `functions/accountsFunctions.js`, only `+1514,3`, `+1542,15`, `+1558,0`: `setAssignmentReadScope` writes its audit entries in the flag's own transaction;
  - `functions/entry.js` `+182` and `+206,2`: the Honors repair names its teacher only by a verified email;
  - `functions/shared/rosterContract.mjs` (6): roster messages name the field, never the value, used only by rostering connectors, which today's district does not have;
  - `functions/shared/rolePolicy.mjs`, **only `+85,3`**: the administrative list is marked pure, so the browser drops it. The record at `+139,9` is Q's.
- **Tests:** `tests/platform/districtWrappedAccounts.test.mjs`, `districtWrappedEntry.test.mjs`, `rosterFile.test.mjs`, `rosterFileReportScript.test.mjs`, and the role-list case of `pilotReportNotInBrowser.test.mjs`. That last file arrives with Q, so its case rides there. These come from `8bb8f6695`, `0cbded7af`, `d4319a6b4` and `40053a859`.
- **Today's district:** nothing visible.
- **Boxes:** d 5, c 7.
- **First load: yes, smaller.** Measured here: `main` with the spine's `rolePolicy.mjs` is 136,826 / 706,540 / 821,376, which is 413 and 411 bytes below `main`. That was measured with both of the file's hunks. The pilot's hunk adds only a pure list, which the bundler drops, so expect the same with `+85,3` alone, and measure it when the pull request is cut. It is a real saving: the list's code leaves the first load.
- **Rules, indexes, workflow:** no. **Functions:** identical. **Depends on:** C.

### G: My Math Path stops retrying a failed week on every redraw

- **Paths:** `src/components/student/MyMathPathApp.jsx` (6), `src/platform/path/weeklyFreezeAttempts.js` (new), `tests/platform/weeklyFreezeAttempts.test.mjs`, and `tests/browser/myPathFreezeFailure.html`, `.mjs` and `Main.jsx`. This is commit `aee4ecabb`.
- **Today's district:** a week freeze that fails is tried once per student and week, not on every render. Nothing changes where the freeze succeeds.
- **Boxes:** d 7.
- **Rules, indexes, workflow:** no. **First load:** no (neither file is in it). **Depends on:** C.

### H (merged as #783): the operator tools' guard, and the audit's fixes (break plan P1)

- **Paths, scripts:**
  - `scripts/lib/operatorLoadGuard.mjs`, `googleClientPackages.mjs`, `readAgainNote.mjs` (new);
  - the one import line in each changed script: **205 scripts**, now that C is on `main`. That is the 204 that change by that line only, plus `scripts/switch-ledger.mjs`, whose import C left out because the guard was not on `main`. H adds it back;
  - `scripts/backfill-district.mjs` and `scripts/undo-district-backfill.mjs`, as far as the tool fixes change them;
  - `scripts/lib/deploymentVouches.mjs`, `districtDataCli.mjs`, `districtRecordWriter.mjs`, `districtSettingsCopy.mjs`, `districtEndMark.mjs`, `districtAccountPurge.mjs`, `districtPurge.mjs`, `teacherTokenReseal.mjs`;
  - `scripts/seal-teacher-tokens.mjs`, `scripts/recovery-v2-upgrade.mjs`.
- **Paths, tests:**
  - `tests/platform/operatorLoadGuard.test.mjs`, `googleClientClosure.test.mjs`, `helpers/scriptLoadGraph.mjs` (new);
  - `operatorToolsOneOpener`, `operatorToolPrivacy`, `deploymentVouches`, `teacherTokenReseal`, `recoveryV2LiveUpgrade`, `studentIdentityRepairFieldValue`, `tests/integration/studentIdentity/studentIdentityRepair.test.mjs`;
  - **not** `operatorToolDefaults` or `operatorToolConfirmProject`: their lines arrive with I and M;
  - the integration suites for records, the settings copy and the end mark, as far as these tools change them.
- **Today's district:** nothing. These are scripts the operator runs by hand. They are deployed nowhere, and no app file loads them.
- **Boxes:** none.
- **Rules, indexes, workflow, first load:** no. **Functions:** identical. **Depends on:** nothing.
- **On the first release after H:** start with the plan-only `node scripts/release-firebase.mjs` (no `--execute`), to see the guard let the Firebase CLI through.
- `scripts/lib/districtDataMapNotes.mjs` is shared with I, P and Q (each adds its collections' notes).

### I: deleting students, and the purge tool (break plan P2, P3)

- **Paths, server:**
  - `functions/accountsFunctions.js`: the 36 deletion records (`+22,4`, `+2539,2`, and `+2683,7` through `+3042,4`), **except `c +2750,6`**, the pilot hook, which is Q's;
  - `functions/lib/dryRunWrites.js`, `studentDeletionBatch.js`, `studentTraces.js` (new);
  - `functions/lib/studentDeletionStages.js` (new), **cut by hand without the `"pilotMembers"` stage**. Its ledger record is the pilot's, so I carries a new record for the cut file, box d;
  - `functions/lib/studentOwnWorkErasure.js` (18), `studentSharedRecordScrub.js` (23);
  - `functions/platformFunctions.js` `+19` and `+98,4`: the presence archive writes nothing for a row marked for deletion. That protects the new order, where identity records go last.
- **Paths, scripts:** `scripts/purge-students.mjs`, `scripts/lib/studentPurge.mjs` (new).
- **Paths, tests:**
  - `tests/platform/studentPurge.test.mjs`, `tests/integration/studentPurge/*` (new);
  - `tests/integration/studentDeletion/*`, `tests/platform/studentDeletionCoverage.test.mjs`, `deletedStudentResidue`, `studentSharedRecordScrub`, `liveChallengeDeletedStudentEffects`, `helpers/fakeDistrictDatabase.mjs`;
  - all without their pilot cases (`976b7d85c`, `dc1d221c5`), which ride with Q.
- **Workflow:** the step "Certify the student purge against Firestore and Auth". **`package.json`:** `test:student-purge:emulator`.
- **Today's district:**
  - Nothing until a deletion or the purge is run.
  - A deletion that stops can be finished by running it again, with one receipt and a dry run.
  - Many students can be deleted at once.
  - The status copies are scrubbed in each student's own district.
- **Boxes:** d 80, b 1 (`studentTraces.js`, loaded by nothing but the purge's `--verify`).
- **Rules, indexes, first load:** no. **Functions:** identical. **Depends on:** C, H.

### U: a district record without a newly added feature stays valid (from the pilot lane)

- **What:** a fix in progress on the pilot lane, not on the spine yet. A district record that does not store a feature added after it was written must stay valid, with the missing feature read as off.
- **Why before the break:** break step F 21 writes the district's record in production. Any feature added later, such as `pilotReport`, must not make that record invalid.
- **Paths:** to be listed when the pilot lane's change reaches the spine.
- **Today's district:** nothing, while no district record exists in production. **When:** before break step F.

### J: the creation stamp (list 1)

- **Paths:**
  - `functions/lib/creationStamp.js` (new);
  - `functions/platformFunctions.js`, only `+8`, `+10` and `+193,24`;
  - `tests/platform/creationStamp.test.mjs` (new);
  - shared files: `districtStampTriggers.test.mjs`, `districtRequestCoverage.test.mjs` (pins every deployed function by name), `tenancy/tenancyInventory.mjs`, `tests/integration/recordDistrict/recordDistrict.test.mjs` (arrives with K, so its stamp cases ride there), and `tests/integration/districtJobs/districtJobs.test.mjs` (its stamp case);
  - commits `5560e9e5a` and `475eec5be`.
- **New server functions (list 1):** one, `stampCreatedAskTeacherQuestion` (the lead, 2026-12-16; the export lane is cutting J down to it). The other three of the first list (`stampCreatedPresence`, `stampCreatedResponseCheckpoint`, `stampCreatedSpotlightFrame`) are left out: the browser rewrites those collections whole, so a server stamp does not survive the next save, and only `BROWSER_CARRIES_DISTRICT` with labelled tokens keeps their district (the connectors lane's outage hunt, finding J1). It is a Firestore trigger on creates, not a callable, so no browser gets a new function to call. It returns before reading anything while `requestDistrictFromAccount` or `stampNewWrites` is off. It fires once per new question, and the owner was shown the invocations a day for the first list (`79b10dfbd`).
- **Today's district:** nothing it does, but **a small cost**. With every switch off, the trigger still fires on every new `askTeacherQuestions` document and returns "off" with no read and no write: one billed call per question asked, for no benefit until break step F 22 turns stamping on. (The three left out were the frequent ones, checkpoints and presence.)
- **When:** the last pull request before the break, after L and U, not an early one. Break plan P5 needs it on `main` by the start of the break.
- **Boxes:** counted again by the export lane on its one-function cut (the four-function cut was b 4).
- **Rules, indexes, workflow, first load:** no. **Function list:** exactly one `added`. **Depends on:** C.
- `creationStamp.js` needs only what `main`'s `districtTenancy.mjs` already has.

### K: district wiring, part 1: scheduled jobs and each record's own district

- **Paths, server:**
  - `functions/lib/districtRequest.js`, the W-JOBS and record-district records: `+304,108`, `+415,3`, `+426,37`, `+479,3`, `+480,2`, `+498,2`, `+498,6`, `+506,10`, `+517,5`, `+526,6`, `+555,10`, `+566,23`, `+685,3`. Its other eight records are L's;
  - `functions/shared/districtTenancy.mjs`: `+112,8`, `+142,3`, `+147`, `+152,8`, `+154,4` and `+424,6`. The other two are L's. `+424,6` is one hunk with two exports: `requestIsRunning()`, which the discipline form here reads, and `requestAwaitsDistrict()`, which only L reads. It is unused until L and loaded by nothing that runs it;
  - `functions/shared/districtProfile.mjs` (`programDistrictIds()`);
  - `functions/lib/disciplineFormBatch.js` (2).
- **Paths, scripts:**
  - `scripts/lib/districtReadiness.mjs`, `districtUnwalkedRecords.mjs` (new), `districtAnchors.mjs` (new), `districtBackfillAnchors.mjs` (new), `districtBackfill.mjs`, `districtBackfillUndo.mjs`;
  - `scripts/backfill-district.mjs`, `scripts/undo-district-backfill.mjs`.
  - The readiness tool imports `programDistrictIds`, so it cannot go in H.
- **Paths, tests:**
  - `tests/integration/recordDistrict/*` (new);
  - `tests/integration/districtJobs/*` (with `clockDates.mjs`, `offPathShapes.mjs`), `districtReadiness`, `districtBackfill` (`fromAnchors.test.mjs`, new), `twoDistrictRehearsal`;
  - `tests/platform/districtJobsClockDates.test.mjs`, `districtUnwalkedRecords.test.mjs`, `districtBackfillAnchors.test.mjs` (new);
  - `districtJobWalksSwitch`, `districtReadiness`, `districtRecords`, `districtRequest` (shared with L), `jobWalkScope`, `districtKnownFromRecords`, `sharedSettingsStep3`.
- **Workflow:** the step "Measure the triggers on a record's own district". **`package.json`:** `test:record-district:emulator`, and `test:district-backfill:emulator` gains Auth.
- **Today's district:** nothing, because every switch is off. The one hunk with an effect today, `d +498,6`, logs a district list that cannot be read before the run fails; before, it failed without a log.
- **Boxes:** b 14, c 7, d 1.
- **Rules, indexes, first load:** no. `districtProfile.mjs` reaches the browser, but `programDistrictIds` is a function so that the first load does not grow (`207f1471d`). Expect `main`'s bytes exactly.
- **Functions:** identical. **Depends on:** C, H. Readiness line 11 counts records the stamps would have labelled; it reads them whether or not J is on `main`, so K does not wait for J.

### L: district wiring, part 2: first sign-ins, class lists, Live Challenge

- **Paths, server:**
  - `functions/accountsFunctions.js`: `+11,2`, `+341,4`, `+350,4`, `+352,5`, `+391,2` (first sign-ins) and `+1084,3` (`listClasses`);
  - `functions/classroomFunctions.js`, only `+8,3` to `+398`, 7 records;
  - `functions/lib/districtRequest.js`: `+108,17`, `+130`, `+132,3`, `+164`, `+254,68`, `+608`, `+614`, `+636`;
  - `functions/shared/districtTenancy.mjs`: `+435,2` and `+462,3` (SI3, the unverified-email lookup). `+424,6` is K's (see K);
  - `functions/lib/districtGuard.js` (6), `districtSignIn.js` (3), `districtStamp.js` (2);
  - `functions/lib/auth.js` `+176`: the guess counter's stamp passes `{ guessCounter: true }` (SI1). The ledger has no record for this file: it strips stamp calls before diffing (see "Lines the ledger does not count");
  - `functions/functionsCommon.js` (1), `functions/lib/districtReads.js` (new), `functions/lib/districtRead.js` (new), `functions/liveChallengeFunctions.js` (7).
- **Paths, tests:**
  - `tests/platform/signInUnderClaimRequired.test.mjs`, `listClassesInCallerDistrict.test.mjs`, `inAnotherDistrict.test.mjs` (new);
  - `tests/integration/liveChallengeDistricts.test.mjs` (new);
  - `districtSignInClaims`, `districtRequestDistrict`, `districtRequest`, `teacherIdentityArchitecture`, `sessionReads`, `tests/integration/districtGuard/*`, `tests/integration/studentIdentity/*`, `helpers/serverCallableHarness.mjs`, `helpers/wrappedFunctionsHarness.mjs` and `helpers/wrappedFunctionsProof.mjs`.
- **Today's district:** nothing, apart from the three (d) records in `linkGoogleAccount`:
  - `+362,5` and `+387,9` move the alias write after the class-code and Google-email checks (SI4), so a guessed id leaves no alias;
  - `+368,20` keeps today's order and words with the switch off.
- **Boxes:** b 36, c 5, d 3.
- **Rules, indexes, workflow, first load:** no. **Functions:** identical. **Depends on:** C, K. L reads `requestAwaitsDistrict()` from K's `districtTenancy.mjs` `+424,6` hunk, so L is cut on `main` plus K. They also share `districtRequest.js` and `districtTenancy.mjs`, and L takes the spine's text of both whole.

### M: the two-district draft rules, and the flag tool

- **Paths:**
  - `firestore.rules.district-draft`, the spine's text whole: the owner tie on lists, `noDistrictKey`, no write naming another district, and the lines of #779, B, D and P already merged;
  - `scripts/set-district-rules-flag.mjs`, `scripts/lib/districtRulesFlag.mjs` (new);
  - `tests/rules/districtKeyOnEveryWrite.test.mjs`, `districtListQueries.test.mjs` (without test 106, which moves to N), `helpers/districtListQueries.mjs`, `districtRulesFlagTool.test.mjs` (new);
  - `tests/platform/districtRulesFlag.test.mjs` (new), `districtRulesCheckCoverage`, `helpers/districtCheckCoverage.mjs` (the spine's text);
  - `tests/platform/operatorToolDefaults.test.mjs`: only the line `'scripts/set-district-rules-flag.mjs': 'refuses',`. The purge tool's line stays with I;
  - `tests/rules/districtIsolationMatrixEnforced.test.mjs`, `helpers/districtIsolationRunner.mjs`, `tests/platform/districtRulesDraft.manifest.json`;
  - `tests/rules/helpers/districtIsolationSeeds.mjs` and `districtIsolationMatrix.enforced.expected.json`, both cut without the `weeklyPathClassWeekGoals` entries (they ride with P) and without the `districts/pilots`, `pilots/weeks` and `pilots/members` entries (they ride with Q). `pilotRecordRules.test.mjs` is Q's only;
  - `docs/plans/2026-12-13-owner-tied-lists.md`, `2026-12-13-district-queries-plan.md`, `2026-12-14-january-switch-order.md`.
- **Today's district:** nothing. The draft is deployed by nothing, and the flag tool is run by the owner only, at January step 6.
- **Boxes:** none.
- **Rules:** the draft file only, not deployed. Indexes, workflow, first load: no.
- **Depends on:** #779, B, C, D, H, K.
  - K, because `scripts/lib/districtRulesFlag.mjs` imports from `districtReadiness.mjs`, which is K's.
  - H, for `readAgainNote.mjs`.
  - Moving test 106 to N removes what would have been a cycle between M and N.

### N: the browser carries its district, and its lists ask by district

- **Paths:**
  - the 21 `src/` files of the BROWSER records (44, all box b), including `src/firebase.js`, `src/App.jsx` and `src/platform/district/browserCarriesDistrict.js` (new). In `workspaceAssignmentActions.js` that means `+597`, `+600`, `+608`, `+1239` and `+1260`;
  - `vite.config.js` (its two `define`s);
  - `tests/platform/browserCarriesDistrict.test.mjs`, `queriesAskByDistrict.test.mjs`, `tests/rules/browserCarriesDistrictRules.test.mjs`, `queriesAskByDistrict.test.mjs` (new);
  - `tests/rules/districtListQueries.test.mjs` test 106, "src/ has no list query on a district-checked collection that the inventory does not hold" (moved from M);
  - `listenerLifecycleGuard`, `helpers/listenerOwnership.mjs`, `newTeacherViewDistrict`, `tenancyInventory`, `studentAssignmentOverrides`, `studentWorkRecovery`, `assignmentNavigator`, as far as these commits change them;
  - `tests/browser/teacherWorkflow/fakeAuth.js`, `fakeFirestore.js`, `fakeFunctions.js`.
- **Today's district:** nothing. With both switches off the build folds every one of the 22 writes and 7 lists to today's code.
- **Boxes:** b 44.
- **First load: yes, and measured.**
  - **Alone** on `main`, the gzip total is 136,828 / 706,967 / 821,795: 2, 14 and 8 bytes more than `main`.
  - **These bytes are noise, not growth.** Compared file by file, `main` and `main` with N load the same 233 first-load files, each of the same raw size (2,520,775 bytes in all, on both). With the hashed file names (`name-XXXXXXXX.js`) set aside, their contents are identical as a set.
  - The difference is the new hashes of 29 renamed files, written inside the files that import them. gzip compresses those strings 1 to 4 bytes differently, up or down.
  - No first-load file's own code grew, and no file or import edge was added. That agrees with the whole-spine audit: every hunk behind the two switches builds to `main`'s code.
  - So F is **not** a byte prerequisite of N. The earlier "F must merge before N" is withdrawn.
  - For reference: with F's `rolePolicy.mjs`, N measures 136,824 / 706,552 / 821,383, and the spine 136,825 / 706,542 / 821,380.
- **Rules, indexes, workflow:** no. **Functions:** identical. **Depends on:** C, D, M (`browserCarriesDistrictRules` exercises the draft).

### O: TEKS & Mastery fills from today's lessons (decision 69)

- **Paths:** `src/TexasStandardsDashboard.jsx` (4), `src/platform/mastery/teksDashboardAssignments.js` (new), `tests/platform/teksDashboardAssignments.test.mjs` (new), `serverMasteryRecord.test.mjs`. This is commit `15e59c171`.
- **Today's district: a visible change.** A teacher's TEKS & Mastery screen counts graded work on today's TEKS-tagged lessons. The Student Matrix and Item Analysis, and their exports, fill where they read "0 question records". Nothing a student sees changes.
- **Boxes:** a 5.
- **Rules, indexes, workflow:** no. **First load:** no (the dashboard is not in it). **Functions:** identical. **Depends on:** C.

### P: My Path weekly goal fixed at the week's start (decision 65, list 2)

- **The rules part is cut and green alone on `main`** (the rules lane, the `classJoinedAt` strand): `test:rules` 336/336, `test:platform` 20,945 passing, first-load bytes identical to `main`.

- **Paths, server:**
  - `functions/accountsFunctions.js`, only `+946,2`, `+1246,2`, `+1957,2`;
  - `functions/mathPathFunctions.js` (11);
  - `functions/lib/weeklyPathClassWeekGoals.js` (new), `weeklyPathFreezeInputs.js` (3), `weeklyPathHistory.js` (2), `weeklyPathSync.js` (6);
  - `functions/shared/classModel.mjs`, `studentAccountMerge.mjs` (2), `weeklyPathClassGoal.mjs` (new), `weeklyPathGrade.mjs`, `weeklyPathHistory.mjs` (7).
- **Paths, browser:** `src/components/student/MyMathPathProgress.jsx`, `src/components/teacher/WeeklyPathControls.jsx` (5), `WeeklyPathGradePanel.jsx`, `src/platform/mastery/progressPresentation.js` (4), `src/platform/path/weeklyPathGradebook.js` (4), `weeklyPathJoinedWeek.js` (new).
- **Paths, rules:**
  - `firestore.rules`: `classJoinedAt` kept on every update of `grades/{studentId}`, and absent on a browser's create;
  - the draft: the same.
- **Paths, tests:**
  - `tests/rules/classJoinedAtRules.test.mjs`, `tests/platform/classJoinedAt.test.mjs`, `weeklyPathClassGoal.test.mjs`, `weeklyPathGradedGoal.test.mjs` (new);
  - `tests/browser/weeklyJoinedThisWeek.*` (new);
  - `weeklyPathGoal`, `weeklyPathGradebook`, `weeklyPathHistory`, `weeklyPathShortWeek`, `weeklyPathSync`, `myMathPathProgress`, `studentAccountMerge`, `pathServerOneRule`;
  - `tests/integration/myPathJourney/*`, including `c8981486c`'s clock fix, and `tests/integration/studentAccountMerge/*`;
  - the D65 lines of `districtRequestCoverage`, `tenancyInventory` and `districtStampTriggers`.
- **New server function (list 2):** `recordWeeklyPathClassWeekGoals`, a Firestore trigger on writes to `settings/weeklyPathGoals`. It is not a callable.
- **Today's district: visible changes, and one written outside MathMaster.** All are only where a class's weekly Path to Classroom is on:
  - **Google Classroom:** a student who never opened My Path in a closed week gets a **0 in Google Classroom** against the class's goal, where before they got no grade. This is the one change in the series that writes outside MathMaster, so its pull request names it on a line of its own;
  - a goal changed mid-week counts from the next week;
  - a student who joined during the week is not graded for it, and sees the line above;
  - the teacher's table says "Joined this class this week: not graded until next week."
- **Boxes:** a 21, d 33.
- **Rules:** yes (`classJoinedAt`). **Indexes, workflow:** no.
- **First load:** `classModel.mjs` (sign-in) and `weeklyPathGrade.mjs` are in it. Measured here: `main` with the spine's two files is exactly `main`'s bytes. Measure the whole slice when it is cut.
- **Function list:** exactly the one `added`. `recordWeeklyPathClassWeekGoals` writes `weeklyPathClassWeekGoals/{classKey}__{weekKey}` on each change to the goals.
- **Depends on:**
  - C;
  - the owner's yes to the two lines;
  - **the owner's hands-on item 11, done first:** look up which teachers have automatic publishing to Classroom on. Those are the classes whose students would get the 0.

### Q: the pilot report (decision 67, list 3)

- **Paths, server:**
  - `functions/pilotReportFunctions.js` (new), `functions/index.js` (its one load line);
  - `functions/lib/pilotReportGatherer.js`, `pilotSnapshotStore.js`, `functions/shared/pilotReport.mjs` (new);
  - `functions/shared/districtFeatures.mjs`, `districtFeatureGate.mjs` (2), `rosterMembership.mjs`;
  - `functions/shared/rolePolicy.mjs` `+139,9`;
  - **the deletion hook:** `functions/accountsFunctions.js` `c +2750,6` and the `"pilotMembers"` line of `functions/lib/studentDeletionStages.js`;
  - `src/platform/district/districtLaterScreens.js` (2).
- **Paths, tests:**
  - `tests/platform/pilotReport*.test.mjs` (four, new), `tests/integration/pilotReport/*` (new), `tests/rules/pilotRecordRules.test.mjs`;
  - the pilot cases held back from I;
  - `districtFeatureGate`, `districtLaterScreens`, `districtConnectors`, `districtProfile`, `gradebookContract`, `rolePolicy`, and the pilot lines of `districtRequestCoverage` and `tenancyInventory`.
- **Workflow:** "Certify the pilot report's gatherer against Firestore". **`package.json`:** `test:pilot-report:emulator`.
- **New server functions (list 3):** `createPilot`, `getPilotReport`, `storePilotWeeks`, with the deletion hook. While the `pilotReport` feature is off (every district, as shipped), each callable reads once (the feature switch) and refuses before anything else is read or written.
- **Today's district:** nothing.
- **Boxes:** b 6, c 8.
- **Rules, indexes:** no.
- **First load:** `rolePolicy.mjs` is in it. Its hunk adds a pure list, so expect no growth over F; measure it.
- **Function list:** exactly the three `added`. **Depends on:** C, F, I (the hook goes into I's deletion runner).
- **Ships alone:** decision 67. The pull request holds the three functions and the hook and nothing else.

### R: the demo school and the demo district seeder

- **Paths:**
  - `src/StepByStepAlgebraCore.jsx` (4) and `src/platform/algebra/committedWorkSteps.js` (new): the board's work-history wording moved unchanged (c 5);
  - `scripts/demo-school.mjs`;
  - `tests/browser/teacherWorkflow/demoSchool*.js` (new), `fixture.js`, `index.html`, `staarLesson.js`, `fakeAdminScreens.js`;
  - `tests/platform/committedWorkSteps.test.mjs`, `demoSchoolFixture.test.mjs`, `demoSchoolSeed.test.mjs`;
  - `tests/integration/demoDistrictSeed/*` (new).
- **Workflow:** "Certify the demo district seeder against Firestore and Auth". **`package.json`:** `demo:school`, `test:demo-school`, `test:demo-district-seed:emulator`.
- **Today's district:** nothing. The balance board's history reads the same.
- **Boxes:** c 5.
- **Rules, indexes:** no. **First load:** no. **Functions:** identical. **Depends on:** C, H (the demo script installs the guard first), O (its shot 3 shows TEKS & Mastery).

### S: the break rehearsal suite

- **Paths:** `tests/integration/breakRehearsal/*` (new), the workflow step "Rehearse the fresh-start break plan against Firestore and Auth", and `package.json` `test:break-rehearsal:emulator`. The rehearsal lane is the only editor of its test file.
- **Today's district:** nothing. Tests only.
- **Depends on:** H, I, K, L, M, N. It runs the real purge, backfill, readiness and flag tools and the browser's writes.

### T: documents

- Everything under `docs/` that no pull request above names, including `docs/plans/2026-12-13-browser-district-key.md` (moved from D). That is mainly `docs/plans/2026-12-1[2-4]-*`, `docs/design/`, `docs/handoffs/` and `docs/commercial/owner-decisions.md` with decisions 65 to 75.
- **Not** `docs/plans/switch-ledger/`: those records ride with their pull requests. A record whose hunk is not on `main` would fail the ledger check.
- **Today's district:** nothing. It can go first, so that every later pull request can cite decision numbers that are on `main`.
- **Cut (2026-12-15)** on `7309f4dc9`: `slice-patches/T.patch`, 106 documents added and 14 updated, all text (1.6 MB). It also applies on `5e38fb903`.
  - **Re-cut the same day** without the student-view design (84 files, 5.6 MB; its build has not started) and its three plans, and without My Path's two screenshots. They go with those builds' slices.
  - **32 pages carry a line under their title:** not all of this is on `main`, and where to see what is. They are listed in `slice-patches/README.md`. The 5 design-only pages carry none.
  - **Scanned** for personal matters, email addresses, real names, secrets, keys, project ids and model identifiers. The patterns, counts and what each hit is are in the README.
  - **Left as `main` has them:** the data map and the sorted rules permissions, which are generated from code and follow it; M's three documents.
- **Needs:** the owner's yes (outside B–L).

### W: the ledger's answer is printed, not tracked (the lead, 2026-12-15)

- **Why:**
  - Every slice with records changed the same generated lines of the ledger document, so they could only merge one at a time.
  - A merged slice's records then failed the next slice as "gone".
- **What changes:**
  - `scripts/switch-ledger.mjs` prints the branch's answer, and writes it to the CI job's summary. `--write` is gone.
  - Only the branch's own entries count. An entry whose line is byte for byte in the same record file at the merge base is the base's: it boxes nothing, is never gone, and is listed to move to `on-main/`.
  - The "Switch ledger" job also runs on every push to `main`.
  - The document keeps its hand-written parts and a pointer to where the answer is printed.
  - `AGENTS.md`'s ledger section is rewritten.
- **Tests:**
  - The byte-for-byte document test is replaced by behaviour tests of the check on made-up git repositories, one per rule. The lead approved the replacement on conditions.
  - Each rule was mutation-checked.
- **Files:**
  - `scripts/switch-ledger.mjs`, `scripts/lib/switchLedgerRecords.mjs`, `tests/platform/switchLedger.test.mjs`;
  - `.github/workflows/full-platform-suite.yml` (the job's condition and step name);
  - `AGENTS.md`, the ledger document, `docs/plans/switch-ledger/notes/README.md`.
  - No `functions/` or `src/` hunk, so no records and no notes file.
- **Cut (2026-12-15):** first on `7309f4dc9`; re-cut on `5e38fb903` (after D) with D's housekeeping inside: its record moves to `on-main/pr784.json`, with its hash in the test, and the ledger document gains a line of history.
- **Re-cut again on `53943fb2b` (after F)** with F's history (`on-main/pr785.json`). **Gate green:** rules 345/345; shards 5403 (+2), 5276, 4958, 5320, 0 fail; manifests identical; text-pinned and ledger clean. **The owner said yes**; the lead opens it after the audit's take, and nothing else merges to `main` before it.
- **Earlier gate (5e38fb903 + W): green.** Rules 345/345; shards 5403 (+2), 5275, 4956, 5320, 0 fail; manifests identical; text-pinned and ledger clean.
- **Needs:** the audit's review, and the owner's yes (it is outside B–L). Then it goes to `main` before the next slice with records merges.

### V: modelling labs keep their scoring targets (decision 74)

- **What:** the decision-74 fixes, on the spine at `415a25083`. `src/` lab code, and the rules for creating `modelingLabDefinitions` together with an assignment, with their tests.
- **Paths:** to be listed when it is cut.
- **Waits on:** the owner's approval of its wording.
- **Rules:** yes, so the owner deploys them after merge.

### Candidates outside the lettered series

- **TC:** the Test Cycle driver race, from the rehearsal lane.
- **A held visible fix** for the corrections hand-off.
- Each gets its own section when it is cut.

## What cannot be separated, and why

1. **Rules strands share statements.** #779, B, D and P each edit some of the same `allow` lines. For example, a create rule ends with `verifiedEmail()` from #779 and `&& browserDistrictKeyAllowed()` from D.
   - These separate by hand in the order above. Each pull request regenerates both isolation tables, and the moved cells must be exactly its own.
   - M takes the draft's text whole, after the others.
2. **The deletion's stage list and the pilot hook.**
   - `functions/lib/studentDeletionStages.js` is one new-file record, boxed with the pilot's hook.
   - I ships it without `"pilotMembers"`, under a new record of its own; Q adds the line.
   - The alternative, Q before I, would hold the break plan's deletion (P2, P3) behind the pilot report, which waits until after January.
3. **One hunk serves two changes, twice.**
   - `accountsFunctions.js` `+11,2` imports for both the first-sign-in settling and `listClasses`. That is why the class list goes in L and not alone.
   - `districtTenancy.mjs` `+424,6` exports both `requestIsRunning()` (K's discipline form) and `requestAwaitsDistrict()` (L's first sign-ins). It goes in K, the earlier of the two.
4. **SI4 is inside the sign-in work.** The alias move in `linkGoogleAccount` (d) is interleaved with the first-sign-in settling (b) in one function. Taking it alone would mean writing code the spine does not have. It is low severity and partly old, so it ships with L.
5. **The readiness tool imports K's server change** (`programDistrictIds`), so it ships in K, not with the other operator tools in H.
6. **(Withdrawn.)** An earlier draft said N grows the first load unless F is in. It does not. N's +2 / +14 / +8 gzip bytes are the changed hashes of renamed files: the raw sizes and contents of all 233 first-load files are otherwise identical (see N). From `main` to the whole spine, nothing grows: -1 / -411 / -407, all from `rolePolicy.mjs`. Those are the audit's figures, and they match the ones measured here.
7. **Shared test files.** Each of these is cut by case in the earlier pull requests and taken whole by the last one that touches it:
   - `districtRequest.test.mjs` (K, L, Q);
   - `districtRequestCoverage.test.mjs` and `tenancy/tenancyInventory.mjs` (J, P, Q, L);
   - `districtStamping.test.mjs` (E, I, N, P, Q);
   - `districtStampTriggers.test.mjs` (J, P);
   - `sharedSettingsStep3.test.mjs` (I, K, P);
   - `studentDeletionCoverage.test.mjs` and `tests/integration/studentDeletion/*` (I, Q);
   - `rolePolicy.test.mjs` (F, Q);
   - `tests/integration/districtJobs/*` (J, K, P);
   - `tests/integration/myPathJourney/*` (I, P);
   - `tests/rules/districtIsolationMatrix*.expected.json` (#779, B, D, M, P, Q);
   - `firestore.rules.district-draft` (#779, B, D, M, P);
   - `scripts/lib/districtDataMapNotes.mjs` (H, I, P, Q);
   - `.github/workflows/full-platform-suite.yml` and `package.json` (C, I, K, Q, R, S).
   - The CI tests that tie workflow steps to `package.json` scripts (`integrationSuiteCoverage`, `ciWorkflow`) need each suite, its script and its step in the same pull request.
8. **The ledger document.** Until W, its two generated blocks are rewritten by every pull request that brings records (`npm run ledger:switches -- --write`). From W, no block is generated: the check prints the answer, and a slice carries only its records and notes. Its hand-written rows (switches, visible list, release table) are cut with the pull request they describe.

9. **Lines the ledger does not count.**
   - `npm run ledger:switches` strips the district stamp calls (`stamp(...)`, `districtStampFor(...)`) and the request wrappers (`withCallerDistrict`, `withRecordDistrict`, `withEachDistrict`) before it diffs. A change made only to those lines has no record, and the record sort cannot place it.
   - So for every slice, the changed stamp calls and wrappers on the spine are listed and placed by hand.
   - Checked against `main` `644199b57` and the spine `92fb60161`, by comparing each changed file's raw hunks with its ledger records. Only two files have raw hunks the ledger does not count:
     - `functions/lib/auth.js` `+176` (SI1, the guess counter's stamp) goes to **L**. It is the file's only change, and the ledger has no record for the file;
     - `functions/lib/classroomPushQueue.js` has 6 raw hunks against 5 records, and the extra one is a stamp line. It goes to **E**, which takes the file whole; only E's two commits change it.
   - Every other changed file has as many raw hunks as records. Equal counts suggest, but do not prove, that no wiring-only change is hidden in it, so the comparison is run again on each slice when it is cut.
   - Slices C, E, F and G as cut carry every raw hunk of their files, wiring included. Their file lists do not change.

10. **`tests/integration/districtJobs/districtJobs.test.mjs`: each slice pins its own behaviour** (the lead, 2026-12-15).
    - The case "what each job's pass reads and writes of the other district" **is on `main`**, with both checkpoint schedulers' twoDistricts pass-A `error` set to `null`.
      - This plan first said the case came only with K. That was wrong: it checked for the spine's value, not for the case.
      - The audit found it by running `test:district-jobs:emulator` on `main` + E: 7 pass, 1 fail.
    - E's code makes those two errors `'queueClassroomGradeCheckpoints: not checkpointed: iso-a-clas'` and `'queueClassroomSectionGradeCheckpoints: not checkpointed: iso'`. So the change of those two expectations is E's, and it goes as **E2, on E**.
      - It is shown red with `main`'s code and green with E's.
      - The shipped rows are unchanged.
    - **K pins whatever `main` holds when K is cut.** If E is merged first, that is E's values.
    - P carries the doubled `getAll classes` and `getAll settings` lines, and `weeklyPathClassWeekGoals where classKey IN [2]`.
    - J carries the two record-district cases for the creation stamps.
    - **Target:** after E (with E2), P, J and K, the jobs suite and the record-district suite are byte-identical to the spine's.

## Files no pull request changes

- `storage.rules`, `database.rules.json`, `firebase.json` and `vercel.json`: unchanged on the spine, so unchanged in every pull request.
- `firestore.indexes.json` **was wrongly listed here until 2026-12-17** (the lead ruled the correction). The working branch adds two composite indexes (`assignments`: `assignedClassIds` CONTAINS, `district`; `studentAssignmentOverrides`: `classId`, `district`) that no pull request in this plan carried. They are now inside slice N (the lead, 2026-12-17; slice X was withdrawn).
- The root `package-lock.json` and both server lock files: unchanged since `main`.
- Each `package.json` change is a script line listed above.

## How this plan was checked

- **The function list:** `node scripts/functions-manifest.mjs --compare 7a5d4732a` on the spine gives 267 functions on `main` and 275 on the spine. Re-run against `8ad03f2df` on the spine `128bc0e75`, it gives the same 267 and 275: exactly the eight `added` lines above, and nothing removed. `functions-path-admin` is identical.
- **First load:** measured with the fixed stamp, on `main` and on `main` with only the files named:
  - `main`: 136,826 / 706,953 / 821,787, at both `7a5d4732a` and `8ad03f2df`;
  - with `rolePolicy.mjs`: 136,826 / 706,540 / 821,376;
  - with decision 65's two shared files: equal to `main`;
  - with N's files and `vite.config.js`: 136,828 / 706,967 / 821,795;
  - with N's files and `rolePolicy.mjs`: 136,824 / 706,552 / 821,383;
  - `main` against `main` with N's files: the same 233 first-load files, the same raw size each (2,520,775 bytes in all), and identical contents once the hashed file names are set aside;
  - the spine: 136,825 / 706,542 / 821,380.
  - Which files are in the first load was read from the build's own chunk graph.
- **The calendar tests:** run on `main` and with the spine's four test files on `main`, at today's date, 2 January 2027 and 22 April 2027 (see A).
- **The ledger:** every one of the 323 records was sorted into exactly one pull request:
  - #779, A, B, C, M, S and T bring no `functions/` or `src/` hunk;
  - D 1, E 30, F 12, G 7, I 81, J 4, K 22, L 44, N 44, O 5, P 54, Q 14, R 5.
- **Not checked here, to be checked when each pull request is cut:**
  - that every hand-cut file applies alone;
  - the full shards and `test:rules` on each slice;
  - the exact bytes of F with `+85,3` alone, of P whole, and of Q.
