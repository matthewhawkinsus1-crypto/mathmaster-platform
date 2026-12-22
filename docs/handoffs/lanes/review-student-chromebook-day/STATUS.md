# Status: the Chromebook-day review lane

As of 2026-12-22 20:14 UTC. Findings: `../review-student-chromebook-day.md` (24). Patches are files under `slice-patches/`,
applied nowhere.

| Patch | Finding | State | sha256 | Cut on, tree |
| --- | --- | --- | --- | --- |
| SUBMIT-GRADES-WHAT-IS-SHOWN | 1 | **Merged as pull request 895** | `b199795bb690102f3a9d97b65dad18dbbf8de2649564eea9c546d70c08928302` | `c874fbe1`, `c654d3e3527d` |
| SUBMIT-WHAT-IS-SHOWN-COMPOSED-CASE | 1 | **Audit: CONFIRMED.** Opens after 895 | `2f7b8fbf4559deb21c356c4c52ba8fe0cf290fbba88180913369570e44a73af8` | on the fix, `b8cb8e3a8329` |
| SECURE-TEST-NEXT-SAVES-WHAT-IS-SHOWN | 22 | **Audit: TAKE. Open as pull request 916; the owner said yes (Q195). Frozen.** three secure-exam emulator suites exit 0; full platform suite on tree `eb1d76eb693f` (this patch less 14 lines of notes): exit 0, 22,081 tests, 22,079 pass, 0 failed, 2 skipped | `4caab40f3de7ff333d4c78f2d1de39e0cec6f08c69697d33dd0af1d07a5b98d2` | `d542afea`, `236aa5918fce` |
| BELL-OFFLINE-ANSWER-WORDS | 2 | Recut, stacked on the Submit fix; the closing words only for a student offline at the close; **full suite exit 0: 22,099 tests, 22,097 pass, 0 failed, 2 skipped, on `4dbae08c01d0` (the patch on `6279164f`). Audit: TAKE.** Then 9 lines added to its note, nothing else (`bell-offline-answer-words.delta.txt`): **the audit confirmed that delta, 19:25 UTC.** Its browser test, `dolCloseCopy.mjs`, must stay in CI: two of the audit's ten mutations are caught only there | `4285d0cb36c3f24d24f0d12e0369ef0eb0aa60ba027c48afcfe5f1d86beb47ee` | `6279164f`, `7b7b870ad5de`; on `4d3a1e29`, `755137034ca1` |
| WARMUP-CLOSED-WORDS | 21 | One line. **Q217: needs the owner's yes, not given yet; the audit says TAKE once it is.** Pictures of the closed Warm-Up, the page as the student gets it: `shots/warmup-closed-before.png`, `shots/warmup-closed-after.png`. On `32a5b9bb`: tree `4eb0886fe7a7`. Full suite exit 0: 22,094 tests, 22,092 pass, 0 failed, 2 skipped, on `322991a79d79` | `3c5b3854ccbcb703be8bd04eb2cae02bdedd8a0b6e353975f73f4991902a8691` | `d542afea`, `33626118ddcd` |
| PATH-KEEPS-TYPED-ANSWER | 3 | Audit: TAKE WITH ONE CHANGE. **The first re-cut failed the full suite (1 of 22,088, exit 1):** it read old copies past the checked reader, which `moduleDraftDamagedRestore.test.mjs` forbids. Fixed (`path-keeps-typed-answer.delta-2.txt`); **full suite then exit 0: 22,100 tests, 22,098 pass, 0 failed, 2 skipped, on this tree. Audit: CONFIRMED, TAKE. Frozen** | `a916fb11e5f84ccffeaae0cdaaa0880f2e21aa4f814e86d23c81b702c28942cd` | `6279164f`, `b0a9448b84cb` |
| LATE-TEST-ANSWERS-1-CALLABLE | 19 | **1 of 4, behind `lateTestAnswers`, off. RE-CUT after the audit, NOT OFFERED YET:** its suites are running | `548429011a8ac9a984e27b7639b4a86fdc21190541b3f4c4dbfe8b4876111ab4` | `32a5b9bb`, `5564dedcac97` |
| LATE-TEST-ANSWERS-2-TEACHER-ROW | 19 | **2 of 4, on 1. Re-cut, not offered yet** | `ee4884fe6235be287163b81464d248d52eab3a030a095cb78650f3bb03648b36` | `32a5b9bb` + 1, `9404a42efcbc` |
| LATE-TEST-ANSWERS-3-DEVICE-COPY | 19 | **3 of 4, on 2 and pull request 916. Re-cut, not offered yet** | `ff9fbcd94609bd4b796d6888a0cf20af707fb7ddb053bc3db31255ee6bcba26e` | `32a5b9bb` + 1 + 2 + 916, `d56e1199cd38` |
| LATE-TEST-ANSWERS-4-STUDENT-WORDS | 19 | **4 of 4, on 3. Re-cut, not offered yet** | `d680622e8e4b02a90ec307280f56ee651ac8c8e7e423a648315deef256a8eacd` | `32a5b9bb` + 1 + 2 + 916 + 3, `7e30466c68cd` |
| GRAPH-CALCULATOR-REDRAWS-ON-REOPEN | 20 | With the lead | `bc2c7d326ea0692d02233ab2051ffa9c086454a5fd3074aceee2067f25aac489` | `c874fbe1`, `6a620ffb853a` |
| chromebook-day-0001-submit-what-is-shown | 1 | The test alone, already inside the first patch | | |

