# Worksheet lane: patches

Every patch here **waits for the owner's yes**.

| Patch | State | Base | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `WORKSHEET-1-NUMBER-LINE.patch` | **Delivered 2026-12-23 (UTC). Waits for the owner's yes.** | `870b3d78159b` | `1ac30618f296e25a8c0f7f2520fe41dc3e5a0f00` | `2852ebe6b9d3aa278e772b0aca752aeb66c26d1af344f603cf18517fa15dafae` |

**Worksheet 1.** A number line question no longer prints the inequality the student is to work out (five built-in questions).

- Server functions touched: none.
- **Full platform suite, on exactly this tree:** 22,113 tests, 22,111 pass, 0 fail, 2 skipped; all four shards exit 0. (Shard 1: 5,394. Shard 2: 5,613. Shard 3: 5,474. Shard 4: 5,630 and the 2 skipped.) The two skipped are Classroom grade transactions that need the database emulator.
- The four shards ran side by side, one test file at a time in each. A restart cut shards 1 to 3; they were run again from the start, and only the full runs are counted.
- **Not run:** `npm run test:rules`, `npm run build:firebase` and the browser workflows.
- Run so far: its own test (4 pass) and three mutations, each red; 390 related tests pass; lint, build, first-load budget and switch ledger exit 0.
- First load, by content with file names held still: 0 bytes on sign-in, student Home and teacher Home.
- Teacher copy: the inequality is no longer in its "Given" box either. The solved number line is still drawn there.
