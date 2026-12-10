# Decisions waiting on you

**Status:** DRAFT for the owner. Collected 2026-12-10 from every work lane and the lead's decision log.
**What it is:** every question that is yours to answer, on one page, so you can answer them in one sitting. Each has a recommendation. Nothing here has been decided for you. You can answer each one "yes", "no", or "not yet".

## The conclusions first

- **There are 33 questions, and eight go-aheads that will come later.** Most need only a yes or a no. Five can be answered in under a minute; they come first.
- **Three answers unlock the most:** whether the label that says which district a record belongs to may be switched on (question 11), whose account runs the platform (question 13), and whether backups are on and for how long (question 17).
- **Nothing has been written to the live system.** Every step that would write to it is a question on this page and waits for your yes. The steps the engineering work will ask for, in order, are in "Go-aheads" just below (G1 to G8); none is asked for today.
- **Nothing here should go to a district before a lawyer has read it** (questions 20 to 24, and 31).

## Go-aheads the engineering work will ask you for, in order

**None of these is being asked for today, and nothing has been written to the live system.** Each will come to you on its own, when the step before it has been done and checked. Each is a yes or no. "The lead recommends" is the engineering lead's view in the design documents.

**G1. Switch on the district label for new records.** (Also question 11.)
- What it does: every new record gets a label saying which district it belongs to. Nobody sees a difference, and nothing reads the label yet.
- The lead recommends: yes, when asked. It is built and its checks are done; it is switched off today.
- If no: separating districts stops at tests.

**G2. Write the current district's own record.** (Also question 12.)
- What it does: writes the one record that says what the current district has switched on.
- The lead recommends: yes, after G1.
- If no: the same as G1.

**G3. Label the older records, one collection at a time.**
- What it does: adds the district label to records made before G1. Smallest collections first, one a day at the start; the two largest (assignments and grades) outside class hours. Each run is reported and checked before the next.
- The lead recommends: yes to each run, after reading its report. A label can be removed again from the records a report lists, and nothing reads it until the server starts keeping districts apart.
- If no: those records stay unlabelled, and districts cannot be kept apart.

**G4. Switch on the district label on every sign-in.**
- What it does: each new sign-in carries the person's district. Nobody is signed out; nothing visible changes.
- Built and switched off today. The lead recommends: yes, when asked. Undo: switch it off; labels already given are then ignored.
- If no: the server and the database rules cannot check a person's district.

**G5. Run the one-time pass that labels existing accounts.**
- What it does: gives every existing account its district label once, a few accounts a second. Nothing visible changes.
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
- What it does: teachers' Classroom permissions would be stored sealed with a key kept in the secret store, instead of as plain fields. **The sealing is planned and not yet built** (the connectors lane is building it, switched off).
- The lead recommends: yes, before the first security questionnaire is answered.
- If no: the permissions stay protected by Google's own encryption only, and the questionnaire says so.

---

## The five quickest

**1. In the Complex Plane Lab's dark theme, may the blue and purple readouts become a lighter shade?**
- Why: they are hard to read on the dark background. This is the only accessibility failure the automated check still finds.
- Recommended: yes. Only the dark theme changes; the arrows change to match.
- Yes: one small change. No: the accessibility report has to list this failure.
- Blocks: the accessibility report's last automated failure. Needs: yes or no only.

**2. Should a grade file sent to a district's gradebook ever include a student's name?**
- Why: a file with names is handier for a district with no gradebook, and does more harm if it is sent to the wrong person.
- Recommended: no, as today. The file carries the district's student number and the grade only.
- Yes: one setting for that district. No: nothing changes.
- Blocks: nothing. Needs: yes or no only.

**3. On My Math Path, may the list beside the mastery wheel count as the accessible version of the wheel's small buttons?**
- Why: the wheel's buttons are smaller than the accessibility guideline's minimum. The list beside it offers the same choices at full size.
- Recommended: yes. Nothing changes on screen.
- Yes: the accessibility report says so. No: the wheel is redesigned.
- Blocks: nothing. Needs: yes or no only.

**4. Who may run a deletion of a district's data?**
- Why: a deletion cannot be undone.
- Recommended: you, or one person you name, with a second person reading the trial run first. The tool records the name.
- Cost: none. It is a rule, not a build.
- Blocks: nothing today; it is needed before any district's contract ends. Needs: a name.

**5. How should a district receive its exported data?**
- Why: an export is every student's records in one folder.
- Recommended: an encrypted archive, uploaded to a place the district controls, with the password given by phone. Never by email.
- Cost: none beyond the export tool already being built.
- Blocks: nothing today; it is needed before the first export. Needs: yes or no only.