`main` is now `6279164f`. The three waiting patches apply to it, ledger exit 0, and their suites run on these trees: Path `b0a9448b84cb`,
bell words `4dbae08c01d0`, Warm-Up words `322991a79d79`.

**The integrator's written answer on what the late-answer build touched beyond the go-ahead** (sent on by the lead, 20:01 UTC): AGREED, all of
it, on conditions. (1) The audit proves byte for byte that `startSecureExamSession` and `getStudentTestCycle` reply as on `main` with
the switch off. (2) `TestLateAnswers.jsx`, `TestCycleCard.jsx`, `useLateTestAnswers.js` and `lateTestAnswer.js` agreed, with the first load
measured by content on each slice. *Done, hashes in names blanked: slices 1, 2, 3 and 4 each identical to `main` `32a5b9bb` on every path
(sign-in 19 files, student Home 193, teacher Home 232).* (3) The tests that only learn the new name: agreed. (4) This lane adds the
data-map row for `examSessions/items` to slice 1. *Waiting:* the page is generated from `scripts/lib/districtDataMapNotes.mjs` line 418, a
file this lane may not change; asked by name. The lead's ruling at 20:02: finish slice 1 without the row and say so; a yes makes it a
small delta on top. (5) `tests/browser/secureLateAnswer.mjs` goes into a workflow in a patch of the integrator's after slice 3 lands;
until then no workflow runs it.
**To know:** the integrator's blank-submit lane has four patches whose `SecureExamContainer.jsx` lines meet slice 3; whichever lands
second is re-cut. **For the owner:** Q215, the two-minute warning's words; Q217, the closed Warm-Up's words.

**Audit verdict on the late-answer slices as first sent** (sent on by the lead, 19:53 UTC; every change below ruled to be made).

- **Slice 1: TAKE WITH TWO CHANGES.** (1) The stored end was wrong if a teacher paused the Test just after its time ran out: the pause
  stays on the Test turned in, and the end moved forward with the clock. Driven through the real functions, 3 days late read "4
  minutes after the end", and 30 days late was accepted. The audit's own fix needed `secureExam.js`, outside the go-ahead.
  *Mended without that file:* the end is asked for as at the moment the pause began. (2) `integrationFixtureNamespaces` was red:
  the emulator test used the shared `cert_` families. *Mended:* its own prefix.
