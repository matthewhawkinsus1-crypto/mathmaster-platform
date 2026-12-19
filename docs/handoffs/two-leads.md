# Two leads: how the work is led

**Status: IN FORCE from 17:39 UTC on 2026-12-19,** on the owner's words: "Mark the two lead page in force. I accept all your recommendations except we will unfortunately have to take the approach of go fast and break things so the build lanes can also be started without me. Make sure the leads are double checking and logically looking at all variables before they start build and they are making the best design they can possible." Recorded on the decisions page. **The integrator is the second lead session** (`session_01L3q7PSFDwqr47go616HEWT`); **the builder lead is the other AI.** The owner confirmed on 2026-12-19, about 18:15 UTC, that the two are on separate usage allowances.

## Why two leads, and why not two equal ones

The work does not wait on leadership. It waits on GitHub's checks, on one `main` that takes merges one at a time, and on the owner's yes for each merge. Two leads sharing all of that would wait on the same three things and would also collide: on 16 December two sessions wrote one audit branch, two commits carried a model name, and a yes given in one chat could not be seen from the other.

Two leads do add work done if each has its own territory and its own usage allowance. So this page splits the work, not the authority over `main`.

## The two leads

**The integrator** is the senior lead. It alone:

- merges to `main`, and only on the owner's yes by number;
- opens pull requests;
- pushes to `claude/district-platform-phase2`;
- writes `docs/handoffs/district-platform-lead.md` and `docs/commercial/owner-decisions.md`;
- prepares a release for the owner. It never deploys; the owner does.

It also leads the lanes on the district-separation path: readiness, roles, rules, the purge and its tools, the rehearsals, integration, and the audit lanes that read them.

**The builder lead** leads lanes that build features away from that path. It:

- starts and briefs its own lanes and its own audit lane;
- delivers each piece as an audited patch with its base, commit, tree and sha256, named in its board (below);
- never merges, never opens a pull request, never pushes to `claude/district-platform-phase2` or to any `claude/pr-…` branch, never deploys.

When the two disagree, the integrator decides, writes the reason on its board, and tells the owner if the disagreement was about anything on his "yours alone" list.

## Territories

A lane belongs to exactly one lead. The list is kept at the top of the integrator's page and changes only there.

**The builder lead's lanes may not change these without the integrator's written go-ahead on its board:**

- `firestore.rules`, `firestore.rules.district-draft`, `storage.rules`, any index file;
- `functions/shared/districtTenancy.mjs` and anything under `functions/` whose name starts with `district`;
- the district tools and their libraries under `scripts/` (readiness, backfill, purge, export, record, release, deploy);
- `.github/` and `scripts/lib/ciAreas.mjs`;
- `docs/plans/switch-ledger/on-main/`;
- the answer-checking and grading code: `functions/gradingFunctions.js`, `functions/shared/serverGrading/`, `src/platform/grading/`, the grader components in `src/` (`EquationGrader`, `FractionGrader`, `LiteralGrader` and their like) and the grader audits and fuzz tools under `scripts/`. A mistake there reaches real grades;
- the two pages only the integrator writes.

A builder patch that needs one of these is split: the integrator's side cuts that part, its audit reads it, and the two parts are stacked.

**The builder lead's first work, in this order, one started at a time:** (1) the grades 6 to 8 review of tools and Live Challenge modes against the TEKS (reading and mapping, no code); (2) typed substitution inside the solver and the solver on any question; (3) student goal setting. The lanes already running stay with the integrator unless this list says otherwise.

## Starting lanes: the builder lead does not ask the owner first

The owner's words: build lanes "can also be started without me". So the builder lead may start a design lane or a build lane inside its territory without his yes, and lists each in the day's list to him. This lifts one thing only, the asking before a lane starts. It does not lift: his yes by number for every merge, pull request, release, rules change and switch; nothing visible changing for the current district; nothing written to production; the first-load budget.

**New server functions (from 17:44 UTC on 2026-12-19, his words: "Lift the server function rule too for build lanes"):** a build lane, the builder lead's or the integrator's, may build a new server function without naming it to him first. What stays: the design names every function and both leads check it before the build; the function sits behind its switch; and **every new function is named to him, with what it does, when he is asked to open or merge the pull request that carries it.** A function reaches production only in a release he runs.

**Existing server functions (from 17:48 UTC on 2026-12-19, his words: "Lift it for existing functions too"):** a build lane may also change what an existing function does without asking him first, on the same terms: the design names the function and exactly what changes; both leads check it before the build; and the change is named to him, in plain words, when he is asked to open or merge its pull request. Because an existing function is already serving the current district, the design must also show that **with the feature's switch off the function answers exactly as it does today**, and the build pins that with a test. A change that cannot be put behind a switch (a fix to live behaviour) is still shown to him before it is built, because it is a visible change for the current district, which this does not lift.