---

## Yes or no today

**6. Should three teacher dialogs close when Escape is pressed?** (Response Inspector, the Library folder dialog, lesson review)
- Why: today they ignore Escape on purpose, so typed text is not lost. Keyboard users expect Escape to close a dialog.
- Recommended: Escape closes the dialog when nothing has been typed, and asks first when something has.
- Blocks: nothing. Needs: yes or no only.

**7. Which accessibility report goes to buyers?** There are two: a draft from October and a newer one.
- Recommended: the newer draft becomes the buyer's document after a person has tested it with a screen reader (question 27). The October one is kept as its evidence.
- Blocks: nothing. Needs: yes or no only.

**8. Should a new district get the grade file export without asking for it?**
- Why: the decision log already counts a file export as included for every district.
- Recommended: yes, once the Grade Export screen takes its wording from the district's settings. Until then a new district's settings name the export by hand.
- Blocks: nothing. Needs: yes or no only.

**9. Should the deletion waiting period be 30 days?**
- Why: two numbers disagree today. The suggested promise is "deleted within 60 days of the contract ending", but the deletion tool waits 60 days before it may start. A deletion that cannot start before day 60 cannot finish by day 60, and backups take longer still.
- Recommended: a 30-day wait (time for the district to ask for anything back), delete on day 30, backups gone by day 60. The agreement would then say "deleted from live systems within 30 days, and from backups within 60".
- Cost: one number in the district's record; nothing is rebuilt either way. *For counsel:* the wording of the promise (question 21).
- Blocks: an honest deletion promise in any agreement. Needs: yes or no, then the lawyer reads the wording.

**10. Should the step that deletes students' sign-in accounts and stored files be built?**
- Why: without it, that part of a deletion is done by hand in the Google console, and the written confirmation sent to the district cannot vouch for it.
- Recommended: yes, before any district's contract can end. It is small: the export already lists every student, and the same list drives it.
- Blocks: a complete deletion. Needs: yes or no only.

