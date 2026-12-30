# An unfinished answer uses no try: thirteen patches, in order

Behind `UNFINISHED_ANSWER_USES_NO_TRY`, off as shipped. The owner's yes: Q364, Q374, Q380, Q392, and Q713 for the seven messages, as the lead passed them on. Nothing here waits for the owner. [The design, and what was built differently](../../docs/plans/2026-12-24-unfinished-answer-uses-no-try.md).

- **Base:** `c24eba13a39c15d3b31b823ea690867c34cd7579`, on the launch line. `git am`, 1 to 13. Applied in order, they give the last tree below.
- They merge onto that line's branch at `349b09c15` with no conflict. That is the branch itself, not its list of patches on top, and no tests were run there.
- Each patch but 8, 11 and 13 passes the switch ledger against the one below. Those three are counts over the whole set, which passes with 13.

| # | What it does | Commit | Tree | sha256 of the file |
|---|---|---|---|---|
| 1 | Unfinished answer: the rule that lists what is missing, asked by nothing yet | `1dbdba03a4f86c494f17bc0c4d44dbae829e5f4a` | `121e4beba74376447af272e190ce8f0d791b35cc` | `e90d4ee033a51175f71be2f328c4780f5fddd3cd09fa5ac81e3388b0a956e8a3` |
| 2 | Unfinished answer: the server hands one back and uses no try | `831b5806e8a23edd521782017f3e0c214f3cdd0d` | `3ae5f709c181d16e1e7e8f5af104be140e867f9d` | `1f19bc3cf7304a082c8f65f6efc86e01a627a3ceedb7283ef8668e3df6c4d833` |
| 3 | Unfinished answer: Submit says to finish first, and a press names what is missing | `e75ac46a5bcf17e26a2e90ab308079b4010c84a3` | `5ccaccb2a19563ac1ad5d10f0174df9dd4098dff` | `3851fa925c93adb2897e5b2afefe607fec5c0ff2deb47618346734b88d7b66d6` |
| 4 | Unfinished answer: one never submitted is marked as it stands at the close | `b4078782efe9f97c59524022c5518e510b6fd58c` | `c5a6d0a9aeec40b7dd9ac1aa0e792127cb48aee8` | `3cfb687cb4b72b0969aeaf7d1dc21f2d74a6e20133c97b30534c51e2707fffea` |
| 5 | Unfinished answer: a second button submits it as it is and uses a try | `074c17d5b1efe8d3004b77ca9bd81e7181a65ec7` | `f47889de2869aa5606174f50bbdfeedc3e23db1f` | `879e2faec59c231ae301ca0d400b17525266dceaea69cf05ed065048b74fa716` |
| 6 | Unfinished answer: what audits eight and ten asked for before the switch goes on | `5723caee7956c2234d7a2b5d206e782dc12539b8` | `306938b4f7114446ec0d27af2488fcb454b5709a` | `4f85061f39a2aa45d86edf58776a0bbf63e793e340018686a9508e9b12df8c0c` |
| 7 | Unfinished answer: the owner's own words for what is missing | `eb1a779d44c7562deaa5903e23c97f095bf228aa` | `a35ff395efc365cdd6e0d2c0dd1faded2d1a4e2d` | `acdbe6014dbb27a5ad414b4810fc86c7e7809b6892b76fc61a8913d5fe75cc38` |
| 8 | Unfinished answer: the switch ledger counted over the whole set | `ea72b3cbf03dc76adc03e5613ed9693bace18bb6` | `ad3237045ec0972578164f8dd2a576c59a1e54d2` | `0e4ab19534c599413721df803af0d5a2f9bfde5425daba3fbaef2b92c43117a3` |
| 9 | Unfinished answer: the excluded-values box reads what a student types | `ae34669c4244ee819a9a94d669081b957f77804f` | `de561c7af6b4153a50f132339ed5210673df8493` | `e81512ab480d1e824360d4ab3b929ab2b570245cca37a23e2bb65a69178e897a` |
| 10 | Unfinished answer: a Test and a Live Challenge get the work they always got | `3da242013eb459096701ee53077fa85d19629fa3` | `936212f949da19281ea495f97bdfe5506f8d059b` | `618f7ab85d3647b18c50eefbae31717541be8539e84ef514c50851c06788e5a9` |
| 11 | Unfinished answer: the switch ledger counted over the whole set, with the ninth and tenth patches | `dbbd6a0920387637a5a5d7924fe3fb68a7b61521` | `daa6068dd7ebd508ceb6493ccb55bee700120aa1` | `900ee448a17eba23a33b476262f4269724f500a16d2551e9b90fa75aa446987c` |
| 12 | Unfinished answer: more ways to say that nothing is excluded, and an import line of its own | `c0e31f7bf8b0d700886393ff382c08ef97589f6a` | `3d0baa2c89befb422164b74233bf9b28893da28b` | `a3a7f05f7aea48a9c8f3e55c9c38ad0d5abf6b4ecb37511163c42dc436226b0b` |
| 13 | Unfinished answer: the switch ledger counted over the whole set, with the twelfth patch | `5abeb682a6cb9325ab24155654b5e66f6dbac000` | `d2caee385929f8308141efa3209803bd3faec14f` | `4e5c5e72b2996fbc4f775326177434056693e081eeabfa81275ec3768ba5d4ed` |

