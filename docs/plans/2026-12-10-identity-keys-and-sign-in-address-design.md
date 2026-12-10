# Identity keys and the sign-in address (priorities item 15)

**Date:** 2026-12-10
**Status:** design, **decided by the lead, 2026-12-10** (below). The smallest first step is built: `functions/shared/studentSignInKey.mjs`, pure, imported by nothing (`tests/platform/studentSignInKey.test.mjs`). Nothing else is built. **No step changes what the current district's students or teachers see, type or keep.**
**Decided already, not reopened here** (decision log Q5, Q7, Q8): a new student account gets an opaque id (`s-` and 20 lowercase letters and digits) and the district's number is a field (`sisStudentId`); one person, one district; a district's sign-in address is `/d/{name}`, the name an alias in the district's record; a class code is the fallback; no public picker; the bare address keeps meaning the current district until a second district is live.
**Reads with:** the tenancy design sections 4.2 and 4.3 (`studentSignInKeys`); the claims design (`2026-12-10-district-claims-design.md`: the PIN token carries the district); the outside-ids design (`2026-12-10-outside-ids-lookup-design.md`, its open question 5); `docs/STUDENT_DISTRICT_ID.md`; the export lane's finding on sign-in accounts (`docs/handoffs/lanes/export-purge.md`, item 7); the strategy, area 4 and area 11 (the whole-roster scans).

## Decided by the lead, 2026-12-10

| # | Decision | Reason | The option not taken, and its cost |
| --- | --- | --- | --- |
| I1 | **The sign-in key's document id is a fingerprint**: `k1-` and the SHA-256 of `[district, studentIdKey(typed)]`; the district, key, record and sign-in account are fields of the entry | No student number in a path or log line; one id per district and number | The readable `{district}__{KEY}`: a student number in every path |
| I2 | **New accounts: the sign-in account and the PIN hang off the opaque id** (`student:S-…`) | Unique across the platform by construction; closes the shared-account finding | Keyed by district and number: the number back in the account id |
| I3 | **Opaque ids for the current district's new students only after a check** that no screen, export, gradebook file or family message shows the account id as if it were the district number, **and then the owner's go-ahead**. A new district gets opaque ids from its first student | A wrong number on a grade file or a family message is visible and serious | Opaque ids for the current district at once: an unknown number of places that show an id |
| I4 | **The device remembers the district's id**, not its alias | An alias can change; the id never does | |
| I5 | **A Google sign-in whose address names another district: the record wins, the mismatch is counted by fingerprint, never by email** | One person, one district (Q7); the record is the authority | Refusing: a student locked out by a stale bookmark |
| I6 | **The alias call returns the sign-in methods only.** An unknown alias answers exactly as no district does. No display name | A name confirms a customer to anyone guessing aliases; Q8 says no public list. Whether a district's own sign-in page shows its name is the owner's, later, with branding | Returning a name: a guessable customer list |
| I7 | **The key backfill and the claims backfill are separate runs, each with its own go-ahead** | Each is checked on its own report | One run: half the passes, one larger change to review |

**A fingerprint here, random ids in a roster export: not a contradiction.** The outside-ids design (O9) rejected a fingerprint for the ids a roster export carries because those ids leave MathMaster: someone holding an export could fingerprint every possible student number and see which matches. The sign-in key's ids never leave: the collection is server-only, its ids are never exported as ids (an export of a district carries the entries' fields, and the district's own numbers are the district's), and nobody outside holds them to try numbers against. Inside MathMaster a fingerprint gives what a random id cannot: the same district and number always find the same entry in one read.

## The problem, in one paragraph

A student signs in by typing an id and a PIN. Everything that id touches is keyed by the id alone: the PIN (`studentCredentials/{ID}`), the lockout counter (`authThrottle/student_{ID}`), the alias to the student's record (`studentAliases/{ID}`), and the sign-in account itself (`student:{ID}`). With one district that is fine. **With two, two districts that issue the same student number share one PIN, one lockout counter and one sign-in account**: the second student to set a PIN would be told theirs already exists, or worse, would sign in as the first. And the server cannot tell which district a typed id is for, because nobody is signed in yet.

