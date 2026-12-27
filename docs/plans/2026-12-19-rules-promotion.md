# The rules promotion: the two-district rules become `firestore.rules`

**Date:** 2026-12-19. **For:** the lead, then the owner. **By:** the rules promotion lane. **Status: cut as one patch on `main` `09b0271d9` with DRAFTROSTER applied (`slice-patches/recut-09b0271/RULESPROMO-4-ON-DRAFTROSTER.patch` on `claude/lane-rules-promotion`; earlier cuts were on `ac7449653`, `e281c2f33` and `a53a3ab0d`). Not merged, not deployed, nothing run against production.** It becomes a draft pull request on hold. The design is the rules lane's (`docs/plans/2026-12-17-rules-promotion-slice-proposal.md`, on the spine); nothing here is new design.

**Newer numbers, 2026-12-26:** the promotion now has `main` `7205e19b4` merged in. `docs/plans/2026-12-26-rules-promotion-on-december-main.md` replaces sections 2 and 3 below.

## 1. What changes in the rules file

- `firestore.rules` takes the text of `firestore.rules.district-draft`, which is already on `main`. **They are the same bytes except three comment lines:** a blank comment line and the two lines "A DRAFT FOR REVIEW: not to be merged or deployed until the lead has read it and the design's step 1 is met". `diff` of the draft before against `firestore.rules` after shows those three lines and nothing else.
- Against the rules on `main` today that is 371 lines added and 211 removed (2,974 lines). Every statement on a district's records gets "and the record is in the caller's district", and that check only applies while the flag `platformFlags/districtTenancy` holds `enforced: true`.
- The draft file is deleted. The scripts and tests that read it now read `firestore.rules`. The tests that ran "today's file and the draft" now run the one file with the flag absent, off and on. A new test fails if any file other than the dated records names the draft again.
- No change under `src/` or `functions/`, no index, no function. The isolation tables, the manifest and the sorted permission kinds come out identical. The sorted page is regenerated only because its line numbers moved.

## 2. The moment it is deployed with the flag off: nothing changes for a teacher or a student

**The proof, in the emulator, every cell of the isolation matrix (13,040 requests: 163 collection paths, six kinds of person, district A's own people and district B's):**

