# Slice patches: slice 5, the question frame

**State, 2026-12-22, night: A, C, D, E and F are GATED and final, and both audits say take (D with E). G is checked with the
accessibility lane's A11Y-M under it, by measuring. H is three browser checks audit eleven owed, tests only.**

| Check | A and C on main `32a5b9bb4` | The stack to F |
| --- | --- | --- |
| Full platform suite | 22,117 tests, 22,115 passed, 0 failed, 2 skipped, exit 0 | 22,185 tests, 22,183 passed, 0 failed, 2 skipped, exit 0 |
| Question frame by keyboard | 194 of 194 (on the A before the ledger lines were sorted) | 263 of 263 |
| Leaving a secure Test | not run | 193 of 193 |
| Switch-off build, `diff -r` | main's, 783 files | SV-1c's, 783 files |
| First load, as written / as downloaded | sign-in 431,517 / 136,884; student 2,173,760 / 707,552; teacher 2,520,352 / 821,251: main's exactly | the same as without D to F |
| Ledger, lint | 0, 0 | 0, 0 |

Base: main `32a5b9bb4`. "The landing base" is that main, then the frame lane's SV-0, TV-1 and T-1, then SV-3-1 to 3-4 and
SV-4-1, 4-2, 4-2b: tree `1494b09497d0a8cc29ecf396fdf16956e0fb32e2`. SV-1c is `d1007a09` (frame lane, 3f9d72ad3).

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-A-question-frame-and-tools-sheet.patch` | `bca72b7b2e98f84f587e8866511f53689d2c87211892334aa149f57dfdaaad0f` | main `32a5b9bb4` | `42f9589e562c8fffc1078abd2f4350ff9a885a57` |
| `05-C-frame-chrome-up-place.patch` | `7ad6706bbf647e8f0515d74932f88419f05f9a6c2d0f14846600ad6da2518d8f` | that A | `5ebb5aebdc51a343bccb9bd7533f0a6812a74aaf` |
| `05-A-on-SV-4.patch`: the same A, in the landing order | `44420841e744a8694d8fd838db2a35756126f36ca0ddcdd94e8d4ffa63b311c5` | the landing base | `f4ac63df48fd2ebbec0f1731c33ef5991e83701d` |
| `05-C-on-SV-4.patch`: the same C, in the landing order | `45e53d65a418c96e4ea05bf095b0af9014f2c757623201368fe80b07f0e8abeb` | A-on-SV-4 | `f33b635b483970b84a1ea223df9328f65badf6c2` |
| `SV-1c-on-05-C.patch`: the frame lane's SV-1c `d1007a09`, without the lines that sort two ledger records | `0213e3480fe8704a72841f863413ea2051ed9f0462b371cb47e0278d6d85b618` | C-on-SV-4 | `67efa528a2f000e4b77fde63955744af6a0db3c6` |
| `05-D-one-full-screen.patch` | `66bbe350fa56b6ae2313efdf147973bf0f75fa7f191c2ef1212ef5f88603774f` | SV-1c | `5860ba17b64d4e323e8ef4bbc188e1217e25d066` |
| `05-E-short-window.patch` | `880a2bc7560317782072cd4434805c0807b59ac059bccd5e62af2fa2700a8b55` | D | `a7670bf209a76026666e3aa3f219fa1cbdb39b56` |
| `05-F-follow-ups.patch` | `13363c8f0505877c448cec5cfa870f5767e22693bf0b262a479fbd33397abfb9` | E | `11412b4f3f4676ce6c066c9a514a4013bc3c2aa7` |
| `05-H-three-owed-checks.patch`: tests only | `9c54ef192b22330cfbab075883575f04d2af549c34e1d60f216d2fa718311aa3` | F | `7231452dbbd9bdfc9d953e699ff1f69103ad2557` |
| `05-I-way-on-is-whole.patch`: one style rule and its browser check. **GATED**; audit eleven: take, to be cut on the base that lands | `6fe081a065a1d10c1210544136be8de63497b5b1709c57299499b759734b1aef` | the places lane's whole landing set as cut at 7c370634e on main `6cfea1a5890e`, tree `cd1c5df6869599a90a0d976ef7e23fd2df35cd72` | `bc3a42675ff54460586ff21836ac01bfab08ec4b` |
| `05-G-larger-text-once.patch` | `8cf91b5470fc3d78d7c0afd78393da2dbadab815e98ca3c287d264b49720d186` | F, and the accessibility lane's A11Y-M | `5ac47fdc1ff5275a59f1dff608cbd98ba4657a69` |

**D and E land together.** On D alone one browser check fails: at 683 by 384 Log Out has to be scrolled to until E (audit seven).

The first cut of these A's (381fd2508) kept two ledger records out of key order, and `switchLedger.test.mjs` failed on it. They are
in order now; nothing else in A or C changed, and D to G are the same files. The landing base has one such record of its
own, `docs/plans/switch-ledger/src/App.jsx.json`, from putting SV-0 and SV-3-2 together: that test is red on it until SV-1c, or until it is sorted.

What changed since the A and C the audits read (`6148989e`, `45c92eba`): in A, one style rule ("Hide task" stays on the
task beside an open calculator; it lay under Submit), its browser check, a test that "Daily classwork" is not given on a lesson
with none, and the ledger record #900 also makes. In C, a test that the top bar's way out calls the question's own leave.

- **A** is the frame's shell and its tools sheet (the planned A and B): they share one file and one stylesheet, and both
  work. It has the demo lesson, `tests/browser/teacherWorkflow/questionFormatsLesson.js`.
- **C** is one hunk in the frame lane's `StudentFrameChrome.js` with its ledger record, and needs A. Without it a
  question's way out is always the strip's; `newStudentViewQuestion.mjs` then fails its one check that the top bar has it.

  It passes to the frame lane (the lead, 2026-12-22), which cuts it again on its own header.
- **D** has the question use the frame lane's one full screen (`studentFullScreen.js`) and its pinned top bar, and lands
  with SV-1c. In the strip's More, where the frame's own bars are not drawn (a phone, a short window, full screen), it puts
  who is signed in and the frame's own Log Out; with work not sent it asks first, in the window.
- **Audits, 2026-12-22**, on the A and C before these: audit seven, take; audit eleven
  (`docs/handoffs/lanes/audit-eleven.md` on `claude/lane-audit-eleven`), take with changes. Every change it owed is above.
- **E**: with a question open in a window under 500 pixels high (a laptop zoomed to 200% or more, a phone on its side), the
  places and the top bar are hidden and the strip's Back is the way out (the lead's yes, 2026-12-22). The strip's
  full-screen button is its picture there: with its words it was off the window. With References open on
  a laptop the task goes above the work, which was 280px wide with its Open Work View button on its title. The strip is one
  row for as long as it can be: More keeps its word, and in a short window the title is for a screen reader only (the list
  beside it says which question).
- **F**: three things found after A was read. Tab goes from the task to the work to the tools, as today (it reached the
  tools first). A long question heading stays clear of Open Work View. The due time is on the screen outside More, at
  every size (a zoomed laptop too), wherever one is set; once it has passed, the last day for late work (the lead's ruling on Q191; one
  word more in `assignmentWorkspaceView.jsx`, `late`).
- **H**, on F, before or after G: the strip's full-screen button is its picture in a short window; More is not cut from 620 to 683 wide; one main
  heading with the accessibility lane's A11Y-T in. The first and last go red when their rule is taken out. The second does
  not: E's least width for More does nothing since the strip takes a second line, so there is no fault for it to find.
- **I** is the polish walk's row N72. On a closed question the button in Submit's place read "Continue to your re": it says nowrap
  in its own style, for today's wide bar, and the tools column is 168px. In the columns and the stacked layout it now takes a second
  line. The check answers the last question of a lesson and measures the button in six windows, and was red in the columns and in a
  short window before the rule. It lands with or after the slices.
  Gate, on its resulting tree: full suite 22,582 tests, 22,580 passed, 0 failed, 2 skipped, exit 0; this lane's browser check in CI's fonts 284 of
  284; switch-off build the same as its base's, 784 files; first load the same as its base's (sign-in 431,827 as written / 136,989 as
  downloaded, student 2,168,150 / 705,686, teacher 2,515,843 / 819,937); ledger 0; lint 0.
  That base is withdrawn. Audit eleven applied the same file on the places lane's newer end tree `e07de29714c8`: unchanged, tree
  `97e3548bc606`, ledger 0. The suite and browser checks have not been run there. Not checked by either of us: the dark theme.
- **F's Tab order** rests on the browser's `reading-flow` (Chrome 137 or newer). An older browser reaches the tools first.
- **G is not in the first landing set** (the lead, 2026-12-22). A11Y-M does not apply on F as it stands. Once the accessibility
  lane's group with M is on main, G is cut again on that, as a pair with the frame lane's SV-2e, with a check that measures a
  tools button and the phone's Tools button for a student with larger text. The G here is for reading only.
- **G** takes out this frame's two larger-text rules, which the accessibility lane's A11Y-M makes unnecessary. Before M
  they are needed: the tools' labels would be 27px. Measured for a student with larger text, a tool's label is 120% of
  everyone's (13.3 to 16px on a laptop, 14 to 16.8px on a phone); with M and without G it is about 150%.
- **M before the switch goes on**: without it a laptop with larger text cuts More to "Mo…" in the strip. With it, nothing is cut.
- **Known gaps in A and C, until D** (switch off, nobody sees them): with SV-1c in, closing a question forgets a
  student's full-screen choice; when the top bar loads after the question, both it and the strip show a way out; and a
  phone's question has no Log Out. **Until E**: a laptop at 200% zoom has the strip's last buttons off the window. **Until
  F**: Tab reaches the tools before the work.

Apply in order with `git apply --index`; `git write-tree` then gives the resulting tree.

## Not slice 5: one slip in a secure Test is one warning (polish walk row 567)

`SECURE-ONE-SLIP.patch`, sha256 `cc273bb1642fb142bfb1950df74288b7a971fe39e40b7c9d419c3beaf61bf2b8`, on main `60a4f37aa`, resulting tree `5cdca29054b55c2a11b8c58c5a6b0c184aadca5a`.
**GATED**; audit eight: take. **On no switch: today's students see it.** The owner's yes is Q403, told by the integrator: events within
750 ms are one slip.

- One Ctrl+T makes the browser report a lost focus, the end of full screen and a hidden tab within 30 ms. Each was counted, so the
  Test paused at the first slip. `examIntegrityLogger.js` now sends one event for them. The server, the limit of three, the words, and copy,
  paste and right-click are unchanged.
- Counted with real keys in Chromium, before and after: one new tab 3, 1; another window and back 2, 1; Escape 1, 1; Escape and then a new
  tab 3, 2; two new tabs, after only, 2.
- Fewer than before in one more case: back, and away again within 750 ms, is one.
- Full suite 22,563 tests, 22,561 passed, 0 failed, 2 skipped, exit 0; it ran before the ledger's words were changed to the owner's yes, and
  `switchLedger.test.mjs` passes since. `secureExamNavigation.mjs` 637 of 637. Ledger 0, lint 0. First load as written the same as
  main's; as downloaded sign-in 137,021 (+2), student 706,569 (0), teacher 821,134 (-6).
- Not checked: a real Chromebook, where the order of the events may differ.
- From audit eight: five new tabs 0.3 s apart count as one, which follows from the 750 ms. It saw the late full-screen message with real keys, up to 8 s
  after leaving, and it counts as one with the slip.
- The owner's Q424: the 750 ms rule stays; a stricter one is not built. This patch is #978.

### The follow-up: `SECURE-ONE-SLIP-2.patch`

sha256 `0fedc7699972744c2bd3d06e13db0bf11c9d14cf5ef75d2c844450c8918080b2`, on `SECURE-ONE-SLIP`. **The owner's yes: Q447. Audit eight: TAKE.** Lands after #978.
On main df50a21a8 both patches apply; #978's gives tree `7f862a2fa08235437d1f1502a8b2ee42bb6967fa`, this one on top `30825102b2a8a6612e4788f0aea3d94e1eb74a16`. Ledger 0, lint 0.
Only the ledger's words and one line of the note changed since the audited 62ff6d40b65a (they now name Q447); the code and tests are the same.

- When a teacher resumes a paused Test while the student is in another window, the way back could count as a new slip. The logger now reads, as it
  starts, whether the student is away. With real keys, warnings after coming back: 2 without it, 1 with it.
- One more test: copy and paste from the menu, close to a slip, still count. The code already did this.
- On main 60a4f37aa: full suite 22,564 tests, 22,562 passed, 0 failed, 2 skipped. First load as written the same.
- On main df50a21a8, both patches together: 22,904 tests, 22,902 passed, 0 failed, 2 skipped; `secureExamNavigation.mjs` 649 of 649.
- `secureExamNavigation.mjs`: 636 of 637, then 637 of 637. The one failure is explained: it is the fault below, on main, not this patch.

## `STEP-BOX-CURSOR.patch`: a number typed in a step loses its digits

**ON HOLD, do not open: pull request #961 already fixes this fault and changes the same lines.** Being checked against #961 now.

sha256 `c64f4df2e7c8a147426d17c64f72708c41114da09f9b2fa69608ca44df9d4667`, on main df50a21a8, resulting tree `1b346cf3542d0022c0080212f6ce46aeec375275`.
Over #978 and SECURE-ONE-SLIP-2 it applies too: `2957f3cbad0a583d37c5ba0854a70f52e5aa0e22`. **The owner's yes: Q449**, and both conditions are met: the full run is clean and audit eight says TAKE on these bytes.
Shared file: `src/components/question/RichQuestionRuntime.jsx`, one new line with its comment, one changed line.

In a secure Test, an answer box that a step opens by itself took the cursor while the student was still typing the step. A run of 10 was kept as 1
and the 0 went into the answer. The pair of numbers and the table row did the same. A step typed again added to an answer already given: -2 became -22.
Now that box leaves the cursor where it is. Classwork, Practice and the DOL never had the fault (typed on main).

**Not fixed here (audit eight's find):** in My Math Path and Corrections, after "Check my step" says right, a step cleared and typed again can lose a
digit the same way (3 of 3 each, on main). It gets its own patch and needs its own yes: Q449 is for secure Tests.

- The typed checks in `secureExamNavigation.mjs` are red without the fix and green with it. Those in `showTheStep.mjs` are guards: green on main too.
- The driver's own order, 60 times at each size: 5 lost on main, 0 with the fix. This is the 1-of-637 failure above.
- `secureExamNavigation.mjs` 655 of 655; `showTheStep.mjs` 171 of 171; `secureResults.mjs` 350 of 350. Ledger 0, lint 0. First load as written the same.
- First full suite (tree 85dfee549870): 22,897 tests, 22,894 passed, **1 failed**, 2 skipped. The failure was this patch's: `answerEntryUx.test.mjs` pins the
  exact line that was changed. It now asks for the old rule in full, the new condition, and what that condition means. The browser runs above are on
  that tree; the product code has not changed since. Full suite on the final tree
  1b346cf3542d: 22,897 tests, 22,895 passed, 0 failed, 2 skipped, exit 0.
- In the repository one lesson has a step (Algebra 2 Honors Thanksgiving packet, Unit 8, in Classwork). Lessons teachers made were not looked at.

## `STEP-BOX-CURSOR-2.patch`: the same in My Math Path and Corrections (at audit eight)

**ON HOLD, do not open: pull request #961 already fixes this fault and changes the same lines.** Being checked against #961 now.

sha256 `c968b6b2d9c2c1649ee40dc1379c21c613548b8d8d0b7c3ec932206adfb1c132`, on main 96734c77e with SECURE-ONE-SLIP, SECURE-ONE-SLIP-2 and STEP-BOX-CURSOR on it (tree
`d20ebea7cb344260733387c3e1ed5adb6ac5e2d8`), resulting tree `62590b02f07043d520a443e4bddc8ef795a20c31`. It must land after STEP-BOX-CURSOR.
The owner's yes to building it: Q457. **Its merge needs his yes by number.**

After "Check my step" says right, a step cleared and typed again no longer loses a digit into the answer. "Check my step" still moves the cursor to the box.

- Shared files: `RichQuestionRuntime.jsx`, `PathResponseFields.jsx`, `checkpointShape.js`.
- The new browser checks are red without the fix and green with it (the red run was on an earlier form with the same checks).
- Gate on the old base (tree b9d635619081, main df50a21a8): full suite 22,901 tests, 22,899 passed, 0 failed, 2 skipped; `showTheStep.mjs` 175 of 175;
  `secureResults.mjs` 354 of 354; `secureExamNavigation.mjs` 655 of 655. Recut since because main added a ledger record for the same file.
- On the new base: ledger 0, lint 0, the related tests pass, first load as written the same as main's with all four patches on. The full suite has not been run there.

## `TOOLS-CLEAR-OF-FRACTION.patch`: "Language tools" against a fraction on a phone (BEING GATED, do not open yet)

sha256 `19b14d0047ec73d564126f7bcd6e97c1e2b5d50f0b802b7ddd1614022477bf2a`, on main 96734c77e, resulting tree `d7d88cb0a2c4f9be8c8ba77afab8a0edf7bb86b6`. Independent of the four patches above.
On no switch, and students see it: **it needs the owner's yes.** Audit eight's find, not yet audited.

- On a phone, the button sat hard against the bottom of a fraction in the task, 0 px apart ("Write 6/8 in lowest terms.", the made-up school at 390 wide).
  The 8 was whole, not cut. Now there are 6 px, only when the task has mathematics in it. A laptop does not change.
- One rule in `MathToolMobileLayout.css`, which is not in the first load. The new check in `readAloudTranslate.mjs` is red without it (0 px), green with it.

## `JOIN-961-PathResponseFields.patch`: a ledger join for #961, not a fix

sha256 `3da15be29404462a847781d474580decd6b89deda3b9d0778b5052c638838f2f`. On #961 (ec3dded0d): merge main 96734c77e, take theirs for
`docs/plans/switch-ledger/src/components/student/PathResponseFields.jsx.json`, apply this. Merge tree `25a9a45af7ffaab91240f020e5034355202ba1bd`, ledger 0.
After #954 and then #988 the same join applies: merge tree `ca5020634f9dfc137cbb02a68cb9411bf23c5b37`.