## New since the cut at `7847486d4`: 9 to 13 (1 to 8 are the same files)

- **9, the excluded-values box reads what a student types** (Function Operations Lab; the lead's assignment). With the switch on it reads "x = 2 and x = -5", "x ≠ 2", "±2", "2; -5", fractions and "none". An entry it cannot read is asked for again, with the approved message "Not finished yet: Excluded x-values (write none if there are none)."
  - **With the switch off no mark changes:** a test holds it.
  - **The owner's yes (Q759):** the worked solution told students to leave this box blank when nothing is excluded. With the switch on it says "None", and "Nothing is excluded here, so write none: typing 0 would claim that x = 0 is excluded."
  - **Join with ROW-555,** which rewrites the same reader for the switch off: `parseNumericAnswer` is imported by both (keep one), and in `restrictionsMatch` keep both additions. Git reports no conflict in the code, but the file does not load until the second import is gone. The test "switch off, as shipped: no mark changes" then goes red: it compares with the reader from before ROW-555, and must compare with that row's.
- **10, a Test and a Live Challenge get the work they always got** (audit eight). Three tools add a mark to the work they send. They now do it only where an unfinished answer is handed back, and "none is asked for" only beside an entry.
- **11:** the ledger count.
- **12, more ways to say "none" in that box** (audit ten, owed before the switch goes on): an entry with no digit and a word or a sign for none in it, English or Spanish, says there are none (audit ten's rule). "+/-2", "2 & -2" and [2, -2] are read too. And one import line in three tools stands by itself, as two older tests read it: `submitAndFinish.test.mjs` and `inequalityBuildOutcomePolicy.test.mjs` are red in 10 and 11, green from 12 (audit eight).
- **13:** the ledger count over all of them.

## Changed since the cut at `e514c56a3`

- **1, 2:** the same.
- **3, 4, 5:** cut again. The first cut turned `workViewStage3A.test.mjs` red (audit eight's first point). The waiting tool is now chosen with the tool's definition, so the lines of `QuestionEngine.jsx` that draw it are the base's own. 4 and 5 carry the same change on.
- **6 (new):** the rest of what the audits asked for.
- **7 (new):** the owner's seven messages.
- **8:** the ledger count, 6 before.

**Since the cut at `6d81dfd37`:** in 7, one test only. `tests/tools/intervalNumberLineSharedGrading.test.mjs` quotes the Number Line's live work, which 7 had changed for one end placed; it was red (audit ten), and now holds the line as it is and that the extra part is behind the switch. 8 is the same change on another commit.

| Audit | Point | Where |
|---|---|---|
| Eight, 1 | the red test | 3 |
| Eight, 2 | a test that "Save answer" on a secure Test sends unfinished work | 6, `unfinishedAnswerScreen.test.mjs` |
| Eight, 3 | the driver sees the mark on the sent work | 6; with the mark taken out, the driver fails |
| Eight, should | the second button is no larger than Submit | 6; same type, never wider, checked in the driver |
| Ten, 1 | "no corners" from an older screen | 6; the new screen says yes or no, and where the word is missing the part passes |
| Ten, 2 | the close's mark on a new version of a question | 6; cleared |
| Ten, 3 | the join with ROW-556 | **not here:** `inverseLabInputNumber` is not on this base. Whoever joins the two changes `const x = Number(typedX)` in `unfinishedRules.mjs` to read x with it |
| Ten, to know | the mark on a Test or a Live Challenge | 6; only My Math Path and Corrections read it now |

**In 7, for the audits to look at:**

- "Excluded x-value(s)" is now always asked for, and "none" answers it. An older screen still says to leave it blank, so blank is still an answer there; the new screen's work carries `excludedAsked`, beside an entry (10).
- The line under that box had to change with it: "Write none if there are none." These are the approved message's own words.
- One end placed on the Number Line now counts as something entered. So "Submit it unfinished" can use a try on it, and at the close it is marked, with no credit, where before nothing was recorded.
- "Finish the number in …" is said only when that one box is all that is missing and it holds half of a number.

## Checks

| Check | Result |
|---|---|
| Switch off, built, after 6, 7, 9, 10 and 12 | the same as the base, file by file; first load unchanged (sign-in 135.0, student Home 647.5, teacher Home 770.7 KB) |
| Switch ledger, base to patch 13 in one step | exit 0 |
| Planted faults | 1: about 21, all red; 2: 15 of 16 red, the other harmless; 3: 13 of 13; 4: 14 of 14; 5: 6 of 6; 6: 9 of 9; 7: 11 of 11; 9: 11 of 11; 10: 5 of 5; 12: 6 of 6 |
| Lint | exit 0 |
| Browser, `tests/browser/unfinishedAnswer.mjs`, patch 10 | 511 checks, all pass: 14 tools on a computer and a phone, three on a small phone, the Work View, and the owner's messages at all three sizes |
| With row 46 (13 on the launch line's list) in as well | the 84 tests of blank and unfinished answers pass. One ledger record conflicts, `blankRules.mjs.json`: keep both sides |
| Database emulator | run by audit ten on the first cut: 394 + 54 pass, switch off and on, and the same on the cut at `6d81dfd37`, whose code is this one's |
| Full platform suite, patch 8 | 25,605 tests: 25,602 pass, 2 skipped, 1 fails, the base's own (below). Run on a tree that differs from it by one line of the browser driver and the tool test above |
| Tool tests (`tests/tools`, 163 files), patch 8 | 2,165 pass, none fail |
| Tool tests, patch 11 | 2,165 pass, none fail |
| Every test that names a file these patches change, patch 13 | 2,750 pass, none fail |
| Full platform suite, patch 13 | 25,613 tests: 25,610 pass, 2 skipped, 1 fails, the base's own (below) |
| CI job `polish-screens`, patch 13 | all 59 checks pass |

- **Before the switch goes on,** the server goes live first, and `UNFINISHED_ANSWER_ON_SINCE` needs its date and time.
- **The base's own failure:** `recordsWithoutDistrict.test.mjs`, "every kind the server writes without a district", fails the same on `c24eba13a39c` and passes on the launch line's tip.
- **Not touched:** a typed question that accepts the question typed back ("Solve x+10>2" taking `x+10>2`). That is the checker's rule.
