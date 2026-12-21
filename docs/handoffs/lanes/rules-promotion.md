# Lane: rules promotion

Branch `claude/lane-rules-promotion`. The lead's lane; the owner's rules apply. Push only here: no pull request, merge, deploy or rules deploy, and nothing run against production.

## Done

**RULESPROMO** (`slice-patches/RULESPROMO.patch`, the README table). Cut on main a53a3ab0d: commit 42007076, tree c8dd0dc2. Audit two: TAKE. Audit three: CONFIRMED the page. The lead opened it as DRAFT #840, on hold (branch `claude/pr-rules-promotion`).

## In progress: the roster row's `district`, server only

The lead's order, 2026-12-19: build `docs/plans/2026-12-19-roster-district-rules-proposal.md` (on `claude/lane-first-release-readiness`) for the owner's review. Cut it on main 94ba51c2b, in both rules files, and also in a one-file form for after #840.

**State: the update half built, on the lead's final ruling** (2026-12-19). That ruling withdraws "let the cells flip": cut the update half only, leave every create line as it is, and record the create half as an open question for the owner. The patches, tests, mutations and the open question are all in `slice-patches/README.md`, section ROSTERDISTRICT. The full gate on 182a3b759 passed (README).

Still to do:
- the one-file form, as a delta for audit two, once #840 merges.

Audit two: TAKE, nothing owed, on 182a3b75. The lead has the head, tree, sha256 and the two sentences.

## 2026-12-20: RULESPROMO-2, on main e281c2f33

Restarted by the lead (the owner: "Start lanes on the rules promotion and last three switches"). The patch, the proofs and the gate are in `slice-patches/README.md`, section RULESPROMO-2.

**State (2026-12-20): cut, proved and gated.** Every gate step exited 0 on `d6f7f7789` (tree `0145bb6bf`); the numbers are in the README. Sent to audit four for an adversarial read.

On the lead's next message: `RULESPROMO-2-ON-GOALS0.patch` (the promotion on GOALS-0) and `RULESPROMO-2-NONROSTER-TEST.patch` (the non-roster district test) are cut; see the README.

### How the pending rules work lands with the promotion

- **ROSTERDISTRICT** (the update half) is on `main` already: #844, commit `d48648cfa`, with the same patch-id as this lane's `182a3b759`. RULESPROMO-2 carries it: `firestore.rules` after the patch has `rosterDistrictUnchanged()`, and `rosterDistrictServerOnly` runs the one file with the switch absent, off and on. Nothing is left to apply or re-cut. The one-file patch from 19 December is superseded.
- **GOALS-0** (`claude/lane-goal-setting-build`, `slice-patches/GOALS-0.patch`, a plain diff on `e281c2f33`):
  - It applies with `git apply` and gives its recorded tree, `ced929180`. It adds three deny-all blocks to both rules files identically. The draft-versus-rules difference is unchanged (582 lines either way), and the blocks decide nothing the catch-all doesn't already refuse.
  - It does not apply on top of RULESPROMO-2: the draft file is gone, and the permissions page's generated section differs.
  - **Order: GOALS-0 first, then RULESPROMO re-cut on it.** The goals lane marks GOALS-0 FINAL, "not to be touched again". The re-cut is mechanical:
    - `firestore.rules` = the new draft minus lines 116–118;
    - two more tests re-pointed: `tests/platform/studentGoalsRulesBlocks.test.mjs` (FILES, one file) and `tests/rules/studentGoalsRules.test.mjs` (the draft case becomes `firestore.rules` with the switch off and on);
    - the permissions page regenerated.
  - If the promotion lands first instead, GOALS-0 must drop its draft hunk and re-point the same two tests.
- **The readiness lane's grades-create rule** (`claude/lane-first-release-readiness`, "the draft-rules option (a)"): **not pushed yet**, so this is from its lane file only. The rule: a browser-created roster row's `classId` is absent, or a class the caller teaches in their own district.
  - **Before the promotion:** it changes the draft only. RULESPROMO is re-cut on it, mechanically, and any enforced-table cells it moves join the flag-on list.
  - **After the promotion:** the draft file no longer exists, so the rule goes into `firestore.rules`. To stay a switch-on-only change it must sit behind `districtEnforced()`. Written plainly, it would change today's decisions with the flag off, so today's table would move, and the flag-off proof would no longer hold.
  - Either way, "a class the caller teaches" needs a `get()` of the class: one more billed read on a browser roster create, which the app never makes (audit three).
  - **Recommended order:** before the promotion, in the draft, so the promotion carries it with its own proof.

