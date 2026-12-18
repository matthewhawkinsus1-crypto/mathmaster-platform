# District administrators, A3: the plan (paper first)

*Revised 2026-12-18 with audit three's three changes (row `ea2bae89f` on `claude/lane-audit-three`) and the first audit's change to `saveClass` (row `a14cf4126`).*

**The lead's go, 2026-12-17:** a plan only. Parts that need no new server function, rule or index are built as patches on the A2b tip, `a55c6f4de`. Everything else is named below for the owner before anything is built.

## 1. What reads `platformAuditLog`

**Why a reader is needed.** With `districtAdminGates` on, the platform's five logged actions (the question bank, coverage, health) go to `platformAuditLog`, not `adminAuditLog`. Nothing reads that collection today, so today's administrator would stop seeing those actions on the audit screen.

**Proposed, to build (C2):** `listAdminAuditLog`, an existing callable, also returns `platformAuditLog`'s lines.
- Only to today's administrator, and only with the switch on.
- Merged by time, under the same limit.
- Off, the collection is empty (nothing writes it), and the answer is exactly today's.
- No new function. The input is unchanged and the rules are untouched (the server reads with its own credentials).
- The output gains lines only for today's administrator, only with the switch on.

**The other way, NOT proposed:** a rules draft letting the platform's administrator read `platformAuditLog` in the browser. That is a rule change: item N2 below, for the owner.

## 2. The nine district callables that must refuse another district's record

A2a's precondition test keeps the switch off until each of the eleven refuses another district's record. B7 covered two (`setTeacherAccess`, `setAssignmentRepairerAccess`). The nine below remain. Each one, with the switch on and a district administrator calling, refuses a record whose district is not the caller's, or is missing. It asks `districtAdminOfRecordFor` of the record it already reads. Off, nothing new is asked.

| Callable | The record it already reads | Refusal (switch on, a district administrator) | Needs |
|---|---|---|---|
| `createStudentAccount` | the class asked for, which is optional | refused outright for a district administrator, class or no class, while new records carry no district (as for a new class and a new staff record) | nothing new |
| `setStudentClass` | the student (grades) and the new class, which is optional | either is not of the caller's district. With no class, the request moves the student out of every class: allowed for a student of their own district, whose record keeps its district | nothing new |
| `setStudentAccountStatus` | the student (grades) | not of the caller's district | nothing new |
| `combineStudentAccounts` | both students (grades) | either is not of the caller's district | nothing new |
| `permanentlyDeleteStudent` | the student (grades) | not of the caller's district | nothing new |
| `assignStudentToTeacher` | the student (grades) and the teacher's staff record | either is not of the caller's district. The staff record itself is read, not `isAuthorizedTeacher`'s yes or no, which also passes a bootstrap address that has no record. A teacher with no staff record is refused for a district administrator | nothing new |
| `saveClass` | the class (when it exists), and the teacher it names | an existing class not of the caller's district, or a named teacher who is not of it or has no staff record (the first audit). A new class is refused for now, as in B7: until writes carry their district, it would carry none. | nothing new |
| `setClassStatus` | the class | not of the caller's district | nothing new |
| `listAdminAuditLog` | the whole log, newest first | a district administrator is refused outright until N1 | N1, to read their own district's lines |

**To build (C1):** the eight marked "nothing new", plus `listAdminAuditLog`'s refusal of a district administrator. Each is pinned switch off (exactly today's) and switch on (each refusal).

**To build (C3):** a district administrator person in the callable isolation table (`tests/integration/callableIsolation/`). A2a's precondition test then reads each of the eleven's refusal from the measured table. This is test machinery only.

## 3. The browser (A3 proper; the build plan's "browser change before 5a")

**What it does:**
- the screens read `districtAdmin` beside `isRootAdmin`;
- the platform's tabs appear for `platformAdmin`, loaded only when opened;
- the 32 files move by the playbook;
- the first load is measured: no growth.

**Behind** a browser switch of its own, off. No new function, rule or index. Planned after C1 to C3, in its own patches.

## 4. Named list for the owner: nothing here is built until the owner has seen it

| # | Kind | What | Why |
|---|---|---|---|
| N1 | **Index** | `adminAuditLog`, composite (`district` ascending, `createdAt` descending) | so `listAdminAuditLog` can give a district administrator their own district's lines, newest first; until then it refuses them. A log line carries its district only once `DISTRICT_TENANCY.stampNewWrites` is on, so a district administrator would see only the lines written after stamping began |
| N2 | **Rule** (draft only, both rules files) | `platformAuditLog`: read for `platformAdminHere()` | only if the owner prefers the browser to read the platform's log directly, rather than C2 |

**No new server function is proposed.**
