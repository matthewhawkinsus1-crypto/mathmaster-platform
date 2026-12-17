# Slice patches, for the lead to apply

**M is on `main`** (#803, merged 2026-12-17 at 02:19 UTC; `main` `dc69e97c5`). Its row and section stay below as the record of the cut. **X is WITHDRAWN** (the lead's ruling, 2026-12-17). **VERIFY and ROSTERCREATE are the open ones.**

Apply a patch with `git am` on a checkout of its base, then confirm that `git rev-parse HEAD^{tree}` equals the tree below. This folder is not for the spine; remove it once the slices are open. No pull-request branch is pushed for M until the owner says yes: M is outside his standing yes.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| M | `88f2b6c1ae26c0372550ab98afd3a92b3337e1ad`: `main` alone (it holds K, K2, L, #796 the class-joined rules and #797) | `a821f6e2c6a5eb9a941545d1559ad7832b193c2b` | `405bb24e35f1029eeb82c86cb5cd1472450213f5` | `be58a68e5a9b4eb267b6b331bd8d87a00ab3b0b7fec5a022028a9fe32de8da54` | one commit, made with `git format-patch --binary`: the two-district draft rules and the flag tool (below) |
| VERIFY | `ab041bd724fc95d716d1c5e3203e5dce07be4168` (tree `659f38c08`): `main` alone, after #808 and #809 | `2fd1f99032fbe9e5360dbad47e816b8647409a61` (what `git am --committer-date-is-author-date` gives, the committer being `Claude <noreply@anthropic.com>`) | `163be582db1ad407ff34033c056f14d014daeade` | `064c15d7118a283d3035651a708170001a565dc2aeaeaea915aedc09a7fad0b0` | one commit, made with `git format-patch --binary`: the read-only report of unverified teacher sign-ins (below). **The re-cut of 2026-12-17; it replaces `8f3bd1f09` on `120151091`** |
| ROSTERCREATE | `a7e73bb72a4a090add2c1b01014075a1cf849d9b` (tree `ed86c8bc7`): the head of pull request #811, which is slice R (`9efb578e2`) with `main` `ab041bd72` merged in. **Not `main` alone: it follows R** | `0fdd5e9fc64a9446250171febc212054a79d5f87` (what `git am --committer-date-is-author-date` gives, the committer being `Claude <noreply@anthropic.com>`) | `86fc32b9613554af15773e47507c3ffb6d490f3c` | `7d96d960daa4bb014ab5874e9122a5e12bea74a4a8460087b99cd6ca3d767b05` | one commit, made with `git format-patch --binary`: no browser creates a roster row (below) |

## M: the two-district draft rules and the flag tool

**What it is.** 18 files, +3156/−198: three plan pages, the draft rules (`firestore.rules.district-draft`), the flag tool (`scripts/set-district-rules-flag.mjs` and `scripts/lib/districtRulesFlag.mjs`) and their tests. Nothing under `src/` or `functions/`, and no ledger records. `firestore.rules` itself is unchanged, so nothing changes for today's district.

**This is the re-cut of 2026-12-16** (after integration G, spine `fba6151e0`): the cut the audit read (`67c9bf9bb`, on `46d2f70e7`) applied on `main` `88f2b6c1a` alone, where it applies without a conflict, with `docs/plans/2026-12-14-january-switch-order.md` taken whole from the spine at `fba6151e0`. M's changes to the other 17 files are the audited cut's, hunk for hunk (the files themselves now sit on `main`'s newer text, #796's `classJoinedAt` lines among it). Against that cut the only new content is the January page's newer text (+6 lines net: F 22's one trigger, G 26's readiness check, G 28 moved to step 4a, the K2 and F1-gap paragraphs, step 8's additions). The page is still not on `main`, so M adds it whole (66 lines) and no text merge is expected.

**Agreed with the lead:** the spine's `districtCheckCoverage` helper (1a), and the flag tool's line in `operatorToolDefaults` (1b). P and Q's entries ride with P and Q: `classJoinedAt` in the draft; `weeklyPathClassWeekGoals` and `districts/pilots*` in the seeds and the enforced table. `pilotRecordRules` stays with Q. The `src/` detector (test 106) is split out to N. The draft's `modelingLabDefinitions` block is `main`'s; decision 74's rides with the lab work.

**The enforced table** (`tests/rules/districtIsolationMatrix.enforced.expected.json`) is the one these rules and seeds generate: no `weeklyPathClassWeekGoals` or `districts/pilots*` rows (they ride with P's server part and Q), and `main`'s `modelingLabDefinitions` rows. Regenerated on this base with `scripts/generate-district-isolation-matrix.mjs --flag true --write`: 0 cells changed.

**Checked on the slice alone** (`a821f6e2c`, in its own worktree, installed with root `npm ci` and `npm --prefix functions ci`), every step exit 0:
- the isolation tables in the emulator: today's dry (no difference), `--flag false` dry (identical to today's), `--flag true --write` (0 cells changed), then `git status`: clean;
- the draft manifest (`scripts/district-rules-draft-manifest.mjs`): no difference;
- `npm run lint`: 0 errors;
- `npm run test:rules`: 369 pass, 0 fail;
- `npm run ledger:switches`: nothing under `functions/` or `src/` is beyond `main`;
- `npm run test:platform`, whole: 21,161 tests, 21,158 pass, 0 fail, 3 skipped (the existing three);
- the function manifests against `88f2b6c1a`: `functions` 267, every definition identical;
- `check-text-pinned-tests`: 26 findings, 26 in the baseline, nothing beyond it;
- the builds were not run: the slice changes no built file (nothing under `src/`, `functions/`, `public/`, `vite.config.js` or `index.html`), so the build and the first load are `main`'s;
- `git am` of the patch on a fresh checkout of `88f2b6c1a` gives tree `405bb24e3`.

**Where the audit's merge-order notes stand on this base.**
- `classJoinedAt` (#796) is on `main` in both rules files, so the draft already carries it; M does not touch those lines.
- Decision 74's strict `modelingLabDefinitions` rule is not on `main`: the draft's block is `main`'s, and the strict one rides with the lab work, in the same pull request for both files.
- `operatorToolDefaults` holds `purge-students` (from #789, on `main`) and M adds the flag tool's line: the union.

**Status (2026-12-16, the rules lane's successor):** re-cut as the lead's page asks ("rules lane re-cuts M with this branch's January page"). The audit's TAKE was for `67c9bf9bb`; it has not read this cut. It waits for the audit's read and the owner's yes: no branch is pushed and no pull request is opened for M.

**The audit's merge-order notes:**
- The draft must take P's `classJoinedAt` and decision 74's strict `modelingLabDefinitions` rule in the same pull request that brings each to the deployed rules.
- `operatorToolDefaults` needs `purge-students` back now that #789 is on `main`: the union of both lists.

## VERIFY: the read-only report of unverified teacher sign-ins

**Re-cut once, as the lead asked, on `main` `ab041bd72` (after #808 and #809).** The first cut (`8f3bd1f09` on `120151091`, sha256 `1a052019…`) was read by the audit: TAKE (its row `963894e62`), with one wording fix. The re-cut is that patch applied on the new `main`, where it applies without a conflict, with that one change: the library's header no longer says it "never reads a password hash" (the account list hands the program every field of an account, its hash among them); it says the program **keeps and prints none** of a hash, a token or a uid. Three comment lines differ; no code and no test changed.

**What it is.** 9 files, +771/−0. A new operator tool, its library and its tests. Nothing under `src/` or `functions/`, no rules file, no ledger record.

- `scripts/report-unverified-teacher-sign-ins.mjs` and `scripts/lib/unverifiedTeacherSignIns.mjs`. The command: `--project <id> --confirm-project <id>` (the project typed twice), optionally `--out <new-directory>` and `--page-size <n>`. There is no `--execute`: it has no writing form.
- **What it reads:** the sign-in accounts, page by page (`auth.listUsers`), and, only for an account whose address is not verified, that address's staff record (`db.getAll` on `teacherDirectory/<address>`). Nothing else.
- **What it prints:** counts only, never an address. (1) Teacher sign-ins whose address is not verified, with how many of them have a password sign-in and how many carry the teacher role on the sign-in itself (those are the ones the rules refuse). (2) Sign-ins already carrying the claim `districtAdmin`, and `platformAdmin`, whatever the value: expected 0 (the audit's question 1 for slice R).
- **With `--out`:** one file, mode 0600, in a new directory outside the repository (the tools' usual refusals: inside the repository, an existing directory, a place others can write). One line for each found account: its address, the names of its sign-in providers, and where its teacher role comes from (the sign-in's own claim; an active staff record; the platform administrator's address). No account id, no password hash, no token, and no account that was not found. There is never a file of every account.
- **Who is found:** an account with an address, `emailVerified` false, and a teacher role from any of those three sources. A verified teacher, a Google-only teacher, an unverified account with no teacher role, an unverified student, and a staff record switched off (`active: false`) are not.
- **Wiring:** listed in `operatorToolDefaults` as `refuses` (with no flags it reads nothing). Its own emulator suite, `npm run test:unverified-teacher-sign-ins:emulator` (`tests/integration/unverifiedTeacherSignIns/`, ports 8205 and 9205), is a step of the emulator job in `.github/workflows/full-platform-suite.yml`. **The slice therefore changes a workflow file, so its pull request runs every CI workflow.**

**That it only reads, proved three ways.**
1. `tests/platform/unverifiedTeacherSignInsReport.test.mjs` hands the report an account list and a database on which every member but `listUsers`, `doc` and `getAll` throws and is written down. A claim set, an account updated, a batch, a `set` on a record: each fails the test by name.
2. The same file reads the two source files: the only calls on the accounts or the database are those three, and no write call, password hash, token field or uid is named anywhere.
3. The emulator suite runs the real command and compares every account (claims, verified or not, providers, hash, last change) and every document before and after.

**The side question, settled by a test, not a browser.** `tests/integration/callableBoundaries/unverifiedTeacherSignIn.test.mjs`, through the real callable with real tokens: a staff address that was never verified is answered "no role, link an account" by `resolveSignedInRole`, and its token carries no role; **the same when the account already carries the teacher role from earlier** (the old claim stays on the token, the answer still withholds the role); the same address verified is given the role. And the unit file holds that the browser re-asks a teacher's role at every start and goes to the linking screen on that answer before it reads any claim. The lines involved (`callerEmail`, the no-address path of `resolveSignedInRole`, the browser's startup) are the same in the live build `7a5d4732a`. **So an unverified teacher sign-in does not reach the teacher screens today**, and step B's risk is smaller than the study first said: what the new rules take from such an account is only what a tab already open before its last reload could still do. The check is still worth making once before the release; a finding is a loose end to tidy, not a teacher about to be locked out.

**Mutation-checked**, each red and restored. In the library: lists verified accounts too; lists unverified non-teachers; keeps the uid; sets a claim; writes a record; counts an administrator claim only when true; reads every account's staff record; counts a switched-off staff record. In the emulator: writes a document; sets a claim. The browser not leaving on "link an account". The server accepting an unverified address (three callable tests red, two of them this slice's).

**Checked on the re-cut alone** (`2fd1f9903`, its own worktree on `main` `ab041bd72`, root `npm ci` and `npm --prefix functions ci`):
- **the whole gate, every step exit 0:** the four platform shards (5,142 / 5,351 / 5,374 / 5,413 passed, 0 failed, 3 skipped, the existing three; 21,283 tests) and all 55 `run:` steps of `.github/workflows/full-platform-suite.yml`, the new one among them: `npm run test:rules` 389 of 389; `npm run test:unverified-teacher-sign-ins:emulator` 4 of 4; `npm run test:callable-boundaries:emulator` 76 of 76 (three of them this slice's); the callable isolation suite; both rehearsals; the tool tests; the audits; `npm run build` and `npm run build:firebase`; the first load within baseline; `npm run lint` 0 errors; `npm run ledger:switches` (the slice adds no hunk);
- `check-text-pinned-tests`: 26 findings, 26 in the baseline; the function manifest against `ab041bd72`: 268 and 268, every definition identical;
- `git am --committer-date-is-author-date` of the patch on a fresh checkout of `ab041bd72` gives commit `2fd1f9903` and tree `163be582d`.
- The mutations were run on the first cut and not repeated: the re-cut changes a comment only. The first cut's own gate (on `120151091`) was also green, every step.

**Never run against a real project by this lane.** The owner's run is read-only, with his own credentials (a viewer role on Authentication and Firestore is enough).

**Status (2026-12-17):** the audit took the first cut; this re-cut goes to it for a confirm. Opening it is the owner's yes by name. No branch is pushed and no pull request is opened for it.

## ROSTERCREATE: no browser creates a roster row

**What it is.** One rules change, in both rules files, and the tests and tables that move with it. 25 files, +543/−579. Nothing under `src/` or `functions/`, no ledger record. **It changes `firestore.rules`, the deployed file: it takes effect only when the owner deploys rules in a release.**

`allow create` on `grades/{studentId}` goes to `if false` in `firestore.rules` and in `firestore.rules.district-draft`. Until now any teacher could create a row, and so could the student whose id it was.

**Its place in the order:** after slice R (it is cut on R's pull request head, and R changes the same statement in both files), before the promotion. If R's head moves before it merges, this is re-cut on it.

### First: the two harms, shown on the rules as they were

`tests/rules/rosterRowCreateRules.test.mjs`, run against the base's rules before the change: 4 of its 5 tests fail with "Expected request to fail, but it succeeded", in today's rules and in the draft with its switch absent and on. With the change: 5 of 5.

1. **A teacher mints a student.** A teacher's `setDoc` of a new `grades/<id>` naming themselves `assignedTeacherEmail` was accepted: a row on their roster that never went through `createStudentAccount`, so no duplicate-id check, no alias to sign in by, no district, no class-join time. The platform administrator's browser could do the same.
2. **A deleted student writes themselves back.** With the row deleted and the same token, the student's `setDoc` of their own `grades/<id>` (empty, with a name, or as a merge) was accepted, and after it a write that asks only `studentRowExists` (a path-history entry) was accepted again. The rules' own comment on `studentRowExists` named this as its "known limit". The deletion itself is not run in the test: the rules see only a token that outlives the row, and that is what is tested.

### Second: no shipped code creates a row from the browser

Searched in `src/` at the base and in the live build `7a5d4732a`: every reference to a roster row itself (`doc(db, 'grades', <id>)`), fourteen in each.

| How the row is used | Where |
| --- | --- |
| Read (`getDoc`, `onSnapshot`, a transaction's `get`) | `App.jsx` (the sign-in check), `useStudentGradeDocument.js`, `gradebookNavigation.js`, `useTeacherAnalytics.js`, `supportEvidenceStore.js`, `masteryStateService.js`, `studentOutbox.js`, `workspaceAssignmentActions.js` |
| Update (`updateDoc`, a batch's or a transaction's `update`) | `assignmentActivity.js`, `workspaceAssignmentActions.js` (two), `responseDetailStore.js` (two), `supportEvidenceStore.js` |
| Create (`setDoc`, `set`, `addDoc`) | **none**, in either build |

`collection(db, 'grades')` appears only in queries. The app refuses to sign a student in when their row is missing ("Your student record is not available"). The server's writes (`createStudentAccount`, the roster import, the Classroom and Live Challenge merges) go through the Admin SDK, which the rules do not govern. **No real client create was found, so nothing stopped the slice.**

**Suites that seeded a row as a signed-in client, and how they seed now.** Only rules tests did; each made the row as the control of a "cannot smuggle a field in on create" test. Every other suite seeds rows with the Admin SDK or with rules switched off (the emulator integration suites), or in an in-memory store (the browser drivers' harness), and none changed.

| Rules test | Before | Now |
| --- | --- | --- |
| `assignmentPrivacyRules` (a student with no row placing itself in a class) | the bare row created by the student | the bare create is refused too; the bare row is then made as the server makes it, and the rest of the test runs on that |
| `classJoinedAtRules`, `studentDistrictIdRules`, `studentIdentityRules`, `supportEvidenceRules`, `gradeAuthorityRules`, `securityRules` (three tests) | the forged create refused, the same create without the forged field accepted | every forged create still refused, exactly as asserted before; the create without it refused as well. Renamed "…or not" |
| `districtListQueries` (the owner tie) | a row naming another teacher refused, one naming its creator or no one accepted | all three refused; the row with no teacher that a later list check needs is made as the server makes it. `grades create` leaves the pinned list of owner-field writes |
| `districtIsolationMatrix`, `districtIsolationMatrixEnforced` | counts and named cells | 110 becomes 108 open district-B cells for the district administrator in today's table; the two `grades create` entries leave the list of cells the switch moves |

No assertion was loosened: every `assertFails` that was there is still there, and each `assertSucceeds` that created a row is now an `assertFails`.

### The rules, exactly

- The create statement and its comment are replaced by `allow create: if false;` with a comment saying why.
- Removed as dead, from both files: `supportProfileAbsentOnStudentCreate`, `serverOwnedGradeStateAbsentOnStudentCreate`, `sisIdentityAbsentOnClientCreate`, `studentIdentityAbsentOnClientCreate`, `testCycleGradesAbsentOnCreate`, `teacherGradeOverridesAbsentOnCreate`, `classJoinedAtAbsentOnClientCreate`, `serverRecoveryFieldsAbsentOnCreate`, and the field list `studentCreateFields`. From the draft also `rosterCreateNamesOnlyItsCreator`. Each was used once, by the create.
- Two comments updated: the "known limit" of `studentRowExists` (closed), and the assignment rule's note that a student cannot create their own row with a class in it (they cannot create it at all).
- The two files' changes are the same line for line, apart from the draft-only helper.

### Regenerated, each by its own script

- **Today's table** (`districtIsolationMatrix.expected.json`): **11 cells, all `grades` create, allowed to refused**: the teacher, the administrator and the district administrator in all three columns (district A, the same sign-in in district B, a different person of district B), and the platform administrator in its two. Checked by comparing every leaf of the file with the base's: nothing else differs.
- **The enforced table**: **2 cells, both `grades` create in district A, allowed to refused**: the teacher and the platform administrator. Nothing else differs. The draft with its switch off still equals today's table.
- **The draft manifest**: one line, `/grades/{studentId} create: checked` becomes `nobody`.
- **The sorted permissions page**: one statement moves from MIXED to NOBODY (129 and 83, from 128 and 84); the other changed lines are line numbers.

### The platform tests that read the helpers' wording

Seven assertions in six files named a removed helper: `gradeDocumentAuthority` (two), `studentAccountGradebookWiring`, `studentIdentityServerContract`, `studentResponseInspector`, `supportEvidenceRulesParity`, and R's `districtAdminRules`. Each now holds that the `grades` create statement is exactly `allow create: if false`, bound to that statement, and names the emulator test that holds the behaviour. `districtRulesCheckCoverage`'s written reason for the roster's owner tie says "only the server writes it".

### Mutation-checked, each red and restored

- The create re-opened to any teacher in `firestore.rules`: 6 platform tests and 9 rules tests fail.
- The create re-opened to the student in the draft: 2 platform tests and 6 rules tests fail.

### Left alone, on purpose

`functions/shared/gradeDocumentAuthority.mjs` still exports `STUDENT_CREATE_FIELDS` and `GRADE_FIELDS_EMPTY_ON_STUDENT_CREATE`, and its comment says the rules mirror the first. The rules no longer hold that list. Changing the module is a change under `functions/` with its own ledger record, so it is not in this slice; the second list is still used (the emulator test attacks every field in it). A one-line comment fix there is owed to whichever slice next touches that file.

### Checked on the slice alone

`0fdd5e9fc`, in its own worktree on the base `a7e73bb72`, root `npm ci` and `npm --prefix functions ci`:
- **the whole gate, every step exit 0:** the four platform shards (5,487 / 5,168 / 5,411 / 5,206 passed, 0 failed, 3 skipped, the existing three; 21,275 tests) and all 54 `run:` steps of `.github/workflows/full-platform-suite.yml`: `npm run test:rules` (258 of 258 in the older file, 403 of 403 in `tests/rules`, this slice's five among them); every other emulator suite, the student deletion and purge suites, the callable suites and both rehearsals among them; the tool tests; the audits; `npm run build` and `npm run build:firebase`; the first load within baseline; `npm run lint` 0 errors; `npm run ledger:switches` (the slice adds no hunk);
- `check-text-pinned-tests`: 26 findings, 26 in the baseline; the function manifest against the base: 268 and 268, every definition identical;
- the tables and the manifest were regenerated before the commit; in the gate, the suite's own table tests (today's rules, the draft with its switch off, the draft with it on) and the manifest test compare the committed files with the rules and pass. The generator was not run a second time after the commit;
- `git am --committer-date-is-author-date` of the patch on a fresh checkout of `a7e73bb72` gives commit `0fdd5e9fc` and tree `86fc32b96`.
- **`main` moved during the gate** to `92258ee18` (#810 and #812: 13 files, none of this slice's, no rules file). R's pull request head is still `a7e73bb72`. Nothing was re-run for that.

**Status (2026-12-17):** cut on the lead's go. It waits for the audit's read and the owner's yes, after R. No branch is pushed and no pull request is opened for it.

## X: the two district list indexes — WITHDRAWN

**Withdrawn on the lead's ruling, 2026-12-17.** Slice N carries the same two composite indexes, byte for byte the spine's, with the test that also proves the real query builders (`tests/platform/queriesAskByDistrictIndexes.test.mjs`); both readers have passed N with them. `slice-patches/X.patch` is deleted from this folder. It was pushed once, at `cfc09bb7b` (the lead's stop and that push crossed), and is in the history there for the record: base `main` `dc69e97c5`, commit `f5ec7bc37`, tree `dd9616c5f`, sha256 `276545a2…`. No branch and no pull request were ever made for it. Besides the two indexes it held only `tests/platform/districtListIndexesDeclared.test.mjs`, three of the four tests of N's file; nothing is lost with it. Do not apply it: after N it would not apply, and forced onto a tree that has the entries it declares each index twice.

**Recorded, as the lead asked:** while checking X this session ran `node scripts/check-persistence-indexes.mjs` (it asks the real project's index list through `gcloud`; refused for want of credentials, nothing read) and `node scripts/release-firebase.mjs --since origin/main` (a printed plan, no `--execute`). Nothing reached a real project.

## The indexes, whichever slice carries them

Two findings from the work on X that hold for N, or any slice that adds an entry to `firestore.indexes.json`:

1. **The release tool will deploy them without being asked to.** `scripts/release-firebase.mjs` plans from the files changed since the live build, so the first ordinary release after the merge lists `firestore:indexes` as its step 1 (`npx firebase deploy --only firestore:indexes --project <id> --non-interactive`), whatever that release was meant to be about. That is the tool's design (indexes first) and is harmless: no query on `main` uses either index until `QUERIES_ASK_BY_DISTRICT` goes on. Nothing in CI deploys indexes; no workflow runs `firebase deploy`.
2. **The deploy returns when the build is requested, not when it is done.** Both indexes must show **Enabled** in the console (Firestore, Indexes) before January step 5. A document with no `district` gets no entry, so a build before the district backfill writes little, and the index fills as records are stamped. Creating an index is free; it adds a little index storage and a little work on each write of those documents. The lane has not measured the build time: the emulator builds nothing.
3. **The way back needs the console or `--force`.** Taking an entry out of the file and deploying does NOT delete the index: a plain deploy only lists the indexes the file no longer declares (firebase-tools 13.35.1, `lib/firestore/api.js`). `firebase deploy --only firestore:indexes --force` deletes them, and with them EVERY index in the project that the file does not declare. For two indexes, delete each in the console. After step 5, turn `QUERIES_ASK_BY_DISTRICT` off first: row 8's list (a student's class assignments) fails without its index.
4. **Never merge this file by hand without running the index test.** The same entry added twice is valid JSON and applies without a conflict under `git am --3way`; only the test ("declared once") catches it.

## Parked, not in M

For a later rules slice (the audit's note): the browser's assignment **create** rule could refuse `archivedBy`, `unpublishedBy` and `lifecycleHistory`, and `archived`, `archivedAt`, `unpublished` and `unpublishedAt`, without breaking anything: Duplicate destructures them out. It must never refuse `recoveryContent`. No code yet.
