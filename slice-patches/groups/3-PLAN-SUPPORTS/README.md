# Group 3: one commit per fix

**The owner's yes: Q476.** Audit eight, 24 December: TAKE on `e24ada3aaa0e`, the cut before this one. Five ledger pages were joined again (`App.css`, `QuestionEngine.jsx`, `assignmentWorkspaceView.jsx`, `PathSessionPlayer.jsx`, `index.css`). Every line outside the ledger is the same.

**Cut for main of 25 December, commit `d2dd8fd1da66`, tree `84ecd22acf8f92c7b02a262e89d643bbcb0367eb`.** Every tree below is on it.

**Against the cut audit eight took (`fb148c0fe2df`): one browser file changed, `declutter.mjs` in `04` (Q); nothing else.** F41-more failed once on a machine loaded by two full suites: it waited a fixed 1.5 seconds for the tries left, and now waits for the words. F41 also checks that the reason for a skill is hidden, as audit eight suggested; it is red when it is not.

Base: the last tree of group 2 in `../2-STUDENT-SCREENS`, `70dc87e98a7f77487d7a0254b0be0e9cc2625397`. Apply these in order, one commit each; or `../A11Y-GROUP-3-PLAN-SUPPORTS.patch` for all of them at once. Both give tree `abac1df446a6bac16a34c174878dc2e61332be21`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

The one-file patch: sha256 `be67c36ac7d3f778e832d76ace7539a68555d119c2bf64b3837e653e1f4bf7e2`.

**Joined on 24 December, 14:00 UTC, for the new order (tree `3641bbfb520f`).** LATE-ANSWERS-ON-RESULTS and `01` (M) both add records to two ledger files, `StudentAssignmentResult.jsx.json` and `StudentGradeCenter.jsx.json`; all records are kept. Every changed line outside the ledger is the same as in `112062bee0e0`, the cut for the order before (tree `c8c7f3daa0b0`), which audit eight read. "Main after set A" below is that earlier tree.

**Cut again on 24 December, a third time, on main after set A.** Every changed line outside the ledger is the same as in the cut on #954's tree, which audit eight read (`80609b81dd52`), but for `04` (Q):

- `WeeklyPathGoalPanel.jsx`, joined by hand. Set A lets a weekly session say "Practice for this skill is being prepared. Your teacher can see when it is ready." in the place of its reason, and offers no Start. "Decluttered interface" hides the reason; **it does not hide that sentence**, which is why there is no Start.
- Its case F41: the made-up school publishes no practice, so on this main no weekly card had a Start to find. The case now publishes practice for every skill but the week's first, and checks that the sentence stays. It is red when the sentence is hidden.

The two cuts before it, on #928's merge and on #954's tree, differ from each other in ledger files only. Results below marked with those are from them.

**Against the first cut of all:** The changed lines in `src/` and `functions/` are the same as in the cut the audits read, on main `32a5b9bb4`, but for one join by hand in `04`: `WeeklyPathGoalPanel.jsx`. Main now has a sentence there for a teacher. It is kept whole; the decluttered screen hides the same student words as before.

| Check, with groups 1, 2 and 3 on | Result |
| --- | --- |
| On tree `3641bbfb520f`: ledger, at each commit; test names removed | exit 0; none |
| On main after set A: ledger, at each commit | exit 0 |
| On main after set A: accessibility cases, CI job commands, full platform suite, groups 2 and 3 | 57 of 57; 21 of 21 exit 0; suite: 23,252 pass, 0 fail, 2 skipped, in two parts: the tool's two-hour limit stopped the run at `toolDraftPersistenceContract`, and the files from there to the end were run after it. Every earlier file was seen in the first part |
| On the firm base: accessibility cases, all four patches on | 65 of 65 |
| On main after set A: first load as written, both groups | sign-in +1,066; a student's Home +3,514; a teacher's Home +3,514. Six more bytes on each Home than before, for the sentence kept in Q. With #928's own, measured on its merge: 1,502 / 3,964 / 4,804, inside the ceilings of 1,520 / 3,983 / 4,824 |
| On #954: ledger | exit 0 |
| On main after #954 (`45f9341d7`, same tree): accessibility cases, CI job commands, full platform suite, groups 2 and 3 together | 57 of 57; 21 of 21 exit 0; 23,004 pass, 0 fail, 2 skipped |
| On #928: ledger, lint, build | exit 0 |
| On #928: `accessibilityFixes.mjs` | all 57 pass: 54 in one run, and F13, F37-tools and F40 in a second one. In the first run those three were sent to a server that does not serve their pages |
| On #928: first load, CI's check | within its baseline. A student's Home has 1,218 compressed bytes left (494 over on main `44403d0d1`) |
| On #928: the commands of CI's "Tool tests, audits, builds and lint" job, but `npm ci` | every command exits 0 |
| On #928: full platform suite | 22,899 pass, 0 fail, 2 skipped |
| Audit of the cuts before this one | audit eight: TAKE, once the full suite is clean. It agrees with the join in Q and ran 57 of 57 cases. Read Q again when #934 moves |
| Audit of the cut on #954's tree | audit eight: TAKE, with the owner's yes (given, Q476); M alone too. M and N in one release |

First load as written, added by groups 1, 2 and 3 with group 1's fix, over main `df50a21a8`:

| | Sign-in | A student's Home | A teacher's Home |
| --- | --- | --- | --- |
| Added | 1,502 | 3,958 | 4,798 |
| The owner's ceilings (Q256, Q390) | 1,520 | 3,983 | 4,824 |

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Larger text grows every word, not only the buttons | `01-A11Y-M-LARGER-TEXT.patch` | `13a6f714946c2c0df855a81f240f66e7afb9e0e347fca81a61f84177619c914b` | 41275 | `451c910147823b96ce76588ef54980825aa776dc` |
| 2 | A new record of larger text says the whole question grew | `02-A11Y-N-LARGER-TEXT-RECORD.patch` | `b967de1e58edcd0433a4e8345821b3054bc53eeeef49d6076778d1460a3fa371` | 11106 | `4053751df28c7913883f0186dea9c2ee9e6b0c1d` |
| 3 | High contrast: edges that can be seen in the dark theme | `03-A11Y-O-HIGH-CONTRAST.patch` | `f905e9f3799131fffc8dc5ecbaa16a0b491a311a93e1f62e4e7b93af1f65cd11` | 7027 | `0d245af871fab716894f7775785f1c0c3bc67445` |
| 4 | Decluttered interface hides its list, and a new record says so | `04-A11Y-Q-DECLUTTER.patch` | `7dc33f98302149d2296a0a9a9e3eadcbda15ddf3c8ef99057038ce8d57d974c8` | 63332 | `94b132f591589393121db27b70fd9f4f4e67efcc` |
| 5 | Earlier records of three supports say what they gave | `05-A11Y-R-EARLIER-RECORDS.patch` | `af7b9132b736275504b2f273b2ed8f36c30f18b47fc34a32d2c81668a3300444` | 29804 | `de11a676e6abe4e298153e32a5b00a2d54e2c0c3` |
| 6 | A notice with large text leaves the page room | `06-A11Y-V-NOTICE-ROOM.patch` | `fecaf24513234f8531d807eb9e36011f555a9a94a55a6f41d10439a6bca4e225` | 5123 | `abac1df446a6bac16a34c174878dc2e61332be21` |
