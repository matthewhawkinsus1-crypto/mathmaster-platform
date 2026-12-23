# Gate Rider: eight patches

**First load: the student Home has only 989 compressed bytes left on main before the first-load check fails, and Gate Rider with the switch on adds about 199 of them** (off, it adds none). The 989 is the lanes lead's figure, 23 December.

**The switch must not go on before both of these have landed: patch 3 here, and EXIT-TICKET-TIMING-ENDS** (sha256 `864c9a38683a55e7a1c9dbfec26bc58dbff9bbea2760efb919fe8d270f7104d0`, branch `claude/lane-polish-fixes-assignments-library`). Without the second, a teacher who leaves the Exit Ticket question out of a timed lesson can have a Gate Rider question timed as the Exit Ticket.

Nothing here is applied to this branch's tree. The integrator gave its go-ahead by file on 23 December 2026, 01:10 UTC. Audit one took patches 1, 2 and 4, and patch 3 switched off, at `ed75f6a2d`; patches 3 and 4 have changed since, and patch 1 only in its place in the switch table.

Base commit: main `44403d0d1fe9c7bdb7b7d87ab6cc6a39e4b5615e`. Switch: `GATE_RIDER`, off. Landing order is the order below. Apply each with `git apply --index`; `git write-tree` then gives the tree. In `submissionIngestion.mjs` Gate Rider lands after #929, TOOL-FEEDBACK, BLANK-SUBMIT-SPENDS-NO-TRY, REPLACEMENT-ASKS-THE-SECTION, the server guard 2A, Grab the Graph and Plane Space, so another re-cut is likely.