- **Slice 2: the code reads right; TAKE once 1 is mended and its own run is reported.**
- **Slice 3: THREE FAULTS, not yet.** (1) `districtFeatureEnabled` is async and both new places compared it without `await`: with the
  switch on, nothing was ever kept or sent. (2) With the switch **off**, an account that call refuses left a rejected promise with nobody
  listening; `districtWrappedTestCycle` was red. *Both mended:* one helper, `await` inside try/catch, false on error. (3) The lane's own
  test released every student's results (`studentId` for `studentIds`). *Mended.* (4) With the device's storage full, the Test's
  card deleted the only copy. *Mended:* a draft goes only once its copy is kept, and a test holds it. Also the browser test's stand-in
  server said the switch was on by itself. *Mended:* it says what a shared fixture holds, and the emulator test holds the real
  callable to that fixture.
- **Slice 4: the words are right; it waits on 3.**
- **Added to the note:** the limit for the owner (for 7 days a student could send an answer typed after the end by altering what the
  device sends, and the server cannot tell), and that the card can send twice at once and the server keeps the first.
- **The lesson, in force from here:** nothing goes to the lead before every test written for it has run and the platform files naming the
  code are green, and each message says so. The first cuts were sent with emulator tests that had never run.

**Go-ahead for the late-answer build** (the integrator's, in writing, sent on by the lead at 19:06 UTC): the owner said yes to all
three questions (Q197). Files: `functions/testCycleFunctions.js`, `functions/shared/districtServerFeatures.mjs` in place of
`districtFeatures.mjs`, the one entry in `functions/shared/districtFeatureGate.mjs`, and the named lines of `SecureExamContainer.jsx`
(kept small: the blank-submit lane cuts after this). The flag on the session and the two extra refusals are agreed. Each slice is
cut on the `main` of the moment, and names it. Plan: `late-test-answer-design.md`.

Waiting on the lead's word, nothing cut: finding 23 (large text; the accessibility lane is taking a second look), finding 19 (`time-up-offline-note.md`: the exact words, and keeping the device's
copy). `told-plainly-proposal.md` and `test-next-while-offline-design.md` stay proposals.

## Polish notes

The new student view has its own list, in `new-student-view.md`.

Raised only. Things seen in passing that fall short of a finished product.

| Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| Any classwork, Warm-Up or exit ticket question that is an equation to solve | An empty pale rounded square under the title "Literal Equations", above the answer box (`shots/words3-warmup-with-and-without.png`) | It looks like a picture that did not load | Every student |
| The same questions | The title "Literal Equations" over "Solve 2y = 10 for y." | It is the lesson tool's name, not something a student needs | Every student |
| Answer box, the same questions | The gray words "type expression for y" | No capital letter; it asks for an expression where the answer is a number | Every student |
| Exit ticket, on opening | "The exit ticket is open now" with "Start the exit ticket" above the exit ticket already open, and a pop-up saying "start now" as well | Three invitations to do what the student is doing | Every student, every exit ticket |
| Exit ticket | "Answer all 1 question before the timer reaches zero." | "all 1 question" | Every one-question exit ticket |
| The bar over the question | "Exit ticket (DOL)" | DOL is staff shorthand | Every student |
| Any page with the large-text support | The toolbar's words double in size and take two rows; the question stays small (findings 18 and 23) | The support enlarges the wrong things | Students with that support |
| Any question while offline | "Device reporting unavailable (callable-internal); locally saved work is unchanged." (finding 7) | An engineer's sentence | Every student who loses Wi-Fi |
| Test, "Submit test" while offline | One word: "internal" (finding 16) | An error code | Every student who loses Wi-Fi |
| The sign-in page | "guided notes, interactive graphing and daily exit tickets (DOL) — on whatever device is in front of you." | Selling words on a page students see daily | Every student |
