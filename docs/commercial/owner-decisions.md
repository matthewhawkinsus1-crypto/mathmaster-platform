# Decisions waiting on you

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Status: every numbered question is answered; none is open.** What remains is the hands-on list in "Still with you" and the go-aheads, which are not covered by any answer below (see "Go-aheads"). None of the answers approves a deploy or a write to production. The answers, each typed by the owner in a lead's session and checked in its record: questions 1 to 31, "accept all", 2026-12-10 14:15 UTC (recorded in the decision log, `docs/plans/2026-12-09-district-platform-decisions.md`, section 7); 34 and 36 (and one settings point, below), "Lets take you recommendation on all open questions", about 19:11 UTC; 35, 37, 38 and 39, "I accept all of your recommendations", about 22:31 UTC; 41, "I approve your recommendations", 23:09 UTC; 40, "yes to question 40 too", 23:12 UTC; 32 and 33, "yes to 32 and 33 too", 23:13 UTC; 42 to 45, "I approve all of your recommendations", 2026-12-11 01:40 UTC. 46 (Claude replaces OpenAI and Gemini) is the owner's own direction, 2026-12-11 02:18 UTC. 47 and 48, "I will accept your recommendations", 2026-12-11 04:39 UTC; 49, "I approve your recommendation", 05:33 UTC; 50 to 52, "I approve all of your recommendations", 12:29 UTC. Questions 32 to 52 and the go-aheads G3 to G8 were added after the first answer, each with the recommendation the owner answered. DRAFT: the legal points still go to counsel.
**What it is:** every question that is yours to answer, on one page. Each question now shows the answer you gave.

## Still with you

You accepted these on 2026-12-10, and they need your own hands. Nobody else can do them.