| Run | Against | Result |
| --- | --- | --- |
| The promoted `firestore.rules`, no flag document | today's table (`districtIsolationMatrix.expected.json`) | **0 differences** |
| The same, flag written `enforced: false` | today's table | **0 differences** |
| The same, flag `enforced: true` | the enforced table | **0 differences** |
| `main`'s `firestore.rules` before the patch, no flag | today's table | 0 differences (it is that table's source; `npm run test:rules` on `main`) |

So the promoted file with the flag off decides every one of those requests exactly as `main`'s rules do. **The rules live today are older than `main`'s.** The live build is `33782fbd1`. Since then #811 (slice R, district administrators) changed the rules. The live rules against today's table differ in **96 cells, every one a district administrator's request** that `main` allows and the live rules refuse. No student, teacher or administrator cell differs. Nobody can hold the district-administrator label until the owner's role step (`issueRoleClaims` is off), so the first release after the merge changes nothing anyone can do. It does deploy R's rules as well as the promotion, and two later changes the matrix does not see: #843's server-only `studentAnswerHistory` (refused to every browser, as the catch-all refuses it today) and #844's roster-district line (a browser update may no longer change a roster row's `district`; the app makes no such write). `33782fbd1` is the last live build this lane knows of; nothing here was checked against production.

Also unchanged with the flag off: the four "only boolean true" values (the string "true", 1, null, a document without the field) each give today's decision (new test). The sorted permissions show 256 statements, none of which changes kind (128 nobody, 24 owner-tied, 20 role-wide, 84 mixed).

**The one thing that does change at deploy is cost, not decisions.** A rule that reaches the district check reads the flag document, flag on or off. That is one more billed read for that request; Google bills a document read once per request. Measured in the emulator (rules coverage, flag absent and off alike, script on the lane branch):

| Journey (district A's own person) | Requests | Accepted | Accepted requests that read the flag |
| --- | --- | --- | --- |
| A student working: assignment list and get, roster row, checkpoint get/create/update, workspace draft get/create/update, presence create/update, a question to the teacher, the list of their questions | 13 | 13 | **12** (the list of their own questions does not) |
| A teacher's session: classes list and get, roster list, get and update, assignments list, create and update, presence get, questions list and answer, checkpoints list | 12 | 11 (the checkpoint list as the matrix builds it is refused, as today) | **9** (the roster and question lists, tied to their owner, do not) |

So it is about **one extra read per request**, except for lists tied to their owner, which read none. A student's submission goes through the server and adds none. The proposal's money estimate (on the order of 120,000 extra reads a day for a school of 600) stands as a bound.

## 3. When the flag is turned on, cell by cell

The enforced table differs from today's in **451 cells**. The full list is `slice-patches/RULESPROMO-flag-on-cells.txt` on the lane branch. `tests/rules/districtIsolationMatrixEnforced.test.mjs` holds every one. In plain words:

- **District B's sign-ins lose district A's records (432 cells).** Someone signed in to district B who could reach a district A record today is refused: a student (60), a teacher (113), an administrator (20), a district administrator (20) and the root administrator (155) using the same sign-in carrying district B. A different person of district B is refused on assignments, answer keys, classes, roster rows and their notes, scratchpads, evidence, lab definitions and support records (64). After this, district B reaches nothing of district A's.
- **District A's own people keep every decision but these 19:**
  - **Two creates of a roster row are refused:** by an administrator and by a district administrator. A roster row a browser creates may name only its creator. No browser creates one; the server does (`createStudentAccount`, the roster import).
  - **Seventeen lists by a district administrator open:** override archives, reward redemptions and catalogs, grade transfer snapshots, help acknowledgements, late-pass policies, live teacher status, Spotlight frames and requests, path history, presence, device reports, path interventions, persistence resolutions, checkpoints, submission receipts, workspace drafts. They open only because the enforced table's lists ask by district, as the browser must first (R3/R4). Nobody holds that label yet.
- **Lists that do not ask by district are refused for everyone** once it is on (a rule is not a filter). That is why R3 and R4 come first.
- **Unchanged either way:** the platform's own collections and the shared settings documents.

## 4. The order on the day

1. **Merge** the pull request the day before its own release (the lead's ruling), outside class hours, once the owner says yes by number. From the merge on, any release from `main`, a hotfix included, carries these rules.
2. **Read the flag first** (read-only, in the console): `platformFlags/districtTenancy` must be absent or `enforced: false`. If it is true, the release starts enforcement: stop.
3. **Release through the tool only:** `node scripts/release-firebase.mjs` (the plan) then `--execute`. The rules go out after the functions, before Hosting. Never alone, never a raw `firebase deploy --only firestore:rules`. Confirm in the console that the deployed rules contain `function districtEnforced()`.
4. **Watch a school day** with the flag off. A refused save then has one cause to look for.
5. **The readiness lines:** `district-readiness ... --expect issueDistrictClaim=true --json`, under 30 minutes old, lines 1, 3 and 6 READY. One report for each district with a record.
6. **The flag:** `node scripts/set-district-rules-flag.mjs --project <id> --district <id> --readiness <report.json>`, a dry run, then the same with `--execute` and its confirmations. It keeps a receipt.

## 5. The undo for each

| Step | Undo |
| --- | --- |
| The merge | A revert commit on `main`. Nothing is live until a release |
| The release of the rules | A release of the previous commit's rules through the tool (its report's rollback step). With the flag off, nothing a person does depends on the new text |
| The flag | `node scripts/set-district-rules-flag.mjs --turn-back --receipt <receipt> --project <id>` (dry run, then `--execute`). It needs no readiness report and is never refused. Turning it back restores every decision of section 2 at once |

## 6. What must be true first (critical-path step 14's "needs first", and the proposal's)

- **Step 12 live:** R4, the lists ask by district (with R2 and R3 before it). Otherwise section 3's refused lists are refused in real screens.
- **Readiness lines 1, 3 and 6 READY:** the district's record active, every record stamped, every account carrying the district label.
- **The live rules confirmed** in the console before the release, so the deploy differs from them by what is known: this promotion and #811's district-administrator rules.
- **The owner's yeses, each its own:** open (a draft, on hold), merge, release, flag.
- **Other patches that change both rules files must be cut on the right base.** ROSTERCREATE (filed by the rules lane, not on `main`) and the lab rule (slice V, decision 74) each change both files. Whichever reaches `main` after the promotion is re-cut on it and changes one file. If one reaches `main` first, this patch is re-cut on it. The spine has nine more files that name the draft; the next integration re-points them (the proposal, section 1a).
- **For the lead's call, not done here:** the rules-change work list (`docs/plans/2026-12-10-rules-change-worklist.md`) described what the draft had to close. Its test still passes, re-anchored by one line; retire the list or keep it.