## 1. Every place a student is found by the id they type (measured at `49684b6c`, two ways)

**How it was counted.** Method 1, text: every call that hands a collection call the collection's constant or literal name, in tracked `.js`/`.mjs`/`.cjs`/`.jsx` under `functions/` and `src/`. Method 2, a syntax tree of the 2,242 files, with constants (`authLib.CREDENTIALS_COLLECTION` and the rest) resolved to their values. **They agree exactly.** The browser reaches none of these collections: everything below is the server's.

| Collection or key | What it is keyed by today | References (both methods) | Files |
| --- | --- | ---: | --- |
| `studentCredentials/{KEY}` | the typed id, trimmed and upper-cased (`studentIdKey`, `functions/lib/auth.js`) | 5 | `accountsFunctions.js` |
| `studentAliases/{KEY}` | the same; holds the `grades` document id the key means | 10 | `accountsFunctions.js`, `classroomFunctions.js` |
| `authThrottle/student_{KEY}` (and `googleLink_{uid}`) | the same, prefixed | 4 | `accountsFunctions.js`, `lib/auth.js` |
| `classJoinCodes/{CODE}` | the class code; unique across the platform | 5 | `accountsFunctions.js`, `functionsCommon.js` |
| `studentDirectory/{email}` | a student's Google email (the Google link) | 10 | `accountsFunctions.js`, `classroomFunctions.js` |
| **Total** | | **34** | **4 files** |
| the sign-in account `student:{KEY}` | the same key | 3 places build it (`accountsFunctions.js`: the sign-in, the permanent delete, the combine's sign-out) and 1 recognises it (the pre-production reset) | `accountsFunctions.js` |
| `studentIdKey(…)` itself | | 9 calls (both methods) | `accountsFunctions.js` (6), `classroomFunctions.js`, `shared/studentIdentity.mjs` (2) |

**The functions, and what each looks up:**

| Function | Finds the student by | Notes |
| --- | --- | --- |
| `studentSignIn` | typed id → credential, throttle, then `resolveCanonicalStudentId` → `grades/{id}`; on first-time setup also the class code and **a scan of every student record** | mints a token for `student:{KEY}` with `{ role, studentId }` and, through `signInClaims`, the record's district (switch off) |
| `resolveCanonicalStudentId` | `studentAliases/{KEY}`; on a miss, **a scan of every student record** for a case-insensitive match, then caches an alias | once per key |
| `linkGoogleAccount` | typed id + class code; **a scan of every student record**; writes an alias and `studentDirectory/{email}` | throttle by the Google uid |
| `resolveSignedInRole` (a Google sign-in) | `studentDirectory/{email}`, `teacherDirectory/{email}` | by email; one person, one district (Q7) |
| `createStudentAccount` | refuses an id that exists: the alias, and **a scan of every student record**, then a query of `sisStudentId` | |
| `resetStudentPasscode`, `unlinkStudentAccount` | the account id → the key | `resetStudentPasscode` writes the credential |
| `requireStudentsTeacherForAccount` (a helper of the account screens) | the alias of the account id | |
| `combineStudentAccounts`, `permanentlyDeleteStudent` | aliases and directory entries by `studentId`; the credential and the sign-in account by the key | the combine keeps the retired id's sign-in (`studentAccountMerge.mjs`, "how the retired ID signs in … stay too") |
| `issueClassJoinCode`, `listClassJoinCodes` | the code | |

**The whole-roster scans.** A read of every document of `grades` with no filter. Text found 10; the syntax tree found **11** (the eleventh, `queueReleasedAssessmentGrades` in `classroomFunctions.js`, spans three lines). Three browser hits of the tree were subcollection reads of one student and are not scans.

| Scan | Function | Removed by this work? |
| --- | --- | --- |
| `accountsFunctions.js` (`resolveCanonicalStudentId`) | finding a typed id | **Yes**: one read of the sign-in key |
| `accountsFunctions.js` (`studentSignIn`, first-time setup) | finding a typed id | **Yes** |
| `classroomFunctions.js` (`linkGoogleAccount`) | finding a typed id | **Yes** |
| `accountsFunctions.js` (`createStudentAccount`) | is this id taken | **Yes**: one read of the sign-in key |
| `accountsFunctions.js` (`listSignInAccess`) | the administrator's list of every account | No: a list, filtered by district under server enforcement |
| `migrateClassesFromPeriods`, `backfillRecordAuthorization`, `migrateAssignmentPrivacy` | one-time migrations | No: filtered by district, or retired |
| `preproductionResetPreview`, `resetPreproductionTestData` | the pre-production reset | No |
| `queueReleasedAssessmentGrades` (a trigger) | which students have an assignment | No: a query by district, under server enforcement |

So **4 of the 11 scans are identity lookups and go away**; they are also the four that run as people sign in, which is the cost the strategy (area 11) names.

## 2. The sign-in key, and the account id of new students

### The key

| | Option | For | Against |
| --- | --- | --- | --- |
| a | **A sign-in key collection, keyed by district and typed id** (the tenancy design's `studentSignInKeys`), with **a fingerprint as the document id** (recommended) | One read answers "this number, in this district, is this account". The district is part of the key, so two districts never meet. It is where the case-insensitive rule lives (the key is `studentIdKey`'s upper-cased form), separate from outside ids, which must never be case-folded. | One more collection, its rules and inventory entry; a backfill for existing students. |
| b | The outside-ids lookup (system `sis` or `mathmaster`, kind `user`) serves this too | No new collection. | **The outside-ids lookup keeps an id exactly as issued and refuses to fold case** (decided: "guessing that two ids really match is how one child gets another's record"). Sign-in is deliberately case-insensitive (`AB-12` and `ab-12` are one account on a phone keyboard). One of the two rules would have to bend. And a student number is the standard's `identifier`, which a person can correct, not an outside system's `sourcedId`. The outside-ids design already recommended against this (its question 5). |
| c | The district inside every existing key: `studentCredentials/{district}__{KEY}`, `authThrottle/student_{district}_{KEY}`, `student:{district}:{KEY}` | No lookup collection. | **Every existing student's PIN, lockout record and sign-in account would move**, or the platform would carry two shapes of key forever (old for the current district, new for the rest). A sign-in account's id cannot be renamed: a new account means the student's open sessions and their Google link to it are lost. |

**Recommendation: (a), shaped like the outside-ids entry.**

```
studentSignInKeys/k1-<SHA-256 of ["tx-desoto","101410"]>
  district    tx-desoto
  key         101410          what studentIdKey makes of what the student types
  studentId   101410          the grades document (for a new account: s-…)
  uid         student:101410  the sign-in account (for a new account: student:S-…)
  createdAt, createdBy
```

- **The document id is a fingerprint, not `{district}__{KEY}`.** The tenancy design suggested the readable form. A student number in a document path lands in logs and error messages, which the outside-ids design avoided for the same reason; and a fingerprint of `[district, key]` written as a JSON list cannot confuse a district id with part of a number. The fields keep it readable by eye.
- **It points at both the record and the sign-in account**, so a sign-in needs no other lookup, and the record and the account can differ (they already can: an alias maps a typed key to a record whose id was typed in other capitals).
- **Server only** (`allow read, write: if false`), inventory scope `district`, stamped (it carries `district` as a part of its key, like an outside-ids entry), exported and deleted with the district.
- **The alias collection stays** for the current district as the fallback until the migration ends (section 4), then is retired: the sign-in key does its job with the district in it.

### The sign-in account and the PIN for new accounts

| | Option | Effect |
| --- | --- | --- |
| i | **New accounts: the sign-in account is `student:{ACCOUNT ID}` and the PIN `studentCredentials/{ACCOUNT ID}`, where the account id is the opaque `s-…`** (recommended, as the tenancy design said) | Unique across the platform by construction (Q5). Nothing downstream changes shape: credentials and accounts still hang off the account id; for old accounts that id is the old number, for new ones the opaque id. The typed number reaches them only through the sign-in key. |
| ii | New accounts keyed by district and number (`student:{district}:{KEY}`) | The number is back in the account id, which is what made a mistyped number uncorrectable before (`docs/STUDENT_DISTRICT_ID.md`). |

**Recommendation: (i).** The opaque id is lower-case letters and digits, so `studentIdKey`'s upper-casing is still one-to-one.

**The lockout counter.** It runs before anyone is identified, on what was typed. New: `authThrottle/student_k1-…` (the same fingerprint as the sign-in key, so the counter is per district and number). Old: `student_{KEY}` stays for the current district while its students sign in through the fallback.

### What each choice does

| | Existing students | The claims design | The whole-roster scans | Combine and permanent delete |
| --- | --- | --- | --- | --- |
| **(a) + (i)** | **Nothing changes.** Their record id, sign-in account, PIN, alias and Google link stay byte for byte; a sign-in key is added beside them pointing at exactly what the alias resolves to today. A student's open session is untouched. | The PIN token's `district` comes from the sign-in key's `district`, which equals the record's (the claims design reads the record; the shadow check in section 4 compares the two). | The four identity scans become one read each. | The permanent delete also deletes the student's sign-in keys (a query by `studentId`); the combine keeps the retired id's key, as it keeps its alias today, re-pointed exactly where the alias points. Both gain one query; the account-purge step of the export lane learns the new uid shape. |
| (b) | The same, with entries in `outsideIds` | The same | The same | The same, through the outside-ids rules (and its fail-closed test) |
| (c) | **Every PIN, lockout and sign-in account rewritten or duplicated**; an open session belongs to the old account | The token for a moved account is new | The same | Must handle both shapes forever |

**The export lane's finding** (two districts would share `student:{ID}`) is closed by (i) for every new account. For the current district's existing accounts it cannot arise: they are the only district whose students have number-shaped account ids, and a second district's students are all new accounts.

## 3. Which district, before anyone is signed in

**In this order** (Q8), each step only when the one before gave nothing:

1. **The address.** `/d/{name}`: the hosting rewrite already sends every path that is not an asset to the app (`firebase.json`), so the address reaches the sign-in screen with no server change. The screen reads the name from the address and sends it, as `districtAlias`, with the sign-in. **The server resolves the alias** against the aliases in the districts' records (one function, the first server reader of a district's record, as the scheduled-jobs design's decision 2 already plans); the browser never holds a list of districts (no picker, and no customer list in the bundle).
2. **The class code.** A first-time setup always carries one, and codes are unique across the platform; the code's record (`classJoinCodes/{CODE}`, stamped with its district) names the district. A Google link also carries one.
3. **The device's memory.** After a successful sign-in the device keeps the district's **id** (not an alias, which can change) beside what it keeps today (`mathmaster.lastRole`, `mathmaster.lastStudentId`, in `localStorage`, `src/auth/authService.js`): `mathmaster.lastDistrict`. A shared Chromebook signs into the district it last saw, and the student can override it with an address or a class code. Read in a `try`, like the others: an empty or blocked store falls through to the next step.
4. **Nothing.** Until a second district is live: the current district (the bare address keeps its meaning). After: a returning student with no address and no memory is asked for their class code once, the same field first-time setup already shows.

**The server decides, never the browser alone.** The alias and the remembered id are hints: the server checks that the sign-in key exists in that district. A remembered id that names a district which no longer has that student falls back to asking for the class code.

**The Google path** does not need the address. After Google signs the person in, `resolveSignedInRole` finds them by email (`studentDirectory/{email}`, `teacherDirectory/{email}`), and the record found carries its district (stamped). One person, one district (Q7), so one email finds one record. A new district's Google link also gets an outside-ids entry (system `google`, kind `user`, the provider's subject), keyed by district as the strategy asks (area 4); the email documents stay for the current district and are not extended to new keys (Q7: nothing new keyed by email alone). If the address names a different district from the record, the record wins and the mismatch is counted, never shown.

