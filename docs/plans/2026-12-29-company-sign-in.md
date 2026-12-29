# The company's own sign-in

**Date:** 29 December 2026. **Lane:** `claude/lane-company-sign-in-design`.
**Status:** design only, taken by audit one on 29 December 2026, for the owner to read. **Changed since:** the rows R1 and R3 of section 10 are now one row, R1, and sections 3 and 10 say why. Nothing the owner decides has changed. Nothing here is built. It follows the owner's Q685 and Q686.
**Read from:** commit `9c9f13f819e7`, with the district rules on. What the code does today was read, not run, except where section 3 says otherwise; the tests in section 11 are what would prove the rest.

## In short

MathMaster gets one account of its own. It works in one district at a time, by making a **visit**: choose the district, say why, and look. In a real district a visit can change nothing. It shows what that district's administrator sees, without student work or grades. Opening one student's record takes a second stated reason. Every visit is written in that district's own log before anything is shown, and ends by itself. The account's one power beyond looking is **setup**: create a district, fill in its basics and appoint its first administrator. Setup ends for good when that person first signs in. After that, one thing may still be changed in a real district: replacing its only administrator, once they have left, on the district's written request. At launch that is done at the owner's terminal and not by this account (question 10). Only the made-up demo district can be used in full. The main choice in this design: during a visit the account never reaches the database itself. It asks the server, and the server answers a short, fixed list of questions and refuses everything else. So "view-only" does not depend on hidden buttons, and taking the role away works on the very next click.

## 1. How it works

| Word | Meaning |
| --- | --- |
| **Company account** | One Google account the company owns, protected by a hardware key. By itself it opens nothing in any district |
| **Visit** | One district, one browser tab, one stated reason, at most two hours |
| **Setup** | The few acts that prepare a new district, until its first administrator signs in |
| **Demo** | Signing in as one of the demo district's made-up people |