### Step 14, for the operator (from `docs/plans/2026-12-19-critical-path-to-the-demo-district.md` on the spine). Nobody runs any of it yet.

Step 14 needs the owner's yes, then this order. Every command below is quoted from `main` `e281c2f33`. `<project-id>` is the project; the owner types it out.

1. **What must be true first:** step 12 is live, and readiness lines 1, 3 and 6 read READY for each district with a record. Line 1 is the district's record, line 3 is backfill completeness and line 6 is accounts (`scripts/lib/districtReadiness.mjs:8`, `:10`, `:21`). The report (`scripts/set-district-rules-flag.mjs:12-13`):
   `node scripts/district-readiness.mjs --district <id> --project <project-id> --expect issueDistrictClaim=true --json > <report.json>`
   It must be under 30 minutes old when the flag is set (`:14`).
2. **Read the flag** (step 2 of `docs/plans/2026-12-19-rules-promotion.md`): `platformFlags/districtTenancy` must be absent or `enforced: false`.
3. **Deploy the rules through the release tool, never alone** (`scripts/release-firebase.mjs:14-16`):
   `node scripts/release-firebase.mjs` (the plan only), then `node scripts/release-firebase.mjs --execute`.
   `node scripts/release-firebase.mjs --whats-live` shows which commit each part runs. Confirm the rules are live before step 4: the flag tool "cannot see which rules are deployed … Deploy those first, and confirm them" (`scripts/set-district-rules-flag.mjs:33-35`).
4. **Turn the flag on.** First a dry run (`scripts/set-district-rules-flag.mjs:9`):
   `node scripts/set-district-rules-flag.mjs --project <project-id> --district <id> --readiness <report.json>`
   Give `--readiness` once for each district with a record (`:15-16`). Then the write (`:22-23`):
   `... the same with --execute --confirm-project <project-id> --plan <fingerprint> --operator "<your full name>" --out <new-directory> --i-understand-this-writes`
   Keep the receipt it leaves.
5. **The turn-back, flag first** (`scripts/set-district-rules-flag.mjs:27`, then `:30-31` to execute):
   `node scripts/set-district-rules-flag.mjs --turn-back --receipt <rules-flag-receipt.json> --project <project-id>`
6. **The rules turn-back, only together with Hosting** (`scripts/lib/releasePlan.mjs:643`):
   `git checkout <base> -- firestore.rules && npx firebase deploy --only firestore:rules --project <project-id>`, then `git checkout HEAD -- firestore.rules`, and roll Hosting back too.

### Refreshing #840 (on the owner's yes; nobody has run this on the real branch)

#840's head is `a47a29ba6` on `claude/pr-rules-promotion`. It is refreshed by a merge: no force-push and no rebase. The lead runs these, in a clean checkout. `<branch>` is a checkout of `claude/lane-rules-promotion`.

1. Rebuild the promotion commit from its patch, to take files from:
   `git worktree add --detach ../rp2 e281c2f33 && git -C ../rp2 am --committer-date-is-author-date <branch>/slice-patches/RULESPROMO-2.patch && R=$(git -C ../rp2 rev-parse HEAD)`
   Check: `git rev-parse $R^{tree}` is `0145bb6bf7b08e3d01ca503cfc58c2ba36a98f46`.
2. `git fetch origin claude/pr-rules-promotion main && git checkout -B claude/pr-rules-promotion origin/claude/pr-rules-promotion`
   Check: `git rev-parse HEAD` is `a47a29ba6…`.
3. `git merge --no-ff --no-commit e281c2f33`
   This stops on four conflicts: `docs/plans/2026-12-10-rules-permissions-sorted.md`, `firestore.rules`, `firestore.rules.district-draft` (modify/delete) and `tests/rules/districtStampRulesDraft.test.mjs`.
4. `git rm -q firestore.rules.district-draft`
5. `git checkout $R -- firestore.rules docs/plans/2026-12-10-rules-permissions-sorted.md tests/rules/districtStampRulesDraft.test.mjs tests/rules/rosterDistrictServerOnly.test.mjs tests/rules/serverOnlyCollectionsRules.test.mjs docs/plans/2026-12-19-rules-promotion.md`
6. `git write-tree` must print **`0145bb6bf7b08e3d01ca503cfc58c2ba36a98f46`**. After step 4 and only the first three files of step 5, it prints `c7b3985671270fda495bc8addbc45a216f6bedeb`, which fails `test:rules`. Both were checked here in a scratch worktree, and the merge was aborted after.
7. `git commit --no-edit`, then `git push origin claude/pr-rules-promotion`, a fast-forward.

