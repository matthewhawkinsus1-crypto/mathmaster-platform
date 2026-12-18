# School administrators: who they are, what they see, and what the server must change (design for the owner; nothing is built)

*2026-12-18. The roles lane, on the lead's order of the same day. This page goes to audit three, then to the lead, then to the owner. **Nothing on it is built until the owner approves it.** It is written in the same form as the district administrators' page (`docs/design/district-admin-2026-12/design.md`). It builds on:*
- *the build plan's section 5 (`docs/plans/2026-12-17-district-admin-build-plan.md`);*
- *the schools design (`docs/plans/2026-12-10-schools-as-records-design.md`, S1 to S7);*
- *the restroom pass's steps 5 and 6 (`docs/plans/2026-12-18-restroom-pass-steps-5-6-and-the-pilot.md` on `claude/district-platform-phase2`).*

*Facts about the code were read on `main` at `33782fbd1` and on the spine at `de2c5adbe`.*

## What this page decides

The owner decided on 2026-12-16 that **"school administrators see their school"**, for the restroom pass. Two pieces of the pass need one:
- **function 11**, the school's passes;
- **function 12**, sharing a class.

Nothing exists for school administrators today:
- no school-administrator role;
- no gate `requireSchoolAdmin` and no staff field `schoolAdminOf`;
- no sign-in for staff who do not teach (`schoolStaff`);
- no school on a class (`classes/{id}.school`);
- no list of a district's schools for a screen (`listDistrictSchools`).

The `schools` collection and its store are built (`functions/lib/schoolStore.js`). Their switch, `SCHOOL_SWITCHES.records`, is off, and no school record has been written.

This page says:
1. who a school administrator is, and how one is named;
2. what they see, and what they do not;
3. where a class's school comes from, and how existing classes get one;
4. a **named list of every server change**, with who gains what;
5. the switches, the first-load cost, and the order of turning things on, beside `districtAdminGates` and the restroom pass's function 11;
6. what is the owner's to decide, with a suggestion for each.

## 1. Who a school administrator is, and how one is named

**A school administrator** is a school's principal, an assistant principal, or a campus administrator. They belong to one district and look after one or more of its schools. They may also teach a class, or not.

**How one is named: by an operator script, never in the app.** A person runs the script from the company's machine. It works like the district administrator's script (`scripts/set-district-admin.mjs`, designed as A4 script 1; not built yet). It:
- shows a dry run first, then writes only when asked;
- writes a receipt, and one line in that district's own log;
- writes three things onto the person's staff record (`teacherDirectory/{email}`):
  - `roles` gains `'schoolAdmin'`;
  - `schoolAdminOf: ['sch-…']`, the schools they administer: one or more of their own district's active schools;
  - `teaches: false`, only for someone who teaches no class (see 1.1).

The script refuses:
- a school of another district;
- a closed school;
- a person whose staff record names no district, or another district;
- today's MathMaster administrator.

Its undo (`--remove`) takes the role away. As with the district administrator, a sign-in already issued keeps its labels for up to an hour.

**Nobody names a school administrator in the app:** not today's administrator, not a district administrator, not another school administrator. The build plan proposed letting a district administrator do it through `setTeacherAccess` (its O4). This page drops that, on the lead's word: `setTeacherAccess` does not change.

**Where the school lives:** on the staff record only, which the rules keep server-only. A school is **never a sign-in label** (schools design S7). Every check reads the staff record on the server.

### 1.1 A school administrator who teaches no class

Today **every active staff record signs in as a teacher** (`resolveSignedInRole`, `accountsFunctions.js:359`). As a teacher, someone who teaches no class would still get what any teacher gets. That is listed in the build plan's section 5, D1:
- every assignment and every answer key in the district;
- the question bank and the modelling labs;
- making assignments.