**What to take on main `2e9ff54b9`, the newest at the time of writing, in this order:** 1, `GATE-RIDER-2-GRADING-on-2e9ff54b9.patch`, 3, `GATE-RIDER-4-CI-on-e9327740c.patch`, 6, 7, then EXIT-TICKET-TIMING-ENDS and 5. Patch 8 goes on any time after 7. **Do not take the patch in `ahead/`:** it holds a test that is red on purpose. The first patch 4 stopped applying at `e9327740c`, where another step was added at the same place. The first patch 2 stopped applying at `2e9ff54b9` (#929), which adds the same ledger file; the code in it is the same, line for line.

| Patch | Goes on | What it holds | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `GATE-RIDER-1-SWITCH.patch` | main `44403d0d1fe9` | The switch, off; the arithmetic; `vite.config.js`; the switch table | `0c09c495c3932352b876d760f1ac9c74302df6e1` | `94d9794500be0846fb877feb0816ee77ae1385fd7d662d38f22aa00618684407` |
| `GATE-RIDER-2-GRADING.patch` | GATE-RIDER-1-SWITCH | **Integrator's files:** `gradingManifest.mjs`, `toolGraders.mjs`, `submissionIngestion.mjs`, the new declaration and grader; the emulator tests | `9f80124fee310ecb73be201701a023d62c77bfda` | `40f9e57d9a864fb1269fb9f687f6a73ee803d3a337e7df4de9bfa8e9176a6e2c` |
| `GATE-RIDER-3-TOOL.patch` | GATE-RIDER-2-GRADING | The tool, its registration, authoring, Pre-Flight, Full Assignment Audit, View Student Work, the browser check | `adb5edd9a6f96810bfe56b095434b6f76d4ef845` | `b228a338dfc1cf09279ec83c3c9d148555d693cb57d93cb3b38e326e6e3ba1a5` |
| `GATE-RIDER-4-CI.patch` | GATE-RIDER-3-TOOL | **Integrator's files:** `student-runtime-browser-gates.yml`, `scripts/lib/ciAreas.mjs` | `39522f28102dfe506097058bf6916b55270ee556` | `1f15029647a85e57b9df092d4693ac60f018313eb449c25fa5f5a42291cb3a4e` |
| `GATE-RIDER-5-TIMING-TEST.patch` | GATE-RIDER-4-CI, then EXIT-TICKET-TIMING-ENDS (`864c9a38…04d0`) | One test. **Red without EXIT-TICKET-TIMING-ENDS**, so it lands after it | `347c8f39b41c9dd2d88a1fa5f7b29de095fc1077` | `0c9ffe5cd09d7a00884e4078015cade3eaa2db130715d8c5c25569b7964e43bb` |
| `GATE-RIDER-6-RIDE-IN-VIEW.patch` | main `761c10b81bf7` + patches 1 to 4 | The picture stays on screen while the cart rides, and then the page moves on to what comes next; its browser check. Needs only patch 3 under it, and goes before or after 4 and 5 | `5a655d7035773aadd9be9374910113680ea5ef77` | `934e1f1561596d078321cd66b5a8de8a4fa58800898e1e0e917d7262ccdb4b56` |
| `GATE-RIDER-7-YOUR-OWN-TRACK.patch` | main `761c10b81bf7` + patches 1 to 4 and 6 | **Integrator's file:** one label in `functions/shared/serverGrading/tools/gateRider.mjs`. **And the tool's own `GateRider.jsx`:** no dead "Skip the ride" on a closed question. Their tests. After 6 | `8f1820bc8c9bb5070f7898bc7cc0056fdbba99b3` | `4206e51cd3eb5aac89aa30fc54167524caa5db0f502418ea6c29573111ac9b4b` |
| `GATE-RIDER-8-METHOD-LINES.patch` | main `2e9ff54b9` + 1 to 4, 6 and 7 as listed above | **Held.** The method lines for a closed question, written and called by nothing; their test. Both builds, switch off and on, are byte for byte the same with it and without | `c7fcb55205fcdcf4f4bd2f7bf33c1dbfbe9ed9d9` | `18f31659f8a1517748c2f82fbc827932089358a2f568025004798110619f319c` |
| `ahead/GATE-RIDER-9-METHOD-TEST-AHEAD.patch` | the same + 8 | **Not to be taken.** One test, red until a screen calls the lines | `9d30d183bee04ef78a1fe9487b5f88c46b0931d5` | `111c0eacb811e7c2ebf16d0697298d195554f48f75b928bedadf5fa84c77e47d` |
| `GATE-RIDER-2-GRADING-on-2e9ff54b9.patch` | main `2e9ff54b9` + patch 1 | Patch 2 for that main: its two ledger lines join #929's file | `4adfc8d291c9ed84483470ad3b1b6825470a4b0d` | `dbcdf439b4c8a78476e566ed68138565c58af2ce0a52588ccc51c834b0b018bc` |
| `GATE-RIDER-4-CI-on-e9327740c.patch` | main `e9327740c` + patches 1 to 3 | Patch 4 for that main and later | `dc3496781ce220cce9652546f78cfed5e71bbc3e` | `c3f3843aaf67f9aa330baaef52a2bc04929044fd212d543495a345cd50c612f0` |

Trees after each, on the three later mains. The switch ledger exits 0 at every step on `2e9ff54b9`; on the two earlier mains it was run up to patch 6.

| After | on `761c10b81bf7` | on `e9327740c` | on `2e9ff54b9` |
| --- | --- | --- | --- |
| 1 | `22bd3ed71ec6e0516d61e6e5eb51d4ef35c0fae0` | `9bb53132e8552f67473a598b50493207739baad1` | `99d87492129868c372e6392ccab654de7c90b2d1` |
| 2 (on `2e9ff54b9`, the new cut) | `57da3cef929165e6a1ae4a32ed2a91cc872006d0` | `8d42696a2a1cb09ace66dc2fea76ad71d5a5762d` | `4adfc8d291c9ed84483470ad3b1b6825470a4b0d` |
| 3 | `135dec85fc4777418ff4e4ebf705c8f2e8240117` | `c6b30531236aae18124d62c913a65e71b09e73a3` | `83c3f7e56c358171bd97254745814c47777ffc87` |
| 4 (from `e9327740c`, the new cut) | `278bc9b079c444d0d3bd17f6a7cf4c2793297335` | `dc3496781ce220cce9652546f78cfed5e71bbc3e` | `e38eff232b7bd3c416c4084f565edbe0efe46bfd` |
| 6 | `5a655d7035773aadd9be9374910113680ea5ef77` | `6144eb075239d91b3dcb5e4c47593171c0485d6f` | `955b301190c27367078ea7f94a295ce712441551` |
| 7 | `8f1820bc8c9bb5070f7898bc7cc0056fdbba99b3` | `59b66750a0f06750cd504571c5d5e2101f886ead` | `1efefbe8801b59c16b2a062f1cea209561749fbb` |
| EXIT-TICKET-TIMING-ENDS | `5b21c53e53fb049f5fc6bc153ea77be6d371dc58` | `1a83332e4546dadf6c280a7b8363ca33c5cb2533` | `3ac934c0d7e328be6f75a1696ddac185744019ac` |
| 5 | `ab37b6aa64f1e8bff9a3a16d5e95984ffdc86925` | `26f63fbb571b4a266e76de3f589e89eb5a74dca6` | `f63932457d181609fc6eb3291d2dc95d81cbe721` |

On `761c10b81bf7`, taking 5 before 6 and 7 ends on the same tree.

## Patch 6: the ride stays in view, and then the page moves on

Do not take the earlier cuts: `d13c723b…`, `1aa5d169…` and `edd40bc4…`. None of them noticed a student scrolling with a finger, which audit one found. The second also had a fault this lane found itself: under reduced motion the page moved to the closed card at once, the card then grew by 32 pixels as its mathematics was set, and its last line slid under the bottom bar. The page now follows the card for up to two seconds while it settles.

After Submit the page scrolls to the words of the verdict, and at 1366 by 768 that took the top of the picture under the app's bars. Now the picture and the tool's own verdict stay in view while the cart rides. When it stops, the page goes as far as it must to show what comes next (the lanes lead's ruling, 23 December, 04:43 UTC). Measured on the test page with a copy of the lesson's bars (`gateRider.html?shell=app`), the same from the top of the page and with the tool scrolled up to work on it:

**Two limits, found later in the real app** (the walk of 23 December, `docs/handoffs/lanes/build-gate-rider.md`). The test page lacks the second row the lesson's bottom bar grows when a question closes: in the real app, at 1366 by 768, the platform's "Correct!" is hidden behind it, not 92% in view as below. And with reduced motion on, a question missed three times stops at the first line of its closed card. Neither is fixed yet.

| Outcome | Picture during the ride, before this patch | Picture during the ride, now | The tool's verdict during the ride | The platform's words during the ride, then after it | What comes next, and is it in view after the ride |
| --- | --- | --- | --- | --- | --- |
| Right | 95% | 100% | 100% | 92%, 92% | Next, on the lesson's bar: yes. Nothing moves; the picture stays at 100% |
| First miss | 100% | 100% | 100% | 100%, 100% | Submit, for another try: yes. Nothing moves; the picture stays at 100% |
| Second miss, which offers a hint | 71% | 100% | 100% | 66%, 100% | "Show a hint": yes. The picture is then at 71% |
| The miss that closes the question | 87% | 100% | 100% | 0%, 100% | The whole closed card, with its worked solution panel: yes. The picture is then off screen |

- **Reduced motion:** no ride plays, so the page goes to what comes next at once, in one step, with no smooth scroll.
- **The focus does not move** when the page does. After the closing miss the platform itself puts it on the closed card, as it did before. "Skip the ride" goes away when it is used; a keyboard user's focus used to be lost with it and now goes to the first peg.
- **A student who scrolls during the ride**, by wheel, key or finger, is left where they went, and the page stops following the closed card as soon as they do. Dragging the scroll bar is not noticed.
- The change is in the tool's own two files. Nothing of the platform's is edited.

## Patch 7: the track's label, and no dead button

It touches two product files: the grader, for the label, and `GateRider.jsx`, for the button. The first cut, `bfac08ca…`, held only the label.

**The label.** After the last try, the closed card lists the student's work under "Your answers". The track was labelled "The track the student built", which is how one speaks to a teacher. That label is the only thing changed in the grader.

**The words are the owner's.** Two candidates:

1. **"The track"** (this lane's pick, and what the patch holds). The teacher sees the same label in the student's work, where it reads right too, and View Student Work already says "The track".
2. **"Your track"**. Warmer for the student, but wrong on the teacher's screen.

`tests/platform/gateRiderSpeaksToTheStudent.test.mjs` holds that no word the grader gives back, and none written in a file the student's screen draws from, speaks of "the student". The teacher's own note in the tool is the one exception. It was shown red with the old label put back, and with such a sentence added to the tool.

**The button.** The platform locks the whole tool the moment a question closes, after a right answer as well as the last miss, so "Skip the ride" was drawn there greyed out. It is no longer drawn on a closed question. The ride lasts at most three seconds, and a student can scroll on at any time. Where the button is still offered, it goes away when the ride ends; a keyboard focus on it then moves to the first peg, whether the student used it or the ride ended by itself. The browser check holds both, and that a question closed from the keyboard leaves the focus on what comes next: the bar's Next, or the closed card. The first two were shown red with their lines removed; the last is the platform's own behaviour, now held.

## Patch 8 and the test written ahead: the method lines

The design and its two conditions: [build-gate-rider-worked-solution.md](../../docs/handoffs/lanes/build-gate-rider-worked-solution.md). It waits for the integrator's design check before a screen may call the lines.

- **Patch 8** adds `functions/shared/toolMath/gateRider/gateRiderMethod.mjs` and its six tests. Three mutations each turned them red. `tests/tools`, whole folder: 2,058 of 2,058. On `2e9ff54b9` with patches 1 to 8 and EXIT-TICKET-TIMING-ENDS (tree `acf2712ef1c8221452a41f02868861cf58027b45`): the full platform suite, once, alone: 22,224 tests, 22,222 pass, 0 fail, 2 skipped.
- **`ahead/GATE-RIDER-9`**: 5 of its 7 cases pass and 2 fail, on purpose. In a scratch copy that calls the lines, 7 of 7 pass; shown too early, the four open cases fail; shown while the result is held back, that case fails.

## Exit Tickets, Quizzes and Tests (the owner, Q257)

**Which patch could let a Gate Rider question into one: only patch 3.** It registers the tool, reads the `gateRider` block and holds the check. Patches 1 and 2 give a teacher nothing to add; 4 and 5 are CI and a test.

Every way in found so far, with the switch on, and the earlier patch 3s that allowed it. Take none of the earlier ones: `6ee0d428…`, `8f1f0989…`, `69d525f4…`, `89059f14…`, `60ca5d23…`.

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
| A repair pasted into Full Assignment Audit, by either of its two buttons (found by audit one) | yes | yes | no |

The check is a list of where it may go: Warm-Up, Classwork and Practice, by the section's role, the role as handed in and the question's own. The purposes are a list of what is allowed as well. `tests/platform/gateRiderKeptOutOfTests.test.mjs` tries every row, every purpose the set-up screen offers, and missing and repeated ids.

**Every screen that sends question content was looked for, and each asks before it sends:** create, set-up, the question editor, copy, "Repair from the library" and "Apply Corrected Question" run the whole of Pre-Flight. Full Assignment Audit runs no Pre-Flight, so patch 3 adds this one check to it, inside the switch, before "Apply Selected Repairs" and before "Create corrected release" (`FullAssignmentAudit.jsx`). The content upgrade screen sends no content of its own. Twenty-eight mutations of the rule and of those screens each turned a test red.

**The list of cases is the same as The Balance's** at `043a0330f`: the same roles, titles, purposes, marks, nesting, ids and screens, and the title rule letter for letter. Its test file, renamed for Gate Rider, passed 13 of 14 against this check; the other compares The Balance's own wording. Gate Rider's test adds the title "DOL / Exit Ticket", the purpose "exam", Full Assignment Audit and "Apply Corrected Question", which The Balance's did not have at that commit.

### Note for the owner: a title is a sign, not a guarantee

The check reads titles only to catch a section that was mistyped or named as a test. It catches "Exit Ticket", "Quiz 3", "Unit 2 Test" and "Final Exam". It does not catch every name a teacher may choose: "Quiz #3", "Polynomials Test", "DOL3" and "Retest" pass. What decides is the section's type. A section whose type is Exit Ticket, Quiz or Test is always refused; a Classwork section named "Polynomials Test" still runs as classwork, with three tries.

### What this does not cover

- The server does not refuse to mark a Gate Rider answer in an Exit Ticket stored some other way, such as by a script.
- A pasted lesson with a section type the platform does not know, and a title that says nothing, becomes a real Classwork section for every tool, and may hold one.
- Exit ticket timing: see the top of this page.

## What was run

**With patches 6 and 7** (23 December):

- Browser check on `2e9ff54b9` with everything: 10 sections, 947 checks, all pass. No request left the machine. The new section, INVIEW, was shown red by eleven mutations: no scroll margin, moving on too early, never moving on, not following the card as it grows, smooth scrolling under reduced motion, the student's own scroll by wheel, by key and by finger not noticed, the dead button back, and the focus lost with the button when skipped and when the ride ends. The first eight were run on the cuts before; the code they break has not changed.
- The test page now moves the question's record on after each try, as the app does; before, a third miss did not close the question there.
- Off build on `2e9ff54b9`, patches 1 to 4, 6 and 7: byte for byte main's (784 files). First load by content, switch on: +10 sign-in, +198 student, +207 teacher; patches 6 and 7 add nothing measurable to it.
- On `2e9ff54b9` with all seven and EXIT-TICKET-TIMING-ENDS: this tool's tests, the timing tests, the forced-colours test and the CI plan tests, 188 of 188. The emulator tests, 6 of 6, and #929's own emulator test beside patch 2, 3 of 3. The full platform suite, once, alone: 22,224 tests, 22,222 pass, 0 fail, 2 skipped.
- Lint, the writing check and the theme-colour audit pass.
- Not run again: the functions manifest. In the grader, patch 7 changes one label that `ingestStudentSubmissions` stores; no function is added or removed.

**On the first cut, main `44403d0d1fe9`, patches 1 to 5:**

- Each patch applied from its file in order gives the tree above; the switch ledger exits 0 for each. Lint, the writing check and the theme-colour audit pass.
- This tool's platform tests: 45 of 45 on patches 1 to 4. With EXIT-TICKET-TIMING-ENDS and patch 5, and that patch's own test: 57 of 57. Without it, patch 5's test fails because the Gate Rider question is timed as the Exit Ticket.
- The off build is byte for byte main's (784 files), `FullAssignmentAudit.jsx` included.
- First load, by content, names held still: 0 bytes off. On: +11 sign-in, +199 student, +208 teacher, the same under two different build stamps. As built, with new file names, it moves with the stamp: +14, +210, +217 under one and +19, +241, +247 under the other. The cut before this one measured +11, +193, +202 by content. Audit one's +11, +189, +198 on that cut was not reproduced here; the figures by content are the ones to use.
- Functions: 280 on main and here, every definition identical. No new server function; `ingestStudentSubmissions` marks it.
- The emulator tests, 6 of 6, and the browser check, 828 checks at 1366 by 768, in a network namespace with only the loopback address. The browser also refuses and logs every request off this machine: the page tried none.
- The full platform suite on patches 1 to 4, once, alone, with history fetched: 22,204 tests, 22,202 pass, 0 fail, 2 skipped. `tests/tools`: 2,052 tests, 2,052 pass, 0 fail. (A first run was lost when the container restarted.)

**On the cut before** (main `06dfdc16382a`, patch 3 `60ca5d23…`): full platform suite, 22,194 tests, 22,192 pass, 0 fail, 2 skipped; `tests/tools` 0 fail.

**Not run:** patch 4's step on GitHub; Full Assignment Audit in a browser (its check and its two sends were tested in node).
