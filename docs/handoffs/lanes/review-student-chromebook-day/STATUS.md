# Status: the Chromebook-day review lane

As of 2026-12-22 15:43 UTC. Findings: `../review-student-chromebook-day.md` (22). Patches are files under `slice-patches/`,
applied nowhere.

| Patch | Finding | State | sha256 | Cut on, tree |
| --- | --- | --- | --- | --- |
| SUBMIT-GRADES-WHAT-IS-SHOWN | 1 | **Audit: TAKE. Open as pull request 895. Frozen** | `b199795bb690102f3a9d97b65dad18dbbf8de2649564eea9c546d70c08928302` | `c874fbe1`, `c654d3e3527d` |
| SUBMIT-WHAT-IS-SHOWN-COMPOSED-CASE | 1 | **Audit: CONFIRMED.** Opens after 895 | `2f7b8fbf4559deb21c356c4c52ba8fe0cf290fbba88180913369570e44a73af8` | on the fix, `b8cb8e3a8329` |
| SECURE-TEST-NEXT-SAVES-WHAT-IS-SHOWN | 22 | Cut; three secure-exam emulator suites exit 0; **full platform suite running** | `2052317e15e72babb7a9f41cd45a784861a90d759a3621c741855a325ff9ed52` | `d542afea`, `eb1d76eb693f` |
| BELL-OFFLINE-ANSWER-WORDS | 2 | Recut, stacked on the Submit fix; the closing words only for a student offline at the close; **full suite queued** | `fc8ae91f89af48c8727888f7dc77965669314759c85f999613503fc60cda8ae9` | `d542afea` + the fix, `e78c647059c5` |
| WARMUP-CLOSED-WORDS | 21 | One line; **full suite queued** | `95100bd3e95d6215448d98fb66c2ca24a4323a21b3da66a0136ded011e91fb8e` | `d542afea`, `e8287411bb70` |
| PATH-KEEPS-TYPED-ANSWER | 3 | Audit: TAKE WITH ONE CHANGE; the change is made (`path-keeps-typed-answer.delta.txt`); **full suite queued** | `e2a61f5387efe07e0718d0b8c68c996e92a1389ec1879062197acb127aae1cb3` | `c874fbe1`, `d4dbfc6ffc93`; on `d542afea`, `7ca6f8ff7024` |
| GRAPH-CALCULATOR-REDRAWS-ON-REOPEN | 20 | With the lead | `bc2c7d326ea0692d02233ab2051ffa9c086454a5fd3074aceee2067f25aac489` | `c874fbe1`, `6a620ffb853a` |
| chromebook-day-0001-submit-what-is-shown | 1 | The test alone, already inside the first patch | | |

Waiting on the lead's word, nothing cut: finding 19 (`time-up-offline-note.md`: the exact words, and keeping the device's
copy). `told-plainly-proposal.md` and `test-next-while-offline-design.md` stay proposals.

## Polish notes

Raised only. Things seen in passing that fall short of a finished product.

| Screen, and how to reach it | What a person sees | Why it reads unfinished | Who meets it |
| --- | --- | --- | --- |
| Any classwork, Warm-Up or exit ticket question that is an equation to solve | An empty pale rounded square under the title "Literal Equations", above the answer box (`shots/words3-warmup-with-and-without.png`) | It looks like a picture that did not load | Every student |
| The same questions | The title "Literal Equations" over "Solve 2y = 10 for y." | It is the lesson tool's name, not something a student needs | Every student |
| Answer box, the same questions | The gray words "type expression for y" | No capital letter; it asks for an expression where the answer is a number | Every student |
| Exit ticket, on opening | "The exit ticket is open now" with "Start the exit ticket" above the exit ticket already open, and a pop-up saying "start now" as well | Three invitations to do what the student is doing | Every student, every exit ticket |
| Exit ticket | "Answer all 1 question before the timer reaches zero." | "all 1 question" | Every one-question exit ticket |
| The bar over the question | "Exit ticket (DOL)" | DOL is staff shorthand | Every student |
| Any page with the large-text support | The question bar, task card and a two-row toolbar leave about half the screen (finding 18) | It is built for the large screen, not for the student who asked for large text | Students with that support |
| Any question while offline | "Device reporting unavailable (callable-internal); locally saved work is unchanged." (finding 7) | An engineer's sentence | Every student who loses Wi-Fi |
| Test, "Submit test" while offline | One word: "internal" (finding 16) | An error code | Every student who loses Wi-Fi |
| The sign-in page | "guided notes, interactive graphing and daily exit tickets (DOL) — on whatever device is in front of you." | Selling words on a page students see daily | Every student |
