# The demo district: what remains

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-14. **By:** the pilot report lane, for the lead. **Status:** a list, docs only. It builds on `docs/plans/2026-12-13-demo-district-design.md` (called "the design" below).

**Where things stand.** The seeder exists in the emulator test harness only (`tests/integration/demoDistrictSeed/`). It refuses without emulator variables that name this machine and a `demo-` project, and CI runs it in its own emulator run. It has never touched a real project. Everything below lies between that and a demo district that real people can sign in to.

Each item is marked:
- **Built:** in code on the spine, with tests (it may still be off as shipped).
- **Designed:** written up, but not built.
- **Owner:** the owner's decision. Nothing gets built until the owner decides.

## 1. The seeder as an operator tool

| Item | Mark | Notes |
|---|---|---|
| Seed plan, dry run and fingerprint; roster, assignments and class work through the server's own functions; no credential, no PIN | **Built** (harness only) | `seedPlan.mjs`, `seeder.mjs`; 7 tests; mutation-checked |
| Promotion to `scripts/seed-demo-district.mjs`: `--project` typed twice, the operator named, a private `--out` plan, a journal with `--resume`, a receipt that names nobody, the operator load guard | **Designed** (the design, section 1) | A later, audited step, asked for on its own (the lead, option B). It grows the pinned guard lists, which needs the audit. |
| Signing in as the made-up teacher and students on a real project: a custom sign-in token minted by the operator's credentials, refused for an account outside the demo district | **Designed** | The harness signs in with emulator tokens; that path cannot run against a real project. |
| One content module for the demo school (`demoSchoolContent.mjs`), read by the in-browser stand-ins and the seeder | **Designed** (the design, section 1) | The seeder reads the demo school's existing fixture today. |
| Reset: district-scoped student purge, end mark, export, data purge, undo of the end mark, reseed | **Designed** (the design, section 2) | Every tool it calls is **built**, and `retention.purgeAfterEndDays` accepts 0. The reset itself has never been rehearsed. |

## 2. The district record

| Item | Mark | Notes |
|---|---|---|
| The record writer (`scripts/write-district-record.mjs`), statuses, the end mark and its undo | **Built** | |
| A `demo: true` field, set when the record is written and never changed | **Designed** (the design, section 4) | Not in `districtRecord.mjs` today. |
| The demo record written inactive (status "setup") | **Designed** | Only once the backfill leaves no record without a district (KG15 (1)). |
| The district's id and names | **Owner** | The harness uses `mathmaster-demo` and "MathMaster Demo District" as stand-ins. |

## 3. The address

| Item | Mark | Notes |
|---|---|---|
| The domain for made-up training accounts (`demo.mathmasterlearning.org` in the design) and who pays for its seats | **Owner** | Each account is a Google account on that domain (a Workspace or Cloud Identity seat). |
| Whether the demo is reached at the same site as the first district, or at an address of its own | **Owner** | The design assumes the same site, with the district taken from the account. |

## 4. Who may hold training accounts

| Item | Mark | Notes |
|---|---|---|
| Who gets access | **Owner** | The design, section 3. |
| Training teachers: made-up accounts handed out by the owner (recommended), not a trainee's second email | **Owner** | The design, section 3, option (a). |
| The private list of training teachers (0600, never in the repository), kept by the owner | **Owner** | The seeder would write staff records from it at every reset. |
| A trainee "as a student": a spare made-up student id and the class code, the PIN chosen at first sign-in, no list of PINs anywhere (decision 71) | **Designed** | The harness's students already have no credential. |
| Creation functions that take the district explicitly (today they take the caller's district) | **Designed** (`docs/plans/2026-12-13-roster-import-design.md`) | The harness gets the same effect with root-admin calls under a demo-district claim and stand-in switches. A real run needs the import's explicit path. |

## 5. Enforcement on

The demo district cannot open to outside people before these are in (the design, section 6). Every switch below is **off as shipped** (`functions/shared/districtTenancy.mjs`).

| Item | Mark | Notes |
|---|---|---|
| One district per request (`requestDistrictFromAccount`), including `listClasses` scoped to the caller's district | **Built**, off | |
| The claim issued and then required (`issueDistrictClaim`, `claimRequired`), with the sign-in fixes KG13 and KG14 | **Built**, off | KG13 and KG14 are closed (break rehearsal findings). |
| The demo district known at all (`knownDistrictsFromRecords`), and every scheduled job run for every active district (the default lister in `withEachDistrict`) | **Built**, off | Live Challenge's two jobs are among them (the design, section 5, gaps 1 to 3). |
| Live Challenge gaps 4 to 6 (launch and room control by district, the roster query, the invite check) | **Built** | Gap 7 is not a gap; gap 9 is accepted as platform-wide. |
| The two-district rules (`firestore.rules`, since the rules promotion) live | **Designed**, not enforced | The live rules check no district on the `liveChallenge*` collections (gap 8). The week of 12 January. |
| Teacher writes to the shared banks closed | **Built** for `pathQuestionBank`: the rules file on the working branch allows no write | Production still runs the older rules until the owner deploys them. |
| The browser reading the district's own switches, so a demo teacher sees no TEAMS, family or discipline screen | **Designed** (the tenancy design, section 5.1) | The browser holds the first district's switches today. |
| A "Demo district: made-up people" banner, in a lazy chunk, with no first-load byte | **Designed** (the design, section 4) | Any first-load byte is its own question to the owner. |
| The demo district's feature switches (Classroom, TEAMS, family texts, discipline, AI authoring and the pilot report all off) | **Designed** (the design, section 4) | Set on the demo record when it is written. |
| A roster import (KG15 (3)) | **Designed** | The design names it as the seeder's single creation path on a real project. |
| The date the demo opens | **Owner** | The earliest safe date is the late-January step of the corrected break plan. |

## 6. The rehearsal

| Item | Mark | Notes |
|---|---|---|
| Requests R1 to R4 to the rehearsal lane: the demo district seeded in the late-January step, a game played there, a reset, and two known gaps pinned | **Designed** (the design, section 7) | Only the rehearsal lane edits its test. |
