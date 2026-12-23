# Gate Rider: four patches, for audit

The integrator gave its go-ahead by file on 23 December 2026, 01:10 UTC. Nothing here is applied to this branch's tree.

Base commit: main `06dfdc16382ae98600e629f895a98d22be0fb378`. Switch: `GATE_RIDER`, off. Landing order is the order below. Apply each with `git apply --index`; `git write-tree` then gives the tree. In `submissionIngestion.mjs` Gate Rider lands after #929, TOOL-FEEDBACK, BLANK-SUBMIT-SPENDS-NO-TRY, REPLACEMENT-ASKS-THE-SECTION, the server guard 2A, Grab the Graph and Plane Space, so one more re-cut is expected.

| Patch | Goes on | What it holds | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `GATE-RIDER-1-SWITCH.patch` | main `06dfdc16382a` | The switch, off; the arithmetic; `vite.config.js`; the switch table | `f44bf58c53cb01a4b64325093f9d7bb46bad2d7d` | `35e56f60a93c4b0f7cfce192dbdc8182d5bbaf169affae517cbfb53756f3f59e` |
| `GATE-RIDER-2-GRADING.patch` | GATE-RIDER-1-SWITCH | **Integrator's files:** `gradingManifest.mjs`, `toolGraders.mjs`, `submissionIngestion.mjs`, the new declaration and grader; the emulator tests | `87cf516337cdb29c5d87234866d93a47dbfded66` | `40f9e57d9a864fb1269fb9f687f6a73ee803d3a337e7df4de9bfa8e9176a6e2c` |
| `GATE-RIDER-3-TOOL.patch` | GATE-RIDER-2-GRADING | The tool, its registration, authoring, Pre-Flight, View Student Work, the browser check | `b6bea459a143053bd49125dc7ced81e6f4ae59ae` | `60ca5d23db2f6bb5a1ce085c2ebaaceb41a8e6fed0246189a85e2320161c1420` |
| `GATE-RIDER-4-CI.patch` | GATE-RIDER-3-TOOL | **Integrator's files:** `student-runtime-browser-gates.yml`, `scripts/lib/ciAreas.mjs`. Last, and separate | `0e179c3f40dd2f7b0e0275595ca0fbd531c77cf5` | `6932c8e7295a29d53bd3ac351ff665d112bb4fd80902497f0950910f0773feb4` |

## Exit Tickets, Quizzes and Tests (the owner, Q257)

**Which patch could let a Gate Rider question into one: only patch 3.** It registers the tool, reads the `gateRider` block and holds the Pre-Flight check. Patches 1 and 2 give a teacher nothing to add, and patch 4 is CI.

**Three earlier patch 3s did let one in, with the switch on.** All are replaced by the one above. The third, `69d525f4…`, closed every row below but the last two. (A fourth, `89059f14…`, was pushed for a few minutes with one of its own tests failing: it refused the role "constructor" but named it to the teacher in JavaScript. Do not take it.)

| How one got in | First patch 3, `6ee0d428…` | Second patch 3, `8f1f0989…` | Now |
| --- | --- | --- | --- |
| A question marked "classwork" in an Exit Ticket, Quiz or Test section | yes | no | no |
| A section role the platform does not know ("exitTicket", "exam"), the question saying the same | yes | no | no |
| The same, the question saying "classwork": Pre-Flight rewrites the section's role before any check sees it (found by the Balance lane) | yes | yes | no |
| One inside another question, as a version or a stage | yes | no | no |
| An assignment whose instructional purpose is Assessment, a choice on the set-up screen (found by the Balance lane) | yes | yes | no |
| A classwork question marked `isDOL`, which makes it the Exit Ticket | yes | yes | no |
| A classwork section titled Exit Ticket, DOL, Quiz or Test | yes | yes | no |
| One titled another way: "Quiz 3", "Unit 2 Test", "Exit slip", "exit-ticket", "Final Exam" (found by the Balance lane) | yes | yes | no |
| An assignment whose own title reads that way | yes | yes | no |

The check is a list of where it may go: Warm-Up, Classwork and Practice, by the section's role, the role as handed in and the question's own. The purposes are a list of what is allowed as well. `tests/platform/gateRiderKeptOutOfTests.test.mjs` tries every row, every purpose the set-up screen offers, and missing and repeated ids. It also holds that create, set-up, the question editor, copy and "Repair from the library" each ask Pre-Flight and stop at a no before they save. Twenty-three mutations each turned it red.

**The list of cases is the same as The Balance's** (`balanceScaleKeptOutOfTests.test.mjs`, `claude/lane-build-balance` at `043a0330f`): the same roles, titles, purposes, marks, nesting, ids and screens, and the title rule is the same letter for letter. Their test file, renamed for Gate Rider, was run against this patch: 13 of its 14 tests pass, and the other compares The Balance's own wording. Gate Rider's test adds two cases: the title "DOL / Exit Ticket" and the purpose "exam". A change to one list should be made to both.

**"Repair from the library" does ask Pre-Flight.** It builds the repaired assignment, asks, and throws if the answer is no (`src/platform/assignments/libraryAssignmentReuse.js`, `buildSafeLibraryContentRepair`). It copies from another saved assignment, and only a graph question with the same id. An earlier version of this page said it did not ask; that was wrong.

**What changed in patch 3 since the third one:** `gateRiderPreflight.js`, its test and its ledger record. Patches 1, 2 and 4 are the same bytes as from the start of this cut.

**What this does not cover.**

- The check is in the teacher's screens, as every Pre-Flight rule is. The server does not refuse to mark a Gate Rider answer in an Exit Ticket stored some other way, such as by a script.
- A pasted lesson with a section role the platform does not know, and a title that says nothing, becomes a real Classwork section for every tool, and may hold one.
- A title is only a sign. One the rule does not read, such as "Friday check", passes, and the section runs as the classwork its role says it is.
- Exit ticket timing left on after the exit ticket is removed. The app then picks a question to time as one, whatever its tool, and Pre-Flight is not told. The Balance lane found this; I have not checked it. It is for every tool, and the fix belongs in the question editor.

**Run on this cut:**

- Each patch applied in order gives the tree above. The switch ledger exits 0 for each patch on the one before it. Lint, the writing check and the theme-colour audit pass.
- The off build is byte for byte main's (784 files). First load, by content, names held still: 0 bytes off; on, +193 student, +202 teacher, +11 sign-in.
- Functions: 280 on main and here, every definition identical. No new server function; `ingestStudentSubmissions` marks it.
- The emulator tests, 6 of 6, and the browser check, 828 checks at 1366 by 768, ran on the second patch 3's cut, which differs only in Pre-Flight and its tests. Both ran in a network namespace with only the loopback address. The browser also refuses and logs every request off this machine: the page tried none.
- Full platform suite and `tests/tools`: running on this cut.

Patch 4's step has not run on GitHub.
