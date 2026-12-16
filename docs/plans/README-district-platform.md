# The district platform: every document

> **Not all of this is on `main`.** This page describes work on the working branch (`claude/district-platform-phase2`) that has not all reached `main`. What has reached `main`, and in which pull request, is in `docs/plans/2026-12-14-spine-to-main-pull-requests.md`.

**Date:** 2026-12-14. One line per document, grouped as follows: for the owner, runbooks, designs, findings and audits. Documents about features that do not concern districts (TEAMS, the calculator, the student view and so on) are not listed.

**Marks:**
- **SUPERSEDED**: kept as a record; follow the document named instead.
- **PARTLY OUT OF DATE**: says which part, and what replaces it.
- **NOT REHEARSED**: the document asserts steps that no rehearsal measured. Each such step is marked inside the document.

A plan or runbook here is not a go-ahead. Every step that touches production is the owner's, on his yes at the time.

## For the owner

- [2026-12-12-fresh-start-break-plan.md](2026-12-12-fresh-start-break-plan.md): the break, 19 December to 4 January, step by step, with the rehearsal's corrections folded in (2026-12-14). Steps A, B and E are NOT REHEARSED (console steps).
- [2026-12-14-january-switch-order.md](2026-12-14-january-switch-order.md): January, the order the switches go on, each with its check and way back. Its NOT REHEARSED checks are marked.
- [2026-12-14-labelling-old-records-owner-page.md](2026-12-14-labelling-old-records-owner-page.md): the backfill (break step 23) in plain language: the dry run, the real run, the undo, and which numbers need a person.
- [2026-12-13-deletion-and-purge-state.md](2026-12-13-deletion-and-purge-state.md): where deleting students and the purge stand, and what must land before a real purge (13 December).
- [2026-12-12-platform-address.md](2026-12-12-platform-address.md): the second address, `app.mathmasterlearning.org`: the console steps and their tests (break step E).
- [2026-12-09-district-platform-strategy.md](2026-12-09-district-platform-strategy.md): where the district platform could go in one, three and five years.
- [2026-12-09-district-platform-decisions.md](2026-12-09-district-platform-decisions.md): the decision log.

## Runbooks

- [2026-12-10-district-go-ahead-runbooks.md](2026-12-10-district-go-ahead-runbooks.md): the first two steps that write to production (the district's record, stamping on). Owner-approved; only the lead changes it.
- [2026-12-11-district-go-ahead-runbooks-DRAFT.md](2026-12-11-district-go-ahead-runbooks-DRAFT.md): DRAFT runbooks A to H (backfill, sign-in label, the pass over accounts, inactive districts, the guard, the rules, add a district, end a district). Runbook F (the rules) was rewritten on 2026-12-14 to match `scripts/set-district-rules-flag.mjs` as built, with what was rehearsed marked. Runbook E (the guard) is NOT PLACED IN ANY PLAN: do not run it.
- [2026-12-12-fresh-start-runbook-DRAFT.md](2026-12-12-fresh-start-runbook-DRAFT.md): DRAFT runbook for the break's export, restore, purge and first stamping (connectors lane). PARTLY OUT OF DATE. **Do not follow it as written.** Follow the break plan for the order. It is behind in three places:
  1. **Step 4 (4a, 4d)** plans the whole district at once. While KG17 is open, that plan stops at the roster's connection probe: plan by class (`--class <id>`), as the break plan's steps 8 and 12 say.
  2. **Step 5b** releases `stampNewWrites` alone. The break plan's step 22 releases it together with `dualWriteDistrictSettings` and the four creation-stamp triggers, then step 22a copies the settings.
  3. **Step 4b's check** (`asPlanned` equals the dry run's totals) lacks the KG21 caveat. After a failed student and a resume, the rule's `totals` can fall short although nothing is left behind, so the check is `asPlanned` plus the search of break step 10, not `totals`.

## Designs

