# District administrators in the app: the screens (design for the owner; nothing is built yet)

*2026-12-18. **Approved by the owner with W2** the same day. Revised before that with audit three's five changes (row `71dbc199f`) and the owner's word on N1 and N2. The roles lane. This page belongs to the plan in `docs/plans/2026-12-17-district-admin-a3-plan.md`. The build plan is `docs/plans/2026-12-17-district-admin-build-plan.md` ("the browser change before 5a"). The owner approves this page before any screen is built.*

## What this page decides

Today one person, the MathMaster administrator, sees the **Administration** workspace. It has five tabs: Classes (with Platform health), Accounts, Coverage, AI and Reset. This page says three things:
- what two new kinds of administrator see;
- what today's administrator keeps;
- what everyone sees when something is not allowed.

**The screens need the server to answer some people more than it does today.** The first version of this page said "no new server function and no new callable input". That holds for functions and inputs, but **several existing callables must give a district administrator, or the platform's account, more than they give them today.** Section 4 names each of these changes, says who gains what, and says whether it is already built behind a switch or still needs the owner's word.

**Nothing changes for anyone until both switches are on:**
- the server's district-administrator switch (`districtAdminGates`; the owner's decision, later);
- the new screens' own switch in the browser (`DISTRICT_ADMIN_SCREENS`; also the owner's, later).

## 1. Who sees what