So a staff record with `teaches: false` gets a sign-in role of its own, **`schoolStaff`**:
- **The rules grant `schoolStaff` nothing.** The rules' `teacher()` asks for the role `teacher` (`firestore.rules:13-15`). A test holds this for every rule.
- **Every callable that asks for a teacher refuses it.** `requireTeacher` asks for the role `teacher` (`functionsCommon.js:493`).
- **It cannot be a class's teacher.** `isAuthorizedTeacher` is the check that a class's teacher of record, or a student's assigned teacher, is a real teacher (`accountsFunctions.js:921, 938, 1087, 1156`). It must also say no to a `teaches: false` record. That is a named change (section 4, S-6).
- **Only the school views accept it:** functions 11 and 12, through `requireSchoolAdmin`.

**A school administrator who also teaches** has no `teaches: false`. They keep the teacher sign-in, with exactly what every teacher has, and gain the school views on top.

## 2. What a school administrator sees, and does not see

| Who | Signs in as | Sees | Does not see |
|---|---|---|---|
| **School administrator who teaches** | a teacher, as today | **Their teacher screens, unchanged.** Plus one new entry, **"Your school"**, which opens the restroom pass's school page (function 11) and its sharing (function 12), for the schools in their `schoolAdminOf` only. | Another school's anything. The district's counts (function 13, the district administrator's). The Administration workspace. Their school's grades, rosters or classes beyond what they already see as a teacher. |
| **School administrator who does not teach** | `schoolStaff` | **A screen of its own**, like the platform's (`PlatformShell.jsx`): a header with their address and school, and **"Your school"** with the same restroom pages. A standing note: "You see your school's restroom passes. You see no grades, assignments or answer keys." | The teacher app. Any assignment, answer key, grade, roster, question bank or modelling lab. Another school. |
| **District administrator** | as on the district page | Everything on that page. They also pass `requireSchoolAdmin` for every school of their own district, and so see every school's restroom page (the build plan's section 5, point 2). | Another district's schools. |
| **Today's MathMaster administrator** | as today | Nothing new is hidden. They do **not** pass `requireSchoolAdmin` unless the owner chooses so (O-S5). | — |
| **Teacher** | as today | Nothing new, except "Shared with you" (the pass's step 6, its own field) when a school administrator shares a class with them. | Anything of a school administrator's. |

**In version 1, a school administrator sees only what a feature grants by name:** the restroom pass's school page and its sharing. **No rule reads the role.** Classes, rosters, grades and reports by school are not in version 1. Each would be its own named change, with its own yes.

**"Your school" with no restroom page yet.** The pass's school page is the restroom lane's step 6, its own build. Until it is built and on, "Your school" is not shown: the school administrator sees exactly today's screens. A `schoolStaff` sign-in sees its shell with the note "Nothing is on for your school yet."

### 2.1 Every state

| State | What the screen shows |
|---|---|
| **Loading** | today's loading row |
| **Empty** | "No passes at your school today." This text is the restroom lane's, on its own page. |
| **Refused** | the server's own sentence, for example "A school administrator sees the schools they look after only." Nothing is shown of that record. |
| **Failed** | "Loading your school failed. Try again in a moment." |
| **The role taken away** | at the next sign-in, a `schoolStaff` account is signed out with "Your account is not set up for MathMaster yet", as today for a sign-in with no role |
| **Switches off** | exactly today's screens. A staff record with `teaches: false` signs in as a teacher, as today (O-S3). |

**Pictures.** The school page itself is the restroom lane's design (its step 6, 2.3). The roles lane adds only:
- the shell for `schoolStaff`, like the platform's;
- the "Your school" entry.

Pictures of these two, at laptop and phone widths, come with the build, before any screen is merged. If the owner wants them before saying yes to this page, they take about half a day (O-S10).

## 3. Where a class's school comes from

**The field is `classes/{id}.school`:** one school id (`sch-` and 12 letters and digits), as the schools design decided (S2, S4). **No `school` means "not yet known"**, never "no school" and never "the main school" (S6, point 5).

**A teacher's schools:** `teacherDirectory/{email}.schools`, a list, the campuses where they teach (S4). It is written **by an operator script**, from the owner's or the district's list, never guessed.

### 3.1 New and edited classes: `saveClass`

Behind `SCHOOL_SWITCHES.records`, which is off:
- **If the teacher of record teaches at one school,** the class gets that school.
- **If they teach at several,** the person saving chooses one of them.
- **If they have none,** the class has no school, and nothing is refused.
- **A school chosen by hand** must be active, of the class's own district, and one of the teacher of record's schools.
  - Today's administrator and a district administrator may choose any active school of that district (O-S6).
  - A teacher may choose only among their own schools.
- **A class handed to another teacher keeps its school** unless the person saving changes it.
- **Off:** `saveClass` writes no `school`, reads no school, and its answer is today's byte for byte.

### 3.2 Existing classes: one pass, from a list a person confirms

Every class that exists today has no school. They get one in **one run of an operator script**, with the owner's go-ahead. It has the backfill tool's shape (schools design S6, step 4):
- **The dry run** reads every class of the district. It proposes a school only where the teacher of record teaches at exactly one school, and lists:
  - each class with its proposed school;
  - **every class whose teacher teaches at two or more schools, for a person to decide, never guessed;**
  - every class whose teacher has no school, left without one and counted.
- **A person confirms the list** (a file they edit and give back), and the run writes only what the file says.
- One collection, one run. A class that already has a different school stops the run. A receipt is written, plus one line in the district's log.
- **It runs after the district backfill of `classes`,** never folded into it (decided by the lead, 2026-12-10).

**Students' own `school`** (schools design S4, copied from the class by `membershipFieldsFor`) is **not part of this page.** Nothing a school administrator sees reads it. The pass reads the class's school, stamped on each pass when it starts (O-S7).

**What the restroom pass does with it** (already built on the spine):
- each pass records its class's school when it starts;
- a pass started before its class had a school is never seen by any school administrator.

The words for the owner (the build plan's D4): *"With 'all schools' on, a pass started in a class that has no school yet is seen by its teacher and counted for the district, but no school administrator ever sees it."*

### 3.3 The district's list of schools

- **The records:** one per campus that uses MathMaster. An operator script writes them with `createSchool` (built, `schoolStore.js`), from the owner's list of campuses. Names and state campus numbers come from the state's directory on the day (S5).
- **In the screens:** `listDistrictSchools` (F8, a new function; section 4) gives:
  - the class form, the names to choose from;
  - the school header, the school's name.

## 4. Named list for the owner: every server change

Each is behind a switch that is off as shipped. Off, every answer is today's byte for byte. **None is built.**

**New server function (one):**

| # | Function | Who may call it | Input | Answer | Who gains what |
|---|---|---|---|---|---|
| **S-1** (F8) | `listDistrictSchools` | Staff of the sign-in's own district: a teacher, a `schoolStaff` sign-in, a district administrator, today's administrator | `{}`. Never a district: it is always the caller's own. | `{ schools: [{ id, name, shortName }] }`, the district's active schools. Administrators (district or today's) also get closed ones, with `status` (the build plan's D3). | **A teacher** learns the names of their own district's active schools, for the class form. **A school administrator** learns their school's name, for the header. Nobody learns anything of another district's schools. No people are in the answer. |

**Changed callables (inputs and answers):**

| # | Callable | Change | Who gains what |
|---|---|---|---|
| **S-2** | `resolveSignedInRole` | A staff record with `roles` holding `'schoolAdmin'` and `teaches: false` signs in as **`schoolStaff`**. The answer is `{ role: 'schoolStaff', email }`, and the sign-in's labels are `{ role: 'schoolStaff', district }`. No `admin`, `rootAdmin`, `assignmentRepairer` or `districtAdmin`. | **A school administrator who teaches no class** gets a sign-in that opens only the school views. Compared with today, this **takes away** the teacher powers such a person would otherwise have. It applies only to records the script marks. |
| **S-3** | `saveClass` | **A new input,** `school` (optional, a school id). **A new stored field,** `classes/{id}.school` (3.1). New refusals: a closed school, another district's school, or a school not among the teacher of record's schools (for a teacher). | **Whoever saves a class** can say its school. That decides which school administrator sees its passes. |
| **S-4** | `listSignInAccess` | **A new answer field,** `school`, on each class, for today's administrator and a district administrator (their own district's classes, W1). | **Those two** see which school each class is in, so Classes can show it and the class form can keep it. A teacher's answer is unchanged. |
| **S-5** | `listSignInAccess` (teachers, W2) | **Not proposed.** A district administrator's staff rows stay at W2's exact five fields. A school administrator would show as `accessLevel: 'teacher'`. | Nobody. If the owner wants a "School administrator" badge, it is a later, named change (O-S8). |

**Changed shared checks (no callable of their own):**

| # | Check | Change | Who gains what |
|---|---|---|---|
| **S-6** | `isAuthorizedTeacher` (`accountsFunctions.js:77`) | Answers **no** for a staff record with `teaches: false`. | **Nobody gains.** A `schoolStaff` person cannot be made a class's teacher of record, nor a student's assigned teacher (`saveClass`, `createStudentAccount`, `assignStudentToTeacher`). |
| **S-7** | `requireSchoolAdmin(request, school)` and `isSchoolAdminOf` (new, in `functionsCommon.js` and `rolePolicy.mjs`) | Passes:<br>• a sign-in whose staff record holds `'schoolAdmin'` and lists that school in `schoolAdminOf`, **when the staff record's district and the school's district both equal the sign-in's district label** (the build plan's D2), and the school is active;<br>• or a district administrator of that district;<br>• or staff inside an entry into that district, once `districtEntry` exists (not built).<br><br>It refuses everyone else, and refuses everything while `SCHOOL_SWITCHES.records` is off (no school can be read). | Nobody gains anything from the gate alone. **Functions 11 and 12 join its named list** (the restroom lane's, its own yes). It is the only door to them. |

**Staff record fields** (written by the operator scripts only; the staff record stays server-only in the rules):
- `roles` may hold `'schoolAdmin'` (`STAFF_ROLES` gains it);
- `schoolAdminOf: ['sch-…']`;
- `teaches: false`;
- `schools: ['sch-…']`.

**Rules: none new.**
- `schools` stays closed to every browser (`allow read, write: if false`).
- `schoolStaff` is granted nothing. A test holds that every rule refuses it, in both the deployed file and the district draft.
- No rule reads `schoolAdmin`, `schoolAdminOf` or `school`.

**Indexes: none new.**
- `listDistrictSchools` reads by district and status, which is equality only (`schoolStore.listSchools`).
- `requireSchoolAdmin` reads one staff record and one school by id.

**Operator scripts** (not server functions; each with a dry run, a receipt and a line in the district's log):
- `create-district-schools`, using the built `createSchool`;
- `set-teacher-schools`;
- `set-school-admin`;
- `assign-class-schools` (3.2).

**Not on this list, and not built by the roles lane:** functions 11, 12 and 13 and the "Shared with you" field are the restroom lane's own named list (its step 6, 2.1).

## 5. The switches, the first-load cost, and the order

### 5.1 The switches (all off as shipped)

| Switch | Where | What it turns on |
|---|---|---|
| `SCHOOL_SWITCHES.records` (exists) | `functions/lib/schoolStore.js` | School records can be read and written: `saveClass`'s school (S-3), `listSignInAccess`'s field (S-4), `listDistrictSchools` (S-1). Off, these answer as today and `listDistrictSchools` answers `{ schools: [] }`. |
| `ROLE_SWITCHES.schoolAdmins` (new) | `functions/shared/platformRoles.mjs` | `requireSchoolAdmin` can pass a school administrator (S-7); `resolveSignedInRole` can give `schoolStaff` (S-2); `isAuthorizedTeacher` reads `teaches` (S-6). Off: the gate passes only a district administrator (if `districtAdminGates` is on), `teaches` is ignored, and nobody is `schoolStaff`. |
| `SCHOOL_ADMIN_SCREENS` (new) | the browser, built in as a constant, like `DISTRICT_ADMIN_SCREENS` | The `schoolStaff` shell, the "Your school" entry, and the class form's school. Off, the built files are byte for byte today's. |

### 5.2 The first-load cost

- **Off:** nothing. Every built file is byte for byte today's, proved as for `DISTRICT_ADMIN_SCREENS` (all files compared by sha256, and `check:first-load`).
- **On, estimated from the district screens' measure:** about 0.1 KB gzip on the first load. That covers:
  - the sign-in code letting `schoolStaff` through;
  - `App.jsx`'s branch for it;
  - the lazy loader of its shell;
  - the "Your school" check on the teacher's Home.
- The shell, the school page and the class form's school list each load **only when opened**, in their own chunks.
- It is measured, byte for byte and file by file, with the build. Anything above 0.2 KB comes back to the lead first.

### 5.3 The order of building and turning on

**Building** (each a patch, gated and audited, on the roles lane's chain):
1. **The district administrators' chain (R … S)** is merged first. `requireSchoolAdmin` lets a district administrator through, so it builds on `districtAdminGates` and its gates.
2. **School records in use:** S-1, S-3, S-4, and the four scripts, behind `SCHOOL_SWITCHES.records`.
3. **The role:** S-2, S-6 and S-7, behind `ROLE_SWITCHES.schoolAdmins`.
4. **The screens:** behind `SCHOOL_ADMIN_SCREENS`.
5. **The restroom lane's functions 11 and 12** are built on S-7 once step 3 is on main. They are its own yes. Function 13 needs only `districtAdminGates`, not this page.

**Turning on** (each step the owner's go-ahead; safe to stop after any of them):
1. The sign-in labels and the district on every sign-in: `issueRoleClaims` and the district claim (the road's steps 18 to 23). `requireSchoolAdmin` compares the sign-in's district label, so nothing passes before this.
2. `districtAdminGates` (the district administrators' step 5).
3. `SCHOOL_SWITCHES.records`, then the operator scripts: the district's schools, the teachers' schools, then **the class pass (3.2)**, after the district backfill of `classes`.
4. `ROLE_SWITCHES.schoolAdmins`, then appointing each school administrator by script.
5. `SCHOOL_ADMIN_SCREENS`, in a release.
6. **The restroom pass's function 11**, deployed and on, after the pass itself (its own steps).

**Before step 3's class pass,** a school administrator would see no passes. Passes started before their class had a school stay unseen by any school administrator (D4).

## 6. What is the owner's to decide

| # | Question | Suggestion |
|---|---|---|
| **O-S1** | Are school administrators named only by an operator script, never in the app? | **Yes, for version 1.** In-app appointing (by a district administrator) can be a later, named change. |
| **O-S2** | In version 1, does a school administrator see only the restroom pass's school page and sharing? | **Yes.** No classes, rosters, grades or reports by school. Each would be its own yes. |
| **O-S3** | Does a school administrator who teaches no class sign in as `schoolStaff`, which the rules and the teacher tools grant nothing, and which cannot be made a class's teacher? | **Yes.** Otherwise they would see every assignment and answer key in the district. Until `ROLE_SWITCHES.schoolAdmins` is on, such a person should not be given a staff record at all. |
| **O-S4** | How is "teaches no class" written? | **`teaches: false` on the staff record, by the script.** A missing field means "teaches", today's meaning, so no existing record changes. |
| **O-S5** | Who passes `requireSchoolAdmin` besides the school's own administrators? | **A district administrator of that district, yes. Today's MathMaster administrator, no:** the restroom pass shows names, and the owner decided "school administrators see their school", not the company. |
| **O-S6** | Who may choose a class's school by hand? | **Today's administrator and a district administrator:** any active school of the district. **A teacher:** only one of their own schools. |
| **O-S7** | Do students get their own `school` now (schools design S4)? | **Not now.** Nothing a school administrator sees reads it. It waits for a feature that does. |
| **O-S8** | A "School administrator" badge in the district administrator's staff list? | **Not in version 1.** W2's five fields stay exactly as approved. |
| **O-S9** | Which campuses, and which teacher teaches at which (schools design S5 and O6)? | **The owner's list of campuses,** names and numbers from the state's directory on the day, each teacher's school confirmed by the owner or the district, never guessed. |
| **O-S10** | Pictures of the `schoolStaff` shell and "Your school" before the yes, or with the build? | **With the build,** before it merges. About half a day if wanted first. |
| **O-S11** | The words of D4 (section 3.2): a pass started before its class had a school is never seen by a school administrator. | **Accept, and run the class pass (3.2) before the restroom pass is on for a school.** |

**After the owner's yes,** the build follows section 5.3. Each patch comes to the first audit as the district administrators' did, and any change beyond this named list comes back first.