**First-load cost of the sign-in screen.** The sign-in path today is 133.6 KB gzip in 20 files (`check-first-load-budget.mjs --report` on this tree), against a baseline of 134,803 bytes plus the 8,192-byte allowance: about 6 KB of room. `src/LoginScreen.jsx`, `src/auth/AuthProvider.jsx` and `src/auth/authService.js` are all on that path (checked against a build with source maps). What this adds there: reading one path segment from `window.location.pathname` (the app's router already parses the address, `src/app/routes/appUrl.js`, but it is not on the sign-in path, so a few lines of its own), one more `localStorage` key read and written next to the two that exist, and one more field in the sign-in call. **Reasoned from those files, a few hundred bytes gzip at most.** The alias lookup and everything about districts run on the server. Nothing loads the district profile on the sign-in screen.

## 4. The migration: a shadow first, every step invisible to the current district

| Step | What | Visible | Writes to production |
| --- | --- | --- | --- |
| 1 | **The key's pure module**: the fingerprint, the entry's shape and checks, case folding in one place (as `outsideIds.mjs` is for outside ids). Tests only touch it | No | No |
| 2 | **The collection's rules block** (`if false`), emulator cases, inventory, data-map note | No | A rules deploy, no data |
| 3 | **Write beside**: every server path that writes an alias (`resolveCanonicalStudentId`, reached from `studentSignIn`; `createStudentAccount`; `linkGoogleAccount`) also writes the sign-in key for the current district, in the same write. The two credential writers (`studentSignIn`, `resetStudentPasscode`) need no change: a credential stays keyed by the account. Behind a switch, off as shipped | No | No (switch off) |
| 4 | **The owner's go-ahead:** the switch on, then **a backfill, dry run by default**: one key per existing student record (its upper-cased id → the record and `student:{KEY}`), and one per existing alias (the alias's key → where the alias points), for the current district. A record and an alias that disagree are listed, never guessed | No | Yes |
| 5 | **The shadow.** Every PIN sign-in, every Google link and every account creation resolves both ways, the old (alias, scan) and the new (one key read), and uses **the old**. A disagreement writes one log line naming the function and the key's fingerprint, never a number or a name | No | No |
| 6 | **Zero disagreements for a full school day** (and the count of sign-ins that took the new path equals the count that took the old) | No | No |
| 7 | **Switch the order**: the new key first; the old path only for the current district when the key is missing, counted. The four scans are removed in this step | No (one read instead of a scan: faster) | No |
| 8 | After a release cycle with no fallback counted: the alias writes stop, the old path is removed | No | No |
| 9 | **New-style accounts** (opaque ids) for a **new** district from its first student. For the current district, a separate decision (question 3 below) | For a new district only | Yes |
| 10 | **The address** (`/d/{name}`) and the device's memory: the sign-in screen sends the hints; the server uses them only when a second district exists, before which it answers the current district exactly as today | No (the bare address works as before) | No |

