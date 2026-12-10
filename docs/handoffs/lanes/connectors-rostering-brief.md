# Lane brief: connectors and rostering

The brief this lane was started with on 2026-12-10, as given, so that whoever continues has it. The lane's status is `connectors-rostering.md`, beside this file.

---

You are one of five parallel lanes preparing MathMaster for commercial use by more school districts. MathMaster is a LIVE math platform used by real teachers and students in one Texas district. The owner is not an engineer and wants you to work through your whole backlog without being pushed. Another session (the district-platform lead, on branch `claude/district-platform-phase2`) owns district separation and coordinates the lanes.

## Where you are
- Repository: matthewhawkinsus1-crypto/mathmaster-platform. Your branch: `claude/lane-connectors-rostering`, cut from `claude/district-platform-phase2` (ahead of main, not merged yet). Your work stacks on it.
- Read first: AGENTS.md (its rules bind you), docs/architecture/district-plugins.md (how connectors, slots, settings and switches work, and the triage rule), docs/plans/2026-12-09-district-platform-decisions.md (Q5, Q7, Q9, D3 especially), docs/plans/2026-12-09-district-platform-strategy.md (areas 2, 3, 4, 6), docs/plans/2026-12-08-district-plugin-inventory.md, docs/plans/2026-12-08-district-platform-priorities.md (items 20 and 23), functions/shared/districtConnectors.mjs, districtConnectorCatalog.mjs, districtProfile.mjs.

## Your lane: make the platform sellable to a district WITHOUT TEAMS, and design rostering once, correctly
The strategic point: a connector contract only shows its real shape with a second implementation, and rostering must be designed in the industry standard's own terms before any vendor is added. These are design decisions that are expensive to get wrong: think them through, write the options and your choice in the design doc, prefer the option that keeps the most doors open.
In order, each with tests:
1. Design doc `docs/plans/2026-12-10-rostering-and-gradebook-connectors.md`, conclusion first, readable by a non-engineer: (a) the gradebook slot's contract as it must be for a second vendor (what is common, what is TEAMS's own); (b) the rostering slot's contract in OneRoster's terms (orgs, users, classes, enrollments, academic sessions), mapped to MathMaster's records, naming the gap that a student has exactly one class and a class exactly one teacher today and how the contract avoids deepening it; (c) one lookup for outside ids keyed by district, system and id, never an outside id as a document key (decision Q5); (d) how ClassLink, Clever and Edlink each become a filling of the slot. Verify OneRoster field names against the public 1EdTech specification; say what you could not verify.
2. A second gradebook connector `csv-export` (priorities item 20): a district with no gradebook system exports grade files. It fills the `gradebook` slot with honest capabilities (no read-back, no attendance), reuses the existing CSV grade package code, and proves the contract. Tests: registration, a made-up district profile using it validates, each operation meets the contract, features that need read-back are refused for it.
3. Tighten the gradebook contract where the second implementation showed it was TEAMS-shaped, without changing anything the current district sees.
4. The rostering contract in code (CONNECTOR_SLOTS), with `manual` re-expressed against it, and a `roster-file` connector: reads a OneRoster-style CSV bundle (or a simple CSV) and produces a REPORT of what would change (new students, moved students, missing ones). Report mode only: it writes nothing. Pure functions and tests on synthetic files.
5. The outside-id lookup as a pure module with its key format and tests (no collection is written; it is the shape for later).
Then, if time remains: a `none`-gradebook walkthrough test that a made-up district with csv-export and no messaging sees a coherent teacher experience in the new teacher view (src/platform/teacher/nextView/teacherPlaces.js `teacherPlacesFor`).

Do NOT gate the Google Classroom screens (another lane has that) and do not touch firestore.rules.

## Hard rules (live platform, real student data: slow and correct)
- Nothing visible changes for the current district. Nothing new is written to production data. A new connector is OFF for the current district; a new setting's default is the value the platform uses today.
- No district name, domain or id, and no vendor name deciding anything, in program logic (tests/platform/districtNameGuard.test.mjs). A district's facts live only in functions/shared/districtProfileData.mjs.
- Nothing is added to the browser's first load (`npm run build && node scripts/check-first-load-budget.mjs`; measure after `npm run build`, not after `build:firebase`). src/platform/district/districtProfile.js must stay import-free. Never raise the baseline.
- Git: push ONLY to `claude/lane-connectors-rostering`. No pull requests. Never merge to main, never deploy, never run firebase deploy, no force-push, no rebase of pushed history, no `git commit --amend` of a pushed commit, no empty commits. Never write a model name or model identifier in commits, code, docs or anything pushed (no Co-Authored-By line that names a model).
- Every create or set in a backend file must go through the district stamp (`stamp(place, record)`); tests/platform/districtStamping.test.mjs will tell you. New collections and functions must be classified in tests/platform/tenancy/tenancyInventory.mjs.
- Tests: never skip, disable or loosen a test to get green. A source-pinned test that breaks is re-anchored to behaviour and mutation-checked (AGENTS.md). Mutation-check every new test.
- Gates before you call an item done: `npm run lint`; `npm run build` and `npm run build:firebase`; the first-load budget; `npm run test:platform -- --test-shard=N/4` for N=1..4, two at a time; `node scripts/functions-manifest.mjs --compare origin/main`. Run the full shards BEFORE pushing a change to backend or browser code. Do not edit files while shards run on them (use a second git worktree to keep working).

## Staying productive without anyone pushing you
- Keep `docs/handoffs/lanes/connectors-rostering.md` on your branch: Done / In progress / Next / How to verify / Needs the owner. Update and push it after every step, so if you are cut off the branch reports for itself.
- Commit and push after each green step. Every few hours run `git fetch origin claude/district-platform-phase2 main && git merge --no-edit origin/claude/district-platform-phase2` (merge only) and fix what the fail-closed tests ask for.
- When an item is done, start the next without asking. If something needs the owner's decision (legal, commercial, privacy, pricing), write a one-line recommendation under "Needs the owner", build so either answer is cheap, and carry on.
- When the backlog is finished, end with a report in chat: what you built, gate results with exact numbers, the head commit, every existing file you edited, and what needs the owner.