| Who | Signs in as | Sees | Does not see |
|---|---|---|---|
| **District administrator** (for example, a district's math coordinator) | a teacher of their district, whose staff record holds `districtAdmin` (set by the operator script, never in the app) | **Their own teacher screens, unchanged**, as today, if they teach. Plus an **Administration** workspace with two tabs:<br>• **Classes**: their district's classes. They can edit a class, archive it, or hand it to another teacher of their district.<br>• **Accounts**: **all their district's students, not only their own.** They can move a student to a class, reset a PIN, change a name or district ID, or turn an account off. They also see their district's teachers and can turn access on or off. And they see **their district's lines of the audit log.** | anything of another district; adding a student or a class (for now); audit-log lines from before their district's records were labelled; Coverage, AI, Reset, Platform health; changing their own access or another district administrator's |
| **Platform administrator** (the company's own account) | the platform's own address, with no district and no teacher role | **a screen of its own** (not the teacher app) with **Coverage** and **Platform health** only | any district's students, classes or grades; the teacher screens |
| **Today's MathMaster administrator** | as today | everything as today. Once the server switch is on, the audit log also shows the platform's own actions, marked **Platform**. | nothing new is hidden |
| **School staff** (a school's administrator) | — | nothing new. School administrators are a later design (`schoolAdminOf` in the build plan). | — |

**What "for now" means.** A new student or class would be saved with no district until new records carry their district. The owner turns that on separately (`stampNewWrites`). Until then, only today's administrator adds students and classes.

The same rule limits the audit log. A district administrator is shown only lines that carry their district, so lines written before that switch is on are never shown to them.

**Which students a district administrator sees.** A student belongs to a district administrator's list **through their class**: the class must carry the district. So:
- a student in no class is not on their list;
- a student whose class does not carry a district yet is not on their list either;
- moving a student "out of every class" takes the student off their list at once. Afterwards only today's administrator, and the teacher the student is assigned to, see that student.

So **the classes' district labels are filled in first** (the class district backfill), before the switch goes on. Otherwise a district administrator would see too few students, never too many.

## 2. The screens, with pictures

Each picture is a mock-up, not the real screen: the real screens keep today's look. Each is shown at laptop width and at phone width. The HTML mock-ups are in `mockups/` and the pictures in `pictures/`.

### 2.1 District administrator: Classes

![Classes, laptop](pictures/d1-district-admin-classes-laptop.png)
![Classes, phone](pictures/d1-district-admin-classes-phone.png)

- Lists only their district's classes.
- The **Add a class** button shows but cannot be used, with a one-line reason.
- **Where the list of teachers for "hand to another teacher" comes from:** the same place today's screen gets it, the teacher list in `listSignInAccess`'s answer (`ClassesAdmin.jsx` reads it at lines 56–59). Today that list is empty for anyone but today's administrator. It needs change **W2** in section 4: the list gives a district administrator their own district's teachers. When the district has no other active teacher, the picker is empty and the screen says "Ask the MathMaster administrator to hand this class to another teacher."
- Whatever the screen offers, the server refuses a teacher of another district, and an address with no staff record (C1).
- **Callables used, all existing:**
  - `listSignInAccess`, for the classes and the teachers. The screen does **not** use `listClasses`; see W5.
  - `saveClass`, for an existing class only.
  - `setClassStatus`.

### 2.2 District administrator: Accounts

![Accounts, laptop](pictures/d2-district-admin-accounts-laptop.png)
![Accounts, phone](pictures/d2-district-admin-accounts-phone.png)

- **Students: all of their district's students,** whoever teaches them (W1). They can:
  - move a student to a class;
  - reset a PIN (W3);
  - change a name or district ID (W4);
  - turn an account off;
  - combine two accounts, or delete one permanently, as today's administrator does.

  All of this is for their own district's students only. **Add a student** cannot be used, with a reason.
- **Teachers: their own district's teachers** (W2). They can turn access on or off. Their own row, and any other district administrator's, cannot be changed here: it says "Changed by the MathMaster administrator".
- **Audit log:** their district's lines, newest first (W7). A note says that changes from before their district's records were labelled are not shown.
- **Callables used, all existing:**
  - `listSignInAccess`, `setStudentClass`, `setStudentAccountStatus`, `resetStudentPasscode`;
  - `combineStudentAccounts`, `permanentlyDeleteStudent`, `assignStudentToTeacher`;
  - `setTeacherAccess`, `setAssignmentRepairerAccess`, `setStudentName`, `setStudentSisId`;
  - `listAdminAuditLog`.

### 2.3 Every state: loading, empty, refused, failed

![Empty and refused, laptop](pictures/d3-district-admin-empty-refused-laptop.png)
![Empty and refused, phone](pictures/d3-district-admin-empty-refused-phone.png)

| State | What the screen shows |
|---|---|
| **Loading** | today's loading row, unchanged |
| **Empty** | "Your district has no classes yet. The MathMaster administrator adds them." (and the same for students, teachers and the audit log). The students' list also says: "Students in no class, or in a class not yet labelled with your district, are not shown here. The MathMaster administrator can see them." |
| **Refused** | the server's own sentence, in red, for example "A district administrator acts on the students, classes and staff of their own district only." Then: nothing was changed. |
| **Failed** | "Loading your district failed. Try again in a moment." |
| **Not for you** (a link to another district's class, an old bookmark) | the refused state; nothing of that record is shown |
| **Switch off** | exactly today's screens: a district administrator sees the teacher app only, as today |

### 2.4 Platform administrator: Coverage and Platform health, on a screen of its own

![Platform, laptop](pictures/d4-platform-admin-laptop.png)
![Platform, phone](pictures/d4-platform-admin-phone.png)

- **Today the platform's account cannot reach any screen.** Its sign-in carries no teacher or student role, and the app signs out any sign-in with no role ("Your account is not set up for MathMaster yet", `AuthProvider.jsx`). The app shows only the teacher or the student app (`App.jsx`).
- So, behind `DISTRICT_ADMIN_SCREENS` (section 3):
  - `AuthProvider.jsx` lets through a sign-in whose labels say platform administrator, instead of signing it out;
  - `App.jsx` gains a third branch for it;
  - that branch opens a **shell of its own**, a new file loaded only when this branch is taken (for example `src/app/platform/PlatformShell.jsx`), outside the teacher workspace.
- A standing note: "You are signed in as the platform. You see no district's students, classes or grades."
- **Callables used, all existing,** on the platform's list (`PLATFORM_OPERATIONS`): `rebuildPathCoverage`, `getPathRuntimeStatus`, `managePlatformHealthReporting` and the other coverage tools. Each already admits the platform's account when the server switch is on (W6).

### 2.5 Today's administrator: the audit log

![Audit log, laptop](pictures/d5-todays-admin-audit-laptop.png)
![Audit log, phone](pictures/d5-todays-admin-audit-phone.png)

- The platform's own actions appear among the lines, marked **Platform**. This happens only once the server switch is on; before that, nothing changes.
- Callable used, existing: `listAdminAuditLog` (C2; W7).

## 3. The browser switch, and proof that nothing is added to the first load

- **One switch of its own,** `DISTRICT_ADMIN_SCREENS`, off. It is set when the app is built, the way slice N's two browser switches are (`vite.config.js` defines a global from it). With it off, the new code is removed from the built files altogether.
- **The files it touches**, named because some of them are part of what every person loads first:

  | File | Change | Loaded |
  |---|---|---|
  | `src/auth/AuthProvider.jsx` | lets the platform's sign-in through (2.4) | first load: sign-in code |
  | `src/App.jsx` | a third branch for the platform's sign-in (2.4) | first load |
  | `src/app/platform/PlatformShell.jsx` (new) | the platform's own screen | only when that branch is taken |
  | `src/app/teacher/TeacherWorkspace.jsx` | the Administration workspace also opens for a district administrator. Today it opens only for today's administrator (`rootAdminUiEligible`, line 317). | the teacher piece, loaded once a teacher signs in |
  | `src/app/teacher/administrationView.jsx` and `src/components/admin/*` (Classes, Accounts) | the district administrator's view of the two tabs | the Administration piece, loaded only when it is opened (`useOnDemandCode`, line 321) |

- **Proof, run with the build, both results written in the build's README:**
  - **Switch off:** with `npm run budget:exact`, the first load is byte for byte today's: the same files at the same sizes (slice N's measure). The teacher piece and the Administration piece are byte for byte today's too.
  - **Switch on:** the growth is measured and named, file by file. It is in the first load (the sign-in code and `App.jsx`: the platform branch and the label check), in the teacher piece (`TeacherWorkspace.jsx`: who may open Administration), in the Administration piece, and in the new platform shell. The first version of this page said "the growth is in the Administration piece only". That was wrong: the sign-in code and the teacher piece grow too.
- **The labels the screens read** (`districtAdmin`, `platformAdmin`, `district`) come from the sign-in itself. The screens never decide anything on their own: every action is the server's, which refuses what is not allowed (A2b, B7, C1). A screen that offered too much would only show a refusal.

## 4. Named list for the owner: what the server answers differently

**The server answers that widen.** Each is under the server's switch (`districtAdminGates`, or `issueRoleClaims` for the platform's sign-in), off as shipped; off, every answer is today's.
- "Built" means it is in the lane's patches and has been checked by the audits. It is not on `main` and not deployed.
- "Not built" means it needs the owner's word before it is built.

| # | Callable | Who gains what | State |
|---|---|---|---|
| **W1** | `listSignInAccess` (students, classes) | **A district administrator** gains **their district's students** (by their class's district), whoever teaches them, and **their district's classes**. Today they see only their own students and classes, as any teacher does. | Built (A2b). |
| **W2** | `listSignInAccess` (teachers) | **A district administrator** gains **their district's teachers**, five things each: address, on or off, repairer or not, signed in yet, and **`accessLevel`**, which says "districtAdmin" for a district administrator (so the screen can show the badge and "Changed by the MathMaster administrator", as picture d2 does). Never another district's teacher and never today's administrator's own row. Today the list is empty for anyone but today's administrator, and today's administrator's list stays exactly as it is. This is the teacher picker's source (2.1). | **Approved by the owner on 2026-12-18** ("approve design with W2"); the fifth field by the lead's ruling, the same day. Being built. |
| **W3** | `resetStudentPasscode` | **A district administrator** gains **"reset a PIN" for any student of their district**. Today only the student's own teacher (or today's administrator) can. | Built (A2b). |
| **W4** | `setStudentName`, `setStudentSisId` | **A district administrator** gains **changing the name and the district ID of any student of their district**. Today only the student's own teacher (or today's administrator) can. | Built (A2b). |
| **W5** | `listClasses` | **Nobody gains anything.** The screens do not call it (they read classes from `listSignInAccess`, W1). Today it gives every teacher every district's classes while the listing switch is off. That is a known finding of the district work, closed by that switch, and a district administrator gains nothing there that every teacher does not already have. | **No change proposed.** If the owner prefers, it can be confined to the district administrator's district even while the listing switch is off, as a later named change. |
| **W6** | the platform's sign-in (`resolveSignedInRole`), and the platform tools | **The platform's account** gains a sign-in with no role and no district, labelled platform administrator, and gains the coverage and health tools of `PLATFORM_OPERATIONS`. It gains no district's records: it is no teacher, so every callable that asks for a teacher refuses it, and so does every district administrator's gate. | The sign-in is already on `main`, under `issueRoleClaims` (off). The tools' admitting it is built (A2a). The screen that uses it (2.4) is not built. |
| **W7** | `listAdminAuditLog` | **Today's administrator** gains the platform's own lines, marked **Platform** (C2). **A district administrator** gains **their own district's lines**, newest first, written after their district's records were labelled (N1). Today's administrator's half: built (C2). The district administrator's half: **approved by the owner on 2026-12-18 (N1), built (`slice-patches/A3/N1.patch`) and passed by the first audit (row `f299b5282`).** Not on `main`, not deployed. |

**Index and rule:**

| # | Kind | What | The owner's word |
|---|---|---|---|
| N1 | **Index** | on the audit log, by district and time | **Approved** (2026-12-18). Built with W7's district half and passed by the first audit. **Two things for the day the switch goes on:**<br>• the index ships with the next release after the merge, whatever the switch says;<br>• the index must be finished building before `districtAdminGates` goes on, or a district administrator's audit log fails to load. |
| N2 | **Rule** | the browser reads the platform's log directly | **Not built** (2026-12-18). The server already shows it to today's administrator (W7). |

**No new server function, and no new callable input.** What changes is what existing callables answer (W1–W7 above).


## 5. What the owner is asked

1. Who sees what (section 1), and the "for now" limits: no adding, and no audit lines from before labelling.
2. The screens and their states (section 2), including the platform's own screen.
3. The browser switch, the files it touches, and the proof (section 3).
4. The changed answers W1–W7 (section 4). The owner approved the page with W2 on 2026-12-18.
