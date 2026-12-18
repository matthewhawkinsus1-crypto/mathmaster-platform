# District administrators in the app: the screens (design for the owner; nothing is built yet)

*2026-12-18. The roles lane. The plan this belongs to is `docs/plans/2026-12-17-district-admin-a3-plan.md`, and the build plan is `docs/plans/2026-12-17-district-admin-build-plan.md` ("the browser change before 5a"). The owner approves this page before any screen is built.*

## What this page decides

Today one person, the MathMaster administrator, sees the **Administration** workspace. It has five tabs: Classes (with Platform health), Accounts, Coverage, AI and Reset. This page says what two new kinds of administrator see, what today's administrator keeps, and what everyone sees when something is not allowed.

**Nothing changes for anyone until two things are true:**
- the server's district-administrator switch is on (the owner's decision, later);
- the new screens' own switch in the browser is on (also the owner's, later).

## 1. Who sees what

| Who | Signs in as | Sees | Does not see |
|---|---|---|---|
| **District administrator** (for example, a district's math coordinator) | a teacher of their district, whose staff record holds `districtAdmin` (given by the operator script, never in the app) | Administration with **two tabs**:<br>• **Classes**: their district's classes; edit, archive, change the teacher to another teacher of their district.<br>• **Accounts**: their district's students (move to a class, reset a PIN, turn an account off) and their district's teachers (turn access on or off). | another district's anything; adding a student or a class (for now); the audit log (for now); Coverage, AI, Reset, Platform health; changing another district administrator's access, or their own |
| **Platform administrator** (the company's own account) | the platform's address, with no district | **Coverage** and **Platform health** only | any district's students, classes or grades; the teacher screens |
| **Today's MathMaster administrator** | as today | everything as today, plus the platform's own actions in the audit log, marked **Platform** (once the server switch is on) | nothing new is hidden |
| **School staff** (a school's administrator) | — | nothing new. School administrators are a later design (`schoolAdminOf` in the build plan). | — |

**What "for now" means.** A new student or class would be saved with no district until new records carry their district. The owner turns that on separately (`stampNewWrites`). Until then, only today's administrator adds them. The audit log needs one index (N1 below) before a district administrator can be shown their own district's lines.

## 2. The screens, with pictures

Each picture is a mock-up, not the real screen: the real screens keep today's look. Each is shown at laptop width and at phone width. The HTML mock-ups are in `mockups/` and the pictures in `pictures/`.

### 2.1 District administrator: Classes

![Classes, laptop](pictures/d1-district-admin-classes-laptop.png)
![Classes, phone](pictures/d1-district-admin-classes-phone.png)

- Lists only their district's classes.
- The **Add a class** button shows but cannot be used, with a one-line reason.
- Changing a class's teacher offers only teachers of their district. The server refuses anything else, whatever the screen offers.
- Callables used, all existing: `listClasses`, `saveClass` (an existing class only), `setClassStatus`.

### 2.2 District administrator: Accounts

![Accounts, laptop](pictures/d2-district-admin-accounts-laptop.png)
![Accounts, phone](pictures/d2-district-admin-accounts-phone.png)

- **Students:** move to a class, reset a PIN, turn an account off; combine two accounts and delete permanently, as today's administrator does, for their own district's students only. **Add a student** cannot be used, with a reason.
- **Teachers:** turn access on or off for their own district's teachers. Their own row, and any other district administrator's, cannot be changed here: it says "Changed by the MathMaster administrator".
- **Audit log:** a one-line note in its place.
- Callables used, all existing: `listSignInAccess`, `setStudentClass`, `setStudentAccountStatus`, `resetStudentPasscode`, `combineStudentAccounts`, `permanentlyDeleteStudent`, `assignStudentToTeacher`, `setTeacherAccess`, `setAssignmentRepairerAccess`, `setStudentName`, `setStudentSisId`.

### 2.3 Every state: loading, empty, refused, failed

![Empty and refused, laptop](pictures/d3-district-admin-empty-refused-laptop.png)
![Empty and refused, phone](pictures/d3-district-admin-empty-refused-phone.png)

| State | What the screen shows |
|---|---|
| **Loading** | today's loading row, unchanged |
| **Empty** | "Your district has no classes yet. The MathMaster administrator adds them." (and the same for students and teachers) |
| **Refused** | the server's own sentence, in red, for example "A district administrator acts on the students, classes and staff of their own district only." Then: nothing was changed. |
| **Failed** | "Loading your district failed. Try again in a moment." |
| **Not for you** (a link to another district's class, an old bookmark) | the refused state; nothing of that record is shown |
| **Switch off** | exactly today's screens: a district administrator sees the teacher app only, as today |

### 2.4 Platform administrator: Coverage and Platform health

![Platform, laptop](pictures/d4-platform-admin-laptop.png)
![Platform, phone](pictures/d4-platform-admin-phone.png)

- A standing note: "You are signed in as the platform. You see no district's students, classes or grades."
- Callables used, all existing, on the platform's list: `rebuildPathCoverage`, `getPathRuntimeStatus`, `managePlatformHealthReporting` and the other coverage tools of `PLATFORM_OPERATIONS`.

### 2.5 Today's administrator: the audit log

![Audit log, laptop](pictures/d5-todays-admin-audit-laptop.png)
![Audit log, phone](pictures/d5-todays-admin-audit-phone.png)

- The platform's own actions appear among the lines, marked **Platform**. This happens only once the server switch is on; before that, nothing changes.
- Callable used, existing: `listAdminAuditLog` (A3's C2).

## 3. The browser switch, and proof that nothing is added to the first load

- **One switch of its own,** `DISTRICT_ADMIN_SCREENS`, off. It is defined at build time, the way slice N's two browser switches are (`vite.config.js` defines a global from it). With it off, the code that reads the new labels is removed from the built files altogether.
- **The new screens live in the Administration workspace,** which is already loaded only when it is opened (`useOnDemandCode` in `TeacherWorkspace.jsx`). Nothing a teacher or student opens first grows.
- **Proof, run with the build:**
  - `npm run budget:exact`, switch off: the first load is the same files at the same raw sizes as without the change (slice N's measure);
  - switch on: the growth is in the Administration piece only.

  Both results go in the build's README.
- **The labels the screens read** (`districtAdmin`, `platformAdmin`, `district`) come from the sign-in itself. The screens never decide anything on their own: every action is the server's, which refuses what is not allowed (A2b, B7, C1). A screen that offered too much would only show a refusal.

## 4. Named list for the owner: anything new

| # | Kind | What | Recommendation |
|---|---|---|---|
| N1 | **Index** | on the audit log, by district and time | **Yes** (the lead): a district administrator then sees their own district's lines. Only lines written after new records carry their district are found. |
| N2 | **Rule** | the browser reads the platform's log directly | **No** (the lead): the server already shows it to today's administrator (`listAdminAuditLog`) |
| — | **Changed answer** | `listAdminAuditLog` also returns the platform's lines to today's administrator, once the server switch is on (C2) | on the owner's list as a change under the switch |

**No new server function, and no new callable input.** Every screen above uses callables that exist today.

## 5. What the owner is asked

1. Who sees what (section 1), and the "for now" limits (no adding, no audit log).
2. The screens and their states (section 2).
3. The browser switch, and nothing added to the first load (section 3).
4. N1 and N2 (section 4).