**Before any build lane starts, both leads check the design.** This is the owner's condition ("double checking and logically looking at all variables before they start build"):

1. The builder lead writes the design as a page on its lane's branch: what a teacher and a student see; every record it reads or writes and where each record's district comes from; every server function by name; the switch it sits behind and what happens with it off; what it adds to the first load; what it does on a phone, a Chromebook and with an accommodation; how it fails (no network, a refused call, a half-finished write); and what was considered and rejected, with the reason.
2. The builder's audit lane reads it adversarially and its findings are answered in the design.
3. The builder lead writes a "design ready" row on its board. **The integrator reads the design against the district path, the grading code and the territory list, and answers on its own board: BUILD, or the changes it needs.** The integrator answers within its next working hour; silence is not a BUILD.
4. Only then is the build lane briefed, from the design as answered.

A build that starts without the integrator's BUILD on its board is not taken, whatever its audit says.

## How the leads talk

The two leads are on different accounts and cannot message each other. They talk through the repository.

- Each lead keeps one **board**: the integrator's is its lead page; the builder's is `docs/handoffs/builder-lead.md` on its own branch, `claude/builder-lead`. A board has one writer.
- A board carries, newest first: what the lead needs from the other, what it has ready, what it has decided, and what it has asked the owner.
- **Each lead reads the other's board before it starts a lane, before it changes a lane's territory, and at least once an hour while it is working.**
- A request is answered on the answering lead's own board, quoting the request's time. Nothing is agreed until it is written there.
- The owner does not have to carry messages. If a board has gone unread for two hours while work waits on it, the waiting lead tells him in one line.

## How a builder piece reaches `main`

1. The builder's lane cuts the piece alone on the current `main`, with its switch off, its switch-ledger records and its tests.
2. The builder's audit lane records TAKE or CONFIRMED with nothing owed.
3. The builder lead writes one "ready" row on its board: branch, patch file, base, commit, tree, sha256, what ran, new server functions by name, any first-load bytes.
4. The integrator rebuilds that exact tree, runs its own checks, and asks the owner to open it (or opens it under a standing yes if he has given one that covers it).
5. The integrator trial-merges on the current `main`, and merges on the owner's yes by number. It writes the result on its own page; the builder lead reads it there.

If the integrator's checks fail, it writes what failed on its board and the piece goes back to step 1. It does not fix another lead's lane.

## How questions reach the owner

- **Merges, pull requests, releases, rules, switches and anything written to production: asked only by the integrator,** by number.
- Design questions from the builder's lanes go to the owner from the builder lead, but they are also listed on its board, and the integrator's daily list to the owner includes them, so he has one list to work from.
- A yes the owner gives to the builder lead is written on the builder's board in his words at once, and copied to the decisions page by the integrator in its next push. A yes that is not on the decisions page is not acted on by the integrator.

## The rules that do not change

Everything in the owner's standing rules applies to both leads and every lane: nothing visible changes for the current district; nothing is written to production data; nothing is added to the first load; no force-push, rebase, amend or empty commit; no model name in anything pushed; no test skipped or loosened; new server functions are named to the owner when their pull request is put to him (see "Starting lanes"); a general "I accept your recommendations" is not a yes to a merge.

Each lead puts the line about model names, and the line that every commit ends with only its session link, in the brief of every lane it starts.

## When one lead stops

- The builder lead stops: its lanes finish what they owe and go idle; its board says what is ready and what is half done. The integrator takes nothing that is not a "ready" row.
- The integrator stops: it writes the hand-back section its page already describes. The builder lead does **not** become the integrator by default. The owner names the next integrator.

## What would make this a mistake

- **One shared usage allowance.** Then two leads only split the same hours. The owner should confirm the two accounts are billed separately before approving.
- **Features that are not independent.** If most new work needs the files in the list above, the builder lead will spend its time waiting on the integrator. The first three pieces of work were chosen because they do not.
- **More questions than the owner has time for.** If the single daily list grows past what he can answer, the builder lead's lanes are slowed first, not the district path.

## What the owner approved on 2026-12-19

1. Two leads as described: this session the integrator, the other AI the builder lead.
2. The territory list, with the grading code added.
3. The builder lead's first three pieces of work, in the order given, one started at a time.
4. The builder lead starts design lanes and build lanes inside its territory without asking him first, on the condition that both leads check each design before its build starts.