- [2026-12-07-district-tenancy-design.md](2026-12-07-district-tenancy-design.md): supporting more than one school district: the first design.
- [2026-12-08-district-platform-priorities.md](2026-12-08-district-platform-priorities.md): what is left before a real second district, in order (the "priorities items").
- [2026-12-10-designs-index.md](2026-12-10-designs-index.md): the index of the designs of 10 December. SUPERSEDED as an index by this page; still the record of that day.
- [2026-12-10-district-backfill-design.md](2026-12-10-district-backfill-design.md): stamping the records that already exist (decisions B1 to B12).
- [2026-12-11-backfill-undo-note.md](2026-12-11-backfill-undo-note.md): what the backfill's `--execute` must record so that it can be undone.
- [2026-12-13-backfill-district-from-anchors-design.md](2026-12-13-backfill-district-from-anchors-design.md): the backfill with two districts: each record's district from its anchors. Accepted and built.
- [2026-12-10-district-claims-design.md](2026-12-10-district-claims-design.md): the district on every sign-in.
- [2026-12-10-browser-carries-district-design.md](2026-12-10-browser-carries-district-design.md): the browser carries its district: options and the recommendation (built since, behind `BROWSER_CARRIES_DISTRICT`).
- [2026-12-10-browser-district-module-design.md](2026-12-10-browser-district-module-design.md): the one browser module the first load pays for once.
- [2026-12-13-district-queries-plan.md](2026-12-13-district-queries-plan.md): the browser's role-wide lists ask by district (`QUERIES_ASK_BY_DISTRICT`).
- [2026-12-10-district-rules-enforcement-design.md](2026-12-10-district-rules-enforcement-design.md): the database rules keep districts apart.
- [2026-12-10-rules-enforcement-draft.md](2026-12-10-rules-enforcement-draft.md): the district check in the rules: the draft and its proof.
- [2026-12-10-rules-change-worklist.md](2026-12-10-rules-change-worklist.md): the rules change as a work list, cell by cell.
- [2026-12-10-district-server-enforcement-design.md](2026-12-10-district-server-enforcement-design.md): the server keeps districts apart.
- [2026-12-11-server-enforcement-work-list.md](2026-12-11-server-enforcement-work-list.md): server enforcement as a work list, from the callable isolation baseline.
- [2026-12-11-callers-district-design.md](2026-12-11-callers-district-design.md): which district a request is in: one answer for the server.
- [2026-12-11-refused-before-reading-proposal.md](2026-12-11-refused-before-reading-proposal.md): refused before anything is touched: a proposal for the callable harness.
- [2026-12-10-scheduled-jobs-per-district-design.md](2026-12-10-scheduled-jobs-per-district-design.md): the scheduled jobs with more than one district.
- [2026-12-11-jobs-walk-their-own-district.md](2026-12-11-jobs-walk-their-own-district.md): each job walks only its own district (decided 11 December).
- [2026-12-10-district-settings-per-district-design.md](2026-12-10-district-settings-per-district-design.md): one set of settings documents per district.
- [2026-12-10-identity-keys-and-sign-in-address-design.md](2026-12-10-identity-keys-and-sign-in-address-design.md): identity keys and the sign-in address.
- [2026-12-10-roles-and-staff-access-design.md](2026-12-10-roles-and-staff-access-design.md): roles, and how platform staff enter a district.
- [2026-12-11-staff-and-agent-entry-design.md](2026-12-11-staff-and-agent-entry-design.md): how people and AI agents reach a district: a page to decide from.
- [2026-12-10-memberships-as-records-design.md](2026-12-10-memberships-as-records-design.md): memberships as records, ending "one class per student, one teacher per class".
- [2026-12-10-schools-as-records-design.md](2026-12-10-schools-as-records-design.md): schools as records.
- [2026-12-10-outside-ids-lookup-design.md](2026-12-10-outside-ids-lookup-design.md): the outside-ids lookup (`outsideIds`).
- [2026-12-13-deletion-learns-outside-ids-design.md](2026-12-13-deletion-learns-outside-ids-design.md): the permanent deletion learns the outside-ids lookup.
- [2026-12-10-rostering-and-gradebook-connectors.md](2026-12-10-rostering-and-gradebook-connectors.md): rostering and gradebook connectors.
- [2026-12-13-roster-import-design.md](2026-12-13-roster-import-design.md): a roster import for a second district. Design only; nothing built.
- [2026-12-13-demo-district-design.md](2026-12-13-demo-district-design.md): the demo district.
- [2026-12-13-first-sign-in-day-screen.md](2026-12-13-first-sign-in-day-screen.md): first sign-in day, the projected screen (decision 73). Design only, for the owner's wording.
- [2026-12-11-pilot-results-report-design.md](2026-12-11-pilot-results-report-design.md): the pilot results report.

