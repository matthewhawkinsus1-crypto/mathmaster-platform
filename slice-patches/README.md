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

## The two `STEP-BOX-CURSOR` patches: WITHDRAWN

Pull request #961 (row 522, the owner's Q313) already fixes the same fault, on the same lines, in secure Tests and My Math Path. Audit eight tried it joined to
main 96734c77e and the slip patches: every case closed, in Corrections too, `secureExamNavigation.mjs` 669 of 669. The files are gone from this folder; the last
commit that has them is ce5c988f3. The 1-of-637 failure above was this fault, so it can still turn up until #961 is on main.

## `CORRECTIONS-STEP-CHECK.patch`: a test only, after #961

sha256 `d17b47ad33e85afaf614bbce076c0f5a271353b5f333e2cd1c4d6189f3777c9a`, on #961 joined to main 96734c77e (tree `25a9a45af7ffaab91240f020e5034355202ba1bd`), resulting tree `a2f65f5fc15e7332b5a061d3d0c26116e0c967cd`.
#961 has no typed check in Corrections. This adds it to `secureResults.mjs`: an accepted step typed again as a longer number stays in its own box. Audit eight ran
these lines on #961: they pass. No product code, ledger 0.

It also guards #961's two cursor lines in `PathResponseFields.jsx`. `showTheStep.mjs` is 163 of 163; with the word box's condition taken out, the two new
"an answer in words" checks fail; with the math box's taken out, #961's own two "pick points" checks fail.
On main after #954 and #988 (9e2fbd236634), #961 joined is tree `9c164ec209c98199815e845d6b46c2fac6ea5e3a`, and this makes it `ef6add238212958646d7d6c481d150b582e70bfb`.

## `TOOLS-CLEAR-OF-FRACTION.patch`: "Language tools" against a fraction on a phone (audit eight TAKE; the owner's yes: Q499)

sha256 `19b14d0047ec73d564126f7bcd6e97c1e2b5d50f0b802b7ddd1614022477bf2a`, on main 96734c77e, resulting tree `d7d88cb0a2c4f9be8c8ba77afab8a0edf7bb86b6`. Independent of the four patches above.
On no switch, and students see it; **the owner said yes, Q499.** Audit eight's find, and its TAKE on these bytes. Accessibility group 3 adds the same ledger page: whichever lands second keeps both records.

- On a phone, the button sat hard against the bottom of a fraction in the task, 0 px apart ("Write 6/8 in lowest terms.", the made-up school at 390 wide).
  The 8 was whole, not cut. Now there are 6 px, only when the task has mathematics in it. A laptop does not change.
- Gate on that tree: full suite 22,895 pass, 0 fail, 2 skipped; `readAloudTranslate`, `hostAccessibility`, `showTheStep` and `dividingPolynomialsPhoneJourneys`
  all pass; ledger 0, lint 0. First load, sign in / student / teacher: as written 432,312 / 2,171,240 / 2,521,150, the same as main;
  as downloaded 137,193 / 707,200 / 822,207, main 137,196 / 707,194 / 822,205.
- One rule in `MathToolMobileLayout.css`, which is not in the first load. The new check in `readAloudTranslate.mjs` is red without it (0 px), green with it.

## `JOIN-961-PathResponseFields.patch`: a ledger join for #961, not a fix

sha256 `3da15be29404462a847781d474580decd6b89deda3b9d0778b5052c638838f2f`. On #961 (ec3dded0d): merge main 96734c77e, take theirs for
`docs/plans/switch-ledger/src/components/student/PathResponseFields.jsx.json`, apply this. Merge tree `25a9a45af7ffaab91240f020e5034355202ba1bd`, ledger 0.
After #954 and then #988 the same join applies: merge tree `ca5020634f9dfc137cbb02a68cb9411bf23c5b37`.

## After polish set A: main tree `3641bbfb520fb8cff0e87d966d0197e6cc8bc3b7` (24 December)

Rebuilt here from main `8397800f1` in the integrator's order; every tree on the way is the integrator's. Every patch applies unchanged. No patch here removes a test name.
**One join is new: #961 needs `JOIN-961-after-set-A.patch`**, sha256 `3f6d1ae80fafff56f448d088c5f539c09140c52086285f2450dd251d651bd2c1`, not `JOIN-961-PathResponseFields.patch`.
Polish set A adds seven records to the same ledger page (`PathResponseFields.jsx.json`); the new join keeps all 11. The steps are the same.

| In this order | Tree after it |
| --- | --- |
| #978 (`0bbef6a25`), merges clean | `11173a8b963783ef012f377c98d034dc2a7e4e00` |
| `SECURE-ONE-SLIP-2` | `64a376c3fc49ee3773d19932e3ab0774c42e636a` |
| #961 (`ec3dded0d`) with the new join | `93f2d66565e76c025c817b5901e878de870438bb` |
| `CORRECTIONS-STEP-CHECK` | `d282db3e6de678e8487c74cf80395cddb0e5e94e` |
| `TOOLS-CLEAR-OF-FRACTION` | `e172e54333c4b8df48266cd0a3fa048c80c367ff` |