## 5. Priorities item 16 rides on it, at no extra first-load cost

Item 16: the sign-in screen offers what the district has (PIN, Google), and the server refuses a PIN sign-in where the district has it off.

- **The server half** is one check in `studentSignIn`, after the district is known (step 1 to 4 of section 3) and before any credential is read: the district's identity slot says whether PIN sign-in is on; if not, the refusal of decision D6 ("This is not turned on for your district"). No browser bytes.
- **The screen half** needs to know the district's methods before anyone signs in. It is answered **in the alias call the address step already makes**: when the screen has an alias, its one request returns whether the alias is known and the methods that district offers (and its display name, which is the district's own address). On the bare address no request is made and the screen shows what it shows today, which is what the current district has. The screen already draws both the PIN form and the Google button; hiding one is a condition, a few bytes, no new module.
- **What it must not do:** answer for an unknown alias in a way that tells a visitor which districts exist. An unknown alias gets the same answer as the bare address with no district: "use your class code".

## 6. The smallest first step

**Built (2026-12-10, the lead's go-ahead):** `functions/shared/studentSignInKey.mjs`. It imports `studentIdKey` from `functions/lib/auth.js` rather than copying it (the one module in `functions/shared` that imports a server file, and the header says why: it is the server's, and a second copy of the folding rule is how two lookups come to disagree). It has the fingerprint, the entry and its checks, and `signInDistrict`, the order of section 3 as a pure function of the address's alias, the districts' aliases, the class code's record, the device's memory, the known districts, the current district and whether a second district is live. Its tests (`tests/platform/studentSignInKey.test.mjs`) prove the key against `studentIdKey` itself on a table of real-shaped ids (each pair gives one key exactly when sign-in gives one account; each id sign-in refuses is refused with sign-in's words); the same number in two districts gives two ids; a district cannot run into a number; an unknown alias answers exactly as none across seven sets of other inputs; and nothing under `functions/` or `src/` imports the module, so no deployed function loads it (the functions manifest is identical). Mutation-checked: 20 breaks, each red.

**Step 1: the key's pure module and its tests**, in `functions/shared`, like `outsideIds.mjs`: the fingerprint of `[district, studentIdKey(typed)]`, the entry and its checks, and one function that answers "which key does this typed id make in this district", which becomes the only place case folding happens. No collection, no rule, no read or write, nothing for any person to see. It is what steps 3 to 7 call, and it can be reviewed on its own.

## Costs

- **Build:** step 1 about a day; steps 2 and 3 about three days (four writers, the rules, emulator cases); the backfill script two days (the backfill tool's pattern); the shadow and the switch about three days, most of it tests; the address and the device's memory a day, plus the screen's tests (it is pinned by tests that read its text).
- **Running:** a PIN sign-in today reads the credential, the alias and the record, and on a first sign-in scans the roster. After: the key, the credential and the record; no scan. The backfill is one write per student and per alias, once.
- **First load:** a few hundred bytes gzip on the sign-in path (section 3), within its room.

## If this is declined

- **(b), the outside-ids lookup:** either sign-in stops being case-insensitive (students on phones locked out by a capital letter), or the outside-ids rule against case folding gets an exception for one system. Not recommended.
- **(c), the district in every key:** every existing student's PIN, lockout and sign-in account change shape or are kept in two shapes forever; open sessions are lost for any account that moves.
- **No shadow:** the switch in step 7 would be a jump. A disagreement found after it is a student signed in to the wrong record.

---

## Questions for the lead

**Answered by the lead on 2026-12-10** (see "Decided by the lead" at the top): 1 yes; 2 yes; 3 the check, then the owner; 4 yes; 5 yes, counted by fingerprint; 6 methods only, no name; 7 separate runs.

1. **(a) with a fingerprint document id** (`studentSignInKeys/k1-…`), not the tenancy design's readable `{district}__{KEY}`. Agree?
2. **(i) for new accounts**: the sign-in account and the PIN hang off the opaque account id; the typed number reaches them only through the key. Agree?
3. **New students in the current district after the switch:** opaque ids too (Q5 says new accounts get one), or numbers as today until a separate check proves no screen shows the account id where it shows a district number? `effectiveDistrictStudentId` already treats an all-digit account id as the district number and anything else through `sisStudentId`, but Grade Export, the roster screens and Classroom links have not been read for this. I recommend the check first, then opaque ids for the current district's new students, as its own small change.
4. **The device remembers the district's id**, not its alias. Agree?
5. **A Google sign-in whose address names another district:** the record wins and the mismatch is counted. Agree, or refuse?
6. **The alias call returns the district's display name and methods** for a known alias, and the same "use your class code" answer for an unknown one. Is a display name acceptable to return before sign-in (it is the district's own address), or methods only?
7. **Order against the claims backfill (item 9):** the sign-in key's backfill (step 4) and the claims backfill both go over every student. Separate runs, each with its own go-ahead (recommended), or one?

## What stays the owner's

- **The switch and the backfill of step 4**, which write a key for every existing student. Recommendation: yes, after stamping is on and the district's record exists, outside class hours.
- **Moving the sign-in to the new key (step 7)** after a clean shadow day. Recommendation: yes, on the day's numbers.
- **Opaque ids for the current district's new students** (I3: after the check, the owner's go-ahead). Recommendation: yes, after the check, as its own small change; nothing a teacher types changes (they still type the district number).
- **Whether a district's own sign-in page shows its name** (I6), later, with branding.
- **Each district's sign-in addresses** (its aliases): a district's choice, kept in its record. Recommendation: one short alias per district, chosen with it at setup.
