# Worksheet lane: patches

Every patch here **waits for the owner's yes**.

| Patch | State | Base | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `WORKSHEET-1-NUMBER-LINE.patch` | **Delivered 2026-12-23 (UTC). Waits for the owner's yes.** | `870b3d78159b` | `1ac30618f296e25a8c0f7f2520fe41dc3e5a0f00` | `2852ebe6b9d3aa278e772b0aca752aeb66c26d1af344f603cf18517fa15dafae` |
| `WORKSHEET-2-ANSWER-KEY.patch` | **Not delivered yet: the full platform suite is still running on it.** | patch 1 (tree `1ac30618f296e25a8c0f7f2520fe41dc3e5a0f00`) | `e9cc64eee2c79f86dc6eaa27857eb692f5e9e56a` | `6b512ba01fc0d21617bccc24b9b208b1fa67b7bd40fd8d228d600b3a0477325a` |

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
- Run so far: its own 6 tests; four mutations, each turning the right test red; lint, build, first-load budget and switch ledger (against patch 1) exit 0.
- **First load, by content with file names held still: 0 bytes on sign-in, 42 on student Home, 54 on teacher Home (compressed).** No code moves in: it is the names of two small shared files the build now keeps separate. The lead has been asked to rule on it.
- **Checked by marking:** questions in parts (965), card sorts (20), step-by-step algebra (119). **Not marked again by this test:** the other kinds, where the key prints what the platform's own review states.
- **If patches 1 and 2 go into one pull request,** the switch ledger needs `--write-pending --prune` once, because patch 2 rewrites a line patch 1 adds. One after the other, both pass as they are.
- **Not fixed here, and on `main` today:** two lessons cannot produce an Answer Key and four cannot produce a Teacher Copy, because one question is taller than a page. All 57 student sheets print.