**If GOALS-0 is on `main` first,** the same steps with these changes give tree `3dc15b178c1899ca4acc2566edeaed1dc70b8ea4`, also checked here with `f9880fb9e` standing in for `main`:
- step 1: base the commit on GOALS-0's commit, and use `RULESPROMO-2-ON-GOALS0.patch`;
- step 3: merge that commit;
- step 5: also take `tests/platform/studentGoalsRulesBlocks.test.mjs` and `tests/rules/studentGoalsRules.test.mjs`.

If `main` has moved in any other way, this lane re-cuts first.

### The readiness lane's grades-create rule

Pushed as DRAFTROSTER (`4a212efab`). The promotion is re-cut over it, with and without GOALS-0. GOALS-0 and DRAFTROSTER commute, to tree `ff5b4516e`. See the README, section "RULESPROMO-2 over DRAFTROSTER". To refresh #840 over either, follow the steps above with the matching patch. Also take `tests/rules/rosterCreateClassDistrictRules.test.mjs` from the rebuilt commit; the expected trees are `43a23bf6c` and `4a8953993`. Those two refreshes are not tried here.

### Audit four's verdict (2026-12-20)

TAKE WITH CHANGES, small. The change it owed was a test for mutation R7: a sign-in with no district claim on a record with no district, with the switch on. That test is now cut as `RULESPROMO-2-EMPTYDISTRICT-TEST.patch`, and with the non-roster test as the two-commit `RULESPROMO-2-DISTRICT-TESTS.patch`. Its note on billed reads is in the README.

**Audit four, 2026-12-20:** TAKE on the version that lands (tree `d53b54bd3`), nothing owed (`claude/lane-audit-four` `08e1b990a`).

### For the owner: the extra database read (2026-12-20)

After the promotion, with the district switch off, the security rules read one more database document on almost every request. I measured this in the emulator. A student working on an assignment: 26 documents for 13 requests, against 14 today. A teacher's session: 13 for 12 requests, against 4 today.

For the current district (600 students and 6 teachers, 20 school days a month), a typical day would be about 100 requests per student and 60 per teacher. The rules' reads would go from about 1.3 million to about 2.4 million a month. That is about 1.1 million more reads, or about 33 cents a month at Google's current list price of $0.03 per 100,000 reads; at the $0.06 the older repository notes use, about 67 cents.

**Measured:** the two journeys' document counts above, in the emulator. These are one request of each kind a student or teacher makes, not a whole day.

**Estimated:**
- the requests per day (100 and 60);
- the district's size, taken from the pilot design: up to 600 students, 2 to 6 teachers;
- 20 school days a month;
- the price, the us-central1 list price on Google's Firestore pricing page, checked today. The database's own region was not checked; it is the functions' region.

Not counted: the documents the app itself reads, which the promotion doesn't change, and Google's free 50,000 reads a day.

## 2026-12-21: re-cut on main ac7449653

On the owner's yes ("open the calendar, rules promotion and timeout lanes"), relayed by the lead. The patches, the gate and the report are in `slice-patches/recut-ac74496/README.md`. The landing version is DRAFTROSTER, then the promotion, then the two district tests: tree `cff9e0e10`, gated, every step 0. **Waiting** for #867, #866 and #862 to reach `main`. The final cut is made on top of them, and #862 changes both rules files.

## 2026-12-21: final cut on main 09b0271d9 (#866, #862)

The patches, the join with #862 and the gate are in `slice-patches/recut-09b0271/README.md`. The landing version is DRAFTROSTER, then the promotion, then the two district tests: tree `c7052b6bb`. It is gated, and every step returned 0. #862's four server-only blocks meet the promotion in `firestore.rules`. The match lines are identical in both files, and the promoted file keeps the draft's one-line comment instead of #862's three-line one. Against the audited `d53b54bd3`, the only differences are #862's own change. It replaces #840. Sent to the lead and to audit four for a verdict on the join.

**Audit four, 2026-12-21:** TAKE on the final cut (tree `c7052b6bb`), nothing owed (`claude/lane-audit-four` `b7446438e`). Know before deploy: one extra billed rules read per request, even with the switch off; read the district flag before releasing the rules.
