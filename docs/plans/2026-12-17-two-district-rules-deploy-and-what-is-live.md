# The two-district rules: how they get deployed, and how to read which rules are live

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-17. **For:** the owner, and whoever releases for him. **Status:** a procedure written down, not a go-ahead. Read by the audit (`81de0a497` on `claude/lane-rostering-designs`: take, with changes); this version carries those changes. Nothing here has been run against the real project. Each step that changes production says so, and each is the owner's, on his yes at the time.

**Checked against:** `main` at `dc69e97c5` (which has slice M, #803). **Goes with:** `docs/plans/2026-12-14-january-switch-order.md`, step 6, which gives the order; this page gives the detail that step leaves out.

## The short version

1. There are two rules files in the repository. `firestore.rules` is the one that gets deployed. `firestore.rules.district-draft` is the two-district version, and **nothing can deploy it as it stands**.
2. So step 6 needs one more pull request first, which nobody has cut yet: it puts the draft's text into `firestore.rules`. Call it the **promotion slice**. Until it is merged, "release the draft rules" cannot be done by the normal route.
3. Deploying the promoted rules changes no decision the rules make, as long as the flag is off. It does add one small database read to many requests (see "What the deploy costs").
4. The flag is a separate, second step, done with its own tool. It is what actually starts keeping districts apart. It can be turned back in seconds.
5. To see which rules are live, read them in the Firebase console. No tool in the repository reads the live rules today.

## Part 1. How the draft becomes the deployed rules

### Why it cannot simply be deployed

- `firebase.json` names one Firestore rules file, `firestore.rules`. A rules deploy uploads that file, whole, and nothing else.
- The draft is a different file, kept apart on purpose so that an ordinary rules deploy could never carry it by accident.
- Every deploy path in this repository first checks that the checkout is a clean copy of current `main` that has passed CI (`scripts/check-deploy-provenance.mjs`). Copying the draft over `firestore.rules` by hand, or pointing `firebase.json` at the draft, makes the checkout differ from `main`, and the deploy is refused. That refusal is right: rules typed in by hand on the day are exactly what the check exists to stop.

**So the draft reaches production only through `main`.** That is a pull request.

### The promotion slice (not cut yet; it needs its own yes)

**What it is:** one pull request that makes `firestore.rules` carry the two-district rules. It changes the file that gets deployed, so it is a rules pull request like #779, #782, #784 and #796 were: merging it deploys nothing, and it takes effect only at the owner's next rules deploy.

**What it must contain:**
- `firestore.rules` with the draft's text.
- The tests that today compare "the real rules" with "the draft" turned into tests of the one file: with the flag absent or off, every decision equals today's table; with the flag on, the enforced table. Both tables already exist and are checked on every pull request.
- The draft file is deleted in the same slice (the lead's ruling, 2026-12-17). Every file that names it is re-pointed; the list is in `docs/plans/2026-12-17-rules-promotion-slice-proposal.md`, section 1a.

**What must be true before it is cut:**
- Every rules change still waiting on a lane is in both files first. Today that is the stricter `modelingLabDefinitions` rule of decision 74, which is on the working branch and not on `main`. If the promotion goes first, decision 74's pull request changes one file instead of two.
- `main` is quiet in `firestore.rules` while the slice is open, or it is re-cut.

**How it is proved:** the same way M was. The isolation tables are regenerated in the emulator by their own script with the flag absent, off and on; absent and off must come out identical to today's table, cell for cell. That identity is the whole safety argument for the deploy in the next step.

**Is merging it a production change?** No. Nothing is deployed by a merge.

**One thing merging it does change:** from that merge on, **any** rules deploy from `main` carries the two-district rules, including one done for some other reason. And the release tool plans a rules deploy by itself whenever `firestore.rules` has changed since the live build. So the promotion slice should be merged only when the owner is content for the next release to carry it. If the flag is off, that release changes no decision (below).

### Step 6a. Deploy the promoted rules, flag off

**Before:**
- Read the flag. It must be absent or not `true`. The flag tool's dry run prints it, and so does readiness line 7. **If the flag is already true, the deploy itself starts enforcement**, at that moment, with no readiness check. Stop and turn it back first.
- January step 5 is live (the browser's lists ask by district). This matters for the flag, not for the deploy, but there is no reason to deploy before it.

**The deploy: only inside a release, through the release tool.** The lead's ruling of 2026-12-17 (`docs/plans/2026-12-17-owner-steps-to-two-districts.md` on the working branch, "Lead-ruled, corrected after the audit"): rules go out only as part of a release run by `scripts/release-firebase.mjs`, in the order `AGENTS.md` gives (functions, then path-admin, then rules, then Hosting), after `node scripts/check-deploy-provenance.mjs`, outside class hours. **Never the raw `firebase deploy ... --only firestore:rules`, and never the rules alone:** nothing in `firebase.json` checks a raw rules deploy, so it would skip the provenance check entirely.
- From a clean checkout of current `main`, after its CI is green: `node scripts/check-deploy-provenance.mjs`.
- `node scripts/release-firebase.mjs` prints the plan. It will list `firestore:rules` because `firestore.rules` changed. Read the plan; then the same with `--execute`.
- Outside class hours.

**Is this a production change?** **Yes.** It replaces the live Firestore rules.

**What changes for people:** nothing they can see. With the flag off, the promoted rules allow and refuse exactly what today's rules do. This is measured, not argued: 10,530 requests across 162 collection paths, identical with the flag absent and with it off.

**What the deploy costs:** **one more billed document read for each request** to a district's records. A list or a listener adds one for the request, not one for each record it returns. This is from Google's billing rules for documents the rules read (a document is billed once per request however often the rules name it), as the audit and this lane recall them; **it has not been measured.** The audit states it for the requests that today read no other document, which is where it is certain; this lane expects the same one more for requests whose rule already reads a roster row or a class, since the flag is a further document. The measurement proposed for the promotion slice's gate settles it. The reason for the read: the promoted rules look at the flag document (`platformFlags/districtTenancy`) on every decision about a district's records, whether the flag is on or off. Of the 118 rule statements that grant access to a district's records, 51 read no document at all today; every request those decide will read that one document. Firestore bills a read made by the rules. It is one small document, and it is the same document every time, but it is a real, permanent addition to the bill from the moment of this deploy, not from the moment the flag goes on.

**Check afterwards:** Part 2, below: the console shows a new rules version at the time of the deploy, and the text contains the line that only the two-district rules have. Then one teacher and one student use the app normally for a few minutes.

**The way back:** the previous rules, by the rollback steps the release tool's report for that release prints. Its own note applies: rules go back together with Hosting when the browser has changed too. That going back is itself a production change, outside class hours unless something is being refused in a class right now, in which case the flag (Part 3) is the fast way and the rules follow. Going back takes a minute or two, and pages already open can take a little longer to follow.

### Step 6b. Turn the flag on

This is Part 3. It is a separate production change, with its own way back.

## Part 2. Which rules are live, and how to compare them with a commit

### Read them in the console

1. Open the Firebase console and choose the production project.
2. Go to **Firestore Database**, then the **Rules** tab.
3. The editor shows the rules that are live now. Beside it is the history: every deploy, with its date and time. Choosing an older entry shows that version, and the console can show two versions side by side.

(The names of the tabs are Google's and may move. The thing to find is the rules editor for Firestore and its version history.)

**Reading this changes nothing.** Do not press **Publish** in that editor: it replaces the live rules with whatever is in the box, with no checks at all.

### Two quick tells

- **Are the two-district rules live?** Search the live text for `function districtEnforced`. Today's rules do not have it. The two-district rules do. If it is there, they are live (enforcing or not depends on the flag).
- **Is a given pull request's change live?** Each has a line the older rules lack. For example `classJoinedAtAbsentOnClientCreate` came with #796, and `browserDistrictKeyAllowed` with #784. If the line is in the live text, that change is deployed.

### Compare with a commit, exactly

1. In the console, select all of the live rules text and copy it. Paste it into a new file on your own computer, outside the repository folder, for example `live.rules`.
2. In a checkout of the repository: `git show <commit>:firestore.rules > expected.rules`. For "what `main` has now", `<commit>` is `origin/main`.
3. `diff live.rules expected.rules`. No output means they are the same. A difference only in blank lines at the very end is the copy and paste, not the rules.

**Reading and comparing are not production changes.**

### What the repository cannot tell you today

- `node scripts/release-firebase.mjs --whats-live` reports the commit that Hosting and the Functions run. It does **not** report the rules.
- The date of the last rules deploy is not recorded anywhere in the repository. The console's history is the only record.
- A proposal, not built: a small read-only tool that fetches the live rules and prints the newest commit on `main` whose `firestore.rules` matches them. It would turn the three steps above into one command. Say if you want it; it is a tool, so it would be its own small slice.

## Part 3. The flag tool

**What the flag is:** one document, `platformFlags/districtTenancy`, with `enforced: true`. Under the two-district rules it is what makes them keep districts apart. Under today's rules it does nothing at all.

**The tool cannot see which rules are deployed.** Its receipt says only that the flag is set. That is why step 6a's check comes first: a flag set under today's rules protects nothing, and silently starts enforcing at the next rules deploy.

### The run

1. **Make the readiness report**, less than 30 minutes before: `node scripts/district-readiness.mjs --district <district> --project <project-id> --expect issueDistrictClaim=true --json > <report.json>`. This reads only. **Not a production change.**
2. **Read line 6's counts** in that report before going on: the accounts labelled with another district, and the accounts with no record. Line 6 can say READY with either above zero, and enforcement will refuse those accounts.
3. **Dry run:** `node scripts/set-district-rules-flag.mjs --project <project-id> --district <district> --readiness <report.json>`. It prints the flag as it is now, what it would write, whether the report allows it, and a fingerprint. It writes nothing. **Not a production change.**
4. **The real run:** the same command with `--execute --confirm-project <project-id> --plan <the fingerprint> --operator "<your full name>" --out <a new folder> --i-understand-this-writes`. It writes `enforced: true` and leaves a receipt in the new folder, private to you. **Keep the receipt: it is the key to the way back.** **This is a production change**, and it takes effect at once for every signed-in person.

When more than one district has a record, give `--readiness` once for each of them. Run nothing else that writes district records while the tool runs.

### What it refuses, and what to do

| It refuses when | What to do |
| --- | --- |
| The report is for another project or district, has no time, is older than 30 minutes, or is dated in the future | Make the report again, for the right project and district, and use it straight away |
| The district has no record, or its record is not valid | Fix the record first (readiness line 1 says what is wrong) |
| Readiness line 1, 3 or 6 is not READY for the district named | Line 3: some records have no district; backfill those collections again (**a production write**, by `scripts/backfill-district.mjs`, dry run first, its own yes), then make a new report. Line 6: accounts are not labelled; run the claims backfill (**a production write** with no undo, `scripts/backfill-district-claims.mjs`, dry run first, its own yes), wait an hour, report again |
| Another district has a record and no report was given for it, or two reports are for the same district | One report for each district with a record, no more |
| There are documents under a district's id with no record document | Remove them or write the record (**either is a production write**, the owner's) |
| The flag is already true | Nothing to do. Check why it was already true |
| The fingerprint does not match | The flag document changed since the dry run, or the dry run was for something else. Dry run again and read it |
| A piece of the confirmation is missing (the project typed twice, the operator's name, the new folder, the "I understand" words) | Add it. The tool asks for all of them so that it cannot be run by accident |
| The write was refused because the document changed in between | Something else wrote the flag. Dry run again |

A refusal writes nothing.

### Check afterwards

- `district-readiness` with `--expect enforced=true`: line 7 READY.
- A teacher creates an assignment, saves a preference and sees their lists. A student saves a draft. If a teacher's lists are empty, step 5 is not live for that browser: turn the flag back (below), then look.

### The way back, for the flag

`node scripts/set-district-rules-flag.mjs --turn-back --receipt <the receipt from the run> --project <project-id>` is the dry run; add the same `--execute` words as before to do it. It puts the document back to what the receipt says it was (deleted, if it did not exist). It needs no readiness report and is always allowed. It takes effect at once. **It is a production change** (it stops enforcement).

It refuses in one case that matters: when the flag document is no longer what that run wrote (someone changed it since). Then nothing is turned back over a change the tool did not make; read the document, and decide by hand.

### If the receipt is lost

The tool will not turn back without it, on purpose: it restores what the receipt says, and nothing else. Look first where it was written: the new folder given to `--out`, files `rules-flag-receipt.json` and `rules-flag-receipt.md`. If it is truly gone, there are two ways, both production changes and both the owner's:
1. **Roll the rules back** through the release tool (step 6a's way back). Under today's rules the flag does nothing, so enforcement stops, whatever the flag says. Then the flag must still be dealt with before the two-district rules are ever deployed again, or enforcement starts at that deploy.
2. **Change the document by hand in the console:** Firestore, `platformFlags`, `districtTenancy`, set `enforced` to `false`. It takes effect at once. It is a hand edit of production with no receipt, so write down who did it, when, and what the document held before and after. Afterwards the tool's dry run shows the flag as off and a new run leaves a new receipt.

Faster is 2; safer to reason about is 1. Neither has been rehearsed. A proposal, not built: let `--turn-back` accept "no receipt" with the same confirmations and write `enforced: false`, leaving a receipt that says the earlier one was lost.

### The way back, for both

Flag first, then rules, and the rules only if needed:
1. Turn the flag back. Enforcement stops in seconds. The promoted rules, flag off, decide as today's rules do, so this alone restores today's behaviour.
2. Only if the promoted rules themselves are suspected: deploy the previous rules (step 6a's way back).

Never the other way round. Deploying the old rules while the flag is still true leaves a flag that will start enforcement, unannounced, at the next deploy of the two-district rules.

## Part 4. What one rules deploy from `main` carries today

A rules deploy uploads the whole of `firestore.rules` as it is on `main`. It therefore carries every change merged since the last rules deploy, all together; they cannot be deployed one at a time.

**Verified on `main` `dc69e97c5`:** since 8 December, exactly five pull requests have changed `firestore.rules`.

| Pull request | Merged | What it changes in the deployed rules | Would anyone notice |
| --- | --- | --- | --- |
| **#777** | 12 Dec | A browser may put `district` on six kinds of record it writes whole, only as its own. A district's own record and settings are server-only | No. No browser sends `district` yet |
| **#779** | 14 Dec | A sign-in whose email is not verified is treated as having no email, at all 45 places the rules compare an email | Only an account with an unverified email that relied on its email to get in. The server already treats it this way |
| **#782** | 14 Dec (02:08 UTC on the 15th) | No browser writes the shared question bank; the exam question bank is closed to browsers entirely | No. No screen reads or writes them from the browser |
| **#784** | 15 Dec | On 11 more collections, a browser may write `district` only as its own, and may not change a stored one to another. A write that carries no `district` is decided as before | No, with the same condition as below |
| **#796** | 16 Dec | A browser cannot write when a student joined a class (`classJoinedAt`); only the server does | No. No browser writes it |

- **#803 (slice M) is not in that list, correctly.** It changed the draft file and added the flag tool. It did not touch `firestore.rules`, so a rules deploy today carries nothing of it.
- **Whether all five are still waiting depends on when rules were last deployed**, which only the console's history shows (Part 2). If the last rules deploy was before 12 December, the next one carries all five. The decisions page records each of these merges as "nothing deployed".
- **One ordering rule already written down for #784:** it must not reach production ahead of Duplicate's fix once any assignment carries a district. Before the district backfill no assignment does. Going out inside one release, with the browser that has Duplicate's fix, removes the question.

**Is that deploy a production change?** **Yes.** It is the owner's. It does not need the promotion slice. **It is not done by itself and not by the raw command:** by the lead's ruling of 2026-12-17 (the owner-steps page, cited in step 6a) these five ride in the first release, through the release tool, after the provenance check, outside class hours. This page's own note on #784 is one reason: rules and the browser's Duplicate fix belong in one release.

## What is the owner's, in order

1. The first release, which carries the five rules changes already on `main` (Part 4): through the release tool, outside class hours.
2. A yes to cutting and opening the promotion slice, once decision 74's rule is settled (Part 1).
3. A yes to merging it, knowing the next rules deploy then carries it.
4. Step 6a: the rules deploy, flag off. A production change.
5. Step 6b: the flag. A production change, turned back in seconds.
