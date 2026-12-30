# An unfinished answer uses no try: six patches, in order

Behind `UNFINISHED_ANSWER_USES_NO_TRY`, off as shipped. The owner's yes: Q364, Q374, Q380, Q392, as the lead passed them on. [The design, and what was built differently](../../docs/plans/2026-12-24-unfinished-answer-uses-no-try.md).

- **Base:** `c24eba13a39c15d3b31b823ea690867c34cd7579`, on the launch line. `git am`, 1 to 6.
- Applied in order from the base, the six give the last tree below. They also merge onto the launch line's tip of 30 December (`6d31bab28`) with nothing by hand.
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
| 3 | `95846975f73dd61f16bb32d131f41a471f237718` | `a1e24ddf31d2a1aed9682631dc5cebfbca548ef6` | `278a0f4a3222b43a54d6d24452ef6196921d9a25657f2afdf52c6265a6160854` |
| 4 | `986bd5e6ad5d5f2e2037415d0d12a1843be8c940` | `30060cf1f562170e29036178cc5d3baa50ee65fa` | `d23406ac5b9663f14ad03192639d3c24093815e4d60fc2018c1bf4aa5fb49133` |
| 5 | `92720ae25b751ab2ae178d3a7db8488dce17d012` | `fdae565ce97cae178deb31e7efddfd8f7c5de46d` | `7628dff38cca221f00aa9dae62bee7d8005e80541fff8c6c816709ac97b396ac` |
| 6 | `c08eb8eccaeb37f29f1a811e84a76aa537b83b62` | `82f7d707b07c13e9b7c9d2db9ab4db3583ec6ef6` | `eef412ce0f3bfba1d81d98fad027457fc21923c71059189a150f1ce08f2612c2` |

## Checks

| Check | Result |
|---|---|
| Switch off, built | the same as the base, file by file; first load unchanged (sign-in 135.0, student Home 647.5, teacher Home 770.7 KB) |
| Switch ledger, base to patch 6 in one step | exit 0 |
| Tests that read the ledger | 167 of 167 |
| Planted faults | patch 1: about 21, all red; 2: 15 of 16 red, the other harmless; 3: 13 of 13; 4: 14 of 14; 5: 6 of 6 on the server side |
| Lint | no new warning |
| Browser, `tests/browser/unfinishedAnswer.mjs`, on patch 5 | all 14 tools on a computer, a phone and a small phone, and the Work View: all pass. On the computer, Systems Workspace failed once, was fixed, and was run again alone |
| Full platform suite, patch 1 | running |
| Full platform suite, patch 6 | running |
| CI job `polish-screens`, patch 6 | to run |
| Database emulator tests | not run: this container has no emulator |

## For the audits

- **The one failure in the suites** is the base's own: `recordsWithoutDistrict.test.mjs`, "every kind the server writes without a district". It fails the same on `c24eba13a39c` and passes on the launch line's tip.
- **The mark is not an entry.** The second button adds `submittedUnfinished: true` to the work. Without care it made seven blank answers look answered; a generated test now holds every tool to it.
- **My Math Path** used to refuse unfinished Systems Workspace work outright. It marks it when the mark is there, and only then.
- **On a computer** the box the cursor goes to can be off the screen. The message and the second button stay in view.
- **Not touched:** a typed question that accepts the question typed back ("Solve x+10>2" taking `x+10>2`). That is the checker's rule; this work asks only whether each part is there.
