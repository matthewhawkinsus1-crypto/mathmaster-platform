# Gate Rider: six patches

**First load: the student Home has only 989 compressed bytes left on main before the first-load check fails, and Gate Rider with the switch on adds about 199 of them** (off, it adds none). The 989 is the lanes lead's figure, 23 December.

**The switch must not go on before both of these have landed: patch 3 here, and EXIT-TICKET-TIMING-ENDS** (sha256 `864c9a38683a55e7a1c9dbfec26bc58dbff9bbea2760efb919fe8d270f7104d0`, branch `claude/lane-polish-fixes-assignments-library`). Without the second, a teacher who leaves the Exit Ticket question out of a timed lesson can have a Gate Rider question timed as the Exit Ticket.

Nothing here is applied to this branch's tree. The integrator gave its go-ahead by file on 23 December 2026, 01:10 UTC. Audit one took patches 1, 2 and 4, and patch 3 switched off, at `ed75f6a2d`; patches 3 and 4 have changed since, and patch 1 only in its place in the switch table.

Base commit: main `44403d0d1fe9c7bdb7b7d87ab6cc6a39e4b5615e`. Switch: `GATE_RIDER`, off. Landing order is the order below. Apply each with `git apply --index`; `git write-tree` then gives the tree. In `submissionIngestion.mjs` Gate Rider lands after #929, TOOL-FEEDBACK, BLANK-SUBMIT-SPENDS-NO-TRY, REPLACEMENT-ASKS-THE-SECTION, the server guard 2A, Grab the Graph and Plane Space, so another re-cut is likely.

**On main `e9327740c`, the newest at the time of writing, patch 4 no longer applies** (another step was added at the same place). `GATE-RIDER-4-CI-on-e9327740c.patch` is the same change cut there; take it instead of patch 4 on that main. The others apply unchanged.

| Patch | Goes on | What it holds | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `GATE-RIDER-1-SWITCH.patch` | main `44403d0d1fe9` | The switch, off; the arithmetic; `vite.config.js`; the switch table | `0c09c495c3932352b876d760f1ac9c74302df6e1` | `94d9794500be0846fb877feb0816ee77ae1385fd7d662d38f22aa00618684407` |
| `GATE-RIDER-2-GRADING.patch` | GATE-RIDER-1-SWITCH | **Integrator's files:** `gradingManifest.mjs`, `toolGraders.mjs`, `submissionIngestion.mjs`, the new declaration and grader; the emulator tests | `9f80124fee310ecb73be201701a023d62c77bfda` | `40f9e57d9a864fb1269fb9f687f6a73ee803d3a337e7df4de9bfa8e9176a6e2c` |
| `GATE-RIDER-3-TOOL.patch` | GATE-RIDER-2-GRADING | The tool, its registration, authoring, Pre-Flight, Full Assignment Audit, View Student Work, the browser check | `adb5edd9a6f96810bfe56b095434b6f76d4ef845` | `b228a338dfc1cf09279ec83c3c9d148555d693cb57d93cb3b38e326e6e3ba1a5` |
| `GATE-RIDER-4-CI.patch` | GATE-RIDER-3-TOOL | **Integrator's files:** `student-runtime-browser-gates.yml`, `scripts/lib/ciAreas.mjs` | `39522f28102dfe506097058bf6916b55270ee556` | `1f15029647a85e57b9df092d4693ac60f018313eb449c25fa5f5a42291cb3a4e` |
| `GATE-RIDER-5-TIMING-TEST.patch` | GATE-RIDER-4-CI, then EXIT-TICKET-TIMING-ENDS (`864c9a38…04d0`) | One test. **Red without EXIT-TICKET-TIMING-ENDS**, so it lands after it | `347c8f39b41c9dd2d88a1fa5f7b29de095fc1077` | `0c9ffe5cd09d7a00884e4078015cade3eaa2db130715d8c5c25569b7964e43bb` |
| `GATE-RIDER-6-RIDE-IN-VIEW.patch` | main `761c10b81bf7` + patches 1 to 4 | The picture stays on screen when the verdict comes; its browser check. Needs only patch 3 under it, and goes before or after 4 and 5 | `b609079de764082fa5ef4da19ad4c5391ff1440a` | `d13c723bf5baffa77798620b91358426f48bdc82fdd8a4f150b56571f9145c89` |
| `GATE-RIDER-4-CI-on-e9327740c.patch` | main `e9327740c` + patches 1 to 3 | Patch 4 for that main | `dc3496781ce220cce9652546f78cfed5e71bbc3e` | `c3f3843aaf67f9aa330baaef52a2bc04929044fd212d543495a345cd50c612f0` |

