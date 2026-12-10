# Brief: the privacy, security and commercial documents lane

This is the lane's brief as it was given on 2026-12-10, written down so a session with no other context can continue. Status, findings and what is left are in `privacy-security-docs.md` beside this file.

## Where you are

- Repository: `mathmaster-platform`. Branch: `claude/lane-privacy-security-docs`, cut from `claude/district-platform-phase2` (ahead of main, not merged yet).
- MathMaster is a LIVE math platform used by real teachers and students in one Texas district. The owner is not an engineer and wants the backlog worked through without being pushed. Another session (the district-platform lead, on `claude/district-platform-phase2`) coordinates five parallel lanes preparing the platform for more districts.
- Read first: `AGENTS.md`; `docs/plans/2026-12-09-district-platform-decisions.md` (section 1: Q1, Q2, Q4, Q11 are the owner's, with recommendations); `docs/plans/2026-12-09-district-platform-strategy.md` (areas 9, 10, 12); `docs/plans/2026-12-07-district-tenancy-design.md`; `tests/platform/tenancy/tenancyInventory.mjs` (every collection and function, and whose it is); `firestore.rules`; `functions/` (what leaves the platform).

## The lane

The documents a district's privacy officer, IT director and purchasing office will ask for, grounded in what the code actually does. DOCUMENTS ONLY (under `docs/commercial/` and `docs/security/`), plus read-only scripts that generate facts from the code. Everything must be true of the code today: where something is planned and not built, say "planned", never imply it exists. Conclusions first; plain language. Every legal or regulatory statement is marked as needing counsel's review, with the source relied on and the date; legal conclusions are never presented as settled. Use web research to check current requirements (FERPA, COPPA and its amended rule, Texas Education Code chapter 32 subchapter D, the Student Data Privacy Consortium's National Data Privacy Agreement and its Texas version, the Texas Student Privacy Alliance, SOC 2 trust criteria, HECVAT / the K-12 community vendor assessment, ADA Title II web rule dates) and cite what is found.

In order:

1. Data-flow and subprocessor inventory `docs/commercial/subprocessors-and-data-flows.md`, generated as far as possible by a read-only script (`scripts/list-outbound-services.mjs`) that finds every outside host and SDK the backend and the browser talk to. For each: what it is for, exactly what data is sent (does any STUDENT data reach it? cite file and line), where it is processed, and whether a district can turn it off. The AI authoring path matters most: establish from the code whether any student's name, work or identifier can reach the AI provider, and say plainly what was found.
2. `docs/security/security-overview.md`: sign-in, who can read what, secrets, how changes are reviewed and released, what is logged, backups (known and not known), known gaps. No secrets, internal hostnames or exploitable detail.
3. `docs/commercial/security-questionnaire-answers-draft.md`, following HECVAT Lite or the K-12 community's vendor assessment: for each question the honest answer today (Yes / Partially / No / Planned) and the evidence in the repo.
4. `docs/security/soc2-readiness.md`: each common criterion, existing evidence, what is missing, the cheapest next step. A to-do list, not an audit.
5. Draft policies, each one page and marked DRAFT: incident response; data retention and deletion (consistent with decision Q11 and the export and purge tools another lane is building: 60 days after contract end, export on request); access by platform staff (decision Q4); acceptable use.
6. A plain-language "privacy at a glance" for parents and teachers, DRAFT, saying only what is true today.
7. `docs/commercial/sales-readiness-checklist.md`: the questions a district will ask (strategy area 12), each with today's honest answer, the document that backs it, and what is still missing.

Then, if time remains: a one-page TEKS/STAAR alignment summary built from the course and standards data in the repo (facts only), and a checklist for signing the standard privacy agreement with a Texas district.

## Hard rules

- Documents and read-only scripts only. No change to program code, rules, tests of other areas, or anything that runs in production. No change to `src/` or `functions/`. A real security or privacy problem found in the code is NOT fixed: it is written at the top of the status file under "Found: needs the lead's attention" with file and line.
- Never include a secret, a key, a real student's or teacher's name or data, or anything from production. Use what is in the repository only.
- No district name, domain or id in any new program file (documents may name the current district only where the repo's own documents already do).
- Git: push ONLY to `claude/lane-privacy-security-docs`. No pull requests. Never merge to main, never deploy, no force-push, no rebase of pushed history, no `git commit --amend` of a pushed commit, no empty commits. Never write a model name or model identifier in commits, code, docs or anything pushed (no Co-Authored-By line that names a model). When a document must name the AI provider the platform uses, name the provider as the code does.
- Gates: `npm run lint` if a script is added; a script gets a small test under `tests/platform/` (mutation-checked) and then the four platform shards before pushing (`npm run test:platform -- --test-shard=N/4`, two at a time). Documents alone need no gates.

## Staying productive

- Keep `docs/handoffs/lanes/privacy-security-docs.md`: Done / In progress / Next / Needs the owner / Found: needs the lead's attention. Update and push it after every document.
- Commit and push after each document. Once a day: `git fetch origin claude/district-platform-phase2 && git merge --no-edit origin/claude/district-platform-phase2` (merge only).
- When a document is done, start the next without asking. Anything needing the owner's or counsel's decision goes under "Needs the owner" with a one-line recommendation.
- When the backlog is finished, end with a report: each document in one line, the most important findings (above all, whether student data reaches any outside service a district has not been told about), the head commit, and what needs the owner.

## Practical notes learned on the way

- In a fresh container run `npm ci` in the repository root AND in `functions/` and `functions-path-admin/` before the platform suite; without the last two, dozens of tests fail with "Cannot find module 'firebase-admin/…'", which is not a regression.
- One platform shard takes roughly 15 to 25 minutes here when two run together.
- `tests/platform/districtNameGuard.test.mjs` reads `scripts/`: a script may not name a district or its hosts. Read them from `functions/shared/districtProfileData.mjs`.