Straight on set A: `TOOLS-CLEAR-OF-FRACTION` `6d64593a4e858790f1be693f2b3de191fb26b50c`; #961 `5b6a1d800cb9b56fc955e30304a5a6af8cf6b639`, then `CORRECTIONS-STEP-CHECK`
`e621283be33ac68dd1512b42eebc40e4727c8e87`. Ledger 0 at each step, lint 0 at the end. No full suite here. The slice 5 patches are not in this check: they go on the view's own landing set.

## Files 46 and 47, after the places lane's file 45 (gate clean, audit eight TAKE to both; in the places lane's landing set)

Base: the firm base `0ebb7031917e`, then the places lane's files 21 to 45 at its `2de1ba164`, tree `1a39e4fe77a298ae197d3e197d8442c6fdd98aca`. New student view only, switch off.

| File | sha256 | Tree after it |
| --- | --- | --- |
| `46-TOOLS-SHEET-CLOSES-FIRST.patch` | `76288d78a549dddeb6154d271701d8f1112f68f9efbdab0eac352a2a1c436e45` | `56df60d1bf38a2646ad4688eedc37e6935ea3588` |
| `47-05-I-way-on-is-whole.patch` (replaces `05-I-way-on-is-whole.patch`) | `082d27eb3ba8f7f695adcd43685c723cbe38ad432b4ceb07413dc3c64a673645` | `9d543f05f0468ae87388816f566abf01c66de467` |