Trees after each, on the two later mains. The switch ledger exits 0 at every step on `e9327740c`, and for patches 1 to 4 and 6 on `761c10b81bf7`.

| After | on `761c10b81bf7` | on `e9327740c` |
| --- | --- | --- |
| 1 | `22bd3ed71ec6e0516d61e6e5eb51d4ef35c0fae0` | `9bb53132e8552f67473a598b50493207739baad1` |
| 2 | `57da3cef929165e6a1ae4a32ed2a91cc872006d0` | `8d42696a2a1cb09ace66dc2fea76ad71d5a5762d` |
| 3 | `135dec85fc4777418ff4e4ebf705c8f2e8240117` | `c6b30531236aae18124d62c913a65e71b09e73a3` |
| 4 (on `e9327740c`, the new cut) | `278bc9b079c444d0d3bd17f6a7cf4c2793297335` | `dc3496781ce220cce9652546f78cfed5e71bbc3e` |
| 6 | `b609079de764082fa5ef4da19ad4c5391ff1440a` | `1a1f3a63ee76b537125ffa0511d6b792f5d8232e` |
| EXIT-TICKET-TIMING-ENDS | `81cd242d35a9636e51ebfce4d975161f0eae67e4` | `c22aee4db13fd4823a2a405a6c7fb511bcda0cb5` |
| 5 | `76e9c031e00e0e2219804c62cf07d658df30f6fe` | `1a33e48023e8e98041ee61e8ac9539f8ccc8ce26` |

On `761c10b81bf7`, taking 5 before 6 ends on the same tree.

## Patch 6: the ride stays in view

After Submit the page scrolls to the words of the verdict, and at 1366 by 768 that took the top of the picture under the app's bars. Measured on the test page with a copy of the lesson's bars (`gateRider.html?shell=app`), the same from the top of the page and with the tool scrolled up to work on it:

| Outcome | Picture in view before | Now | The tool's own verdict, now | The platform's words, now |
| --- | --- | --- | --- | --- |
| Right | 95% | 100% | 100% | 92% |
| First miss | 100% | 100% | 100% | 100% |
| Second miss, which offers a hint | 71% | 100% | 100% | 66%: "You have 1 try left" shows, the "Show a hint" button is below the edge; Hint is also on the bar at the bottom |
| The miss that closes the question | 87% | 100% | 100% | 0%: the closed card is just below the edge |

These are measured during the ride and after it. The picture, the verdict and the platform's words do not all fit, and this patch gives the picture the room. **The cost is the last row:** the student sees "The cart stopped" and why, but must scroll down for the closed card and the worked solution, which the page used to scroll to. If that is not wanted, the page can move on to the card once the ride ends; that is a small change to the same file.

The change is in the tool's own two files. Nothing of the platform's is edited, and nothing scrolls by itself that did not before.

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

**With patch 6** (23 December):

- Browser check: 10 sections, 941 checks, on `761c10b81bf7` with patches 1 to 4 and 6, and again on `e9327740c` with everything. No request left the machine. The new section, INVIEW, is red without the change (6 of its 8 cases).
- The test page now moves the question's record on after each try, as the app does; before, a third miss did not close the question there.
- Off build: byte for byte main's on both mains (784 files), patches 1 to 4 and 6. First load by content, switch on: +10 sign-in, +198 student, +207 teacher on both; patch 6 adds nothing measurable to it.
- On `e9327740c` with all six and EXIT-TICKET-TIMING-ENDS: this tool's tests, the timing tests, the forced-colours test and the CI plan tests, 186 of 186. The full platform suite, once, on main `e9327740c` with all six patches and EXIT-TICKET-TIMING-ENDS: 22,216 tests, 22,214 pass, 0 fail, 2 skipped.
- Lint, the writing check and the theme-colour audit pass.
- Not run again for patch 6, which touches no server file: the emulator tests, the functions manifest.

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