## Findings and audits

- [2026-12-13-break-rehearsal-findings.md](2026-12-13-break-rehearsal-findings.md): the break plan rehearsed in the emulators: KG1 to KG22 and RL1 to RL4. Its tables are as first measured; read the "Turned since" sections and the suite's current pins for what is closed.
- [2026-12-13-break-plan-corrections.md](2026-12-13-break-plan-corrections.md): the corrections to the break plan, as a diff. SUPERSEDED: folded into the break plan on 2026-12-14; kept as the record of why.
- [2026-12-11-two-district-rehearsal.md](2026-12-11-two-district-rehearsal.md): a dress rehearsal of two districts, in the emulators (the source of the DRAFT runbooks).
- [2026-12-11-what-changes-with-every-switch-off.md](2026-12-11-what-changes-with-every-switch-off.md): the switch ledger: what changes with every switch off.
- [2026-12-08-district-platform-phase2-report.md](2026-12-08-district-platform-phase2-report.md): the phase 2 report.
- [2026-12-08-district-plugin-inventory.md](2026-12-08-district-plugin-inventory.md): everything in MathMaster that is specific to one district (as of `dc1b210f`).
- [2026-12-10-callable-isolation-today.md](2026-12-10-callable-isolation-today.md): what another district can do through the server: the baseline.
- [2026-12-11-touched-before-refusing.md](2026-12-11-touched-before-refusing.md): what a refused call touched before refusing.
- [2026-12-10-rules-isolation-today.md](2026-12-10-rules-isolation-today.md): what today's rules let another district do, measured.
- [2026-12-10-rules-permissions-sorted.md](2026-12-10-rules-permissions-sorted.md): the rules' permissions, sorted by who they let in.
- [2026-12-12-client-set-district.md](2026-12-12-client-set-district.md): a browser can set a record's district: what the draft rules refuse.
- [2026-12-13-browser-district-key.md](2026-12-13-browser-district-key.md): a browser writes no other district's `district`.
- [2026-12-13-owner-tied-lists.md](2026-12-13-owner-tied-lists.md): a list tied to its owner is not asked its district (the draft rules).
- [2026-12-13-shared-banks.md](2026-12-13-shared-banks.md): no client writes the shared question banks.
- [2026-12-13-unverified-email-rules.md](2026-12-13-unverified-email-rules.md): an unverified email in the rules.
- [2026-12-13-first-sign-in-security-pass.md](2026-12-13-first-sign-in-security-pass.md): first sign-ins under the district claim: a security pass.
- [2026-12-12-scoped-jobs-adversarial-read.md](2026-12-12-scoped-jobs-adversarial-read.md): scoped scheduled jobs: an adversarial read.
- [2026-12-12-pilot-report-adversarial-read.md](2026-12-12-pilot-report-adversarial-read.md): the pilot results report: an adversarial read.
- [2026-12-11-operator-tools-safety-audit.md](2026-12-11-operator-tools-safety-audit.md): the operator tools: a safety audit.
- [2026-12-11-student-deletion-trace.md](2026-12-11-student-deletion-trace.md): per-student deletion: what is left behind.
- [2026-12-10-text-pinned-tests-audit.md](2026-12-10-text-pinned-tests-audit.md): tests that find backend code by its text.

## Where the documents disagreed, and how the lead settled it (2026-12-14)

1. **KG17 to KG20 were OPEN** until the connectors lane's fixes reached the spine. They are closed since integration B (`fbe56ae4d`, 15 December), with KG21 and KG23; the findings and the break plan say so.
2. **The order before 12 January** is the switch order's: the role-wide lists asking by district come after the claims tool and the `teacherPreferences` backfill.
3. **The nine collections the browser rewrites whole** wait for January, step 4, as folded into the break plan.
4. **The rules' flag** is written by `scripts/set-district-rules-flag.mjs`.
5. **The fresh-start runbook DRAFT** is the connectors lane's, and is not edited here. The three places it is behind are listed under its line above.
6. **Runbook F** was rewritten to match the tool. **Runbook E** is not placed in any plan.
7. **The break plan's P1 to P8** show the state on 14 December, with the 12 December table kept below as history.
