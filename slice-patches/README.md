# Worksheet lane: patches

Every patch here **waits for the owner's yes**.

| Patch | State | Base | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `WORKSHEET-1-NUMBER-LINE.patch` | **Delivered 2026-12-23 (UTC). Waits for the owner's yes.** | `870b3d78159b` | `1ac30618f296e25a8c0f7f2520fe41dc3e5a0f00` | `2852ebe6b9d3aa278e772b0aca752aeb66c26d1af344f603cf18517fa15dafae` |
| `WORKSHEET-2-ANSWER-KEY.patch` | **Not delivered yet: the full platform suite is running on it.** | `main` `5f52032a5c5c` with patch 1 (tree `b473c6fd9c059978141b9a03f6efbe52475f8aac`) | `b280235f36c66ffb755ad1b6484a11eb10d66ef2` | `dc2da6bc0229216f3653563c53ab21989fff06989473f70c1720962e0402b75d` |

Patch 1 applies unchanged to `main` at `5f52032a5c5c`: the tree there is `b473c6fd9c059978141b9a03f6efbe52475f8aac`. Its full suite ran on the older base above.

**Worksheet 1.** A number line question no longer prints the inequality the student is to work out (five built-in questions).

- Server functions touched: none.
- **Full platform suite, on exactly this tree:** 22,113 tests, 22,111 pass, 0 fail, 2 skipped; all four shards exit 0. (Shard 1: 5,394. Shard 2: 5,613. Shard 3: 5,474. Shard 4: 5,630 and the 2 skipped.) The two skipped are Classroom grade transactions that need the database emulator.
- The four shards ran side by side, one test file at a time in each. A restart cut shards 1 to 3; they were run again from the start, and only the full runs are counted.
- **Not run:** `npm run test:rules`, `npm run build:firebase` and the browser workflows.
- Run so far: its own test (4 pass) and three mutations, each red; 390 related tests pass; lint, build, first-load budget and switch ledger exit 0.
- First load, by content with file names held still: 0 bytes on sign-in, student Home and teacher Home.
- Teacher copy: the inequality is no longer in its "Given" box either. The solved number line is still drawn there.

**Worksheet 2.** The teacher's answer key prints an answer in words for every built-in question. On `main`, 674 of 1,729 print none.

- Server functions touched: none.
- Run so far: its own 7 tests; eight mutations, each turning the right test red; lint, build, first-load budget and switch ledger (against patch 1) exit 0.
- **First load, by content with file names held still: 0 bytes** on sign-in, student Home and teacher Home. The answers are worked out in a worker, bundled on its own as Pre-Flight's is. It is 704 KB compressed, fetched only when a teacher asks for a copy with answers. An earlier version loaded by the page added 42 and 54 bytes of file names; no logic was copied to remove them.
- **If the worker cannot load,** the export says so and makes no PDF. A key is never printed without its answers.
- **Tried in a browser** (Chromium, local only, every other address blocked and logged): two lessons from file to PDF, 13 of 13 and 41 of 41 questions answered; the student copy starts no worker.
- **Checked by marking:** questions in parts (965), card sorts (20), step-by-step algebra (119). **Not marked again by this test:** the other kinds, where the key prints what the platform's own review states.
- **If patches 1 and 2 go into one pull request,** the switch ledger needs `--write-pending --prune` once, because patch 2 rewrites a line patch 1 adds. One after the other, both pass as they are.
- **Not fixed here, and on `main` today:** two lessons cannot produce an Answer Key and four cannot produce a Teacher Copy, because one question is taller than a page. All 57 student sheets print.
