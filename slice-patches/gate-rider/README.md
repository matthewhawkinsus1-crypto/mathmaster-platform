# Gate Rider: four patches, for audit

The integrator gave its go-ahead by file on 23 December 2026, 01:10 UTC. Nothing here is applied to this branch's tree.

Base commit: main `06dfdc16382ae98600e629f895a98d22be0fb378`. Switch: `GATE_RIDER`, off. Landing order is the order below. Apply each with `git apply --index`; `git write-tree` then gives the tree. In `submissionIngestion.mjs` Gate Rider lands after #929, TOOL-FEEDBACK, BLANK-SUBMIT-SPENDS-NO-TRY, REPLACEMENT-ASKS-THE-SECTION, the server guard 2A, Grab the Graph and Plane Space, so one more re-cut is expected.

| Patch | Goes on | What it holds | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `GATE-RIDER-1-SWITCH.patch` | main `06dfdc16382a` | The switch, off; the arithmetic; `vite.config.js`; the switch table | `f44bf58c53cb01a4b64325093f9d7bb46bad2d7d` | `35e56f60a93c4b0f7cfce192dbdc8182d5bbaf169affae517cbfb53756f3f59e` |
| `GATE-RIDER-2-GRADING.patch` | GATE-RIDER-1-SWITCH | **Integrator's files:** `gradingManifest.mjs`, `toolGraders.mjs`, `submissionIngestion.mjs`, the new declaration and grader; the emulator tests | `87cf516337cdb29c5d87234866d93a47dbfded66` | `40f9e57d9a864fb1269fb9f687f6a73ee803d3a337e7df4de9bfa8e9176a6e2c` |
| `GATE-RIDER-3-TOOL.patch` | GATE-RIDER-2-GRADING | The tool, its registration, authoring, Pre-Flight, View Student Work, the browser check | `4cf292a4f8c645b0868b09726fe0a7e2c12467d2` | `8f1f0989fb62aec2c0b4bd5e8631cfa343af3115db23f80effefcf00de4adfd8` |
| `GATE-RIDER-4-CI.patch` | GATE-RIDER-3-TOOL | **Integrator's files:** `student-runtime-browser-gates.yml`, `scripts/lib/ciAreas.mjs`. Last, and separate | `c5f8580ad11d7fd736018ba2674cd947bb7c9cd7` | `6932c8e7295a29d53bd3ac351ff665d112bb4fd80902497f0950910f0773feb4` |

## Exit Tickets, Quizzes and Tests (the owner, Q257)

**Which patch could let a Gate Rider question into one: only patch 3.** It registers the tool, reads the `gateRider` block and holds the Pre-Flight check. Patches 1 and 2 give a teacher nothing to add, and patch 4 is CI.

**The patch 3 delivered first (sha256 `6ee0d428…e454b`) did let one in**, three ways, with the switch on. It is replaced by the one above:

1. A question marked "classwork" inside a section whose role is Exit Ticket, Quiz or Test passed. Only the question's own role was read.
2. A section role the platform does not know ("exitTicket", "exam") passed, because an unknown role is treated as classwork.
3. One tucked inside another question, as a version or a stage, was never looked at.

Now the check is a list of where it may go: Warm-Up, Classwork and Practice, by the section's role and the question's own. It also refuses an assignment set up as a quiz or a test. `tests/platform/gateRiderKeptOutOfTests.test.mjs` fails if one can be added to the three by any of these, or if creating, the set-up screen, the question editor or copying saves without asking Pre-Flight. Ten mutations each turned it red.

**What changed in patch 3 since the first delivery:** `src/platform/preflight/gateRiderPreflight.js`, the new test, one test moved out of `gateRiderTeacherSide.test.mjs`, and one ledger record. Patches 1, 2 and 4 are the same bytes.

**What this does not cover.** The check is in the teacher's screens, as every Pre-Flight rule is. The server does not refuse to mark a Gate Rider answer in an Exit Ticket if one were stored some other way, such as a script or a direct write. "Repair from the library" restores a lesson from the repository's own files without Pre-Flight; no such file holds a Gate Rider question.

**Run on this cut:**

- Each patch applied in order gives the tree above. The switch ledger exits 0 for each patch on the one before it. Lint, the writing check and the theme-colour audit pass.
- The off build is byte for byte main's (784 files). First load, by content, names held still: 0 bytes off; on, +193 student, +202 teacher, +11 sign-in.
- Functions: 280 on main and here, every definition identical. No new server function; `ingestStudentSubmissions` marks it.
- The emulator tests, 6 of 6, and the browser check, 828 checks at 1366 by 768, were both run in a network namespace with only the loopback address. The browser also refuses and logs every request off this machine: the page tried none.
- Full platform suite and `tests/tools`: running on this cut.

Patch 4's step has not run on GitHub.