1. The person opens the company page, a page of its own, and signs in with Google and the hardware key.
2. The page lists the districts by name and status, and nothing about anyone in them.
3. They choose one, write a reason (with the support ticket's number, if there is one) and press **Start visit**.
4. The server checks the account, writes the line in that district's log, and only then hands that tab a sign-in for that one district.
5. The tab shows a bar at the top: the district, the reason, when it ends, and **End visit**.

**What a visit shows by default**

| Shown | Not shown |
| --- | --- |
| Classes: name, period, teacher, how many students | Any grade, score, answer or lesson work |
| Staff: name or address, on or off, signed in yet or not (never when) | Support plans and accommodations |
| Students: name, class, account on or off (question 1) | Discipline, messages to families, family contacts |
| Schools, calendar, bell times, which features are on | Students' district ID numbers and email addresses |
| The district's log, in part (below) | Test questions and answer keys |

**A student has no number here, under any name.** Many accounts in the current district are filed under the student's own ID number. So the server never sends an account's id to a visit. It makes a key for each student, good for that visit only. The page asks with the key, and the server turns it back.

**The district's log, as a visit sees it.** Today's lines can hold student ID numbers and staff addresses. So a visit is given these fields and no others:

- **Any line:** when; the kind of action ("a passcode was reset"); done by "district staff" or "MathMaster"; done to "a student", "a class" or "a member of staff". Never who or which, and never the line's details.
- **MathMaster's own lines, also:** the reason, the end time and how the visit ended.

**One student's record.** Press **Open record**, write why, and see that one student's lessons, grades and answers. It closes on leaving the student, or after 30 minutes. Opening it again, or another student, takes a new reason and writes a new line.

**What this changes in earlier designs.** The December designs (10 and 11 December) gave a visitor a district administrator's own powers, and allowed a visit that had asked beforehand to make changes. Q685 and Q686 replace both: the powers are the account's own, and no visit to a real district can change anything after setup. Kept from December: one tab, two hours, a reason, the district's own log.

## 2. Choosing and changing the district

- **Chosen** only on the company page, and only by a visit. The server works out the district from the sign-in, never from what the page says.
- **Changed** by ending one visit and starting another. Each start needs a Google sign-in less than ten minutes old, and its own reason.
- **Kept in its own tab.** MathMaster's ordinary sign-in is shared by every tab of a browser. A visit's must not be. The company page keeps its sign-in apart from the ordinary one, and tells the browser to hold it for that tab only before it signs in. So a new tab is not in the visit, and the ordinary sign-in is not replaced. The company account is used in a browser profile of its own.
- **Never two at once.** The server keeps one record for the account, with room for one visit. Starting a second visit, in another tab or on another computer, ends the first.

| When the district changes | What happens |
| --- | --- |
| **The open session** | The old visit's sign-in is refused at its next request, because its visit number is no longer the current one. The log gets "Visit ended" |
| **A save already on its way** (setup only) | It carries its visit's number. The server checks the number in the same step as the save. If the visit has ended, nothing is saved. It can never land in the new district |
| **A queued save** | There are none. During a visit the page does not open the database or its offline store, and does not try again by itself. A failed save says so and keeps what was typed |
| **A half-filled form** | Lost, after a warning, if the person ends the visit |
| **Another open tab** | A tab in the same browser clears at once. One on another computer clears within a minute, when it next asks the server. Until then it shows only what it had already drawn |
| **The same tab** | It signs out, empties itself and loads again before the new district is shown |

## 3. How view-only is held

The rules: **the database refuses this sign-in everything, and the server refuses it everything that is not on a short list.** Buttons are left out for tidiness and count for nothing.

**The database.** One label on a sign-in, `rulesUntil`, says until when it may use the database. A visit's says "never". A demo sign-in's says when it ends. Everyone else's sign-in has no such label, and nothing changes for them. The label is read once, in the check that every open rule already passes through ("is anyone signed in?"). A visit also carries its number, its district and its end, for the server, and no role. On this commit 130 rules let somebody in, 51 of them for writing. All 130 pass through that check, and all 51 for writing also ask for a role a visit does not have.

Audit one ran this in the rules emulator. With "never", a time gone by, or something that is not a time, nobody was let in anywhere. With no label, or one still open, the answers were exactly today's. The heaviest requests passed with the label and without it. The full rules suite with this one line in, run by audit one on commit `c7d76ab2144f`, passed 612 of 612.

**The server.** All 256 functions a page can call already run inside one wrapper that settles the district first. The wrapper gains one question before that: is this a visit? If so, the function's name must be on the visit list (section 10), or it is refused before it starts. A function added next year is refused until someone puts it on the list.

**Three web addresses are not functions a page calls**, and are outside that count: the return from Google when a teacher connects Classroom, and two links that open a lesson from Classroom. None of them looks at who is signed in, so a visit gives them nothing. The return from Google works only with a one-time number from a function a visit is refused. The two links only send the browser on; they read and save nothing.

| Kind of write | Who refuses it |
| --- | --- |
| Any save straight from a page: a lesson, folder, bell time, pacing, support record, draft, live presence, teacher's preference | The database rules |
| Any function that changes something: a grade, a passcode, a class, a person, a Live Challenge, a test, rewards, a discipline record | The wrapper |
| Anything that leaves MathMaster: Google Classroom, gradebook sync, family messages, AI requests | The wrapper: each starts with a function |
| Uploads and stored files | The storage rules refuse every browser, and the upload link comes from a function the wrapper refuses |
| The second, older kind of database | Its rules refuse everyone |
| The shared question bank's four release functions, which sit outside the wrapper | Their own check: today's root administrator only |
| A setup act once setup has ended, or in a district the visit is not in | The setup function, in the same step as the save |
| A person's place in a district: making the company account a teacher, administrator or student | The functions that add people refuse an address on the company list |
| The log: changing or deleting a line | The rules refuse every browser. No visit function changes or deletes a line; the one change today's code makes is taking out a deleted student's id |
| Background jobs, and work that starts when a record changes | A visit cannot start one. No setup act touches a record that starts one |

**The view functions are new ones.** Today's are not reused, because some of them return more than section 1 allows. Each new one names the fields it returns. The only things it may write are the log line and the account's own record.

## 4. The log

**Where.** In the district's existing administrative log, which already carries its district's label, leaves with its export and is deleted with it. There is no second log to disagree with the first.

**No line, no entry.** The line is written first. If it cannot be written, the visit does not start, the record does not open, the setup act does not happen. A setup act and its line are saved together or not at all.

| A line is written when | It says, besides who and when |
| --- | --- |
| A visit starts | the reason, when it will end by itself |
| A visit ends early | who ended it: the visitor, a new visit, the district, or the role being taken away |
| A student's record is opened | which student (by account id, for the district; a visit reading the line sees "a student"), the reason |
| A setup act is done | what was changed, from what to what |
| An administrator is appointed or replaced | the person's address, who in the district asked, the date of the written request |
| Setup ends | who signed in |

- A visit that runs its full time gets no end line. Its first line already says when it ended, at the latest.
- A line never holds a grade, an answer or a student's name. The reason box says: "The district will read this. Do not write a student's name."
- Demo sign-ins are written in the demo district's own log.
- When a student is deleted, their id leaves these lines as it does today's.

**Who reads it.** That district's administrators, on their Administration page, in a list of its own called **Visits from MathMaster**; and the company account during a visit there. No other district. Before a new district has an administrator, its lines wait, and the first administrator sees them all.

- In the current district the reader is today's root administrator.
- In any other it is the district administrator, whose role is built but not live (piece 1's X1).

**The district can end a visit.** The list shows an open visit with an **End this visit** button.

**How long it is kept.** The owner's to decide (question 4). Today's log has no expiry: it is kept until the district's records are deleted, 30 days after its contract ends.

**What the log does not cover.** Work done with an operator's tool, or in Google's own console, does not pass through this account. Both have their own records. The papers given to a district must not say this list shows those.

## 5. Giving the role, and taking it away

**Two locks, both needed.**

1. **A list in the code** of who may ever hold it. It ships empty. Adding someone is a reviewed release on the owner's yes. As with today's administrator, it holds a fingerprint and not an address.
2. **A record on the server** that says the role is on now. An operator's tool at the owner's terminal is the only thing that can turn it on.

The tool refuses to turn the role on if the address already belongs to anyone's staff or student record, in any district.

So giving the role is slow on purpose, and taking it away is quick. It carries over nothing from today's root administrator, and the December list of "platform administrators" stays empty: that label was meant for wider powers than Q685 allows.

**Taking it away:** the same tool, one command. It turns the record off, ends the open visit, writes that in the district's log, and signs the account out everywhere.

| | How fast |
| --- | --- |
| Any new question to the server, any setup act | The next request. The record is read fresh each time |
| What is already drawn on an open page | Cleared within a minute |
| Reaching the database directly | Never possible |
| A demo sign-in already in use | The server refuses it at its next request. It can still reach the demo's own records until its pass runs out: an hour at most, in the demo district only |

**Closing the Google account alone is not enough.** It stops new sign-ins, not one already open. The tool is the way.

**The hardware key.** Google asks for it, not MathMaster. The company's Google settings must require a security key for this account and accept nothing weaker. MathMaster can check that the sign-in came from Google and is less than ten minutes old. It cannot see that a key was used, and no page may claim it can. Two keys are registered, and the spare is locked away.

## 6. Setup, and how it ends

| Act | Notes |
| --- | --- |
| **Create the district** | Its permanent id, typed twice, name, short name and state. It starts as "being set up", with every outside connection off |
| **Its basics** | Schools, school year, marking periods, bell times. Saved in the district's own copies |
| **Appoint the first administrator** | Their address, typed twice; who in the district asked; the date of the written request; a tick that the agreement is signed |
| **Correct the appointment** | Only until that person has signed in |

**One administrator, not two.** Nothing here lets the company account appoint a second one, before or after setup. At launch a second is added with the operator's script (piece 1's question 2).

**Who may not be appointed.** The appointment is refused if the address is:

- already on the staff of another district;
- linked to a student's account, in any district;
- on the list of starting teachers kept in the server's settings;
- on the company list.

Setup creates no teacher other than that administrator, and no class or student. The district's administrator does that (piece 1). Each act except creating the district is done during a visit to it.

**A district being set up is not yet a district the server knows.** The server knows only districts that are open, and that stays so for everyone else. For a visit alone, the server reads that one district's record itself, and accepts it if it is sound and being set up, open or suspended. The visit's questions and saves then carry that district. It is not added to the districts the server knows: nobody can sign in to it, and no background job runs for it, until it is opened.

**What decides that setup has ended.** Two checks, and both must say "open":

1. **A mark, written when the company account creates the district.** It says "open". When the server gives the first administrator's sign-in its administrator label, it changes the mark to "ended" and writes the log line. Nothing can change it back. **A district without a mark counts as ended**, so setup can never be used on the current district.
2. **A look at the staff list**, at every setup act: has any administrator of this district ever signed in? If yes, setup is over, even if the mark was missed.

Nobody has to remember to press anything. A page left open on setup is refused at its next save.

**A replacement.** Q686 allows one only when a district's sole administrator has left and the district asks in writing.

- **At launch: at the owner's terminal, with X3** (question 10). This account cannot do it. So once setup is over, no screen of this account changes anything in a real district.
- **The rule X3 holds.** The person leaving must already be turned off. Turning them off is its own step, made on the district's written request, and MathMaster writes to tell them. X3 refuses the replacement while any administrator of that district is still on. Both steps are in the district's log.
- **Later, if the owner wants it on screen,** the same rule and the same checks move there.

**When an administrator is turned off,** the server stops obeying them at their next request. For everything an administrator may do, the server reads their staff record itself and does not trust the label on their sign-in, which can outlast the role.

## 7. How this meets piece 1 (setting up a new district on screen)

Piece 1 was written before Q686. It leaves the district's record (its step T1) and the first administrator (T3) to an operator at the owner's terminal. Now:

| Step | Who does it |
| --- | --- |
| 1. Create the district and its basics (was T1) | **Company account, on screen.** Until this is live: the operator's tool, as piece 1 says |
| 2. Appoint the first administrator (was T3) | **Company account, on screen.** Until this is live: X3 |
| 3. Check the district is ready (T2), then **open** it | Operator, at the owner's terminal (question 6). The check exists. Opening a district already created does not (**C9**) |
| 4. Tell the person to sign in (T4) | A person |
| 5. They sign in (S1). Setup ends | The server |
| 6. Teachers, classes, students (S2 to S6) | The district's administrator, exactly as piece 1 has it |

Appointing comes before opening. The person cannot sign in until the district is open, so nobody is let in before the check.

**The operator's script X3 stays, with a smaller job:**

- **It is needed first.** If a district comes before this sign-in is live, X3 appoints its first administrator.
- **After that it is the spare**, for when the company account cannot be used: a lost key, or an account locked by Google. It also does what the company account may not: a second administrator, taking the role away from one, or replacing one who has left.
- **One set of checks for both.** The checks and the write go in one shared file. The screen and the script both call it, so they refuse the same things and write the same log line. A line from the script says "operator".
- **Three changes to X3 as piece 1 describes it.** It can turn off a district's last administrator when the district asks in writing that they have left; piece 1 always refuses that. It also accepts a district being set up while its mark is open; piece 1 accepts only a district that is open. And its appointment counts for the end of setup, because the sign-in ends setup whoever made the appointment.

**Piece 1's questions.** Q686 answers its question 1, now the other way: the first administrator is entered on the company's screen, by name and on the district's written request. Its question 4 (confirm the agreement is signed) becomes the tick in the form. Its question 2 stands, and covers the second administrator. So do 3 and 5. Its screens need no change. Only its table of who does what does, and that is its own lane's to edit.

**What both need:** piece 1's X1, and the switch that lets a staff record's administrator role reach the sign-in. Without them an appointed person signs in as an ordinary teacher.

## 8. The demo district

**"Full use" means signing in as one of its made-up people.** On the company page: **Open the demo as** an administrator, a teacher or a student. The server hands the tab that made-up person's own sign-in. They use MathMaster as that person would, every button included.

This keeps the owner's rule, one company account: the made-up people belong to the demo, and the only way in is through the company sign-in.

**Why it cannot leak into a real district:**

- **The sign-in is the demo's.** It carries the demo district's label and no company power. The district rules hold it as they hold any teacher of another district. It cannot visit, set up or see the list of districts.
- **Two proofs that a district is the demo:** its id is the one fixed in the code, and its own record is marked as the demo. The existing tools already refuse that mark on any other district. The person's record must carry the demo's label too. If one fails, no sign-in is given.
- **Never in one sign-in.** Opening the demo ends the visit, in a tab that signs out first. Going back needs a new sign-in with Google.
- **A demo tab can stay open during a later visit, and is only the demo.** Starting a visit makes the server refuse the demo sign-in at its next request. Until the demo sign-in's own end, that tab can still read and save the demo's own records, and nothing else.
- **It ends by itself,** two hours after it was opened. The server and the database rules both check the time.
- **Only made-up people.** In the demo, adding staff, or linking a student to a Google account, accepts only addresses on the demo's own made-up mail domain. The server refuses any other.
- **Nothing goes out.** In the demo, Google Classroom, gradebook sync, family texts, the discipline form and AI are off, and the server checks they are before it gives the sign-in. Email a person writes from their own mail program is not MathMaster's to stop, so the made-up families have no addresses.
- **What all districts share:** the demo's people can read the shared question bank, as any teacher can, and cannot change it.

The administrator view also needs piece 1's X1. Until then the demo offers a teacher and a student.

## 9. What a failure looks like

In every case nothing is changed. The page never falls back to a district it was not given.

| What went wrong | What the person sees |
| --- | --- |
| No district chosen | The company page: "Choose a district to start a visit." No other page opens |
| No hardware key | Google's own page refuses. MathMaster never hears of it |
| Signed in too long ago | "Sign in again to start a visit." |
| The account is not on the list, or the role is off | "This account cannot use the company page." The same words for both |
| The log cannot be written | "The visit was not started, because it could not be recorded. Try again." |
| The demo's two hours are up | "The demo has ended. Open it again from the company page." |
| The visit's two hours are up | "This visit has ended." The page empties |
| Another visit was started | "This visit ended because another was started." |
| The district ended it | "The district ended this visit." |
| The role is taken away during a visit | "This account cannot use the company page." The page empties and signs out |
| The server cannot read the account's record | "Try again in a moment." It does not guess yes |
| Setup has ended | "Setup is finished for this district. Its administrator makes changes now." |
| The address may not be appointed (section 6) | "That person cannot be appointed here." It does not say why |
| The contract has ended | "This district is closed." No visit |
| The district's record asks for its approval of each visit | "This district approves each visit, and that is not available yet." No visit (question 9) |

## 10. What it needs outside the website

Nobody writes these yet. The lanes lead names them on the board for the integrator.

| # | Where | What | Why |
| --- | --- | --- | --- |
| **C1** | `functions/`, new shared file | The list of who may hold the role (empty), the visit list, the switch `COMPANY_SIGN_IN` (off), the lengths of time | One place that says what this account is. Off, nothing changes for anyone |
| **C2** | `functions/lib/districtRequest.js`, the wrapper | A sign-in with a visit number: refuse unless the function is on the visit list; read the account's record fresh; refuse if the role is off, or the number, district or end time does not match. **For a visit only:** read `districts/{id}` directly, not the list of active districts, accept `setup`, `active` or `suspended`, and run the request in that district. Never add it to the known districts. A demo sign-in: refuse once its end has passed, or its number is no longer the current one | View-only on the server, and removal at the next request |
| **C3** | sign-in labels, `functionsCommon.js` | A third, separate way to give a sign-in: `companyVisit`, `visitUntil`, `district` and `rulesUntil: 0`, for one tab. No role. The account's own labels stay empty. A demo sign-in is the made-up person's, with a number and its end (`rulesUntil`) added | The two ways that exist add a district from a person's own record. This account has none |
| **C4** | `functions/`, new functions | `companyPage` (list districts, start, end, open the demo), `companyView` (section 1, with a key per student made for the visit), `companyStudentRecord`, `companySetup` | The visit list is the last three, and ending a visit. Listing the districts, starting a visit, creating a district and opening the demo are asked with the Google sign-in, before any visit; the server checks the same list and record |
| **C5** | `functions/accountsFunctions.js` | (a) giving the administrator label also ends setup; (b) adding people, linking a student account and the first sign-in refuse an address on the company list; (c) the log can be asked for company lines only; (d) a district's administrator can end a visit; (e) every administrator's act, on X1's gates, reads the staff record fresh and refuses a role turned off; (f) in the demo, new staff and linked students take only made-up addresses | Sections 3, 4, 6 and 8 |
| **C6** | `functions/shared/`, new file | The appointment: its checks (section 6), its write, its log line. X3 calls it too, and holds the replacement's rule on top | One set of refusals for the screen and the script |
| **C7** | `functions/shared/districtTenancy.mjs`, the tenancy inventory, the data map | One new collection, `companyStaff`: the role on or off, the one open visit and the one open demo sign-in. The platform's own, with no student data beyond the id of an open record | It belongs to no district, so it carries no label, and the lists must say so |
| **C8** | `functions/shared/`, `schoolStore.js` | District creation as the server may do it. Today the checks are in an operator's tool. School records turned on | Setup needs both. **Every save names its district outright**: the visit's, or for a new district the id just created, its first log line included. None may ask whether the district is known or what its features are, because one being set up would be refused |
| **C9** | `scripts/` | Turn the company role on (refused if the address is anyone's already) and off; **open** a district that was created on screen; X3 on C6 | Nothing does the first two today |
| **R1** | `firestore.rules`, `signedIn()` | One condition, one label: the time now is before the sign-in's `rulesUntil`; a sign-in without the label is as today | A visit (0) and a coordinator (0) reach nothing; a demo sign-in stops at its end. It replaces the three separate conditions first written as R1, R3 and, in the coordinator design, R4: together they were too heavy |
| **R2** | `firestore.rules` | `companyStaff`: no browser reads or writes it | Said outright, as for the other server-only records |
| **I1** | `firestore.indexes.json` | The administrative log by district, company line or not, newest first | So visits are not buried among other lines. It is separate from December's N1 |
| **Exists** | `districts/{id}/status` | The setup mark lives here | Already refused to every browser |

- **The limit to watch for R1:** the database weighs at most 1,000 things in one request, and our own tests stop at 850. The three separate conditions went past 850 on two of the fullest saves. The one label does not, with it or without it. The full rules suite passed with it (section 3). Run it again on the commit it lands on.
- **One switch to fit:** when "refuse a district that is not open" goes on, C2 must still let a visit into a district being set up.
- **The website:** the company page, loaded only at its own address, so nobody's first page grows; and the **Visits from MathMaster** list.
- **The calendar** waits for the integrator's calendar for each district.
- **Order:** C1 to C8 released off; the index built; R1 and R2 in a rules release; X1 and the administrator role live; the account and its two keys made; then the list, the switch and the role, each on the owner's yes. The demo first, then a visit to the current district, then a new one.
- **Way back:** the role off (at once), or the switch off (a release).

## 11. The tests that would prove it

Each is broken once on purpose, to see it fail.

| Rule | Test |
| --- | --- |
| The database refuses a visit everything | Rules emulator: a visit's sign-in tries to read, list, create, change and delete in **every** collection, with the district rules on and off. All refused. A new collection must join the list |
| R1 changes nobody else | The existing rules suites, unchanged; the heaviest allowed save still passes |
| The server refuses what is not listed | A list made from the code: every function, called with a visit's sign-in, is refused before its handler starts, but for the named few |
| A view changes nothing | Emulator: the whole database before and after each view. Only a log line and the account's own record differ |
| Nothing private by default | Made-up students with grades, supports, discipline, contacts and IDs. None of it is in any answer. The fields of each answer are fixed by name. One made-up student's account is filed under their ID number, and log lines name it: the test looks for **the number itself** anywhere in every answer, under any name, and for the staff addresses in the log |
| A student's key | From an earlier visit, or made up: refused |
| One student, one reason | No reason: refused. Another student: refused. After 30 minutes: refused. Each opening: one line |
| One district at a time | Visit A, then B. A's sign-in is refused at once. A save sent for A while B starts saves nothing in either |
| No line, no entry | The log's write is made to fail. No sign-in, no record, no change |
| Only the right district reads the log | Two districts: each sees its own lines and never the other's. A teacher and a student see none |
| Removal | The role turned off during a visit: the next request is refused and the line is there |
| Setup in a district not open yet | A visit's saves land in it with its label, the log line too. An ordinary sign-in naming it is still refused, and no job runs for it |
| Its own tab | In a browser: a second tab is not in the visit, and an ordinary sign-in in another tab is untouched |
| Time | A minute after the end, the sign-in is refused, and no job had to run |
| A fresh Google sign-in | Eleven minutes old, or another kind of sign-in: refused |
| Setup ends | The administrator signs in, and every setup act is refused. Again with the mark not written: still refused. A district with no mark: refused. A save racing the sign-in: one or the other, never a change afterwards |
| Who may be appointed | Staff elsewhere, a student's linked address, a starting teacher, the company's own: each refused, by the screen and by the script, with the same words |
| A second administrator | From the company account, before and after setup: refused |
| Replacement (X3) | While any administrator is still on, the one leaving included: refused. From the company account: refused |
| An administrator turned off | With their old sign-in still open: the next act is refused by the server |
| The role is turned on safely | The address is already a teacher's or a student's: refused |
| The screen and the script agree | The same bad appointments give the same refusals from both |
| Not staff anywhere | The company address refused as teacher, administrator and student |
| The demo stays the demo | A real district, a district marked wrongly, a person labelled with another district, a connection left on: no sign-in given. From a demo sign-in, no company function answers. After two hours the server and the rules both refuse it. After a visit starts, the server refuses it. A real address as staff or as a linked student: refused |
| Off means off | With the switch off: today's answers from every function, and the same built website |
| In a browser | A whole visit; two tabs; each failure in section 9; the district's list; setup from an empty district to the first sign-in |

## 12. What is not in it

- **Changing anything in a real district after setup**, even with a reason. MathMaster has one exception, replacing a sole administrator who has left, and at launch it is not this account's: it is done at the owner's terminal. Widening this is the owner's own yes, later.
- **Appointing a second administrator.** Not this account's, at any time.
- **Emergency entry**, and **a district's approval before each visit**. The owner accepted both ideas in December. Neither is built here, and a district that asks for approval is not entered.
- **A notice to the district** when a visit starts. The log shows it; nothing is sent.
- **A health report with no names in it**, for questions that need no visit. It is a good next piece: it would make most visits unnecessary.
- **AI agents.** They never use this sign-in.
- **The owner's own district account.** It keeps what it has today. Moving its wider powers is a separate step, decided in December and not dated.
- **The shared question bank, releases and platform health.** This account gets none of them.
- **Closing or deleting a district; changing its features or connections.** They stay with an operator.
- **A teacher who works for two districts.**

## 13. Questions for the owner

Each is yes or no. The design is written as if each answer is yes.

1. **During a visit, may the company account see the list of students' names and classes, without a separate reason?** Recommended: yes. A district's administrator sees it, and a problem cannot be found without it. ID numbers and students' email addresses stay hidden.
2. **When one student's record is opened with a reason, should support plans, discipline and family contacts still stay hidden?** Recommended: yes. Helping with a lesson or a grade does not need them.
3. **Should every visit end by itself after two hours, and an opened student record after 30 minutes?** Recommended: yes.
4. **Should the log of visits be kept as long as the district is with MathMaster, then deleted with the rest of its records 30 days after its contract ends?** Recommended: yes. The district can take a copy with its export first.
5. **If a second person ever needs this role, must they have their own sign-in and their own key, never a shared one, and only on your yes by number?** Recommended: yes. Otherwise the log cannot say who it was.
6. **Should opening a new district for its people stay at your terminal, after the readiness check?** Recommended: yes, for the first few districts. Setup fills it in on screen; that last step lets people in.
7. **Should the operator's script for appointing an administrator be kept as a spare?** Recommended: yes. A lost key should not stop a district from starting.
8. **Should the agreement each district signs say, in plain words, that MathMaster can make view-only visits, what it can see and where the district can read the log?** Recommended: yes, with a lawyer reading the words.
9. **If a district wants to approve each visit first, should MathMaster stay out of it completely until that approval screen is built?** Recommended: yes.
10. **At launch, should replacing a district's only administrator, once they have left, be done at your terminal and not on the company's screen?** Recommended: yes. It is rare, and it is the only change that could reach a working district. Q686 allows it on screen, and it can move there later under the same rule.

Already decided and not asked: view-only, one district at a time, the hardware key, only the owner for now (Q685); setup and who appoints (Q686).

**Only the owner can do:** create the company's Google account, set it to require a security key, and buy two keys.
