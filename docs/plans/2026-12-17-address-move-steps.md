# The address move, in the owner's order: who, when, what it changes, whether it can be undone

**Date:** 2026-12-17. **For:** the owner. **By:** the owner-steps lane, at the lead's order. **Status:** a DRAFT for the audit. Documents only. Nothing here has been run, and this page changes no code.

**What it is.** The owner's decision 66: "same Firebase project, no new project. Over the break make `app.mathmasterlearning.org` the main address, point Google sign-in at it, have the server write new links to it, republish the extensions, and keep the old address working" [Decisions, question 66; Address page, "Phase 2: built"]. This page puts the steps that decision needs in one order, with the fields the owner asked for. **It adds no step of its own.** Every step is the address page's own checklist (B1 to B6, R1 to R3, A1 to A6), which is its section "Phase 2: the owner's checklist" on the working branch, or comes from the other named documents.

**A correction to the owner-steps page.** An earlier version of this lane's pages said the checklist's numbered steps were not written down. That was wrong: it was read from an older copy of the address page, which gained the checklist with the phase 2 code. The break plan's steps 17 and 19 and the owner-steps page's step 8 are corrected in the same push.

**Source key.** Address page = `docs/plans/2026-12-12-platform-address.md` (the working branch's copy, with "Phase 2: built" and "Phase 2: the owner's checklist"). Decisions = `docs/commercial/owner-decisions.md`. Break plan = `docs/plans/2026-12-12-fresh-start-break-plan.md`. Retire page = `docs/plans/2026-12-08-retire-aleks-name.md`. AGENTS = `AGENTS.md`. Owner-steps page = `docs/plans/2026-12-17-owner-steps-to-two-districts.md`.

## Where things stand

- **The platform already answers at the new address.** "Firebase console → Hosting → Add custom domain → `app.mathmasterlearning.org` ... (Done by 2026-12-12: the platform answers there.)" [Retire page, section 2, step 1]. It is a "working second door", and "the current district keeps using the old address until phase 2" [Address page, "What a person on the new address meets today"].
- **The phase 2 code exists but is not on `main`.** It is one commit on the working branch, `db5de2a20`: the server writes every link on the new address; `authDomain` moves; three rewrites in `firebase.json`; a 317-byte redirect script on the first page of `index.html` that sends the two old hosts on; new `.env` values [Address page, "Phase 2: built", "What changed"; `git show db5de2a20 --stat`]. **`main` still has the old values** (`CANONICAL_ORIGIN`, `CANONICAL_STUDENT_APP_BASE_URL` and `authDomain` all name the old address, read from `origin/main` on 2026-12-17). No pull request for it is in the PR plan.
- **Production runs `7a5d4732a`**, the owner's word [Decisions, "The join fix and slice A1 opened as #806 and #807 on the owner's words"]. That is Release 12, #778, whose title includes "the extensions without the .com" (`git log`, #778). So the `.com` removal, which decision 64 says the extension republish waits for, **is already released**. This is read from those two facts, not stated in one document; the lead should confirm.
- **The first-load rule:** the redirect's about 300 bytes on the first page are accepted by the owner (2026-12-12, 17:11 UTC, decision 66) [Address page, "Phase 2: built"].

## The order

"Each BEFORE step only adds something, so doing it early breaks nothing. After each one there is a test of about five minutes that proves it took. Do every BEFORE step first, then RELEASE in order, then the AFTER checks" [Address page, "Phase 2: the owner's checklist"].

| # | Step | Who | When | Changes production? | Can it be undone? |
|---|---|---|---|---|---|
| 0 | **Decide the date against the purge.** "If he does not purge, the release waits for the semester's last day, so that no student has work waiting to be sent from the old address" | the owner | before step 10 | no | n/a |
| 1 | **The phase 2 code reaches `main`**: a pull request cut from `db5de2a20`, his yes to open and his yes to merge | the lead, then the owner | **the day before step 10, and not before the first release is out**; no other date in any document | no (a merge deploys nothing) | n/a |
| 2 | **B1** Authorized domains: add `app.mathmasterlearning.org` | the owner | any time before step 10; the owner-steps page marks it "today or in the break" | **yes**, a console setting | the entry can be removed; how: not written down yet |
| 3 | **B2** the Google sign-in client: origins and redirect URI | the owner | before step 10 | **yes** | removable; how: not written down yet |
| 4 | **B3** the browser key's website list | the owner | before step 10 | **yes**: a mis-saved restriction stops every sign-in | removable; not written down yet |
| 5 | **B4** the Classroom client's redirect URI | the owner | before step 10 | **yes** | removable; not written down yet |
| 6 | **B5** the consent screen: authorized domain and home page | the owner | before step 10; the domain must first be verified in Google Search Console, a DNS record at the registrar | **yes** | not written down yet |
| 7 | **B6** republish the three extensions and wait for the store | the owner | before step 10; **not before** the `.com` removal is released, and it looks already released | **yes**: a store publication | not written down yet |
| 8 | **DeSoto whitelists** the new address (the break plan's P8) | the owner asks the district | before step 10 | no (the district's side) | n/a |
| 9 | **R1** the three `.env` values for the deploy | whoever releases | at the release | no (a local file) | edit them back |
| 10 | **R2, R3** the release, in `AGENTS.md`'s order (functions, then Hosting); no posting or Classroom connecting while it runs | the owner | outside class hours; between 19 December and 4 January (decision 66); **not while students have work waiting on the old address** | **yes** | the release report's rollback steps [AGENTS, "One command for a whole release"]; the old address keeps answering |
| 11 | **A1 to A6** the checks | the owner | straight after step 10 | the checks write a test post (A4) | nothing to undo |

## The steps

**Step 0. The date against the purge.** The checklist's rule: "A fresh start is planned. The owner expects to purge this semester's student records over the break, so the redirect ships with the break release. **If he does not purge, the release waits for the semester's last day**" [Address page, "Phase 2: built"]. Why: work waiting to be sent from the old address is sent only from that address [Address page, "What a person on the new address meets today"]. The purge has not started and is not approved to run [Decisions, 03:49 UTC entry on 2026-12-17]. So the release comes after the purge (owner-steps page, step 13).

**Step 1. The code.** The checklist's R2 and R3 cannot be released from `main` until the commit is on it. This is a merge on his yes by number, the "merge still to come" that the PR plan does not list. **It merges the day before its own release, and not before the first release is out** (step 10).

**Step 2. B1.** "Firebase console → Authentication → Settings → Authorized domains: add `app.mathmasterlearning.org` (it may already be there from phase 1)." *Test:* "open `https://app.mathmasterlearning.org`, sign in with Google, and reach Home. The current release still uses `authDomain` `mathmaster-aleks.firebaseapp.com`, so this proves the domain is authorized without depending on B2."

**Step 3. B2.** "Google Cloud console → APIs & Services → Credentials → OAuth 2.0 Client IDs → 'Web client (auto created by Google Service)': Authorized JavaScript origins: add `https://app.mathmasterlearning.org`. Authorized redirect URIs: add `https://app.mathmasterlearning.org/__/auth/handler`. Keep every existing `firebaseapp.com` and `web.app` entry. Save." *Test:* open `https://accounts.google.com/o/oauth2/v2/auth?client_id=<that Client ID>&redirect_uri=https://app.mathmasterlearning.org/__/auth/handler&response_type=code&scope=openid`; "Google's account chooser appears, which means the URI is accepted. 'Error 400: redirect_uri_mismatch' means it is not saved yet, or the change has not spread; wait 5 minutes and try again. Stop at the account chooser."

**Step 4. B3.** "Same page → API keys → the browser key (the one in `src/firebaseApp.js`): if 'Application restrictions' is 'Websites', add `https://app.mathmasterlearning.org/*`. If it says 'None', there is nothing to do." *Test:* "B1's sign-in on the new address, repeated after this change, still reaches Home."

**Step 5. B4.** "Same page → the OAuth client whose Client ID is the `GOOGLE_OAUTH_CLIENT_ID` secret (the Classroom connection; it may be the same client as B2): Authorized redirect URIs: add `https://app.mathmasterlearning.org/oauthCallback`. Keep `https://us-central1-mathmaster-aleks.cloudfunctions.net/oauthCallback`. Save." *Test:* the address from B2's test with this client's ID and `redirect_uri=https://app.mathmasterlearning.org/oauthCallback` shows the account chooser. "Stop there; the callback is not behind Hosting until the release."

**Step 6. B5.** "Google Cloud console → APIs & Services → OAuth consent screen (Branding): Authorized domains: add `mathmasterlearning.org`. Google first asks for the domain to be verified in Google Search Console, which is a DNS TXT record at the registrar. Application home page: `https://app.mathmasterlearning.org`." *Test:* "the consent-screen page lists `mathmasterlearning.org` with no warning, and Search Console shows the domain as verified."

**Step 7. B6.** *Decision 64's condition is met in the repository:* at the live commit `7a5d4732a` the three manifests are 1.2.6, 0.8.4 and 0.1.4, each lists the new address, and no code names the `.com` [first audit, 2026-12-17]. **B6 waits on nothing in the repository.** **A question for the owner: have you already republished the three extensions?** Only he can say. "Republish the three extensions (mathmaster 1.2.6, teams-sync 0.8.4, schoolstatus-messages 0.1.4) and wait for the store's approval." *Test:* each store listing shows the new version; on a teacher's Chrome, `chrome://extensions` shows it after an update; with MathMaster open at the new address, the MathMaster extension's panel finds the tab. Also "Find out who holds `mathmasterlearning.com`, and register it if it is free" [Address page, "The owner's steps", 2]. How long the store takes: **not written down yet.**

**Step 8. The district.** The break plan's P8: "DeSoto has whitelisted `app.mathmasterlearning.org`", "owner is asking" [Break plan, 12 December table]. What the district does and how the owner knows: **not written down yet.**

**Step 9. R1.** In `functions/.env.mathmaster-aleks`, "the deploy values": `APP_BASE_URL=https://app.mathmasterlearning.org`, `FUNCTIONS_BASE_URL=https://app.mathmasterlearning.org`, `GOOGLE_OAUTH_REDIRECT_URI=https://app.mathmasterlearning.org/oauthCallback` [Address page, R1]. "Only once B1–B6 are done."

**Step 10. R2 and R3: the release, in `AGENTS.md`'s order.** **Settled by the lead, 2026-12-17.** The checklist says "R2. Release Hosting first ... R3. Then release the functions". The release tool has no Hosting-first run: it deploys "indexes → functions ... → path-admin → rules → Hosting" [AGENTS, "One command for a whole release"]. Forcing Hosting first would take two runs (the first with `--only hosting`, a second run given the old commit with `--since`) and would give up the tool's check that the functions prove the commit before Hosting [first audit, 2026-12-17]. So the order is `AGENTS.md`'s, and the checklist's R2 and R3 are read in that order.
- **The cost of that order, named.** During the functions step, up to about 81 minutes by the demo page's figure (not measured), "Classroom posts made in between link to `/resolveLaunchToken` on the new address before its rewrite exists and open Home instead of the assignment, until Hosting is released; the links then work" [Address page, "What breaks if the order is wrong"], and connecting Classroom fails for teachers until Hosting lands. **So: no posting and no Classroom connecting during the release.** Outside class hours, in the break, after the purge.
- **Other dangers of a wrong order** [Address page, same table]: `authDomain` released before B2, "Google sign-in fails for everyone"; before B1, "`auth/unauthorized-domain` on the new address"; `GOOGLE_OAUTH_REDIRECT_URI` changed before B4 or before R2, "Connecting Classroom fails for teachers"; the redirect before teachers have the republished extensions, "Teams sync, attendance and family messages stop finding MathMaster".
- **A hard rule.** The phase 2 code (`db5de2a20`, spine only, 15 files, behind no switch) is the move itself: the release that carries it IS the move. Its pull request **merges the day before its own release and NOT before the first release is out** (the owner-steps page's step 9), or the first release carries the move by accident. Opening it and merging it are each the owner's yes by name [lead's ruling and first audit, 2026-12-17].
- **Teachers and students:** "everyone signs in once more on the new address; a teacher or student who does not expect this will think they were signed out by mistake, so it needs saying in advance" [Address page, "Phase 2", step 4]. The message and its wording: **not written down yet.**

**Step 11. A1 to A6.** [Address page, "AFTER the release"]:
- A1 Open `https://mathmaster-aleks.web.app/teacher` and land on `https://app.mathmasterlearning.org/teacher`.
- A2 Sign in with Google on the new address. The window says "to continue to app.mathmasterlearning.org", and you reach Home.
- A3 Connect Google Classroom as a teacher. The consent page shows the app's name with `mathmasterlearning.org`, and you return to the new address, connected.
- A4 Post a test assignment to a test course. In Classroom, the link reads `https://app.mathmasterlearning.org/resolveLaunchToken?token=…`; as a test student it opens that assignment. (This writes a test post in a test course.)
- A5 Open a link from a post made before the release. It lands on the same assignment on the new address.
- A6 Run a Teams sync from the extension. It finds the tab on the new address.
- "**Keep** every old entry (B2, B4, the old address, the function addresses) while the old address answers."

## What is not written down yet

1. How to remove each console addition in B1 to B5, and a way back for B6.
2. How long the store's approval takes.
3. What the district does for P8 and how the owner knows it is done.
4. The wording of the message to teachers and students that they will sign in once more.
5. The pull request for the phase 2 code (step 1): not in the PR plan; its merge is the day before the release.
6. The release date. Decision 66 says "over the break"; nothing sets a day.

## For the lead to settle

1. **Settled 2026-12-17:** the release order (step 10), the phase 2 merge timing (step 1 and step 10), and that decision 64's condition is met in the repository (step 7).
2. **Open:** whether the owner has already republished the extensions (a question to him, step 7).
3. **Open:** "The old advice" in the address page, "the current district keeps using the old address until phase 2": from the release on, the redirect moves every visitor, so teachers and students need telling before it (step 10).