- **46:** on a phone, Tools, Calculator, Escape lost the keyboard focus. A tool's press now closes the sheet before the tool hears it, so focus is on Tools when
  the calculator notes where it was (#969 has it note that as it is drawn). Moving focus to Tools without closing first does not work: the open sheet takes it
  back. Without the fix, the old check and the new one fail; with it, the tools part is 64 of 64.
- **47:** the same style rule and check as 05-I; only its ledger record is cut again.
- Ledger from the firm base 0 after each, lint 0, 94 related platform tests pass.
- Gate on the tree after 47: `newStudentViewQuestion.mjs` 287 of 287, `newStudentViewFrame.mjs` exit 0. Switched-off build against the firm base's: `diff -r`
  empty, 805 files. First load, sign in / student / teacher: as written 432,652 / 2,172,348 / 2,523,909, as downloaded 137,276 / 707,605 / 823,561, both the base's
  exactly. No full suite (the lead). No test name removed.
- Audit eight, raised only, there before 46: Enter held down on Calculator can go on into the Scratchpad.
- The join with the accessibility groups clashes in `newStudentViewBarText.mjs` and two ledger records: whichever lands second is cut again.

## READY ON MAIN: one slip in a secure Test, on main `ec2d0ec5700a` (25 December)

In this order, all in #978:

| Step | sha256 | Tree after it | Yes, audit |
| --- | --- | --- | --- |
| #978 (`0bbef6a25`) merged with main, no clash | - | `1f8016102b5eeee49d6bc784d51fbc55bb9ac282` | Q403; audit eight TAKE |
| `SECURE-ONE-SLIP-TEST.patch`, one browser test's timing | `f86399c5007008ddac73cc59ad3a40e00b07552c620c41d3ff35e982def524a3` | `802b647c421d627ad5d42fc87b4c8794e3cab2ff` | tests only (Q288); audit eight TAKE |
| `SECURE-ONE-SLIP-2.patch` | `0fedc7699972744c2bd3d06e13db0bf11c9d14cf5ef75d2c844450c8918080b2` | `e7bb9f158f44ce0f6c543e1bf03b7df93d06d299` | Q447; audit eight TAKE |

- #978's CI was red in `newStudentViewSecureTest.mjs`, and this lane had not run that script on it: the check sends "window lost focus" 300 ms apart and expects
  the pause at three. Under Q403 those are one slip. They are now 900 ms apart; three slips and the pause are still required.
- That script: 192 of 192, four times on the end tree; three times on main as it was. The new timing on main's own logger failed once of one, in two lines before
  the changed step (one integrity event more in one view); not seen again, and not looked into.
- On the same patches over main bbd2fce5a (main has since gained only #1006): CI's `polish-screens`, 54 of 54 scripts; `secureExamNavigation` 691,
  `secureResults` 390, `secureAccessParity` 26, `secureExamToolFocus` 79, `secureTestSavesWhatIsShown` and `secureTimeWarningAddedTime`, all pass; 227 related tests.
- On ec2d0ec5700a: ledger from main in one step 0, lint 0. No test name removed. No full suite.

On main already: #961 with `CORRECTIONS-STEP-CHECK`. In #1005: `TOOLS-CLEAR-OF-FRACTION`.

## 48: the strip's status is whole, and larger text is checked (25 December; audit eight: TAKE; the places lane lands it after 68)

`48-05-J-strip-status-whole.patch`, sha256 `03c02fbcd403706e4136346a9ee8b63eae692b6fcdc9d81fa2ae61427b163577`, straight after the places lane's file 68
(their set at `211d1858c`, main `c87620a6588f`, tree `a2f216469837`); tree `ae5b6218933cbbf6c7af195729f5ddb254871ad2`. New student view only, behind NEW_STUDENT_VIEW.

- For a student with larger text the strip said "Warm-Up o…", and in the narrowest columns "More" was cut too. One CSS line.
- Audit eight on the first cut (`a7d476b460c7`): TAKE WITH CHANGES. In full screen a long status ("Reopened: earn up to 85 until Fri, Jan 16, 11:59 PM") then pushed
  "Exit full screen" out of the window. Now the row takes a second line there, the due time at its left, the button at its right.
  For larger text at 1200 and 1280 an ordinary status takes the second line too: 88 px high in place of 64, and the section's name is no longer squeezed.
- Checks: a tool's button is 1.2 times the size for that student, once; the status whole; a long status in full screen. Each is red without its line.
- `newStudentViewQuestion` 298 of 298, `newStudentViewFrame` 128; switched off, the build is main c87620a6588f's byte for byte (813 files). No full suite.
- Ledger from 68 0, lint 0. The rest of the places lane's set applies on top (tree `c25d808c8cab`).
- Seen by audit eight, not of this patch and not built: on an upright phone (390 with larger text, and 320) a reopened lesson's status is cut at its date.
  Pressing it opens the whole line.

## 49 and 50: the two follow-ups (30 December; audit eight: TAKE both on this cut; they are 8 and 9 of the polish fixes lane's set)

Cut on the polish fixes lane's patches 1 to 7 of `slice-patches/new-student-view/` (launch line `c24eba13a3`, tree `b83684f04120`), at that lane's asking.
Before this they were cut on its patch 6, with the same code and tests line for line; only 50's ledger record moved. On this cut: `newStudentViewQuestion` 302, `newStudentViewFrame` 130, 170 related tests, ledger 0 each, lint 0, the switched-off build the same as patch 7's.
The first cut, on main `7ee7fe4b1ead`, had the same code and tests line for line; only 49's ledger record moved. New student view only, behind NEW_STUDENT_VIEW.

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| `49-05-K-saved-words-when-closed.patch` | `f90c897d1bd894d36ff07f6ed7875dedad24c5d105f7788bf598b1b85a13a965` | `99bb62ec6e67` |
| `50-05-L-calculator-place-later.patch` | `00a2a6faf38d41655f6704e3b5614ed11e2d2497a52827a07e7b5a4bbc02ffa9` | `2e8d49129485` |

- 49: in full screen, once a section has closed, the strip's save line leaves off "You may keep working.", as the line under the question does on main. No new words.
  Its check closes Classwork while a draft is on its way; red without the line.
- 50: where the calculator opens is said by the frame's own file and not by the slot. With the switch on, a student's first load is 333 bytes less as downloaded
  (672,205 to 671,872) and 561 less as written, both patches together; not the 900 hoped for. Moving the whole slot out was measured: 303 as downloaded, with the
  phone's tools bar then able to draw before it. Not taken.
- On the first cut's end tree: `newStudentViewQuestion` 300 of 300, `newStudentViewFrame` 100, 77 related tests, ledger 0 for each patch and from main in one step, lint 0. Switched off,
  the build is main's byte for byte. No full suite.
- On the cut after patch 6: `newStudentViewQuestion` 302 of 302, `newStudentViewFrame` 128, 168 related tests, ledger 0 for each patch, lint 0. Switched off, the build is
  the one their patch 6 gives, byte for byte. Switched on, a student's first load goes from 633,284 to 632,959 as downloaded (325 less) and from 1,919,186 to 1,918,612
  as written (574 less). No full suite.

## 51: a calculator opened before the frame comes (30 December; audit eight: TAKE, both cuts; it follows the polish fixes lane's patch 10)

`51-05-M-calculator-before-the-frame.patch`, sha256 `f252dfcfc223529432526b675f8e40dad80e6c80f608a45c372b2fe9e17f09a4`, after patch 10 of the polish fixes lane's set (`fb0657dd00`, tree `f287cf8a34a6`); tree `89dbba56f591`. New student view only.
Found by audit eight, older than 49 and 50. On a slow connection, a graphing calculator opened before the frame's file came stayed over Submit and the tools until it was
closed. The frame now has it drawn again as it arrives, so it goes beside the work. One the student has moved stays. Its check is red without the line.
Before building: no open pull request and none of the polish fixes lane's patches touches that calculator's file, and this patch does not either.
Its first form was red in `studentQuestionFrame.test.mjs`: no file of the frame may name a calculator. The line now lives in `questionCalculatorPlace.js`, which places them; the test is unchanged.
On its tree: `newStudentViewQuestion` 306 of 306, `newStudentViewFrame` 130, 170 related tests, ledger from 50 0, lint 0. Switched off, the build is patch 7's byte for byte; switched on,
nothing is added to the first load as written (1,918,612). No full suite.
The runs were on the cut after 50 (`694da5cd24e7`, tree `a9c1282e62ed`), whose src and tests are the same. The records are made for the whole set in one step: ledger 0 from the
launch line `c24eba13a3`; from patch 10 alone it is 1, for the import line that 50 changes too.
