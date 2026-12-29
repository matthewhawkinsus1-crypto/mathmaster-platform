# Setting up a new district on screen

**Date:** 29 December 2026. **Lane:** `claude/lane-new-district-setup` (piece 1 of the owner's Q684).
**Status:** design, for audit one. Base: `9c9f13f819e7` (tree `3e6118ccb1e2`). Nothing here is switched on.

## In short

- **Most of this was designed, approved and built in December, then never merged.** The owner approved the district administrator's screens on 18 December (`docs/design/district-admin-2026-12/design.md`, with W2). The server gates and the screens are 14 audited patches on `claude/lane-roles-district-admins`, cut on a `main` of 19 December. This page does not design them again.
- **What was left out then is what a new district needs first:** a district administrator could not add a teacher, a class or a student. The reason given was that new records did not carry their district. They have since release R1.
- **So this piece is:** the December screens brought to today's base, plus adding people and classes, plus a short list that says what to do next.
- **After it,** the company does the first steps and the district's own administrator does the rest alone. Appointing the first administrator is a terminal step **only until the company's own account exists** (Q686, 29 December).

## 1. Who may create whom

| | Creates | Where | Today |
| --- | --- | --- | --- |
| **The company** | the district's record; the district's **first** administrator, a person the district names in writing | the company's own account, in its "setup" power (Q686). Until that account exists: the owner's terminal | the record: a tool exists. The administrator: **no tool** |
| **District administrator** | teachers, classes and students **of their own district** | Administration, on screen | cannot: the role is off, and the audited patches refuse all three |
| **District administrator** | another administrator | not on screen (asked with the company sign-in design) | cannot |
| **Teacher** | nothing here. They hand out their class's code, as today | Student Access | as today |
| **Student** | their own PIN, with the class code | the sign-in page | as today |
| **Today's root administrator** | people and classes of **their own** district only | Administration | as today. Refused for another district |

Nobody creates anything in a district that is not on their own sign-in. No screen anywhere offers a choice of district.

## 2. The whole path, step by step

**The company's steps, before anyone signs in.** At the owner's terminal only until the company's account exists. Then T1, T3 and T4 are that account's "setup", and X3 stays as the spare (section 7).

| Step | What | Reads | Writes | State |
| --- | --- | --- | --- | --- |
| T1 | The district's record, from a profile file | the current district's count; the rules' switch | `districts/{id}` and its policy settings | tool exists (`write-district-record.mjs`) |
| T2 | Readiness for the new district | that district's records and sign-ins, counted | nothing | tool exists (`district-readiness.mjs`) |
| T3 | Appoint the first administrator | the district's record; the staff record at that address | one staff record with its district and the role; one line in that district's log | **to be built** (section 7, X3) |
| T4 | Tell that person to sign in with that address | | nothing | a person does it |

**Where the two designs meet:** "setup" ends for a district when its first administrator signs in, which is S1 below. Everything from S1 on is that person's, here. Both leave the same thing behind: one staff record that names its district and holds the role, and one line in that district's log. The company account is designed on `claude/lane-company-sign-in-design`, not here.

**On screen, by the district's administrator, alone:**

| Step | What | Reads | Writes, each with the district | Server function |
| --- | --- | --- | --- | --- |
| S1 | Signs in with Google | their own staff record | the sign-in's labels: teacher, their district, administrator | `resolveSignedInRole` |
| S2 | Opens **Administration** | their district's staff, classes and students | nothing | `listSignInAccess` |
| S3 | Adds teachers by address | the staff record at that address, if any | one staff record; one log line | `setTeacherAccess` |
| S4 | Creates a class and gives it a teacher | that teacher's staff record | one class; one log line | `saveClass` |
| S5 | Adds students to a class, one at a time | the class; whether the number is taken | the student, their sign-in key, one log line | `createStudentAccount` |
| S6 | Each teacher gives out their class code | | | as today |

No new server function and no new input. S3 to S5 call functions that exist.

**S5 by a pasted list** exists and is switched off for everyone (`PASTED_LIST_ROSTERING`). Its button follows whoever may use the single form, so it works here the day the owner turns it on. It is not turned on by this piece.

## 3. The screens

Two tabs, as approved: **Classes** and **Accounts**. Three additions.

### 3.1 "Set up your district", at the top of Classes

Shown while any of the first three lines is not done. Each line has a tick or a button.

> **Set up your district**
> 1. **Add your teachers.** They sign in with the Google address you enter. · *Add teachers*
> 2. **Create a class for each teacher.** A class needs its teacher first. · *Create a class*
> 3. **Add students to their classes.** · *Add students*
> 4. **Teachers do the rest.** Each teacher finds their class code under Student Access. Students use it once, the first time they sign in.

- It is drawn only once the lists have been read. A load that failed says so and calls nothing empty.
- A line is done when the lists the screen already holds say so: one teacher besides the administrator, or a class with a teacher; one class with a teacher; one student. Nothing extra is read or stored.
- A line that cannot be done yet says why in place of its button: "Add a teacher first." and "Create a class first."
- An administrator who also teaches may choose themselves as a class's teacher.

### 3.2 The three forms

They are today's forms, with today's checks, on the same tabs. What changes for a district administrator:

| Form | In place of the approved "for now" sentence |
| --- | --- |
| Accounts, **Add a teacher** | "Your teacher signs in with this Google address. They see the students in the classes you give them." |
| Classes, **Create a class** | today's form. The teacher list is their own district's |
| Accounts, **Create student account** | today's form. A class must be chosen. A student already there can be moved to a class, never out of every class |

### 3.3 Home, for an administrator with no class

Today Home tells a new administrator to "ask your administrator to create a class". With the switch on it says "Create a class in Administration", and the button opens it. A teacher who is not an administrator reads what they read today.

### 3.4 What this administrator still does not see

Their Home, Students, Grades and Analytics show the classes they teach, as for any teacher. A coordinator who teaches nothing sees people and classes in Administration, and no school-wide grades. That was approved as such in December. It is a separate piece if the owner wants it.

## 4. What is refused, and with what words

The server refuses; the screen shows its sentence, then "Nothing was changed."

| When | Words | From |
| --- | --- | --- |
| Anyone who is not an administrator | "This action is restricted to the MathMaster root administrator. …" | today |
| A student, class or teacher of another district | "A district administrator acts on the students, classes and staff of their own district only." | audited patch C1 |
| Adding a teacher whose address is already in another district | the sentence above | **new, X2** |
| Changing another administrator's access, or one's own | "A district administrator cannot change another district administrator's access." | audited patch B7 |
| A class for a teacher who is not added or is turned off | "… is not an active MathMaster teacher. Add them under Teachers first." | today |
| A student with no class | "Choose a class for this student." | **new, X2** |
| A student number that is taken | "That student ID already exists in MathMaster. …" | today |
| A district that is not active | "This account is not assigned to a district." | today |

**Unlike the root administrator, a district administrator may not create a student without a class:** they see students through their classes, so such a student would vanish from their list the moment they were made.

## 5. The switches

| Switch | Where | Off | On |
| --- | --- | --- | --- |
| `issueRoleClaims` | server, on the base | nobody's sign-in says administrator | a staff record's role reaches the sign-in |
| `districtAdminGates` | server, in the audited patches | every gate is the root administrator's | the gates also admit a district's administrator, for their own district |
| `DISTRICT_ADMIN_SCREENS` | website, in the audited screens patch | the build is today's, byte for byte | the two tabs |
| **`DISTRICT_SETUP_SCREENS`** | website, **new** | the approved screens, with "added by the MathMaster administrator for now" | sections 3.1 to 3.3 |

- The new one does nothing unless `DISTRICT_ADMIN_SCREENS` is on too; the build refuses it alone.
- **Order:** X1 and X2 released, then the index in patch N1 of December finished building, then the two server switches, then the two website switches, then the first administrator is appointed. Each is the owner's yes.
- **The current district notices nothing** at any step until one of its own staff records is given the role.
- **Way back:** turn the website switches off (the screens go; what was created stays), or turn `districtAdminGates` off (every action is refused at once).

## 6. What must be true before a second district adds its first student

- **How a new district's students sign in** must be live before a second district adds students (section 7, X4). This piece builds nothing for it.
- **Teachers without a Google account** have no way in: no screen makes one. The first administrator should know before they list their teachers.
- **Bell times, marking periods and course settings** start as the built-in ones for a new district. Each is that district's own copy already.

## 7. What is needed outside the website, asked for and not written here

| # | Where | What | Why |
| --- | --- | --- | --- |
| **X1** | `functions/`, one rules block, one index | the 13 audited server patches of December (A2a, B1 to B7, C1 to C3, N1, W2), brought to today's `main` | without them no gate admits a district administrator. They do not apply as they are: the files have moved |
| **X2** | `functions/accountsFunctions.js` | lift three refusals those patches make "for now": a new teacher, a new class, a new student. **The full list of rules it must hold is on the lanes lead's board** (`docs/handoffs/lanes-lead.md` on `claude/lanes-lead`, the entry of 17:59 UTC, 29 December). It also names the server side of permanent deletion, now that the owner said yes to question 5 | the first thing a new district needs. |
| **X3** | `scripts/` | `set-district-admin.mjs`: gives or takes the role for one address in one named district. Dry run first, plan fingerprint, project typed twice, a receipt, a line in that district's log. Refuses an address in another district, and a district that is neither active nor open for the company account's setup. **It can turn off a district's last administrator only to replace them:** on the district's written request, which the operator types that they hold. Turning that person off is its own step, and they are told. The new one is refused while any administrator of that district is still on. Otherwise the last one cannot be removed | listed in the December plan (A4, script 1) and never built. It is needed first, and it **stays after the company's account exists**, as the spare for the first administrator, and for what that account may not do: a second administrator, taking the role away, and replacing a sole administrator who has left. The rule for the last is the owner's question 10 on `claude/lane-company-sign-in-design` |
| **X4** | `functions/` | a second district's students get ids of the kind decided on 10 December (decision I3), from its first student | needed before that first student. The integrator has the detail |

No change to `firestore.rules` beyond the block already in A2a: the rules on the base know the district administrator (slice R).

## 8. Questions for the owner

Three were asked here, 3 to 5. The owner said yes to all three on 29 December 2026, as worded: to the choices and to building them switched off, not to a merge, a release or a switch.

1. *Asked with the company sign-in design* (`claude/lane-company-sign-in-design`, its questions 7 and 10), so that you are asked once: how a first administrator is entered before the company's account exists.
2. *Asked with the company sign-in design*, the same: a second administrator. Nothing lets the company account appoint one.
3. **May a district's administrator add teachers, classes and students of their own district without anyone at MathMaster approving each one?** Recommended: yes. Every addition is in their district's log. **Answered: yes, the owner, 29 December 2026 (lanes lead's board, 20:59 UTC).**
4. **Should the first administrator be entered only after you have confirmed the district's agreement is signed?** Recommended: yes. The tool would ask the operator to type that you have. **Answered: yes, the owner, 29 December 2026 (lanes lead's board, 20:59 UTC).**
5. **At launch, should permanent deletion of a student be left off the district administrator's screen?** Recommended: yes. They can turn an account off, which keeps its records. In December you approved a page that shows it; this would hold it back until you decide whether a second person must agree. **Answered: yes, the owner, 29 December 2026 (lanes lead's board, 20:59 UTC).** The build leaves it off the screen; the server side is part of X2.

Not asked: company staff access. Your answers stand (Q685: view-only, one district at a time, logged). Setting up a district this way needs nobody at MathMaster to see a student.

## 9. Not in this piece

A company sign-in that moves between districts; the set-up codes and the sign-in page; the calendar for each district; hiding tools that are off; the starter lesson; school administrators (December patches SA1 to SA3).

## 10. The build

| Part | What | Waits for |
| --- | --- | --- |
| 1 | `DISTRICT-ADMIN-SCREENS`: December's screens patch on today's base, off | nothing |
| 2 | `DISTRICT-SETUP-SCREENS`: sections 3.1 to 3.3, off, on top of part 1 | question 3 to be switched on, not to be built |

**Proof for each:**
- Off: every built file equals the base's, by content.
- On, in a browser with made-up people: a district with nothing in it, set up from the first teacher to the first student; every refusal in section 4; laptop, Chromebook and phone.
- The emulator suites under the district rules can show parts 1 and 2 only once X1 and X2 exist. Until then the server in the browser checks is a stand-in, and the delivery says so.