**11. May the label that says which district each new record belongs to be switched on in the live system?**
- Why: separating districts needs every record to carry its district, and so do the export and deletion tools once there is more than one district (with one district they can assume every record is that district's). This is the first step that writes that label in the live system. Its technical checks are done.
- Recommended by the lead: it is ready. It is a step that writes to the live system, so it waits for your go-ahead.
- No: keeping districts apart cannot go further than tests, and the export and deletion tools can serve only the current district.
- Blocks: the rest of the work to separate districts. Needs: yes or no only.

**12. May the current district's own record be written to the live system?**
- Why: it is the one record that says what the current district has switched on. It is written by a script that has been tested and has not yet run for real.
- Blocks: the same work as question 11. Needs: yes or no only.

**13. Should the platform's master account belong to the company instead of the current district?**
- Why: today the one account that can do everything belongs to the current district's Google Workspace. Its IT staff can reset or suspend it. With two districts, that would be a way from one customer's IT department into another customer's student records.
- Recommended: a company-owned account, protected by a hardware security key, before any second district signs. The current account becomes an ordinary admin of its own district.
- Cost: a small purchase (a web address the company owns, an account, a hardware key). The code change is one line.
- No: the platform keeps working for one district. No second district should start.
- Blocks: a second district. Needs: a small purchase, and only you can create the account.

**14. What start date may be promised to a second district?**
- Recommended: no date earlier than the day district separation is switched on and tested with a made-up second district. A district that must start sooner gets its own separate copy of the platform, and is moved in later.
- Why: until separation is switched on, one forgotten check could show one district's students to another. A separate copy cannot leak that way.
- Cost of a separate copy: a second installation to look after. Fine for one district, not for ten.
- Blocks: nothing in the build; it limits what a sales conversation may promise. Needs: yes or no only.

**15. Who at the company may see a district's students?**
- Recommended: no one has standing access. To help a district, an administrator enters that one district; the entry is written to that district's own log, where its admin can see it, and the access ends by itself after a set time. A district that wants more can require its own admin to approve each entry.
- Why: privacy agreements let a vendor's staff touch student data only to provide the service, and expect a record of it.
- Stricter choice: approval every time, for every district. It is the same mechanism, and it slows help when a teacher is stuck mid-lesson.
- Blocks: what can be written in a district's agreement and in the staff-access policy. Needs: yes or no; the lawyer reads the policy with the others.

**16. Which email address should districts write to about privacy, security and accessibility?**
- Why: every questionnaire, the accessibility report and the privacy notice need one. None exists today.
- Recommended: one address, read by you or someone you name.
- Blocks: publishing a privacy notice and the accessibility report. Needs: an address.

**17. Are database backups switched on, and how long should they be kept?**
- Why: a backup still holds a deleted district's data, so a deletion promise needs a stated backup lifetime. Every questionnaire also asks about backups and disaster recovery. The repository cannot show what is switched on.
- First: look in the Google Cloud console (Firestore, "Disaster recovery") and write down what is on today.
- Recommended: daily backups kept 14 days, and point-in-time recovery switched on (it keeps 7 days); agreements then say "backups expire within 30 days". Also confirm the server logs are kept 30 days. (An earlier note in this lane suggested 30 days for backups; the deletion work's later and more detailed recommendation is 14.)
- Cost: a running storage charge. No document estimates it.
- Blocks: an honest deletion promise (question 9) and the backup answer on every questionnaire. Needs: a look in the console, a yes, and a small running cost.

**18. Where are the database and the file storage located?**
- Why: every questionnaire asks, and the repository cannot say. The server code runs in Google's central United States region by default.
- Recommended: read it in the Firebase console and tell the lead.
- Blocks: the location answer on every questionnaire. Needs: a five-minute look.

**19. What is included for every district, and what is a paid option?**
- Recommended: included for every district are the lessons, practice, My Math Path, secure tests, grading, Live Challenge, teacher tools, "Message a family" by email, sign-in with Google or with an ID and PIN, class lists kept by hand, and the discipline tracker. Each link to a district's own outside system is a paid option: gradebook sync and what depends on it, family texting through the district's messaging system, Google Classroom or another learning system, single sign-on and automatic rostering. Nothing is "for one district only"; anything one district pays to have built can be sold to the next.
- Why: links to outside systems are where the real cost per district is. Each has to be built, watched and fixed when the other company changes something.
- Cost: none in code. Every item is already a switch, so "included" or "paid" is just which switches a district has on.
- Blocks: setting a price (question 29). Needs: yes or no only.

**32. Should GitHub's secret scanning and push protection be turned on for the repository?**
- Why: it warns when a password or key is written into the code, and blocks the push. A security questionnaire asks. It is a repository setting, not a program change.
- The lead recommends: yes.
- Blocks: one questionnaire answer. Needs: yes or no, and a few minutes in the repository's settings.

---

## Needs a lawyer

None of these should be signed or sent to a district before a lawyer has read it. Each is listed with what the work recommends; the legal conclusion is the lawyer's.

**20. Should every privacy, security and accessibility document be read by a lawyer before any of it goes to a district?**
- Why: the documents mark each legal statement "for counsel", with its source and the date it was read. None of them says the platform meets a law.
- Recommended: yes, one review of the whole folder before the first sales conversation.
- Cost: a lawyer's time. Blocks: sending any document to a district. Needs: a lawyer.

**21. Should districts be offered the standard student data privacy agreement in its Texas version, with export on request and deletion after the contract ends?**
- Recommended: use the standard agreement through the Texas Student Privacy Alliance instead of a new contract per district. Promise that a district can have all of its data exported at any time on request, and that its data is deleted after the contract ends and the deletion is confirmed in writing (the number of days is question 9). Offer separate storage only as a priced option.
- Why: districts in Texas increasingly ask for the standard agreement by name. *For counsel:* this is the lead's reading (decision log, 2026-12-09); two Texas versions are in use (an older one seen in agreements signed in 2026, and a version 2.0 approved in September 2023); which one a district asks for is its choice, and the lawyer should read that text (checked 2026-12-10).
- Cost: the export and deletion tools must exist before the promise is honest. They are being built and do not exist today.
- Blocks: signing with a second district. Needs: a lawyer, then your yes.

**22. Which AI services must a district's agreement name?**
- Today the platform uses two: OpenAI (building lessons and repairing questions) and Google Gemini (Honors-depth repair). Neither receives students' records from the program; a teacher's own typed note is passed on as typed.
- Recommended: name both in the agreement. A district can turn both off together with one switch (built on 2026-12-10); a new district starts with it off.
- Blocks: the agreement's list of services. Needs: a lawyer to place it in the agreement, and a yes.

**23. Should the company accept Google Cloud's data processing terms under its own account?**
- Recommended: accept the current Cloud Data Processing Addendum under a company account (see question 13), and keep a dated copy.
- Why: districts ask which terms cover their data on Google's systems. The repository does not record which terms are accepted today.
- Blocks: the answer on every questionnaire about the hosting company. Needs: a lawyer to read the terms, and the company account.

**24. Is there cyber insurance, and are staff background-checked?**
- Why: districts' purchasing offices ask both. *For counsel:* the Texas agreement's breach section makes the provider pay the district's costs after a breach (read 2026-12-10).
- Recommended: no recommendation is made in any document. Both are marked as yours.
- Blocks: two questionnaire answers. Needs: a lawyer's view, and money for a policy.

**31. What should the agreement and the family notice say about real names in class games?**
- Today: in Live Challenge, each game shows made-up code names by default. For a game, the teacher can instead choose first name and last initial, first name only, or full name. Only that teacher and the students invited to the game can read the board, but a projector shows it to the whole room. The family page already says the teacher chooses.
- Why: a privacy officer may ask whether students' names are shown to classmates.
- Recommended: no document recommends an answer; the lead raises it as wording for the agreement.
- Blocks: nothing. Needs: a lawyer's view on the wording.

---

## Needs a conversation with a company

**25. Are both AI accounts on paid plans whose terms say our content is not used to train or improve the provider's products?**
- Why: a district's privacy officer will ask what OpenAI and Google may do with what teachers send.
- Recommended: confirm both, and keep a dated copy of the terms. If either is on a free plan, stop using it until it is changed.
- Cost: whatever a paid plan costs; no document estimates it.
- Blocks: the AI answers in the questionnaire and the agreement. Needs: a look at both accounts and their terms.

**26. Should the company start talking to ClassLink, Clever and Edlink now?**
- Why: districts ask for automatic class lists and single sign-on through them. Each company has an approval step that takes calendar time, and Clever's pages suggest a paid agreement.
- Recommended: start all three conversations now, and build none until a district asks. Ask each what a district must approve, what it costs, and how long approval takes. Edlink deserves a real look as one link that could reach many systems, weighed against one more company handling student data.
- Note: ClassLink's developer pages could not be read on 2026-12-10, so nothing about ClassLink in the plans has been checked.
- Blocks: nothing now; the calendar time is what is saved. Needs: conversations, and possibly money.

**27. Who will test the accessibility report with a screen reader and sign it?**
- Why: no script can do this. The draft says so, and must not be handed to a buyer without it. Public schools are now held to an accessibility standard for the software they buy, so this is asked early.
- Recommended: book a person to do a screen-reader review, a qualified person to sign the report, and give the report a contact address (question 16).
- Cost: a reviewer's fee; no document estimates it.
- Blocks: handing the accessibility report to any buyer. Needs: money and a person.

**33. Tell the person coordinating changes about pull request #766.** When it is merged, one test that checks a district's own words will fail, correctly; the fix belongs in that pull request's new Setup tab. Needs: one message.

---

## Can wait until the first new district

**28. Should a district that turns AI off still see the buttons that only copy a request for the teacher to paste into their own AI tool?**
- Why: with AI off, the buttons that send anything are gone. The ones that only copy text stay, and their labels still say "AI".
- Recommended: keep them for now (MathMaster sends nothing anywhere), and decide with the first district that declines AI.
- Blocks: nothing; the current district does not change. Needs: yes or no only.

**29. What is the price per student, and is there a pilot offer?**
- Why: every purchasing office asks. A price needs to know what a district costs to run (not yet measured per district) and which features are paid (question 19).
- Recommended: no document recommends a price.
- Blocks: the first sales conversation. Needs: question 19, then your decision.

**30. Go-ahead, later: may the class-list link turn a report of differences into real changes, or read real student records to make that report?**
- Why: the first writes student and class records; the second reads them.
- Recommended: not yet. When it comes, the same way as the district label: a report first, the smallest step first, your go-ahead at each.
- Blocks: nothing now. Needs: yes or no, later.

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
- 31: the lead's hand-off, "Open for the lead" (`claude/district-platform-phase2`, `docs/handoffs/district-platform-lead.md`), checked against `src/components/liveChallenge/LiveChallengeTeacher.jsx:1369-1374` and `firestore.rules:1616-1657`.
- G1 to G8: the four design documents of 2026-12-10 (`docs/plans/2026-12-10-district-backfill-design.md`, `-claims-design.md`, `-server-enforcement-design.md`, `-rules-enforcement-design.md`, each "Order") and the lead's hand-off; the stamping switch is off in `functions/shared/districtTenancy.mjs:53`; no sealing code is in the repository yet. G8, 32 and 33: the lead's answers to this lane, 2026-12-10.
- 22, 28, and the Discipline Tracker note: district switches lane status, "Needs the owner" (`claude/lane-district-switches`, `docs/handoffs/lanes/district-switches.md`).