| | What | Question |
| --- | --- | --- |
| 1 | Name who may run a deletion (and the second person who reads the trial run). | 4 |
| 2 | Create the company account, the company's web address and the hardware key. | 13 |
| 3 | ~~Choose one contact email for privacy, security and accessibility.~~ Done 2026-12-16: `contact@mathmasterlearning.org`. | 16 |
| 4 | Look up which backups are switched on today (Google Cloud console, Firestore, "Disaster recovery"). | 17 |
| 5 | Look up where the database and the stored files are located (Firebase console). | 18 |
| 6 | Confirm both AI accounts are on paid terms that do not train on our content, and keep dated copies. When Claude replaces them (question 46), the same for the Anthropic account, including which retention arrangement it has. | 25, 46 |
| 7 | Start the conversations with ClassLink, Clever and Edlink. | 26 |
| 8 | Book the screen-reader reviewer and the person who signs the accessibility report. | 27 |
| 9 | A lawyer, for the documents, the agreement, the AI wording, Google's terms, insurance and staff checks, and the class-game names. | 20 to 24, 31 |
| 10 | (Also the browser design's question 6.) Look up one setting in the Firebase console: **Firestore Database → Data → the collection `platformFlags` → the document `assignmentReadScope` → the field `studentListScoped`.** Write down whether it says `true`, `false`, or is not there. | asked by the lead, 2026-12-10 |
| 11 | Before the weekly Path to Google Classroom fix is released: look up which teachers have automatic publishing turned ON (it can be someone else with console access). Those classes start receiving Classroom grades the Monday after the release. | 38 |
| 12 | Turn on GitHub's secret scanning and push protection: in the repository's **Settings → Code security** (older name "Code security and analysis"), enable **Secret scanning** and **Push protection**. Tell the lead when it is on, so the security answers can say so. | 32 |
| 13 | Not urgent: decide on a simple way for teachers to report a bad question to the administrator (it came up with question 44; nothing is built). | 44 |
| 14 | Before the three helpers that hide text for screen readers are changed (`.mm-visually-hidden`, `.mm-math-spoken`, `.tw-sr-only`): a person checks with a screen reader, because the change may make the page scroll when the reader moves to that text. Source: `docs/accessibility/2026-12-11-hidden-text-placement.md`, "Recommendation". | — |

**What item 10's answer means.** If it says `true`: students already see only their own class's assignments, and the district work needs nothing more here. If it says `false`, or the field or document is not there: any signed-in student can still list every assignment, so before the database starts checking districts, either the platform administrator switches it on (from inside MathMaster; the setting is changed by a server function only the administrator can use, `setAssignmentReadScope`, `functions/accountsFunctions.js:1493`), or the student's assignment list is changed to ask by district. Either way, nothing is changed by reading it.

**Also answered by the owner on 2026-12-10** (typed in the lead's session, checked in its record): "yes to both switches lane items" (16:42 UTC); "yes start both extra sessions", the two more work lanes (16:45 UTC); "yes add the high-contrast outline" on the new teacher view's "More" control (17:38 UTC).

**Also accepted at 19:11 UTC, from the lead's settings work:** while each district's settings move to their own place, teachers keep editing the bell schedule and the grading periods as today. (Source: `docs/plans/2026-12-10-district-settings-per-district-design.md`, "What stays the owner's". The copy and clean-up steps of the move are not approved by this and will be asked on their own.)

Still to answer: no numbered question. What remains is the hands-on list above (items 1 to 14) and the go-aheads below, each asked on its own when its work is ready. None of the answers so far approves a deploy or a write to production. Who the platform administrator account is stays with you (question 40 did not decide it).

## The conclusions first

- **Questions 1 to 31 are answered** (2026-12-10). No numbered question is open; 40, 32 and 33 were answered at about 23:13 UTC, and 42 to 45 on 2026-12-11 at about 01:40 UTC; 35, 37, 38 and 39 were answered at about 22:31 UTC and 41 at about 23:10 UTC; 34 and 36 were answered at 19:11 UTC; six go-aheads (G3 to G8) will come later, each on its own.
- **Three answers unlock the most:** whether the label that says which district a record belongs to may be switched on (question 11), whose account runs the platform (question 13), and whether backups are on and for how long (question 17).
- **Nothing has been written to the live system.** Your yes to questions 11 and 12 allows those two steps only; neither has been run. The steps the engineering work will ask for, in order, are in "Go-aheads" just below (G1 to G8); none is asked for today.
- **Nothing here should go to a district before a lawyer has read it** (questions 20 to 24, and 31).

## Go-aheads the engineering work will ask you for, in order

**Accepting the recommendations on the open questions did not approve any write to the live system: each go-ahead below, and each copy or clean-up step of the settings move, will be asked on its own when its step is ready.** G1 and G2 were accepted on 2026-12-10 (questions 11 and 12) and have not been run. G3 to G8 are not being asked for today. Nothing has been written to the live system. Each later one will come to you on its own, when the step before it has been done and checked. Each is a yes or no. "The lead recommends" is the engineering lead's view in the design documents.

**G1. Switch on the district label for new records.** (Also question 11.) **Accepted 2026-12-10, not yet run; after G2.** How it will be done: `docs/plans/2026-12-10-district-go-ahead-runbooks.md`.
- What it does: every new record gets a label saying which district it belongs to. Nobody sees a difference, and nothing reads the label yet.
- The lead recommends: yes, when asked. It is built and its checks are done; it is switched off today.
- If no: separating districts stops at tests.

**G2. Write the current district's own record.** (Also question 12.) **Accepted 2026-12-10, not yet run; before G1.** How it will be done: `docs/plans/2026-12-10-district-go-ahead-runbooks.md`.
- What it does: writes the one record that says what the current district has switched on.
- Order: you answered that this comes before G1.
- If no: the same as G1.

**G3. Label the older records, one collection at a time.**
- What it does: adds the district label to records made before G1. The tool is built (`scripts/backfill-district.mjs`, a dry run unless told otherwise) and never run. Smallest collections first, one a day at the start; the two largest (assignments and grades) outside class hours. Each run is reported and checked before the next.
- The lead recommends: yes to each run, after reading its report. A label can be removed again from the records a report lists, and nothing reads it until the server starts keeping districts apart.
- If no: those records stay unlabelled, and districts cannot be kept apart.

**G4. Switch on the district label on every sign-in.**
- What it does: each new sign-in carries the person's district. Nobody is signed out; nothing visible changes.
- Built and switched off today. The lead recommends: yes, when asked. Undo: switch it off; labels already given are then ignored.
- If no: the server and the database rules cannot check a person's district.

**G5. Run the one-time pass that labels existing accounts.**
- What it does: gives every existing account its district label once, a few accounts a second. Nothing visible changes. The tool is built (`scripts/backfill-district-claims.mjs`, a dry run unless told otherwise) and never run.
- The lead recommends: yes, after G4.
- If no: existing accounts get the label only at their next sign-in, and the later steps wait longer.

**G6. Put the district check into the database rules, switched off.**
- What it does: the rules learn the district check, but with the switch off they decide exactly as today.
- In the design this is the lead's step; like every release, it still goes through the coordinator and you.
- If no: G7 cannot happen.

**G7. Switch the database rules' district check on.**
- What it does: the database itself refuses any request for another district's records. **This is the only step that can lock someone out by mistake.** It would be done outside school hours, after rehearsals, and undone in seconds by the same switch.
- The lead recommends: yes, only after the labels have been complete for five school days and the rehearsals pass.
- If no: districts are kept apart by the server alone, not also by the database.

**G8. Create the key that seals teachers' Google Classroom permissions, and say go.**
- What it does: teachers' Classroom permissions would be stored sealed with a key kept in the secret store, instead of as plain fields. **The sealing is built and switched off (`SEAL_TEACHER_TOKENS = false`, `functions/lib/classroom.js:73`; AES-256-GCM with a key from the secret store, `functions/shared/tokenSealing.mjs`); the key does not exist yet; records already stored are re-sealed by `scripts/seal-teacher-tokens.mjs` (a dry run unless told otherwise), never run.**
- The lead recommends: yes, before the first security questionnaire is answered.
- If no: the permissions stay protected by Google's own encryption only, and the questionnaire says so.

---

## The five quickest

**1. In the Complex Plane Lab's dark theme, may the blue and purple readouts become a lighter shade?**
- Why: they are hard to read on the dark background. This is the only accessibility failure the automated check still finds.
- Recommended: yes. Only the dark theme changes; the arrows change to match.
- Yes: one small change. No: the accessibility report has to list this failure.
- Blocks: the accessibility report's last automated failure. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** yes, the lighter shades in the dark theme.

**2. Should a grade file sent to a district's gradebook ever include a student's name?**
- Why: a file with names is handier for a district with no gradebook, and does more harm if it is sent to the wrong person.
- Recommended: no, as today. The file carries the district's student number and the grade only.
- Yes: one setting for that district. No: nothing changes.
- Blocks: nothing. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** no, as today: student number and grade only.

**3. On My Math Path, may the list beside the mastery wheel count as the accessible version of the wheel's small buttons?**
- Why: the wheel's buttons are smaller than the accessibility guideline's minimum. The list beside it offers the same choices at full size.
- Recommended: yes. Nothing changes on screen.
- Yes: the accessibility report says so. No: the wheel is redesigned.
- Blocks: nothing. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** yes, the list counts as the accessible version.

**4. Who may run a deletion of a district's data?**
- Why: a deletion cannot be undone.
- Recommended: you, or one person you name, with a second person reading the trial run first. The tool records the name.
- Cost: none. It is a rule, not a build.
- Blocks: nothing today; it is needed before any district's contract ends. Needs: a name.
- **Answer (accepted by the owner, 2026-12-10):** you, or one person you name, with a second person reading the trial run. **Still with you:** name that person.

**5. How should a district receive its exported data?**
- Why: an export is every student's records in one folder.
- Recommended: an encrypted archive, uploaded to a place the district controls, with the password given by phone. Never by email.
- Cost: none beyond the export tool already being built.
- Blocks: nothing today; it is needed before the first export. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** an encrypted archive to a place the district controls, password by phone, never email.

---

## Yes or no today

**6. Should three teacher dialogs close when Escape is pressed?** (Response Inspector, the Library folder dialog, lesson review)
- Why: today they ignore Escape on purpose, so typed text is not lost. Keyboard users expect Escape to close a dialog.
- Recommended: Escape closes the dialog when nothing has been typed, and asks first when something has.
- Blocks: nothing. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** Escape closes when nothing is typed, and asks first when something is.

**7. Which accessibility report goes to buyers?** There are two: a draft from October and a newer one.
- Recommended: the newer draft becomes the buyer's document after a person has tested it with a screen reader (question 27). The October one is kept as its evidence.
- Blocks: nothing. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** the newer draft becomes the buyer's document after the screen-reader review; the October one stays as its evidence.

**8. Should a new district get the grade file export without asking for it?**
- Why: the decision log already counts a file export as included for every district.
- Recommended: yes, once the Grade Export screen takes its wording from the district's settings. Until then a new district's settings name the export by hand.
- Blocks: nothing. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** yes, once the Grade Export screen takes its wording from the district's settings.

**9. Should the deletion waiting period be 30 days?**
- Why: two numbers disagree today. The suggested promise is "deleted within 60 days of the contract ending", but the deletion tool waits 60 days before it may start. A deletion that cannot start before day 60 cannot finish by day 60, and backups take longer still.
- Recommended: a 30-day wait (time for the district to ask for anything back), delete on day 30, backups gone by day 60. The agreement would then say "deleted from live systems within 30 days, and from backups within 60".
- Cost: one number in the district's record; nothing is rebuilt either way. *For counsel:* the wording of the promise (question 21).
- Blocks: an honest deletion promise in any agreement. Needs: yes or no, then the lawyer reads the wording.
- **Answer (accepted by the owner, 2026-12-10):** yes: a 30-day wait, delete on day 30, backups gone by day 60. The tool's default is now 30 days (`functions/shared/districtRecord.mjs:64`). The wording of the promise is for counsel.

**10. Should the step that deletes students' sign-in accounts and stored files be built?**
- Why: without it, that part of a deletion is done by hand in the Google console, and the written confirmation sent to the district cannot vouch for it.
- Recommended: yes, before any district's contract can end. It is small: the export already lists every student, and the same list drives it.
- Blocks: a complete deletion. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** yes, build it before any district's contract can end. Since then: built (`scripts/purge-district-accounts.mjs`, a dry run unless told otherwise with several typed confirmations) and never run.

**11. May the label that says which district each new record belongs to be switched on in the live system?**
- Why: separating districts needs every record to carry its district, and so do the export and deletion tools once there is more than one district (with one district they can assume every record is that district's). This is the first step that writes that label in the live system. Its technical checks are done.
- Recommended by the lead: it is ready. It is a step that writes to the live system, so it waits for your go-ahead.
- No: keeping districts apart cannot go further than tests, and the export and deletion tools can serve only the current district.
- Blocks: the rest of the work to separate districts. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** yes, after question 12. **Not yet done.** It happens as its own reviewed change, through a runbook and the person coordinating changes, never by a work lane or the lead alone.

**12. May the current district's own record be written to the live system?**
- Why: it is the one record that says what the current district has switched on. It is written by a script that has been tested and has not yet run for real.
- Blocks: the same work as question 11. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** yes, before question 11. **Not yet done.** The same way: its own reviewed change, through a runbook and the coordinator.

**13. Should the platform's master account belong to the company instead of the current district?**
- Why: today the one account that can do everything belongs to the current district's Google Workspace. Its IT staff can reset or suspend it. With two districts, that would be a way from one customer's IT department into another customer's student records.
- Recommended: a company-owned account, protected by a hardware security key, before any second district signs. The current account becomes an ordinary admin of its own district.
- Cost: a small purchase (a web address the company owns, an account, a hardware key). The code change is one line.
- No: the platform keeps working for one district. No second district should start.
- Blocks: a second district. Needs: a small purchase, and only you can create the account.
- **Answer (accepted by the owner, 2026-12-10):** yes: a company-owned account with a hardware key before any second district signs. **Still with you:** create the account, the web address and the key.

**14. What start date may be promised to a second district?**
- Recommended: no date earlier than the day district separation is switched on and tested with a made-up second district. A district that must start sooner gets its own separate copy of the platform, and is moved in later.
- Why: until separation is switched on, one forgotten check could show one district's students to another. A separate copy cannot leak that way.
- Cost of a separate copy: a second installation to look after. Fine for one district, not for ten.
- Blocks: nothing in the build; it limits what a sales conversation may promise. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** no start date earlier than the day separation is switched on and tested; a separate copy of the platform is the bridge if one must start sooner.

**15. Who at the company may see a district's students?**
- Recommended: no one has standing access. To help a district, an administrator enters that one district; the entry is written to that district's own log, where its admin can see it, and the access ends by itself after a set time. A district that wants more can require its own admin to approve each entry.
- Why: privacy agreements let a vendor's staff touch student data only to provide the service, and expect a record of it.
- Stricter choice: approval every time, for every district. It is the same mechanism, and it slows help when a teacher is stuck mid-lesson.
- Blocks: what can be written in a district's agreement and in the staff-access policy. Needs: yes or no; the lawyer reads the policy with the others.
- **Answer (accepted by the owner, 2026-12-10):** no standing access; one district at a time, logged where the district can see it, ending by itself; a district may require approval each time.

**16. Which email address should districts write to about privacy, security and accessibility?**
- Why: every questionnaire, the accessibility report and the privacy notice need one. None exists today.
- Recommended: one address, read by you or someone you name.
- Blocks: publishing a privacy notice and the accessibility report. Needs: an address.
- **Answer (accepted by the owner, 2026-12-10):** one address, read by you or someone you name. **Chosen by the owner, 2026-12-16** (sent to the lead's session at 01:47 UTC): `contact@mathmasterlearning.org`, the company being MathMaster Learning LLC. Only this address is published; no person's own mailbox is.

**17. Are database backups switched on, and how long should they be kept?**
- Why: a backup still holds a deleted district's data, so a deletion promise needs a stated backup lifetime. Every questionnaire also asks about backups and disaster recovery. The repository cannot show what is switched on.
- First: look in the Google Cloud console (Firestore, "Disaster recovery") and write down what is on today.
- Recommended: daily backups kept 14 days, and point-in-time recovery switched on (it keeps 7 days); agreements then say "backups expire within 30 days". Also confirm the server logs are kept 30 days. (An earlier note in this lane suggested 30 days for backups; the deletion work's later and more detailed recommendation is 14.)
- Cost: a running storage charge. No document estimates it.
- Blocks: an honest deletion promise (question 9) and the backup answer on every questionnaire. Needs: a look in the console, a yes, and a small running cost.
- **Answer (accepted by the owner, 2026-12-10):** daily backups kept 14 days, point-in-time recovery on, "backups expire within 30 days" in agreements, server logs kept 30 days. **Still with you:** look up what is on today.

**18. Where are the database and the file storage located?**
- Why: every questionnaire asks, and the repository cannot say. The server code runs in Google's central United States region by default.
- Recommended: read it in the Firebase console and tell the lead.
- Blocks: the location answer on every questionnaire. Needs: a five-minute look.
- **Answer (accepted by the owner, 2026-12-10):** read it in the Firebase console and tell the lead. **Still with you:** look it up.

**19. What is included for every district, and what is a paid option?**
- Recommended: included for every district are the lessons, practice, My Math Path, secure tests, grading, Live Challenge, teacher tools, "Message a family" by email, sign-in with Google or with an ID and PIN, class lists kept by hand, and the discipline tracker. Each link to a district's own outside system is a paid option: gradebook sync and what depends on it, family texting through the district's messaging system, Google Classroom or another learning system, single sign-on and automatic rostering. Nothing is "for one district only"; anything one district pays to have built can be sold to the next.
- Why: links to outside systems are where the real cost per district is. Each has to be built, watched and fixed when the other company changes something.
- Cost: none in code. Every item is already a switch, so "included" or "paid" is just which switches a district has on.
- Blocks: setting a price (question 29). Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** yes, the split as recommended.

**32. Should GitHub's secret scanning and push protection be turned on for the repository?**
- Why: it warns when a password or key is written into the code, and blocks the push. A security questionnaire asks. It is a repository setting, not a program change.
- The lead recommends: yes.
- Blocks: one questionnaire answer. Needs: yes or no, and a few minutes in the repository's settings.
- **Answer (accepted by the owner, 2026-12-10, about 23:13 UTC (23:13:11), "yes to 32 and 33 too", sent from the phone app in the lead's session):** yes. It is a repository setting that only you, or someone you ask, can change; no work session changes repository settings. It is now item 12 under "Still with you". Until you say it is on, the security answers keep it as planned, not as switched on.

**34. May the server's dependency patches be prepared as a tested change?**
- Why: a nightly check of the program's outside software packages found published security advisories. Every fix for the server code is a small patch within the version range already allowed, a change to the lock file only. The fix for the web app would need a major upgrade of its Firebase library.
- The lead recommends: yes for the server patches, in this order: the gRPC library first, then the web-request libraries (body-parser, proxy-addr), then the rest. Not the web app's major upgrade for now.
- If yes: a tested change is prepared; it reaches the live system only through an ordinary release. If no: the advisories stay open, and the security questionnaire says so.
- Needs: yes or no. Source: `docs/security/dependency-advisories-2026-12-10.md`.
- **Answer (accepted by the owner, 2026-12-10, "take your recommendation on all open questions"):** yes, the server patches, in that order, as a tested change. **Done on the lead branch on 2026-12-10, in the lock files only** (for example `proxy-addr` 2.0.8, `@grpc/grpc-js` 1.14.7, `node-forge` 1.4.4 in `functions/package-lock.json` and `functions-path-admin/package-lock.json`): the server code now has no high or critical advisory. **Not yet live**: it reaches the live system only through an ordinary release. The web app's advisories remain, on purpose (they need a major Firebase upgrade).

**35. On a phone, may the "Student mastery" table move to its own row?**
- Why: on a phone the table is squeezed to nothing (2 pixels wide), so a teacher sees only one student's card, and a keyboard user's focus goes off the screen. It is not fixed yet because the fix changes what teachers see. Laptops are not affected.
- The lead recommends: decide when the accessibility lane has shown a before and after picture.
- If yes: the accessibility report can say this is supported. If no: the report keeps it as "partially supported".
- Needs: a look at two pictures, then yes or no. Source: accessibility lane status, item 3 (`src/TexasStandardsDashboard.jsx`).
- Earlier: still open at 19:11, because the before and after did not exist yet. The accessibility lane's before-and-after folder is now on the branch.
- **Answer (accepted by the owner, 2026-12-10, about 22:31 UTC, "I accept all of your recommendations", typed in the lead's session after the lead listed this recommendation):** yes: the table moves to its own row on a phone, applied exactly as shown in the before-and-after folder.

**36. When one student is in two math sections, which section gets the grade?**
- Decided provisionally by the lead: the student's main class's section, unless the assignment was given only to the other class. No such student exists today.
- Why it matters: a grade is kept once per student and assignment, so today the same grade would go to both sections in the gradebook.
- If you confirm: nothing changes today; it applies from the first district where it can happen. If not: say which section should get it, before that district starts.
- Needs: yes or no, before the first district with such a student. Source: `docs/plans/2026-12-10-memberships-as-records-design.md`, M2.
- **Answer (accepted by the owner, 2026-12-10, "take your recommendation on all open questions"):** the main class's section, unless the assignment was given only to the other class.

**37. May the browser module the district work needs add about 0.75 to 1.15 KB to the two Home screens' first load, once?**
- Why: your rule is that nothing more is added to the first load. Room was made for exactly one planned addition. This module is it: it lets the browser carry its district and lets each district's settings (time zone, passing score, the period and term words) move to the district's own place. The sign-in screen gains only a few bytes.
- The lead recommends: **yes.** It is the one planned spend, and the size check still passes with room to spare (about 3.9 KB of room on a student's Home today, about 8 KB on a teacher's). The sizes are estimates; a trial build measures them before anything ships.
- If yes: the browser work goes ahead in the order of the design. If no: the browser work waits, and the server work continues.
- Needs: yes or no. Source: `docs/plans/2026-12-10-browser-district-module-design.md`.
- **Answer (accepted by the owner, 2026-12-10, about 22:31 UTC, "I accept all of your recommendations", typed in the lead's session after the lead listed this recommendation):** yes, about 1 KB once on each Home page, inside the existing room. The baseline is not raised, and the work stops if the module comes out larger.


**38. May the weekly Path to Google Classroom sync be fixed?**
- Why: it has never worked in production (since its first day, 2026-09-03). A teacher can turn on automatic publishing and it shows ON, but for a class linked to Google Classroom the weekly job fails, writes only to the server log, and nothing reaches Classroom. The cause is not the district work. Fixing it switches the feature on for the first time.
- The lead recommended: yes, publishing from the coming week only (no missed weeks sent), and before the fix is released someone with console access looks up which teachers have it ON, because those classes start receiving Classroom grades the following Monday.
- Source: the lead's report to the owner, 2026-12-10; the export lane prepares the fix with a test.
- **Answer (accepted by the owner, 2026-12-10, about 22:31 UTC, "I accept all of your recommendations", typed in the lead's session after the lead listed this recommendation):** yes, from the coming week only, with the look-up first (see "Still with you", item 11). The release itself is a separate step: this answer approves no deploy and no write to production.

**39. May the other two prepared accessibility fixes be applied?** (The new teacher view at 200% text size; the red and green colours in the Complex Plane Lab.) The third prepared fix is question 35.
- The lead recommended: yes, exactly as shown in the accessibility lane's before-and-after folder.
- **Answer (accepted by the owner, 2026-12-10, about 22:31 UTC, "I accept all of your recommendations", typed in the lead's session after the lead listed this recommendation):** yes, as shown in the folder.

**40. Once the district checks are switched on, should the platform administrator account see only one district at a time through the browser?**
- In plain words: today the administrator account sees everything. When each district's records are walled off, the administrator would see only the district named on its own sign-in. Platform staff would reach another district on purpose, through the server, with a record kept of each time.
- The lead recommends: yes. It fits decision Q4 in the decision log (`docs/plans/2026-12-09-district-platform-decisions.md`): platform staff have no standing access to a district.
- If yes: nothing changes now; it applies when the district checks are switched on. If no: the administrator keeps a view across all districts, and the rules need an exception for it.
- Needs: yes or no, before the district checks are switched on. Source: `docs/plans/2026-12-10-browser-carries-district-design.md`, question 2; the lead's report of 2026-12-10.
- Not decided by "I accept all of your recommendations" (22:31 UTC); asked again on its own.
- **Answer (accepted by the owner, 2026-12-10, about 23:13 UTC (23:12:41), "yes to question 40 too", sent from the phone app in the lead's session):** yes. Once the district checks are on, the platform administrator account sees only the district on its own sign-in through the browser; platform staff enter another district deliberately, through the server, with a record kept of each time (decision Q4). This approves no deploy and no write to production, and switches no check on. **Who the platform administrator account is stays yours and is not decided by this.**


**41. May the sign-in page grow by 33 bytes for two pieces of the district module?**
- The two pieces: (1) the district carried on the sign-in session itself, 4 bytes on the sign-in page; (2) the browser's 17 references to the shared settings moved onto the district module, 29 bytes on the sign-in page and about 0.8 KB on each Home page, inside the limit. The sign-in page is about 136,800 bytes. Question 37 covered only the Home pages, so this needed its own answer.
- The lead recommended: yes to both, with the baseline not raised.
- Source: the lead's question to the owner at about 23:01 UTC on 2026-12-10, in the lead's session.
- **Answer (accepted by the owner, 2026-12-10, about 23:10 UTC (23:09:44), "I approve your recommendations", typed in the lead's session after this question):** yes to both. The sign-in page may grow by about 33 bytes (the lead set a stop at 40); the Home pages stay within the limit already set; the baseline is not raised. This answer approves no deploy and no write to production.


**42. Should every teacher keep seeing the district's full class list?**
- What it shows: each class's name, period, course, status and teacher's email. No student data and no join codes.
- The lead recommended: leave it visible to every teacher of the district, and before a second district exists limit it to the caller's own district (already on the enforcement work list).
- **Answer (accepted by the owner, 2026-12-11, about 01:40 UTC (01:40:18), "I approve all of your recommendations", sent from the phone app in the lead's session after the lead's message of 01:35 UTC with these four recommendations):** yes, as recommended. This approves no deploy and no write to production.

**43. Who may set a practice test for a student?**
- Why: today any teacher can, by a hand-made request, set a timed practice test for a student they do not teach; a record lands in that student's evidence, and that adult can hold the results.
- The lead recommended: only the student's own staff: the assigned teacher, a teacher authorised for that student, the teacher of record of the student's class, and the administrator. A counsellor or testing coordinator who is not the student's teacher would be refused until the roles work gives them a role; meanwhile they use the administrator account or are added as an authorised teacher.
- **Answer (accepted by the owner, 2026-12-11, about 01:40 UTC (01:40:18), "I approve all of your recommendations", sent from the phone app in the lead's session after the lead's message of 01:35 UTC with these four recommendations):** yes, only the student's own staff. This approves no deploy and no write to production.

**44. Who may withdraw a question from the shared question bank?**
- Why: one call removes a question for every student in every course, no screen uses it, and today it records only the time, not who did it.
- The lead recommended: the administrator only, with a record of who did it; when a withdrawal would leave a skill short, the system says so and asks for confirmation. Once districts are separate, this belongs to the platform administrator, not a district's.
- **Answer (accepted by the owner, 2026-12-11, about 01:40 UTC (01:40:18), "I approve all of your recommendations", sent from the phone app in the lead's session after the lead's message of 01:35 UTC with these four recommendations):** yes, as recommended. This approves no deploy and no write to production.

**45. May the lead open a draft pull request to main once the remaining items land?**
- The lead recommended: yes, as a draft with a plain description and release notes. The lead does not merge it and does not deploy; both stay yours. The release notes must say: the database rules are part of the release; the look-up of which teachers have automatic Classroom publishing turned ON comes first ("Still with you", item 11); the merge is a squash.
- **Answer (accepted by the owner, 2026-12-11, about 01:40 UTC (01:40:18), "I approve all of your recommendations", sent from the phone app in the lead's session after the lead's message of 01:35 UTC with these four recommendations):** yes. **The timing of the merge and the release is yours** (the lead suggests outside school hours). This approves no merge, no deploy and no write to production.
- **Done, 2026-12-11:** the lead opened **draft pull request #777** to main at 04:33 UTC (checked on GitHub: a draft, open, not merged). Nothing was deployed. Whether the lead watches the pull request's checks and comments as they happen was asked at first as a question, not a recommendation, and was not decided then; it is decided later, as question 52. On 2026-12-11 at about 12:29 UTC the pull request was marked "Ready for review" (question 51; checked on GitHub: open, not a draft, not merged, its description opening "DO NOT MERGE without the owner").


**46. Which AI provider does the platform use?**
- **Decided by the owner, 2026-12-11, at about 02:18 UTC** (a message the owner approved and sent to this lane from another of the owner's sessions): MathMaster is replacing OpenAI and Gemini with Claude, from Anthropic, for the platform's API and direct integrations. OpenAI's Codex still reviews code on GitHub; it sees only the code.
- What it means today: **nothing is switched yet.** The code still calls OpenAI and Gemini, and the paperwork says so, with Claude as the planned replacement (`subprocessors-and-data-flows.md` section 3). This approves no deploy and no write to production.
- Follows from it: the agreement's list of AI services (question 22) names Anthropic once the change ships; the account check of question 25 covers the Anthropic account ("Still with you", item 6).


**47. May the sign-in page's blue panel get four colour values changed, so its text meets the contrast standard?**
- What changes: four colour values in the sign-in page's styles. Everyone sees it at sign-in on a wide screen. The first load is no larger.
- Source: the accessibility lane's student review page of 2026-12-11, item 1; the lead recommended yes.
- **Answer (accepted by the owner, 2026-12-11, about 04:39 UTC (04:39:09), "I will accept your recommendations", sent from the phone app in the lead's session after the lead recommended yes to both):** yes, the prepared change exactly as reviewed. This approves no deploy and no write to production.

**48. May an engineer list which graphs truly have a number overlapped by a line, before anything is changed?**
- What it is: for each question type, whether a number is really covered by a line, one picture each, with the smallest fix. Nothing visible changes; any fix comes back to you as a before and after.
- Source: the accessibility lane's student review page of 2026-12-11, item 2; the lead recommended yes.
- **Answer (accepted by the owner, 2026-12-11, about 04:39 UTC (04:39:09), "I will accept your recommendations", sent from the phone app in the lead's session after the lead recommended yes to both):** yes, the listing only. This approves no deploy and no write to production.


**49. May eight server functions check who is asking before they load the requested assignment?**
- Why: eight functions (six that repair an assignment's content, two that preview a test) load the assignment named in the request before checking who is asking, even for someone not signed in. Their different refusals let an outsider tell whether an assignment id exists, and for two of them something about its state. Nothing is written and nothing else is exposed. Source: the rules lane's measurement, `docs/plans/2026-12-11-touched-before-refusing.md` (on `claude/lane-rules-matrix`; 716 refused calls measured, 24 of them, in these eight functions, read the assignment first).
- The fix: one line at the top of each, so the teacher check runs first. Nobody who can use these functions today sees any difference; a refused caller always gets "not signed in" or "not permitted". The one thing to know: anything outside the app that calls them signed out or as a student and relies on the old "not found" answer would see a different refusal; none is known.
- The lead recommended: yes.
- **Answer (accepted by the owner, 2026-12-11, about 05:33 UTC (05:33:10), "I approve your recommendation", sent from the phone app in the lead's session after the owner asked for the recommendation at 05:32):** yes. This approves no deploy and no write to production.


**50. May the graph numbers stop being drawn under curves and axes?**
- What's wrong today: on graphs, curves and axes are painted over the numbers along the axes, so a student can see a "4" or a "0" with a line through it.
- What changes: **A**, in 14 question types the numbers are drawn on top of the curves, with a thin edge so the curve stops about 3 pixels short of a number (without it the number fails the contrast standard); **B and C**, in 9 older question types the "0" moves a few pixels into the corner where the axes cross; and **the phone fix**, the same treatment for the plotted line in three question types (Multiple answers, the older Graphing question, Graph story). The accessibility lane compared 45 graphs before and after, on laptop and phone: every line, point, shading and click target stays in place. The phone fix is not built yet and gets the same before-and-after proof first.
- The lead recommended: yes to all.
- **Answer (accepted by the owner, 2026-12-11, about 12:29 UTC (12:28:59), "I approve all of your recommendations", sent from the phone app in the lead's session after the owner asked "What are your recommendations" at 12:27 and the lead recommended yes to each of questions 50 to 52):** yes to A (with the edge), B, C and the phone fix. This approves no deploy and no write to production.

**51. May pull request #777 be marked "Ready for review", so the browser test suites run?**
- Why: while it is a draft, the browser tests (a student and a teacher clicking through the real screens, theme readability, the work view) are skipped. Marking it ready merges nothing and deploys nothing, and it can go back to draft with one click. Its description opens with "DO NOT MERGE without the owner".
- The lead recommended: yes.
- **Answer (accepted by the owner, 2026-12-11, about 12:29 UTC (12:28:59), "I approve all of your recommendations", sent from the phone app in the lead's session after the owner asked "What are your recommendations" at 12:27 and the lead recommended yes to each of questions 50 to 52):** yes. This approves no merge, no deploy and no write to production. Merging stays yours (question 45).

**52. May the lead watch pull request #777?**
- What it means: GitHub tells the lead when a check fails or someone comments. The lead fixes test failures on the branch under the usual gates, and brings anything else to you.
- The lead recommended: yes.
- **Answer (accepted by the owner, 2026-12-11, about 12:29 UTC (12:28:59), "I approve all of your recommendations", sent from the phone app in the lead's session after the owner asked "What are your recommendations" at 12:27 and the lead recommended yes to each of questions 50 to 52):** yes. This approves no merge, no deploy and no write to production.

**53. How do people, and AI agents, reach a district?** (ten decisions on one page: `docs/plans/2026-12-11-staff-and-agent-entry-design.md`, section 5)
- In short: three shelves. District health with no names, open to staff and agents without entering. A district's records: a named person only, inside a logged, time-limited entry that is read-only unless it said beforehand it would change things. Named staff need the owner's yes for each entry, unless the district gives its own. Break-glass only for the company hardware-key account, with limits. The platform account can never be a teacher anywhere. Agents never open a district's records; tickets that leave a district are fixed forms. The paperwork names the AI provider as processing support mail, and a district may opt out of AI on its mail. Google's data-access audit logs go on for the database and the console owner role is held to one account. A new district starts with a person reading its mail.
- The lead recommended: yes to each of the ten.
- **Answer (accepted by the owner, 2026-12-11, 12:53 UTC, "Let's accept the recommendations", relayed to the lead from another of the owner's chats with the owner's Allow):** all ten as written. Nothing is built by this answer; decision 9 (the audit logs and the console role) the owner is doing by hand. This approves no deploy and no write to production. Recorded here by the lead.

**54. May a design-only session start on "a way for teachers to report a bad question"?**
- What it means: a page with options, a recommendation and costs. Nothing built. Whether the feature is for every district, district-only or paid stays the owner's to decide from that page.
- The lead recommended: yes.
- **Answer (accepted by the owner, 2026-12-11, about 13:19 UTC, "yes start the report a bad question design too", in the lead's session):** yes. Recorded here by the lead.

**55. May the phone graph fix apply to all six older graph question types?**
- What it means: on a phone, the older graph questions are sized to the screen. The fix was built for three types and reaches three more that share the same drawing code. Students on phones would see those six fit the screen; nothing changes on a laptop.
- The lead recommended: yes, all six.
- **Answer (accepted by the owner, 2026-12-11, 21:23 UTC, "Yes, all six", relayed to the lead from another of the owner's chats with the owner's Allow):** yes. This does not settle the person's look at Graph and scenario match or the screen-reader check; both stay open. It approves no merge to main and no deploy.

**56. Report a bad question: decisions 1, 5, 6, 7 and 9** (`docs/plans/2026-12-11-report-a-bad-question-design.md`, the decisions list)
- The lead recommended: yes to each as written on that page. (Decisions 2, 3, 4, 8, 10 and 11 are engineering choices the lead made.)
- **Answer (accepted by the owner, 2026-12-11, 21:49 UTC, "Yes to all 9 of these, as you recommended", relayed with the owner's Allow):** all five as written. Nothing is built by this answer.

**57. The pilot results report: the recommendations, decision 16 among them** (`docs/plans/2026-12-11-pilot-results-report-design.md`)
- The lead recommended: yes to each as written on that page.
- **Answer (accepted by the owner, 2026-12-11, 21:49 UTC, same message):** accepted as the lead put them. How it is built is left to the lead. Whether new server functions may be added for it is still open (asked separately).

**58. Three My Path changes** (`docs/plans/2026-12-11-my-path-journey.md`)
- What they are: (a) Path work counts on the TEKS dashboard and in exports; (b) active time is recorded for My Path; (c) a closed week is graded as it stood when it was published.
- The lead recommended: yes to each.
- **Answer (accepted by the owner, 2026-12-11, 21:49 UTC, same message):** yes to all three. Each is built behind what is already there and changes nothing a student or teacher sees until it is released. **Still open:** the two My Path grading rules (a student who never opened My Path; a goal changed mid-week). The owner's message says these are not answered by it.

**59. Faults fixed in weekly Path to Classroom and My Path before any student has used them** (the lead's, reported to the owner; `docs/plans/2026-12-11-my-path-journey.md`, F3, F6, F9, F11, F12)
- What changed: a grade a teacher typed in Google Classroom before MathMaster's first write is never overwritten (F12); a re-run no longer writes every grade again when the Classroom post is not out of 100 points (F3); a class whose week starts on Sunday is published and has a history (F9; no screen sets a Sunday start today); a log label names the question just answered (F11). None changes what anyone sees today: the owner's students have not used My Path, and publishing runs only where weekly Path to Classroom is switched on for a class.
- **Awaits the owner's yes (asked 2026-12-11, 23:10 UTC):** F6 adds a sentence a student sees in their My Path history when a teacher changes a published grade in Classroom: "Sent to Google Classroom, then changed by your teacher there. Your grade is the one in Google Classroom." Wording students see is the owner's.

**60. What happens to a student's records when the student is permanently deleted?** (`docs/plans/2026-12-11-student-deletion-trace.md` and the data map's "When one student is deleted")
- The lead recommended three groups: delete the student's own work; scrub the student from shared documents; keep contact, discipline and audit records unless the district asks.
- **Answer (accepted by the owner, 2026-12-12, 01:22 UTC, relayed with the owner's Allow):** yes, with one addition the owner approved: the kept records are also deleted when the district asks or when its contract ends, as Texas student data privacy agreements usually expect. How it is built was left to the lead.
- Built by the lead's decisions: in shared records that show a count or a rank, the student becomes "A deleted student" with no id, name, district number or grade, so every number a teacher has seen stays true; the deletion receipt is random (the earlier receipt could be recomputed from a student's id); a queued TEAMS notice naming the student is cancelled; "Download again" of a past grade export leaves the student's line out. **Open with the owner:** whether a permanent deletion has ever been run in production (older receipts would be traceable), and the backup retention behind the sentence a district is told.

**61. `mathmasterlearning.com` is not the owner's**
- **Answer (the owner, 2026-12-12, 00:56 UTC, relayed with the owner's Allow, "Only .org is mine"):** what to do with the `.com` entries was left to the lead. Removed from the three extensions and the outbound-services list; a standing test allows only owned addresses. While the extensions listed it, a page at that address would have been treated as MathMaster by all three (it could receive gradebook rows read from TEAMS and have grade columns or family texts sent as the teacher). **The owner's steps:** republish the three extensions (1.2.6, 0.8.4, 0.1.4); check who holds that `.com` and register it if free.

**62. The live teacher demo**
- **Answer (the owner, 2026-12-12, 00:56 UTC, relayed with the owner's Allow):** the demo is to be its own district, built on district separation, not a separate project; it waits until separation is complete, and how it is designed then is the lead's. The old Demo tab stays until its replacement exists.

**63. Classroom push queue: two overlapping runs could push a grade twice or delete a queued retry** (the lead's fix, reported to the owner 2026-12-12)
- Found by the audit lane and reproduced on `main`: the every-minute job read its queue before taking a 55-second lease that a run could outlast. Fixed as a plain fix, not behind a switch: the lease is taken first and outlasts a run, and an entry is deleted only if it is the version that run read. Also under this number: a class's checkpoint state is written together with its queue entries, and one refused record no longer stops a district's whole pass.

**64. The owner's answers of 2026-12-12, 13:06 UTC** (relayed with the owner's Allow)
- **A new pull request to `main` for the work after #777: yes, and merge it once its checks pass.** Opened as #778.
- **The two lines a student sees in the My Path weekly history are approved as written:** "Sent to Google Classroom, then changed by your teacher there. Your grade is the one in Google Classroom." (decision 59, F6) and "N finished after this week was graded" (decision 58, A).
- **Backups:** point-in-time recovery is on with 7-day retention (since 2026-12-11); scheduled backups are off. So a district can be told that backup copies of a deleted student's data are gone within 7 days.
- **The extensions** (1.2.6, 0.8.4, 0.1.4) are republished by the owner once the `.com` removal is released; the owner adds `app.mathmasterlearning.org` to the sign-in service's allowed domains.
- **Asked of the lead, answered in the lead's chat:** a one-line pick for the two My Path grading rules, the pilot joiner rule and new server functions; whether a student was ever permanently deleted; what student data the platform holds; a demo teacher sign-in with made-up classes by 2026-12-17.

**65. My Path: the class's weekly goal is fixed when the week starts, and a student who joins mid-week starts counting the next week** (decided 2026-12-12, 13:28 and 13:39 UTC, relayed with the owner's Allow)
- A student who never opened My Path counts as 0 sessions. A goal changed mid-week, and a student who joins mid-week, count from the next week; a pilot student counts from the week their account was created.
- **Shown to the owner on 2026-12-12, 21:35 UTC, his yes to the wording awaited:** the student's line "You joined this class during this week, so this week is not graded." and the teacher's line "Joined this class this week: not graded until next week."
- To make that true the owner approved one new server function, `recordWeeklyPathClassWeekGoals`, a record of when a student joined their class (`classJoinedAt`, written only by the server when an account is created or a student is moved), the rules change that keeps a browser from writing it, and two new lines a student can see. Condition: the final wording of any new line a student sees is shown to him when it is ready.
- New server functions from here on are added one named list at a time, each list shown to the owner first.

**66. The platform's address becomes `app.mathmasterlearning.org`, in the same Firebase project** (decided 2026-12-12, 13:52 and 17:11 UTC)
- Over the winter break: the new address is the main one, Google sign-in points at it, the server writes new links to it, the extensions are republished, and the old address keeps working. No new project. The forward from the old address (about 300 bytes on the first page) is accepted under the first-load rule.
- The owner's own steps (the console settings, the district's whitelist, the lawyer's question about the back-end name) are in `docs/plans/2026-12-12-platform-address.md`. The code is held off `main` until his "before" steps are done.

**67. The pilot report's three server functions and its deletion hook: yes, with two conditions** (decided 2026-12-12, 13:36 UTC)
- `createPilot`, `storePilotWeeks`, `getPilotReport` and the hook that removes a deleted student from a pilot's member list. Built only after the audit lane's attack on the report comes back clean, and released on their own, not mixed into another batch.
- State on 2026-12-12, 19:15 UTC: the fourth attack found the printing rule sound and three faults (a class that stops printing was counted as students leaving; a false "fewer than 5" label; a deletion could be undone by a week being stored at the same moment). The lead also decided that a class-week that does not print stores no counts at all. A fifth pass follows the fixes; nothing is built before it.
- State on 2026-12-13, 02:20 UTC: the fifth pass found the fixes sound but incomplete; the sixth pass (on `ad8350a99`) was clean. The condition is met and the lane is building the three functions and the hook as one change that contains nothing else, behind the district's pilot-report feature (off as shipped). Decided by the lead along the way: leavers are counted against anyone ever in the pilot; the small-class count is stored as it prints; with no stated audience the report is the pilot-wide one. **Left to the owner:** who besides the root administrator may see the class-by-class report (root administrator only until he says); whether a student deleted between two weeks should count as having left (today not counted, and the report's notes say so).

- **Who sees the class-by-class report (each class with its teacher's name): only the root administrator, for now** (the owner, 2026-12-13, 20:20 UTC, relayed with his Allow). No district administrator and no teacher sees that version during the pilots. This is how the three functions are built (`functions/pilotReportFunctions.js`: the class-by-class version and naming classes are the root administrator's; a teacher gets only their own classes; anyone else is refused), so nothing changes in code. **A class that moves to a new teacher mid-pilot: kept as built** (the owner, 2026-12-13, 20:39 UTC): the new teacher sees the class's earlier weeks, since they are now responsible for those students.

**68. The fresh start over the winter break** (decided 2026-12-12, 13:44, 13:49 and 17:11 UTC; the plan is `docs/plans/2026-12-12-fresh-start-break-plan.md`)
- The fall's student records are backed up and purged, and district separation is finished on an empty platform. Losing the fall's My Path and mastery history is accepted.
- The purge also removes contact logs, family messages and discipline incidents (further than decision 60, knowingly). The managed export is kept until 2027-06-30, then deleted by the owner.
- The four creation-stamp triggers are approved.
- **The production purge happens only on the owner's explicit yes at the time, after he has seen the dry-run counts.** Nothing above is that yes.

**69. TEKS & Mastery: fix the Student Matrix and Item Analysis for today's assignments, on the dashboard only** (decided 2026-12-12, 17:11 UTC)
- Both views read a list of questions that today's assignments no longer carry, so they come up empty. The fix reads the questions where they are now. Its own change. It does not alter mastery profiles or what My Path chooses.
- Left for a later decision: whether assignment work should count toward mastery and My Path (a half page is being written).

**70. The demo for the video** (decided 2026-12-12, 13:33 and 17:11 UTC)
- A made-up school inside the platform, with made-up names (approved), reachable by a demo sign-in that can open no real class, teacher or student. Link ready by 2026-12-28. After separation the demo becomes its own district (decision 62).
- Film what the product does today. The teacher's view of a flagged one-side move on the balance board is not built for the video.

**71. No file of student PINs, ever** (decided 2026-12-13, 20:16 UTC, relayed with the owner's Allow; his answer to the roster import's question)
- No list of every student's PIN may exist as a file, an email or a shared-drive item: it can be forwarded and never goes away. Teachers handle PINs for their own classes inside the app and reset them. A district administrator may reset any student's PIN in their district but gets no download.
- How it fits today's code (the lead, from `functions/accountsFunctions.js` and `functions/lib/auth.js`): nobody can see a student's PIN at all. A student chooses their own at first sign-in with their class code; it is stored only as a salted hash; a teacher's reset makes the student choose a new one. So the roster import makes no PIN and writes no file (`docs/plans/2026-12-13-roster-import-design.md`, row 6). Not built: the district administrator's reset, which waits for that role to exist.

**72. The demo district** (the owner, 2026-12-13, 19:54 UTC, relayed with his Allow)
- The Cloud Shell demo school is for the promotional video. Separately, a demo district on the real platform: for testing, live demos and training; real teachers make training accounts there as teachers and as students; Live Challenge must work there; it counts as the first or second district; nothing built for the video should be built twice. How and when is the lead's call; no merge, release or production change is approved by it.
- The lead's plan, sent to the owner: one seed for both; a seeder through the server's own creation functions (the roster import's first piece); opened to outside people only after the two-district rules are enforced and the district is required at sign-in (target: the week of 2026-01-26, the plan's slot for a second district). Design: `docs/plans/2026-12-13-demo-district-design.md` (being written). The owner's to decide when it is ready: who may have training accounts, the district's name, any new server function.

**73. First sign-in day: nothing on paper; a screen the teacher projects** (the owner, 2026-12-13, 20:32 UTC, relayed with his Allow)
- No printable class sign-in sheet. For the first sign-in day the teacher projects a screen to the board. It shows which students have created a PIN and signed in, so students can see it and the teacher can spot who is having trouble; its instructions tell teachers and students that easy PINs like 1234 or 0000 are not allowed and will be rejected. How the screen works is the lead's to decide.
- What exists today (the lead, from the code): easy PINs are already refused by the server ("That PIN is too easy to guess. Pick a different one.", `functions/lib/auth.js`); a teacher can already see, on their own Sign-in Access screen, which of their students has a PIN and reset one (`listSignInAccess`: `hasPasscode`, `resetRequired`; corrected 20:36 UTC, the lead had first said no such view existed). What does not exist: a stored time of a student's sign-in, and a version fit to project (no student ids). The projected screen is a new, visible feature: designed first, its wording shown to the owner, built behind a switch.
- The lead's first constraint on the design: a projected screen shows names and status only, never student ids together with the class code, because id + class code is exactly what sets a first PIN.

**74. Modelling labs give full marks for model accuracy: fix publishing, leave recorded grades** (found 2026-12-13; decided 2026-12-14, 20:26 UTC, relayed with the owner's Allow)
- The owner's decision: "yes to all three. (a) Fix publishing so the model's right answer is kept privately on the server. (b) Leave every recorded grade as it is, with no automatic lowering or regrade. (c) Send me the exact clicks for the three read-only Firebase console counts; I'll decide about telling teachers after I see them." Whether teachers are told stays his, after the counts. The fix is being built on the rules lane, audited, and shown to him before it goes to main.
- Since the change of 2026-08-29 that stopped a lab's answer being readable by students, a published modelling lab loses its scoring targets, and the grader treats "no target" as full marks. Measured with the real compile and the real grader: target 5, answer 0, model accuracy 100 as published and 0 as authored. Before that date the grading was right but the answer could be read by students; it has never been both private and graded.
- By default model accuracy is half of a lab's score: a wrong model with complete writing scores 100 and "mastered" instead of 50 and not. Labs authored without a target are not affected. No lesson shipped in the repository contains a modelling lab; they come only from teachers' own files.
- The targets of labs published since then were never stored, so nothing can regrade old work automatically.
- The lead's recommendation: fix publishing so the target is kept privately on the server (no new server function), leave already-graded work as it is, never lower a recorded grade automatically, and decide on telling teachers once the console counts show the size. Design, counts to read and options: `docs/plans/2026-12-13-modeling-lab-evaluation-lost.md`.
- An earlier report that a duplicated lab assignment is refused for students was wrong and is withdrawn.

**75. The student experience is the priority right after the multi-district work** (the owner, 2026-12-13, 22:46 UTC, relayed with his Allow)
- What he asked for: on a laptop the student view uses the full screen, laid out like the new teacher view; information is reorganised so a student does not scroll and scroll to find an assignment; "Graded" shows the grades on that assignment including each section's; recovery and the other grade-related items sit concisely under Grades; newer information is laid out properly (which assignments are open on a late pass; the projected grade from the TEAMS read, or Skyward as it is built); old and new pieces work together; and it feels light and responsive without losing the saving and security that were added.
- No code change, pull request or deploy for this now. Anything built or released goes to the owner first. How to solve it is the lead's.
- Late pass slowness he saw (about 20 seconds to load, about 20 more to apply), from the code, not measured in production: the check and the apply are two separate, rarely used server functions with no warm instance, and each one loads the whole server codebase on a cold start. There is no per-assignment loop and no outside call. The check also runs inside a read-write transaction on the student's grade record, and the closed-assignment path checks twice. To confirm: compare start-up time with run time for `checkLatePassUse` and `useLatePass` in the Cloud Run logs.
- The owner's answers (2026-12-13, relayed 2026-12-14 01:57 UTC with his Allow): the design pictures can start now, and the design is the lead's; nothing is built or released until he has approved the pictures. Nothing is kept warm and no cost work is done for the late pass now: he will do a broader speed pass across many functions later ("I do not mind paying more but we will need to be strategic"). What he finds worst: the whole student side does not use the whole screen or offer a full-screen option, including while working questions; Grades and Assignments do much the same thing; Grades should load faster and show more per screen; each assignment box is far too large; students should have several pathways to assignments, sections and grades; the back / up-a-level control sits in different places on different screens.
- Started 2026-12-14: a design lane (pictures and an inventory only, documents under `docs/`, branch `claude/lane-student-view-design`).
- The pictures were sent to the owner on 2026-12-14 (ten screens, laptop and phone, each beside today's; design `docs/plans/2026-12-14-student-view-design.md` on `claude/lane-student-view-design`). His answers (2026-12-14, 12:17 UTC, relayed with his Allow): "Go with all 8": grade numbers on Home with "Hide grade" kept; the projected grade on Home, labelled "Projected · TEAMS"; no section scores while a teacher holds feedback (today's release rule exactly); the words "Raise my grade", "Can reopen", "Report card (TEAMS)", "Late Passes"; full screen only when the student presses it, remembered on that device; on phones Rewards and Tests behind "More"; show the pictures to two or three teachers before any build; Grades stays a table with a column per section. These stand for laptops and Chromebooks.
- Phones, his words: "I want to make sure we do not force this on mobile. If this makes sense on chromebooks and laptops and not mobile we need to make mobile have its own redesign." The design lane is drawing a phone design in its own right; those pictures go back to him. The build still waits until after the district work, behind a switch that is off; nothing beyond what he approved is built or released without coming to him.
- The phone design was sent to the owner on 2026-12-14 (twelve screens at 360 and 430 wide, each beside today's and the first attempt; `docs/design/student-view-2026-12/phone/`). His answer (2026-12-14, 12:53 UTC, relayed with his Allow): "Go with all 4": on phones Grades has All, Raise my grade and Report card across the top, with Late Passes and Missing one level down; the "Warm-Up open" bar on the phone's Home only; no separate "Do this next" card on the phone's Home; the iPhone "add to Home Screen" tip as part of the build, behind the same switch. Both designs (laptop and Chromebook; phone) are now approved as designs. Nothing is built: the build waits until after the district work, behind a switch that is off, and nothing beyond what he approved is built or released without coming to him. Still his to do: show the pictures to two or three teachers before the build.
- The lead's plan outline: (1) measure first, on the demo school and from production timings the owner reads; (2) one design for the student laptop layout, shown as pictures before any build; (3) Grades as the single place for per-assignment and per-section grades, recovery, late-pass-open work and the projected grade; (4) a speed budget per student action, with the late pass first. Each step is shown to the owner before it is built.

**Standing yes to OPEN pull requests B through L** (the owner, typed in the lead's session, 2026-12-14): asked "May I open, but never merge, each verified pull request from B through L as it passes?", he answered "Yes, open each one as it passes". What it covers: opening each of the plan's pull requests B to L (`docs/plans/2026-12-14-spine-to-main-pull-requests.md`) against `main` once its slice has passed alone on `main` and the audit has verified it, including pushing the one branch each pull request needs. What it does not cover: any merge (each is asked for, singly or in a batch), any deploy, any rules deploy (his alone), pull requests M onward, or anything outside the plan.

**Slice O and the class-joined rules slice may be opened as pull requests; #795 and #796 were opened.** On 2026-12-16, about 13:55 UTC, the owner granted, in the lead's session, permission for the one command that opens them, and for nothing else. #795 is slice O (decision 69: TEKS & Mastery fills from today's lessons; `claude/pr-o-decision-69` at a418ed5af). #796 is the class-joined rules slice (decision 65, rules; `claude/pr-p-rules-class-joined` at 6a5f28b01); it changes the deployed rules file and takes effect only when the owner deploys the rules. Each was gated on `main` ae250b639 on an identical tree and has the audit's take. Opening only: not merged, nothing deployed. Still waiting for his own yes to open: the rehearsal's CI wiring, J (and its one function), the purge tool's refusal (D1), the rehearsal's section 6 (S6), M, the teacher sign-in fix (A2).

**#796 merged; #795 to be merged when its checks are green.** On 2026-12-16, about 14:17 UTC, the owner said, in the lead's session, "Merge 795 and 796", in answer to the lead's question whether to merge each once every check is green, with no deploy. #796 (the class-joined rules slice) had every check green and no review finding and was merged at 14:32 UTC (`main` 4ed887360). Nothing is deployed: the rules change takes effect only when the owner deploys the rules. #795 (slice O) is merged only when all of its checks are green on a418ed5af; a trial merge of it with the new `main` is clean (ledger and lint pass). His yes covers these two merges only. #795 had all 71 of its checks green and no review finding and was merged at 15:31 UTC (`main` bb371248e); nothing is deployed.

**The rehearsal's CI wiring may be opened; #797 was opened.** On 2026-12-16, about 15:35 UTC, the owner said, in the lead's session, "Open test wiring PR". #797 is tests and CI only (`claude/pr-r-ci-rehearsal` at ab5a886b1: the lane's cut on `main` 9865dcece, tree 94bb1e08 reproduced, merged with `main` bb371248e): GitHub's emulator job runs the two-district rehearsal and its cap goes from 30 to 45 minutes; the coverage test reads `.rehearsal.mjs` files too. Checked by the lead on the merged tree: lint, ledger, 455 workflow-reading tests, the rehearsal 27 of 27; the audit's take stands. Opening only: not merged, nothing deployed; the merge needs his own yes.

**#797 merged.** On 2026-12-16, about 16:32 UTC, the owner said, in the lead's session, "Merge 797 when green". All 87 of its checks were green on ab5a886b1, the new two-district rehearsal step among them, with no review finding; it was merged at 17:14 UTC (`main` 88f2b6c1a). Tests and CI only; nothing is deployed. GitHub's emulator job took 30.3 minutes on that run, over the old 30-minute cap the slice raised to 45. No pull request is open.

**The owner's yes to merge #808 and #809, when green, at the lead's timing.** On 2026-12-17, about 15:43 UTC, with both pull requests open and their checks running, the owner wrote: "Merge 808 and 809 when green and you find optimal". **How the lead reads it:** a yes by number to merge each of #808 (pasted-list rostering, switch off) and #809 (the calculator drivers' focus wait, tests only) into `main`, on his two conditions: every check green on the head being merged (a red check gets one re-run at most, then a real fix, and a changed head is checked again), and the lead choosing the moment. These two only: no deploy, no switch, no other slice. Each merge is recorded here when done.
**The browser-test fix opened as #809 on the owner's words.** On 2026-12-17, about 15:39 UTC, after the lead asked "Do you want me to open the browser-test fix as a pull request against `main`?", the owner wrote: "Open test fix". Opened at 15:40 UTC: `claude/pr-calculator-drivers-focus-wait`, head d22ece48b, one commit on `main` 62d65bd54 from `FLAKE.patch` (sha256 d4a3c7b7…), tree 1f8240273; tests only, four files. Audit: TAKE, then CONFIRMED on the re-cut (row 84ec0336a). Lead on that head: lint 0, ledger 0, 135 of 135. **Not a yes to merge #809,** which is asked by number. Nothing was deployed and nothing written to production.
**The pasted-list screen opened as #808 on the owner's yes.** On 2026-12-17 at 15:23 UTC, under his "Open the pasted-list screen when the audit clears it and it is most optimal" (13:55 UTC, below), the lead opened #808. **His condition met:** the second audit read the first cut (TAKE WITH CHANGES: five mutations its tests did not catch) and then CONFIRMED the re-cut, `P.patch` sha256 ffe795d8…, one commit on `main` 62d65bd54, tree ba085f739 (12 mutations all red; all 446 first-load entries byte-identical with hashes blanked); its whole-suite run on that tree was still going and is added to its row. **Lead on the head opened** (`claude/pr-p-pasted-list-rostering`, d21770b68, the same tree): lint 0, ledger 0, the slice's tests 53 of 53, build 0, function list identical. Lane: platform 21,265 run, 0 failed. **Not a yes to merge #808,** which is asked by number; `PASTED_LIST_ROSTERING` ships off. Known limit told to him: `createStudentAccount` on `main` checks a taken ID by a read and then a batch write with no transaction; closing that is a server change brought to him separately.
**#806 merged on the owner's yes.** On 2026-12-17 at 14:35 UTC, under his "Merge 806 and 807 when green and you find optimal", the lead merged #806 (the Live Challenge join fix; head 6844f0385): 72 checks passed, 10 skipped for their areas, none failed, no re-run, clean. Merge commit 62d65bd54; `main`'s tree is 198cd0029. Its checks ran on the head as built on `main` 95d3880e8; #807 had merged in between and shares no file with it (the diff of this merge against `main` before it is the slice's own files only); `main`'s own run on the result is the check of the two together. No server function, rules file or index changed. No pull request is open. Nothing was deployed and nothing written to production.
**#807 merged on the owner's yes.** On 2026-12-17 at 14:16 UTC, under his "Merge 806 and 807 when green and you find optimal" (the entry below), the lead merged #807 (option A slice A1; head 987e3e32f): 51 checks passed, 12 skipped for their areas, none failed, no re-run, clean. Merge commit 120151091; `main`'s tree is 00b2d052c, the tree the lead built and the audit reproduced. `ROLE_SWITCHES.issueRoleClaims` ships off; the function list is unchanged. #806 was still running its checks and is merged when green. Nothing was deployed and nothing written to production.
**The owner's yes to open the pasted-list screen as a pull request, once the audit clears it, at the lead's timing.** On 2026-12-17, about 13:55 UTC, after the lead reported slice P built (`P.patch`, sha256 63b15b02…, commit e23ce50c5, tree 5ad91a089, on `main` 95d3880e8) and sent to the second audit, the owner wrote: "Open the pasted-list screen when the audit clears it and it is most optimal". **How the lead reads it:** a yes to open that one slice as a pull request against `main`, on his two conditions: the audit's verdict is TAKE or CONFIRMED on the exact head opened (and the lead's own checks are green on it), and the lead chooses the moment. **Not a yes to merge it,** which is asked by number, nor to turn its switch on. The screen: root administrator only, behind `PASTED_LIST_ROSTERING` (off as shipped), no server function, rules or index changed.
**More work started on the owner's words; what that does and does not cover.** On 2026-12-17, about 13:28 UTC, the owner wrote: "are we being he most productive as we can right safely? If not lets get more work running." **What the lead started, all on lane branches:** a second audit lane (`claude/lane-audit-two`) for the restroom pass steps, the pasted-list screen and the demo people writer; the cause of the three browser-test failures of 17 December (root cause first, no skipped or loosened test); and the build of the demo people writer as an operator script, to the design the audit took (demo district only, guards W1, W2 and 12, no mode that writes into the first district, no undo of its own). **The lead's reading, since "build the people writer" was an open question of his:** building it on a branch is lane work under his standing latitude and these words; it is not his yes to run it against production, to open it as a pull request or to merge it, each of which is asked by name. **Path 3's training step** (from 28 December, inside the first district) is to be done with the product's own existing functions by the administrator and removed with the existing student purge for that class; those training people will appear in the administrator's roster, counts and audit log, and a runbook says so. Nothing was deployed and nothing written to production.
**The owner's yes to merge #806 and #807, when green, at the lead's timing.** On 2026-12-17, about 13:27 UTC, with both pull requests open and their checks running, the owner wrote: "Merge 806 and 807 when green and you find optimal". **How the lead reads it:** a yes by number to merge each of #806 (the Live Challenge join fix) and #807 (option A slice A1, switch off) into `main`, on two conditions of his own: every check green on the head being merged (a red check gets one re-run at most, then a real fix, and a changed head is checked again), and the lead choosing the moment. It covers these two pull requests only: not slice R, not any deploy, rules deploy or switch. Each merge is recorded here when done.
**The join fix and slice A1 opened as #806 and #807 on the owner's words; he reports what is live in production.** On 2026-12-17, about 13:21 UTC, after the lead asked "Do you want me to open the join fix and slice A1 as pull requests against `main`?", the owner wrote: "Open the join fix and A1   7a5d4732a (Release 12, PR #778) is live. I just checked both parts of production directly: - Website (Hosting): serving 7a5d4732a017, built Dec 12 at 22:51 UTC, with no uncommitted changes in the build. - Server functions: report the same commit, 7a5d4732a017." **#806** (the Live Challenge join fix): `claude/pr-live-challenge-join-retry`, head 6844f0385 = slice commit b5198ca19 (audit TAKE) plus a clean merge of `main` 95d3880e8 (tree 85e144765); lead on the merged tree: lint 0, ledger 0, 174 of 174, build 0. **#807** (option A, slice A1, `ROLE_SWITCHES.issueRoleClaims` off): `claude/pr-a1-role-claims`, head 987e3e32f = slice commit 143c2d19a (audit CONFIRMED; twelve checks green on a separate machine) plus a merge of `main` 95d3880e8 with one conflict in the switch table, all rows kept (tree 00b2d052c; audit CONFIRMED the merge, row 6c44d0b8c); lead: lint 0, ledger 0, build 0, function list identical, 156 of 156. Both opened at 13:23 UTC. **Not a yes to merge either:** each is asked by number. **What is live, on his word:** 7a5d4732a (#778) for Hosting and functions; `main` is 103 commits ahead of it (#779 to #805), none deployed. The open question this answers a part of (does the live browser build make a write the rules on `main` now refuse) is given to the rules-matrix lane as a read-only study. Nothing was deployed and nothing written to production.
**The restroom pass design is approved by the owner; the build may start on the lane's branch.** On 2026-12-17, about 13:16 UTC, after the lead sent him the design (`docs/plans/2026-12-16-restroom-pass-district-design.md` at 3dd2c687 on `claude/lane-restroom-pass`; audit CONFIRMED, row fc5e91d92) and asked "Do you approve the restroom pass design, with its recommended defaults, so the lane may start building?", the owner wrote: "Approve restroom design". **What this is a yes to:** the design at that head with section 13's recommended defaults; its eight new kinds of record, each stamped with its district at first write and written by no browser; the named list of fifteen new server functions (thirteen for the first build: `restroomPassState`, `requestRestroomPass`, `leaveRestroomPassLine`, `markRestroomPassBack`, `listMyRestroomPasses`, `decideRestroomPass`, `saveRestroomPassClassPolicy`, `setRestroomPassStudentStatus`, `listClassRestroomPasses`, `tidyRestroomPasses`, `listSchoolRestroomPasses`, `shareRestroomPassClass`, `getRestroomPassDistrictCounts`; two later, each on its own condition: `sendHallPassRecords`, `loadStudentRestroomEvidence`); the changes to `permanentlyDeleteStudent`, `combineStudentAccounts` and `setTeacherAccess` (the last by the roles lane); the operator script `scripts/set-district-restroom-pass.mjs`; five switch levels, all off as shipped. **Told to him before his yes:** the pass cannot be on anywhere until stamping is on and no district can be assumed for a sign-in, each his own later yes; the school and district administrator pages wait for the option A roles work, which brings its own new function (`listDistrictSchools`) shown to him separately; once the eight rules blocks are on `main` the next release of anything carries them, and they grant nothing while no pass record exists. **Not a yes to:** any pull request, merge, deploy or rules deploy; turning on any switch; any function beyond the fifteen named. His five conditions for this lane stand. Nothing was deployed and nothing written to production.
**#805 merged on the owner's words; his general words on the other waiting items, and how the lead reads them.** On 2026-12-17, about 12:22 UTC, after the lead asked "Do you want me to merge pull request 805 into `main`?", the owner wrote: "Merge 805. Go with your recommendations for other waiting for me tasks. Still waiting on you: Which demo path: 1, 2 or 3. Whether to build the pasted-list re-rostering screen. Which commit is live in production today. The restroom pass design review." **#805** (slice N, the browser carries its district; head 35eb069a8): 73 checks passed, 10 skipped for their areas, none failed, clean; merged at 12:23 UTC (merge commit 95d3880e8; `main`'s tree is 309a6b3d0, the tree the lead checked before opening it). Both of its switches ship off. **Still true and told to him before his yes:** the first release after this merge creates two composite indexes in production (assignments: class list and district; student assignment overrides: class and district). **How the lead reads "go with your recommendations"** (the handoff page's rule: a general acceptance is not a yes to a merge, and a pull request, deploy, rules deploy or production write each need his own yes for that one thing): (1) **Demo path: Path 3**, the lead's recommendation (training inside the first district from 28 December; the separate demo district about Monday 25 January). This is a planning choice he can change; it is not a yes to the purge, to any release, or to the rules promotion. (2) **The pasted-list re-rostering screen is to be built**, on a lane's branch, calling the existing `createStudentAccount`, no new server function; opening it as a pull request is asked by name later. (3) **Which commit is live** is a fact only production can give; no recommendation can stand in for it, so it stays open and the lead will give him the one step that reads it. (4) **The restroom pass design** stays his to approve: "No code until I approve it" is his own condition, and general words do not lift it; the lead has the audit lane read the design and brings him a recommendation to say yes or no to by name. (5) **Not covered, and asked by name:** opening the Live Challenge join fix and opening slice A1 as pull requests. Nothing was deployed and nothing written to production.
**#804 merged and slice N opened as #805, on the owner's words.** On 2026-12-17, about 05:16 UTC, after the lead asked "Merge pull request 804 into `main`?" and "Open slice N as a pull request against `main`?", the owner wrote: "merge 804 and open N". **#804** (the rush driver fix, head ee348774f): 87 checks passed, 3 skipped for their areas, none failed, no re-run, clean; merged at 05:17 UTC (merge commit a35d81551; `main`'s tree is a82b717b0, the tree the lane, the audit and the lead each reproduced). **Slice N:** the lead rebuilt the audited commit (a5778a582, tree 2793da8b7, on dc69e97c5), merged the new `main` a35d81551 into it (tree 309a6b3d0), ran lint 0, the switch ledger 0, the slice's test files with #804's test 139 of 139 and a build 0, pushed `claude/pr-n-browser-carries-district` (head 35eb069a8) and opened #805 at 05:17 UTC. **Not a yes to merge #805:** that is asked by number. **Told to the owner before his yes:** the first release after N merges creates two composite indexes in production (assignments: class list and district; student assignment overrides: class and district); both switches ship off. Nothing was deployed and nothing written to production.

**Option A is chosen for the real second district.** On 2026-12-17, about 04:02 UTC, after the lead recommended A and asked "Do you choose option A?", the owner wrote: "I choose option A." **What A is** (the district-admin build plan, `docs/plans/2026-12-17-district-admin-build-plan.md` on `claude/lane-roles-district-admins`, head 037d27de9, section 6): the second district signs in first (the plan's date: the week of 26 January, with no slack); staff entering a district through the app (step 3, server functions F1 to F5) is built after, in February; until then support for that district is by ticket and operator script from the company account. Built before the second district: steps 1 and 2, slice R, step 5's browser change, and two operator scripts (appoint a district's first administrator; turn a district's two messaging switches), each with a dry run and a receipt. **No new server function before the second district.** **What this is not:** not a yes to any pull request, merge, deploy, rules deploy or production write; each slice is asked by number, and any new server function is shown to him as a named list before it is built. **What it asks of him** (from the plan): the company account and its hardware key by about 12 January; the rules deploy at January step 6; his go-ahead for step 5; naming the second district's first administrator. **What it costs, as told to him:** slower support there for its first weeks; his own `ai` and `reset` tabs and `diagnosePathSkill` unavailable from step 5 until step 3; a week's slip anywhere moves the district into early February. The lead told the roles lane to begin.

**The purge is to be planned, not run; the browser test fix may be opened; #804 was opened.** On 2026-12-17, about 03:49 UTC, answering the lead's questions, the owner wrote: "The purge has not started and has not been approved to actually run but to be programmed and planned around.  You can open the browser test fix. For the real second district which choice is your recommendation when weighing the two options out of A and B ?" **What this settles:** (1) **The production purge has not started and is not approved to run.** It is to be built and planned around; running it is a separate yes of his, for that one thing. The earlier entry's open question is closed with this. (2) **His yes to open the rush (browser test) fix as a pull request.** The lead pushed `claude/pr-rush-driver-refused-calls` (one commit, ee348774f, tree a82b717b0, on `main` dc69e97c5; five files, tests and one workflow step, no product code) and opened #804 at 03:50 UTC. Not a yes to merge it: that is asked by number. (3) **A or B is a question to the lead, not a choice made.** The lead's answer is A; the choice stays his.

**The owner wants the test and demo district up before January; nothing is decided yet.** On 2026-12-17, after #802 and #803 merged, the owner wrote: "We are attempting to get everything up earlier so we are attempting to get the test/demo district up asap. We are trying to do so before January now the plans have shifted that's why we started the purge so what is the timeline for this scenario and would it be safe to do so?" **This is a question and a statement of aim, not a yes to anything:** no pull request, merge, deploy, rules deploy or production write follows from it. **What the lead did on its own leave:** started a lane (`claude/lane-demo-district-early`) to write the compressed order as a plan, and had the audit lane read it. **What came back so far:** the lane's first plan (a separate demo district: six releases, two rules deploys, the flag tool, about eight owner-days; earliest 28 December, realistic 2 January); the audit's verdict "SAFE WITH THESE CHANGES", with 28 December judged not realistic and 5 January a risk in the first school week; and the audit's finding that a demo kept inside the first district needs no new tool, switch or deploy. **The lead's recommendation to the owner, not yet answered:** demo inside the first district now; the switches that cannot lock anyone out over the break; `claimRequired`, `scopeJobWalks`, `knownDistrictsFromRecords` and a separate demo district after the first school week (the week of 12 January). The lane is rewriting its page as three paths with a date for each. **Still open, and the owner's alone:** which path; the demo district's id, name, domain and seats; who signs in to it; whether a proposed tool that writes demo people is built (design only, at the audit); and **how far the production purge has gone** — "we started the purge" is the only word on it, no yes for a production purge run is recorded on this page, and the lead has asked. **One mistake on that lane, told to the owner:** its commit 53bf1e49a ends with a co-author line naming a model, on the lane's own branch; it cannot be removed without rewriting history, so that branch will never be merged into the working branch — its pages will be copied in a fresh commit.

**#802 and #803 merged, on the owner's leave to the lead to judge whether and when.** On 2026-12-17, about 02:11 UTC, the lead asked: "Do you want me to merge pull requests 802 and 803 into `main`, or only one of them?" The owner answered: "you can merge is the merge is the most beneficial move. Also you can strategically choose the timing of the merge." **How the lead read it, and its limit:** an answer to a question that named #802 and #803, so it is his yes to those two merges, with the choice of whether and when left to the lead. It is not a standing permission: every later pull request is asked for by number as before. **Why the lead merged both at once:** both were green (11 checks passed, 14 skipped for their areas, none failed, no re-run, no review finding) and clean; M on `main` lets slice N be cut on `main` itself; the integration lane had only just started its merge round, so one `main` for it now is cheaper than another round later; `main`'s own run was green. #802 (S6, head 7c1a9b1b0) merged at 02:17 UTC (an earlier version of this entry said about 02:13; GitHub's time is 02:17) (merge commit 883f57fd6; tree bd02ee388, the tree the lead ran in full). Before #803, the lead merged the new `main` into M locally (no file changed on both sides; tree 1ce6264aa) and ran lint 0, the switch ledger 0, the 34 tests of the draft-rules and coverage files, and the two-district rehearsal 28 of 28; no integration suite reads the draft rules file. #803 (M, head 66512170a) merged at 02:19 UTC (merge commit dc69e97c5; `main`'s tree is 1ce6264aa, the tree just checked). Nothing was deployed, the rules in force are unchanged, the flag tool was not run, nothing was written to production.

**#803 (M) was opened.** On 2026-12-17, about 01:50 UTC, on the owner's "Open M" of 2026-12-16: `claude/pr-m-two-district-rules-draft` at 66512170a, the rules lane's re-cut (patch sha256 be58a68e…, commit a821f6e2c, tree 405bb24e3 on `main` 88f2b6c1a) merged with `main` 119759fe8 (tree 7527dd301). **What M holds, said exactly** (the lead's question to the owner called it "the rules test tables", which is too narrow): the two-district rules as a draft file (`firestore.rules.district-draft`, deployed by nothing), the flag tool an operator runs by hand later (`scripts/set-district-rules-flag.mjs`), their tests, and three documents. `firestore.rules`, the rules in force, is not touched; no app code, no server function. Checks on the merged tree, run for the lead by a gate-runner session whose tree fingerprint the lead compared with its own: lint 0 errors, the switch ledger 0, the rules tests 369 passed and 0 failed, the platform suite 21,168 passed and 0 failed, both builds 0, the functions manifest identical to `main` (268). Its merge needs the owner's own yes; the draft takes effect only at the owner's own rules release (January step 6).

**#802 (S6) was opened; the lead's checks may run on separate machines; new lanes.** On 2026-12-17, about 01:45 UTC, #802 was opened on the owner's "Open D1 and S6" of 2026-12-16 (`claude/pr-s6-rehearsal-section-6` at 7c1a9b1b0: the rehearsal lane's cut on `main` ae250b639, patch sha256 9ff89933…, tree 9f228dcec reproduced, applied without one line of its commit message (a session link), merged with `main` 119759fe8, tree bd02ee388). It adds one section to the two-district rehearsal, a test only. Before opening, the lead ran on the merged tree: lint 0, the switch ledger 0, the two-district rehearsal 28 of 28, the student purge rehearsal 29 of 29, the student deletion rehearsal 46 of 46, the platform suite 21,156 passed and 0 failed. Its merge needs the owner's own yes. **Separate check machines.** At about 01:00 UTC the owner asked "are we maximizing our time and being as productive as possible? What else can we open in parallel to get the multi district control and separation launched?" The lead answered that its own check runs, one after another on one machine, were the slow point, that it had started two separate sessions that each build the exact tree the lead names and run the lead's checks (the lead compares the tree's fingerprint with its own before acting), and that it reads those as "the lead's own checks" on the handoff page. At about 01:20 UTC the owner wrote: "What is your recommendation? If you feel having another check will be beneficial let's do it. Also anything else you can start after that." **What those words cover:** the lead's checks run by sessions it directs, and more lanes. They are not a yes to any pull request, merge or deploy. Lanes started on them: `claude/lane-slice-n` (cuts slice N for `main`), `claude/lane-roles-district-admins` (the build plan for district administrators; design and plan, with a named function list for the owner), `claude/lane-owner-steps-page` (one page of the steps only the owner can take), and `claude/lane-rush-driver-root-cause` (the cause of the Graph Feature Rush job's failures).

**#801 merged.** On 2026-12-17, about 00:33 UTC, the owner answered the lead's question "Do you want me to merge pull request 801 into `main`?" with "Merge 801". #801 (the CI-reading slice, head 7c304010c) had 11 checks passed, 14 skipped for its areas, none failed, no re-run, no review finding, and merged cleanly; `main`'s own run on 9d03545cc had gone green on its one re-run before the merge. Merged at 00:34 UTC (merge commit 119759fe8; `main`'s tree is e6e121588, the tree the lead checked). Nothing was deployed and nothing was written to production. **What those words cover:** that merge only.

**The CI-reading slice may be opened; #801 was opened.** On 2026-12-16, about 23:35 UTC, the owner answered the lead's question "May I open the pull request for the switches lane's slice (the CI-reading test)?" with "Open the CI-reading slice". #801 (`claude/pr-ci-reading-coverage` at 7c304010c) is the switches lane's `slice-patches/CI-reading.patch` (sha256 bf279e8c…, tree 626b90a8e reproduced on `main` c0801f902; the audit's TAKE), applied without one line of its commit message (a session link; the files are identical), merged with `main` 9d03545cc (tree e6e121588). It changes one test and its helper: the coverage test counts an emulator suite as run only when a workflow step can run it, not when its name appears in a comment or in a step whose `if` is false. Before opening, the lead ran on the merged tree: lint 0, the switch ledger 0, and the 426 tests in the files that read the workflows or the helper, all passed; not the full platform suite, which the lane ran on c0801f902 (21,157 passed, 0 failed) and GitHub runs on the pull request. **What those words cover:** opening #801. Not its merge, no deploy.

**The restroom pass: a lane is to be started, and four decisions are made.** On 2026-12-16, shortly after 22:45 UTC, the owner wrote in the lead's session: "Start a new lane for the restroom pass. Begin from the open design-only pull request #775 and read it first. This lane produces a design first, then a build behind a switch that is off." **Conditions, in his words, "not negotiable":** "Every pass record carries its district from its first write, through the existing district writer. Nothing is retrofitted later." "It sits behind a switch that is off. Nothing changes for the current district." "Nothing is added to the first load; its screens load only when opened." "Any new server function is shown to me as a named list before it is built. Rules changes take effect only when I deploy the rules." "No pull request, merge or deploy without my own yes for that one thing." **Decisions, in his words:** (1) "It is a core feature, switchable per district and per school. Not a paid tier for now; build it so that can change with a setting." (2) "Visibility: a teacher sees their own class's passes; school administrators see their school; district administrators see counts and patterns without student names by default; a student sees their own; families see nothing for now." He adds: "A teacher shouldn't see what happened in another teacher's class unless an administrator shares it." (3) "Retention: the current school year, then deleted, as a per-district setting." (4) "Other hall pass systems: later. For now give each pass a neutral record (who, from, to, start, end, approver, status) and send it through the existing connector layer, one-way out." Two-way "only when a real district asks for a specific product." **For the layout:** "The design must be settled before the UI redesign so the redesign reserves space for it: a 'who is out right now' strip for teachers and a timer screen for students. Check the design fits Chromebooks and laptops, and give mobile its own layout." **First deliverable:** "a design document with screen pictures and the list of records, for my review. No code until I approve it." **How these sit with #775's eight questions:** decision (2) answers its question 7 and widens it (school administrators see their school; district administrators see counts), and decision (3) answers its question 8 and makes the period a district setting. Its questions 1 to 6 (emergencies, the line, the nudge, the weekly limit, pausing, pattern evidence) are not answered by these words; the lane's design keeps #775's recommended defaults for them and lists them again for the owner. The lane is `claude/lane-restroom-pass`, started by the lead the same hour; #775 itself stays open and untouched.

**D1 and S6 may be opened; #800 was opened and merged; M may be opened.** On 2026-12-16, after 21:30 UTC, the owner wrote in the lead's session "Open D1 and S6", in answer to the lead's question whether to open both slices as pull requests against `main` (open only). #800 is slice D1 (`claude/pr-d1-purge-current-district` at ba0f2a038: the cut's tree 20b4c3fbf reproduced from its patch, sha256 c17045cc…, merged with `main` c0801f902, tree 411fc6698): the student purge works from the student's current district. Before opening, the lead ran on that tree: lint 0, the switch ledger 0, the platform suite 21,157 passed and 0 failed, the tools tests 2,000 and 0, the student purge rehearsal 29 of 29, the student deletion rehearsal 46 of 46. On GitHub: 11 checks passed, 14 skipped for its areas, none failed, no re-run, no review finding. At about 22:43 UTC the owner answered the lead's question "Do you want me to merge pull request 800 into `main`?" with "Merge 800", and it was merged at 22:44 UTC (merge commit 9d03545cc; `main`'s tree is 411fc6698, the tree the lead ran). Nothing was deployed and nothing was written to production. S6 is not open yet at this writing: its checks were still running, and it will be combined with the new `main` and checked again first. At about 22:16 UTC the owner answered "May I open the pull request for slice M (the rules test tables)?" with "Open M"; M (the rules lane's re-cut, sha256 be58a68e…, the audit's TAKE in its status file) is not open yet either, for the same reason. **What those words cover:** opening D1, S6 and M, and merging #800. Not the merge of S6 or M, not the switches lane's CI-reading slice (asked separately), no deploy.

**#798 and #799 merged.** On 2026-12-16, about 20:39 UTC, the owner said, in the lead's session, "Merge 798 and 799", in answer to the lead's question whether to merge both now that both were green, with no deploy. #798 (slice J) had all of its checks green on c1c013899 (18 passed, 12 skipped for its areas) with no review finding, and was merged at 20:39 UTC (`main` f1804bbb2). #799 (slice A2) had one job fail once on f8e1da493 (the Graph Feature Rush browser driver, scenario two-player-grand-prix: a 400 from a Live Challenge callable on one phone); the driver never reaches A2's changed path, the scenario passed 3 of 3 replays on the same tree, and the job passed on its one re-run (51 passed, 12 skipped). Before merging it the lead combined it with the new `main` (tree 0c77c63c4, the tree `main` now holds) and ran lint, the ledger, the functions manifest (268, identical), both slices' tests, the two-district rehearsal (27 of 27) and record-district (13 of 13). #799 was merged at 20:42 UTC (`main` c0801f902). Nothing is deployed: J's function and A2's fix take effect at the owner's next functions deploy, and J then costs one invocation per new ask-teacher question. His yes covers these two merges only.

**J and A2 may be opened; #798 and #799 were opened.** On 2026-12-16, about 18:00 UTC, the owner answered the lead's question "May I open slices J and A2 as pull requests against main (open only, no merge, no deploy)?" with "Open J and A2", and at about 18:25 UTC wrote "If you recommend opening J and A2 lets do it." #798 is slice J (`claude/pr-j-ask-teacher-stamp` at c1c013899: the export lane's cut on `main` 9865dcece, commit 10b8a53e9 and tree f6a6a11da reproduced, merged with `main` 88f2b6c1a): one new function, `stampCreatedAskTeacherQuestion`, which returns at once while `requestDistrictFromAccount` or `stampNewWrites` is off (both off as shipped); once deployed it costs one invocation per new ask-teacher question. #799 is slice A2 (`claude/pr-a2-staff-record-stamp` at f8e1da493: the report lane's cut on `main` 9865dcece, tree 42929fc93 reproduced, merged with `main` 88f2b6c1a): sign-in no longer stamps a staff record from a district decided by its absence; no new function, and nothing changes with the switches as shipped. Checked by the lead on each merged tree: lint, ledger, the whole platform suite (21,152, none failing), both builds, the functions manifest (J one added; A2 identical) and the emulator suites each touches; the audit's take stands for both; the two merge cleanly with each other. Opening only: not merged, nothing deployed; each merge needs his own yes. Ready for his yes to open, with the audit's take of 19:17 UTC: D1 and S6 (either order). Still waiting: M (being re-cut), KG24 (for review only).

**The lead may start and direct lanes, and choose their models.** On 2026-12-16, in the lead's session, the owner wrote that the lead has "permission to open up lanes" and to "use other models and efforts as you see fit" (about 17:55 UTC), that "you do not [need] to seek approval from me on everything ... only ask me if it is absolutely necessary ... you have been granted wide latitude" (about 18:10 UTC), and, the earlier lanes being out of usage until Saturday, "you are to create these new lanes. and monitor them ... pick up exactly where they left off" (about 18:55 UTC). The lead reads this as covering engineering choices, lanes, designs and work on the lane and spine branches. It does not read it as a yes to any merge into `main`, deploy, rules deploy or write to production: each of those is still asked for by number, as this page's earlier entries say a general acceptance is not such a yes.

**Pull requests #791 and #792 were merged into `main`** on 2026-12-16, at 12:26 and 12:27 UTC, on the owner's words typed in the lead's session: "I take your recommendations merge 791 and 792. Then be as productive as possible." #791 (slice K with K2 and `main` merged in, head ac1b15ee3, 87 checks passed; merge commit c16f8f2d8) and #792 (slice L on K's new head, head 375608a4e, 87 passed; merge commit 9865dcece); the audit took each head, and the tree `main` holds after #792 is the tree the lane gated. Nothing was deployed. **What those words cover:** the two merges, which they name. The lead's message before them had also asked to open the slices that were checked and audited (O, the class-joined rules slice, the two-district rehearsal's section 6, the purge tool's `--assume-current-district` refusal, the rehearsal's CI wiring, M) and to build the typed-answer grading fix (KG24) with a read-only count. The lead first read "I take your recommendations" as a yes to those too and wrote so here; that reading went further than the words, and no pull request was opened on it. Opening each of those slices, and the grading fix, still wait for the owner's own yes.

**Pull requests #794 and #793 were merged into `main`** on 2026-12-16, at 05:08 and 05:16 UTC, on the owner's words typed in the lead's session: "Merge 794 and 793". #794 (the test-only fix to the My Path freeze browser driver, head cc6410d42, 23 checks passed, 12 skipped; merge commit 1c4a3e5ce): on GitHub's runner the fixed driver read 30 renders at tick 15 on both pages. #793 (slice T, documents only, head b710cf58d, 9 checks passed, 16 skipped; merge commit ae250b639): before merging, the lead combined it with the new `main` and ran every test that reads the documents (2,913, none failing), lint and the ledger. Nothing was deployed.

**Pull request #789 was merged into `main`** on 2026-12-16, about 04:30 UTC (merge commit 71838b7e1), on the owner's words of 01:38 UTC the same day: "merge #783, #786, #787, #788 and then #789 into main, with no deploy". #789 is slice I (the resumable student deletion and the scoped student purge tool) with I2 to I5; its head e87f2b3f4 was the audited slice with `main` 0bc715219 merged in, 87 checks passed, 3 skipped, none failed. One job (the My Path freeze browser driver, not this slice's) failed on the first attempt and passed on its one re-run; its fix is #794. Before the merge the audit confirmed that the sweep's finding D1 (the purge tool's "assume current district" flag does not check the named district is the current one) cannot bite with one district; its refusal is being written as a follow-up, due before a second district exists. The merge ran no purge and deployed nothing.

**A test fix for #786's browser driver may be pushed and opened; #794 was opened.** On 2026-12-16, about 04:05 UTC, typed in the lead's session: "Yes push the test fix and open the pull request if that's what you recommend." Cause: #789's run failed one job at `tests/browser/myPathFreezeFailure.mjs` (47 renders against 43, allowance 3), a wall-clock comparison that a slow runner throws off; #789 does not touch My Path. #794 was opened from `claude/pr-g4-freeze-driver-ticks` (cc6410d42, two test files, on `main` 0bc715219) after the audit's take: the two pages are compared at the same tick; the allowance is unchanged. The yes covers pushing and opening, not merging. #789's failed job was re-run once. Nothing deployed.

**Slice T may be opened as a pull request; #793 was opened.** On 2026-12-16, about 02:00 UTC, typed in the lead's session: "Open t as pull request". T is outside B to L, so this is its own yes; it covers opening only. #793 was opened from `claude/pr-t-documents` (b710cf58d: the audited slice with `main` 3170010e9 merged in, checked in full by a lane session on an identical tree). Documents only. Not merged; nothing deployed. Slices O and the class-joined rules slice are still pushed only, not opened.

**Pull requests #783, #786, #787 and #788 were merged into `main`** on 2026-12-16, between about 01:40 and 02:00 UTC, on the owner's words typed in the lead's session at 01:38 UTC: "merge #783, #786, #787, #788 and then #789 into main, with no deploy". #783 (slice H with H2 and H3, head 460242c2a, 87 checks passed; merge commit 4d763c71f), #786 (slice G, head 53b787755, 87 passed; 8ac892132), #787 (slice U, head 31902e52c, 51 passed; 4004a76d2), #788 (slice E, head f82c96eef, 18 passed; 0bc715219). Before each of the last three the lead trial-merged it with the new `main` and ran the merged slices' tests, lint and the ledger. #789 (slice I) is covered by the same words and is not merged yet: `main` moved under it, so its branch takes `main` and the audited I5 wording fix, and merges once its checks are green again. Nothing was deployed.

**Pull request #792 (slice L) was opened** on 2026-12-15, about 23:10 UTC, under the owner's standing yes of 14 December (B to L only), from `claude/pr-l-sign-ins-per-district` (0e8c7c332) after the lead's full check and the audit's take. It is built on #791 and #783 and is not merged. The owner was told before it opened that, with every switch off, it changes three things once deployed: a refused Google link leaves no alias, the "already linked to a different Google account" answer counts toward the existing lock, and an administrator's sign-in reads one more record. L is the last slice the standing yes covers. Nothing deployed.

**Pull request #791 (slice K) was opened, and four open pull requests were refreshed onto `main`** on 2026-12-15, under the owner's standing yes of 14 December ("Yes, open each one as it passes", B to L only). #791 was opened at about 21:45 UTC from `claude/pr-k-readiness-wiring` (f4414c760) after the lead's full check and the audit's take; it is built on #783 and is not merged. Refreshed by merging `main` 3170010e9 in, each after the lead's full check: #786 (53b787755), #787 (31902e52c), #788 (f82c96eef), #789 (9387c205b). #783 took slice H3 (460242c2a, two test files, the audit's take). No merge, nothing deployed.

**Pull request #790 was merged into `main`** on 2026-12-15, about 18:15 UTC (merge commit 3170010e9), on the owner's words typed in the lead's session: "Merge 790". #790 is slice W (the switch ledger's answer printed, not tracked; only a branch's own entries count), with the history of #784 and #785 filed under `docs/plans/switch-ledger/on-main/`. Its head be139def1 had 87 checks passed, 3 skipped, none failed, and the audit's take. Tooling, one test file and documents; the merge deployed nothing.

**Slices O, T and the class-joined rules slice may be pushed for the audit; none may be opened yet.** On 2026-12-15, about 13:47 UTC, typed in the lead's session: "Yes, push O, T and the class-joined rules slice for the audit". All three are outside B to L. Pushed at 13:48 UTC: `claude/pr-o-decision-69` (b6054d704), `claude/pr-t-documents` (fc4437297), `claude/pr-p-rules-class-joined` (7ace74c13). The lead reads the yes as covering the push only; opening each as a pull request has been asked of the owner separately and is not yet answered. Pull request #790 (slice W) was opened at 14:26 UTC on the yes recorded below and the audit's take; it is not merged.

**Pull request #785 was merged into `main`** on 2026-12-15, 13:14 UTC (merge commit 53943fb2b), under the same words ("Merge #784 and #785 when their checks are green"). Its head 3e8665070 carried `main` 5e38fb903 merged in; GitHub's run on it completed as a success, 51 checks passed, 12 skipped, none failed, no open review thread. The merge deployed nothing; the four server fixes take effect at the owner's next functions deploy.

**Slice W (the switch ledger's answer printed, not tracked) may be pushed and opened, not merged.** On 2026-12-15, typed in the lead's session: "Yes, push W and open it after the audit's take". W is outside B to L. It covers no merge.

**A read-only measurement of the mastery finding is to be built.** On 2026-12-15, typed in the lead's session in answer to "Shall I have that read-only measurement built, for you to run, before any fix is designed?": "Yes, build the read-only measurement for the mastery finding". The finding (`docs/plans/2026-12-15-stale-flat-questions-finding.md`, rules lane): four calculations do not see lessons saved in the current format (the teacher's mastery profile, the student's local mastery evidence where the server's profile is not merged in, My Path's skill ids from lessons, the Honors rigor balance); decision 69 fixed the same fault for the TEKS dashboard only. The tool writes nothing and is run by the owner alone. No fix is designed until he has seen its numbers.

**Pull request #784 was merged into `main`** on 2026-12-15 (merge commit 5e38fb903), on the owner's words typed in the lead's session: "Merge #784 and #785 when their checks are green". #784 (slice D, the district-key rule) had 65 checks passed, 12 skipped, none failed. The merge deployed nothing; the rules on `main` are deployed only by the owner. #785 (slice F) is covered by the same yes and is merged only once GitHub's checks are green on its head with `main` merged in.

**Slice U (unstored features) may be pushed and opened, not merged.** On 2026-12-15, about 04:36 UTC, typed in the lead's session in answer to "May I push slice U's branch and, once the audit says take, open it as a pull request, with no merge?", the owner said: "Yes, push slice U and open it after the audit's take". U is outside B to L, so the standing yes did not cover it. The audit's take came at 04:38 UTC and pull request #787 was opened at 04:39 UTC. It covers no merge and no other slice outside B to L. Opened under the standing yes for B to L on the same day, none merged: #783 (H), #784 (D), #785 (F), #786 (G).

**Pull requests #781 and #782 were merged into `main`** on 2026-12-15 (merge commits 38609ae08 and 7309f4dc9), with the owner's yes typed in the lead's session: "Yes, merge #781 and #782, no deploy". #781 is the switch ledger's per-file records (slice C); #782 makes the two shared question banks read-only for teachers in the rules (slice B). The merges deployed nothing; the rules on `main` are deployed only by the owner. GitHub's checks before merging: #781 87 passed, 3 skipped; #782 11 passed, 14 skipped; none failed.

**Pull request #780 was merged into `main`** on 2026-12-14, 21:1x UTC (merge commit 644199b57), with the owner's yes of 21:12 UTC, relayed with his Allow: "Yes, merge pull request #780 (the four date-dependent tests, tests only). No deploy." Tests only; the merge deployed nothing. GitHub's checks on it were 11 passed, 14 skipped, none failed. Main's one failing test since 14 December is fixed by it.

**Pull request #779 was merged into `main`** on 2026-12-14, 18:2x UTC (merge commit 8ad03f2df), with the owner's yes of 18:19 UTC, relayed with his Allow: "open pull request A against main, and merge #779. Nothing deploys; I deploy the rules myself." It is the rules-only unverified-email fix. The merge deployed nothing; production keeps the older rules until the owner deploys them. The same message approved the connectors lane's push (sent by him to that lane directly) and opening pull request A (the four date-pinned tests, tests only): open only, its merge is asked for separately. Decision 74 (modelling labs) stays open: he asked for it in plain words with a recommendation first.

**Pull request #778 was merged into `main`** on 2026-12-12, 14:53 UTC, with the owner's yes of 13:06 UTC (decision 64). The merge deployed nothing. No further pull request or merge is approved; each is asked for.

**Pull request #777 was merged into `main`** on 2026-12-12 with the owner's yes ("Yes on 777", relayed with the owner's Allow at 00:57 UTC). The merge deployed nothing.

---

## Needs a lawyer

None of these should be signed or sent to a district before a lawyer has read it. Each is listed with what the work recommends; the legal conclusion is the lawyer's.

**20. Should every privacy, security and accessibility document be read by a lawyer before any of it goes to a district?**
- Why: the documents mark each legal statement "for counsel", with its source and the date it was read. None of them says the platform meets a law.
- Recommended: yes, one review of the whole folder before the first sales conversation.
- Cost: a lawyer's time. Blocks: sending any document to a district. Needs: a lawyer.
- **Answer (accepted by the owner, 2026-12-10):** yes, one review of the whole folder before the first sales conversation. **Still with you:** the lawyer.

**21. Should districts be offered the standard student data privacy agreement in its Texas version, with export on request and deletion after the contract ends?**
- Recommended: use the standard agreement through the Texas Student Privacy Alliance instead of a new contract per district. Promise that a district can have all of its data exported at any time on request, and that its data is deleted after the contract ends and the deletion is confirmed in writing (the number of days is question 9). Offer separate storage only as a priced option.
- Why: districts in Texas increasingly ask for the standard agreement by name. *For counsel:* this is the lead's reading (decision log, 2026-12-09); two Texas versions are in use (an older one seen in agreements signed in 2026, and a version 2.0 approved in September 2023); which one a district asks for is its choice, and the lawyer should read that text (checked 2026-12-10).
- Cost: the export and deletion tools must exist before the promise is honest. They are built and tested and have never been used for real; the sign-in and file step is built (`scripts/purge-district-accounts.mjs`, a dry run unless told otherwise with several typed confirmations) and never run (question 10).
- Blocks: signing with a second district. Needs: a lawyer, then your yes.
- **Answer (accepted by the owner, 2026-12-10):** yes, as recommended, subject to the lawyer. **Still with you:** the lawyer.

**22. Which AI services must a district's agreement name?**
- Today the platform uses two: OpenAI (building lessons and repairing questions) and Google Gemini (Honors-depth repair). Neither receives students' records from the program; a teacher's own typed note is passed on as typed.
- Recommended: name both in the agreement. A district can turn both off together with one switch (built on 2026-12-10); a new district starts with it off.
- Blocks: the agreement's list of services. Needs: a lawyer to place it in the agreement, and a yes.
- **Answer (accepted by the owner, 2026-12-10):** name both in the agreement. **Still with you:** the lawyer places it.
- **Later (question 46, 2026-12-11):** Claude, from Anthropic, replaces both. The agreement names what runs when it is signed: Anthropic once the change ships, with the old two only while they still run.

**23. Should the company accept Google Cloud's data processing terms under its own account?**
- Recommended: accept the current Cloud Data Processing Addendum under a company account (see question 13), and keep a dated copy.
- Why: districts ask which terms cover their data on Google's systems. The repository does not record which terms are accepted today.
- Blocks: the answer on every questionnaire about the hosting company. Needs: a lawyer to read the terms, and the company account.
- **Answer (accepted by the owner, 2026-12-10):** accept Google Cloud's data processing terms under the company account and keep a dated copy. **Still with you:** the lawyer reads the terms; needs the account from question 13.

**24. Is there cyber insurance, and are staff background-checked?**
- Why: districts' purchasing offices ask both. *For counsel:* the Texas agreement's breach section makes the provider pay the district's costs after a breach (read 2026-12-10).
- Recommended: no recommendation is made in any document. Both are marked as yours.
- Blocks: two questionnaire answers. Needs: a lawyer's view, and money for a policy.
- **Answer (accepted by the owner, 2026-12-10):** get a cyber insurance quote before a second district, and background-check anyone who can enter a district's data. **Still with you:** the quote, and the lawyer's view.

**31. What should the agreement and the family notice say about real names in class games?**
- Today: in Live Challenge, each game shows made-up code names by default. For a game, the teacher can instead choose first name and last initial, first name only, or full name. Only that teacher and the students invited to the game can read the board, but a projector shows it to the whole room. The family page already says the teacher chooses.
- Why: a privacy officer may ask whether students' names are shown to classmates.
- Recommended: no document recommends an answer; the lead raises it as wording for the agreement.
- Blocks: nothing. Needs: a lawyer's view on the wording.
- **Answer (accepted by the owner, 2026-12-10):** code names stay the default; the family notice says plainly that a teacher may show names to the class; the lawyer words it. **Still with you:** the lawyer.

---

## Needs a conversation with a company

**25. Are both AI accounts on paid plans whose terms say our content is not used to train or improve the provider's products?**
- Why: a district's privacy officer will ask what OpenAI and Google may do with what teachers send.
- Recommended: confirm both, and keep a dated copy of the terms. If either is on a free plan, stop using it until it is changed.
- Cost: whatever a paid plan costs; no document estimates it.
- Blocks: the AI answers in the questionnaire and the agreement. Needs: a look at both accounts and their terms.
- **Answer (accepted by the owner, 2026-12-10):** confirm both are on paid terms that do not train on our content; keep dated copies; stop using either that is not. **Still with you:** check both accounts.

**26. Should the company start talking to ClassLink, Clever and Edlink now?**
- Why: districts ask for automatic class lists and single sign-on through them. Each company has an approval step that takes calendar time, and Clever's pages suggest a paid agreement.
- Recommended: start all three conversations now, and build none until a district asks. Ask each what a district must approve, what it costs, and how long approval takes. Edlink deserves a real look as one link that could reach many systems, weighed against one more company handling student data.
- Note: ClassLink's developer pages could not be read on 2026-12-10, so nothing about ClassLink in the plans has been checked.
- Blocks: nothing now; the calendar time is what is saved. Needs: conversations, and possibly money.
- **Answer (accepted by the owner, 2026-12-10):** start all three conversations now; build none until a district asks. **Still with you:** the conversations.

**27. Who will test the accessibility report with a screen reader and sign it?**
- Why: no script can do this. The draft says so, and must not be handed to a buyer without it. Public schools are now held to an accessibility standard for the software they buy, so this is asked early.
- Recommended: book a person to do a screen-reader review, a qualified person to sign the report, and give the report a contact address (question 16).
- Cost: a reviewer's fee; no document estimates it.
- Blocks: handing the accessibility report to any buyer. Needs: money and a person.
- **Answer (accepted by the owner, 2026-12-10):** book a screen-reader reviewer and a qualified signer; the report gets the contact address. **Still with you:** book them.

**33. Tell the person coordinating changes about pull request #766.** When it is merged, one test that checks a district's own words will fail, correctly; the fix belongs in that pull request's new Setup tab. Needs: one message.
- **Answer (accepted by the owner, 2026-12-10, about 23:13 UTC, "yes to 32 and 33 too") and done:** the lead posted the note on pull request #766 at 23:13 UTC (comment 7603697026). It says the pull request's Setup tab will turn `tests/platform/districtWithoutTeamsWalkthrough.test.mjs` red once both are on main, that the fix belongs in that tab, and that the test is not to be loosened.

---

## Can wait until the first new district

**28. Should a district that turns AI off still see the buttons that only copy a request for the teacher to paste into their own AI tool?**
- Why: with AI off, the buttons that send anything are gone. The ones that only copy text stay, and their labels still say "AI".
- Recommended: keep them for now (MathMaster sends nothing anywhere), and decide with the first district that declines AI.
- Blocks: nothing; the current district does not change. Needs: yes or no only.
- **Answer (accepted by the owner, 2026-12-10):** keep the copy-only buttons for now; decide with the first district that declines AI.

**29. What is the price per student, and is there a pilot offer?**
- Why: every purchasing office asks. A price needs to know what a district costs to run (not yet measured per district) and which features are paid (question 19).
- Recommended: no document recommends a price.
- Blocks: the first sales conversation. Needs: question 19, then your decision.
- **Answer (accepted by the owner, 2026-12-10):** no price yet; the cost of running a district is measured first. How to measure it, in one sitting with the consoles: `cost-per-district-measurement.md`.

**30. Go-ahead, later: may the class-list link turn a report of differences into real changes, or read real student records to make that report?**
- Why: the first writes student and class records; the second reads them.
- Recommended: not yet. When it comes, the same way as the district label: a report first, the smallest step first, your go-ahead at each.
- Blocks: nothing now. Needs: yes or no, later.
- **Answer (accepted by the owner, 2026-12-10):** not yet; when it comes, a report first, the smallest step first, your go-ahead at each.

Two more choices are already made and only need your nod when the first such district arrives: what a teacher sees on the Discipline Tracker in a district with no conduct form (it counts the day's violations and posts nowhere), and each later step of copying the district label onto older records, which will be asked one at a time.

---

## Where this came from

All read on 2026-12-10, on the branch named.

- 1, 3, 6, 7, 27: accessibility lane status, "Needs the owner" 1 to 5 (`claude/lane-accessibility`, `docs/handoffs/lanes/accessibility.md`).
- 2, 8, 26, 30: rostering and gradebook lane, design section 7 and status (`claude/lane-connectors-rostering`, `docs/plans/2026-12-10-rostering-and-gradebook-connectors.md`).
- 4, 5, 9, 10, 17: export and deletion lane, section 8 (`claude/lane-district-export-purge`, `docs/commercial/data-export-and-deletion.md`).
- 11, 12, and the later label steps: the lead's handover, "need the owner's go-ahead" (`claude/district-platform-phase2`, `docs/handoffs/district-platform-lead.md`).
- 13, 14, 15, 19, 21: the decision log, section 1: Q1, Q2, Q4, Q9 and D2, Q11 (`claude/district-platform-phase2`, `docs/plans/2026-12-09-district-platform-decisions.md`).
- 16, 24, 29: this lane's sales readiness checklist (`docs/commercial/sales-readiness-checklist.md`) and the strategy document, area 12.
- 17, 18, 20, 23, 25: this lane's status, "Needs the owner" (`docs/handoffs/lanes/privacy-security-docs.md`).
- 31: the lead's hand-off, "Open for the lead" (`claude/district-platform-phase2`, `docs/handoffs/district-platform-lead.md`), checked against `src/components/liveChallenge/LiveChallengeTeacher.jsx:1369-1374` and `firestore.rules:1642-1683`.
- G1 to G8: the four design documents of 2026-12-10 (`docs/plans/2026-12-10-district-backfill-design.md`, `-claims-design.md`, `-server-enforcement-design.md`, `-rules-enforcement-design.md`, each "Order") and the lead's hand-off; the stamping switch is off in `functions/shared/districtTenancy.mjs:53`; no sealing code is in the repository yet. G8, 32 and 33: the lead's answers to this lane, 2026-12-10.
- 22, 28, and the Discipline Tracker note: district switches lane status, "Needs the owner" (`claude/lane-district-switches`, `docs/handoffs/lanes/district-switches.md`).
