# Status: the Chromebook-day review lane

As of 2026-12-22 19:34 UTC. Findings: `../review-student-chromebook-day.md` (24). Patches are files under `slice-patches/`,
applied nowhere.

| Patch | Finding | State | sha256 | Cut on, tree |
| --- | --- | --- | --- | --- |
| SUBMIT-GRADES-WHAT-IS-SHOWN | 1 | **Merged as pull request 895** | `b199795bb690102f3a9d97b65dad18dbbf8de2649564eea9c546d70c08928302` | `c874fbe1`, `c654d3e3527d` |
| SUBMIT-WHAT-IS-SHOWN-COMPOSED-CASE | 1 | **Audit: CONFIRMED.** Opens after 895 | `2f7b8fbf4559deb21c356c4c52ba8fe0cf290fbba88180913369570e44a73af8` | on the fix, `b8cb8e3a8329` |
| SECURE-TEST-NEXT-SAVES-WHAT-IS-SHOWN | 22 | **Audit: TAKE. Open as pull request 916; the owner said yes (Q195). Frozen.** three secure-exam emulator suites exit 0; full platform suite on tree `eb1d76eb693f` (this patch less 14 lines of notes): exit 0, 22,081 tests, 22,079 pass, 0 failed, 2 skipped | `4caab40f3de7ff333d4c78f2d1de39e0cec6f08c69697d33dd0af1d07a5b98d2` | `d542afea`, `236aa5918fce` |
| BELL-OFFLINE-ANSWER-WORDS | 2 | Recut, stacked on the Submit fix; the closing words only for a student offline at the close; **full suite exit 0: 22,099 tests, 22,097 pass, 0 failed, 2 skipped, on `4dbae08c01d0` (the patch on `6279164f`). Audit: TAKE.** Then 9 lines added to its note, nothing else (`bell-offline-answer-words.delta.txt`): **the audit confirmed that delta, 19:25 UTC.** Its browser test, `dolCloseCopy.mjs`, must stay in CI: two of the audit's ten mutations are caught only there | `4285d0cb36c3f24d24f0d12e0369ef0eb0aa60ba027c48afcfe5f1d86beb47ee` | `6279164f`, `7b7b870ad5de`; on `4d3a1e29`, `755137034ca1` |
| WARMUP-CLOSED-WORDS | 21 | One line. **Needs the owner's yes, not given yet.** Full suite exit 0: 22,094 tests, 22,092 pass, 0 failed, 2 skipped, on `322991a79d79` | `3c5b3854ccbcb703be8bd04eb2cae02bdedd8a0b6e353975f73f4991902a8691` | `d542afea`, `33626118ddcd` |
| PATH-KEEPS-TYPED-ANSWER | 3 | Audit: TAKE WITH ONE CHANGE. **The first re-cut failed the full suite (1 of 22,088, exit 1):** it read old copies past the checked reader, which `moduleDraftDamagedRestore.test.mjs` forbids. Fixed (`path-keeps-typed-answer.delta-2.txt`); **full suite then exit 0: 22,100 tests, 22,098 pass, 0 failed, 2 skipped, on this tree. Audit: CONFIRMED, TAKE. Frozen** | `a916fb11e5f84ccffeaae0cdaaa0880f2e21aa4f814e86d23c81b702c28942cd` | `6279164f`, `b0a9448b84cb` |
| LATE-TEST-ANSWERS-1-CALLABLE | 19 | **1 of 4, behind `lateTestAnswers`, off.** Its emulator suites and the full suite are running | `c32240bec9ad24a3e284680cc7944c219541c94b93e9d6c04a4241ece5e958eb` | `32a5b9bb`, `f4f102a24767` |
| LATE-TEST-ANSWERS-2-TEACHER-ROW | 19 | **2 of 4, on 1.** Emulator run waits for slice 1's | `e0a7343ce39e9a123ae9793d4bad73eec6910ff0dfefab3d72687ca1ee6b91c9` | `32a5b9bb` + 1, `37e8c06b9301` |
| LATE-TEST-ANSWERS-3-DEVICE-COPY | 19 | **3 of 4, on 2 and pull request 916.** Browser test passes; emulator run waits | `8d996f31529fd1ed1020b6de391138b0de6e5553c927122406d573ae2596b73e` | `32a5b9bb` + 1 + 2 + 916, `00fa640f7319` |
| LATE-TEST-ANSWERS-4-STUDENT-WORDS | 19 | **4 of 4, on 3.** Browser test passes; emulator run waits | `d6d9dd17e66c7195392ea30aa0eb48df4eec860a6f51051d8b20f4fd13f793c8` | `32a5b9bb` + 1 + 2 + 916 + 3, `b61fbbba4fa4` |
| GRAPH-CALCULATOR-REDRAWS-ON-REOPEN | 20 | With the lead | `bc2c7d326ea0692d02233ab2051ffa9c086454a5fd3074aceee2067f25aac489` | `c874fbe1`, `6a620ffb853a` |
| chromebook-day-0001-submit-what-is-shown | 1 | The test alone, already inside the first patch | | |

`main` is now `6279164f`. The three waiting patches apply to it, ledger exit 0, and their suites run on these trees: Path `b0a9448b84cb`,
bell words `4dbae08c01d0`, Warm-Up words `322991a79d79`.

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
