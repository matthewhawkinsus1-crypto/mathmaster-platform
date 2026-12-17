# Lane: the demo district before January

Branch `claude/lane-demo-district-early`, from the spine `claude/district-platform-phase2` at `10af540b7`. Lead: the district-platform lead session. Documents only: no code, no pull request, no merge, no deploy, nothing read or written in production.

## Status (2026-12-17), kept current: read this first

**Written:** `docs/plans/2026-12-17-demo-district-before-january.md`, for the owner. It answers the owner's message of 2026-12-17: is a demo district before January possible, and is it safe? It has a one-page answer, then:
1. the compressed order (day by day, each step with who, what must be true first, its check, its way back and its honest length);
2. what is not built, smallest first;
3. the safety questions (a) to (f);
4. the calendar;
5. the owner's decisions.

**The answers in short:**
- **Earliest: Monday 28 December. Realistic: Friday 2 January.** About 8 working days of the owner's: 6 releases and 2 rules deploys, none ever done in production. Most likely to slip: the purge chain (export, prove, scratch rehearsal, the owner's yes).
- **A correction to the brief.** Training teachers cannot create classes: `saveClass`, `createStudentAccount` and `setTeacherAccess` are root-administrator-only, and they stamp the first district (KG15 (3)). The smallest demo therefore needs one new **operator script**, the demo people writer: staff records, classes, and spare student rows with no credential, carrying the demo district. It is not a server function, but it needs the audit.
- **Not proved by the rehearsals in this order:**
  - the break rehearsal writes B's record **before** enforcement, the opposite of the F1 order;
  - the R5 and R6 switch pairings;
  - a second-district teacher issuing their own code;
  - a spare-row PIN chosen;
  - Live Challenge under the enforced draft.

  A rehearsal section is proposed to the lead (the page, 3(f)). This lane does not write it.

**Open, for the lead:**
- how the draft rules file is deployed is not written down step by step (`scripts/set-district-rules-flag.mjs:33-34` says only "Deploy those first");
- the spine's readiness fixes (`jobWalksReadiness` with `BROWSER_CARRIES_DISTRICT`, D2, C1) are not on `main`.

**Gate run:** `npm ci`, `npm run lint`, and the platform tests that read documents (see the commit).

## Second push (2026-12-17), on the lead's word

- **Written:** `docs/plans/2026-12-17-demo-people-writer-design.md`, the design of the demo people writer. Design only: no code until the owner's yes. It covers:
  - every record it writes, in the shape of `setTeacherAccess`, `saveClass` and `createStudentAccount`, each with the demo district;
  - 15 guards, among them the F1 check (the flag enforced, plus a fresh readiness report), made-up ids only, the demo domain only, create-only writes, a journal with `--resume`, and a receipt naming nobody;
  - its undo, by existing tools only;
  - its tests: pure tests, an emulator suite, and mutations.
- **Added** to the page, section 3(f): the proposed rehearsal section as 19 numbered steps, each with its expected result.
- **Commits** from here on carry no co-author line and no model name. The first commit (`53bf1e49a`) is left as it is; the lead takes the content by copying.

## Third push (2026-12-17): revised after the audit (`9fe0ab982`)

- **The page's summary now offers three paths:**
  - Path 1: the demo inside the first district, with today's screens and functions;
  - Path 2: the separate demo district before January, corrected;
  - Path 3: Path 1 now, R1 to R3 in the break, and the separate district about 20 January. **Recommended.**
- **Re-rostering the first district** is a numbered step in every path. It is done by hand, one student at a time ("Create student account"), because no bulk tool exists.
- **Findings taken**, each checked in the code first:
  - D1: eleven blocking pieces, each with an owner and a day;
  - D2: re-rostering, stale tabs, and the condition on 5 to 9 January;
  - D3: `refuseInactiveDistrict`, and the way back corrected;
  - D4: the demo reads the first district's settings;
  - D5: three more unproven things;
  - D6: read the live rules first; the release tool's own order; outside class hours;
  - D7: the way back before the first run;
  - D8: R5 split into `claimRequired` and `scopeJobWalks`, now seven releases; the hour before enforcement; the `--assume-current-district` refusal; 0c narrowed;
  - D9: Path 1.
- **One correction to the audit (D2):** 5 January 2027 is a Tuesday. `publishWeeklyPathGrades` (Mondays 07:00) first runs scoped over a real week on Monday 11 January, not on 5 January.
- **One disagreement with the lead's Path 3 list:**
  - the draft rules and the flag stay in the week of 12 January, not the break;
  - R4 goes in the first school week, not the break;
  - reasons are in the page.

## Fourth push (2026-12-17): the audit's second half (`4db9ec13b`), on the lead's rulings

- **The people writer's design** takes W1 to W8:
  - W1: only a record with `demo: true` and the checked-in `DEMO_DISTRICT_ID`, with no fallback; the `demo` field is a precondition;
  - W2: guard 7 asks `jobWalksReadiness` for two districts, and `claimRequired`;
  - W3: one batch per class, **capped at 100 students a class** (at most 304 writes, under the repository's 450). Chosen so that a class is all or nothing and the journal stays simple;
  - W4: the administrator's views join the suite, and the whole-collection server reads that F1 does not cover are named;
  - W5: the undo table is corrected; one training teacher can be stopped only through the demo domain;
  - W6: `createdBy`/`updatedBy` are `null`, with a reader check for the build; `tool` and `plan` move inside `details`; the name lists move out of `tests/` first;
  - W7: the nine-digit block is a condition of running;
  - W8: guard 13 is narrowed to what protects (re-read and `create()`).
- **The rehearsal section** takes R1 to R4:
  - step 11 asserts only the people writer's refusal; the record's order is procedure today;
  - the expected lists are given whole, and the missing steps are added;
  - "the record writer refuses a second active record while not enforced" is listed as a separate proposed change for the owner, not made here.
- **The page's top** now holds the three paths, each with what the owner gets, earliest and realistic dates, owner-days, counts of releases, rules changes and tool runs, and the main risk.

## Fifth push (2026-12-17): the audit's delta read (`ca1492cce`), edits E1 to E4. Final for copying

- **E1:** row 0b. Slice X no longer exists; its two indexes are inside slice N.
- **E2:** the condition now reads "no switch changes while classes are in session, Tue 5 to Fri 8 January; R4 after the last class on Friday 8 (or Saturday 9)", everywhere it appears.
- **E3:** Mon 18 January is a holiday. `claimRequired` goes on Tue 19 January, and the demo record moves to about Mon 25 January, including the Path 3 date at the top.
- **E4:** from R4 until enforcement, readiness line 3 is read every school day, and the page says why.
- **Also added:**
  - at the top of Path 1: a training teacher can read every real teacher's assignments and answer keys, so Path 1 accounts go to district staff only;
  - in "every path": the pasted-list re-rostering screen, as a proposal for the owner, not built and with no new server function.
- The lead's earlier "20 January" in this file is superseded by about 25 January.
