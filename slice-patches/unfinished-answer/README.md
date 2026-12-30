# An unfinished answer uses no try: six patches, in order

Behind `UNFINISHED_ANSWER_USES_NO_TRY`, off as shipped. The owner's yes: Q364, Q374, Q380, Q392, as the lead passed them on. [The design, and what was built differently](../../docs/plans/2026-12-24-unfinished-answer-uses-no-try.md).

- **Base:** `c24eba13a39c15d3b31b823ea690867c34cd7579`, on the launch line. `git am`, 1 to 6.
- Applied in order from the base, the six give the last tree below. They also merge onto the launch line's tip of 30 December (`d84b42b9a`) with nothing by hand.
- **Patches 3 to 6 were cut again on 30 December.** The first cut failed one existing test, of how the question screen mounts a tool (`workViewStage3A.test.mjs`). The waiting tool is now chosen with the tool's definition (`QuestionEngine.jsx`), so the lines that draw it are main's own, and `unfinishedToolWork.jsx` takes the question from the tool. Patches 1 and 2 are unchanged.
- Patches 1 to 5 each pass the switch ledger against the one below. Counted over the set it passes only with 6.

| # | What it does |
|---|---|
| 1 | The rule that lists what is missing, for 14 tools. Nothing asks it yet. |
| 2 | The server hands an unfinished answer back and uses no try. **Waits for the owner:** one sentence, "Your answer is not finished, so no try was used." |
| 3 | "Submit — finish your answer first", and "Not finished yet: …" on a press. |
| 4 | An unfinished answer with no try used is marked as it stands at the close; only the grade gets it. |
| 5 | "Submit it unfinished — uses a try". |
| 6 | Records only: the switch ledger counted over the whole set in one step. |

| # | Commit | Tree | sha256 of the file |
|---|---|---|---|
| 1 | `1dbdba03a4f86c494f17bc0c4d44dbae829e5f4a` | `121e4beba74376447af272e190ce8f0d791b35cc` | `e90d4ee033a51175f71be2f328c4780f5fddd3cd09fa5ac81e3388b0a956e8a3` |
| 2 | `831b5806e8a23edd521782017f3e0c214f3cdd0d` | `3ae5f709c181d16e1e7e8f5af104be140e867f9d` | `1f19bc3cf7304a082c8f65f6efc86e01a627a3ceedb7283ef8668e3df6c4d833` |
| 3 | `e75ac46a5bcf17e26a2e90ab308079b4010c84a3` | `5ccaccb2a19563ac1ad5d10f0174df9dd4098dff` | `3851fa925c93adb2897e5b2afefe607fec5c0ff2deb47618346734b88d7b66d6` |
| 4 | `b4078782efe9f97c59524022c5518e510b6fd58c` | `c5a6d0a9aeec40b7dd9ac1aa0e792127cb48aee8` | `3cfb687cb4b72b0969aeaf7d1dc21f2d74a6e20133c97b30534c51e2707fffea` |
| 5 | `074c17d5b1efe8d3004b77ca9bd81e7181a65ec7` | `f47889de2869aa5606174f50bbdfeedc3e23db1f` | `879e2faec59c231ae301ca0d400b17525266dceaea69cf05ed065048b74fa716` |
| 6 | `d639381c488867a98d17428352899aed3cd83719` | `c9e707ff7bfa756b1ccc7b87430f21efbe9ed3dc` | `a66b9594545288497ccd8f67b65b363df8f5648253465da9d7615a4e934c4e78` |

## Checks

| Check | Result |
|---|---|
| Switch off, built | the same as the base, file by file; first load unchanged (sign-in 135.0, student Home 647.5, teacher Home 770.7 KB) |
| Switch ledger, base to patch 6 in one step | exit 0 |
| Tests that read the ledger | 167 of 167 |
| Planted faults | patch 1: about 21, all red; 2: 15 of 16 red, the other harmless; 3: 13 of 13; 4: 14 of 14; 5: 6 of 6 on the server side |
| Lint | no new warning |
| Browser, `tests/browser/unfinishedAnswer.mjs`, on patch 6 | run again on the new cut: all 413 checks pass, 14 tools on a computer and a phone, three on a small phone, and the Work View |
| Full platform suite, patch 1 | 25,570 pass, 1 fails, the base's own (below) |
| Full platform suite, patch 6 | running on the new cut. On the first cut: 25,597 pass, 2 fail, the base's own and the one above |
| CI job `polish-screens`, patch 6 | to run |
| Database emulator tests | not run: this container has no emulator |

## For the audits

- **The one failure in the suites** is the base's own: `recordsWithoutDistrict.test.mjs`, "every kind the server writes without a district". It fails the same on `c24eba13a39c` and passes on the launch line's tip.
- **The mark is not an entry.** The second button adds `submittedUnfinished: true` to the work. Without care it made seven blank answers look answered; a generated test now holds every tool to it.
- **My Math Path** used to refuse unfinished Systems Workspace work outright. It marks it when the mark is there, and only then.
- **On a computer** the box the cursor goes to can be off the screen. The message and the second button stay in view.
- **Not touched:** a typed question that accepts the question typed back ("Solve x+10>2" taking `x+10>2`). That is the checker's rule; this work asks only whether each part is there.
