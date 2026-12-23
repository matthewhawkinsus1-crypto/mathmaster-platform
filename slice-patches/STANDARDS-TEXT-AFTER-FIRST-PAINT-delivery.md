# The Texas standards' wording loads after Home

Needs the owner's own yes, by number. Asked for by the integrator, 23 December.

- Patch: `STANDARDS-TEXT-AFTER-FIRST-PAINT.patch`, sha256 `8dbf62a00b6de8ac4b67e44b963d2595db6e4b5e75414a34a4494599843e9a51`
- Base: main `6cfea1a5890eb515ea1d28558202664943730452`. Tree: `9d302dac05a4fc6904ac6ad7d0020bf986773c4f`

## What it does

Both Homes used to download the official sentence of all 272 standards before drawing. Those sentences now come once Home is up. Skill names do not wait: every one is there from the first paint. "Recommended for you" is the only part of either Home that shows the sentences. It already waited for a read before drawing, and now waits for both together.

## Bytes, downloaded

| | Main | With the patch | Smaller by |
| --- | --- | --- | --- |
| Student Home | 705,686 | 698,472 | 7,214 |
| Teacher Home | 819,937 | 812,837 | 7,100 |

As written, student Home is 43,477 bytes smaller and teacher Home 43,231.

## The baseline

Lowered on purpose, by `--write-baseline`: student Home 701,435 to 698,455, teacher Home 820,484 to 812,815. The run would have raised sign-in's, so that line was put back. The limit is always the baseline plus 8,192, so lowering it gives part of the saving back:

| Bytes left | Main now | After the 17 listed pull requests | Those 17 and this patch, baseline lowered | Those 17 and this patch, baseline as today |
| --- | --- | --- | --- | --- |
| Student Home | 3,941 | 2,316 | 6,628 | 9,608 |
| Teacher Home | 8,739 | 6,605 | 6,114 | 13,783 |

## Checks

- Ledger 0, lint 0. The full suite is waiting its turn; counts follow here.
- The registry, the 272 names, the skill graph and each skill's description were compared with main's: identical, key order included. A test holds the registry to a fingerprint of main's.
- Audit eleven: take on this cut, once the full suite is clean. The test it asked for, that the teacher's search keeps the wording, is in.
- Nine new tests. One old test that matched the panel's source text now checks what the panel draws. Ten deliberate faults each turned a test red.
- In a browser, built as for production, with invented students: student Home, My Math Path and "Browse all topics" (two students, Algebra I and II), teacher Home and the teacher's search read word for word as on main. With the file held back four seconds, the panel appeared once, complete, and no code or blank name showed at any moment.
- With the file refused, the panel shows each skill's short name. Opening My Math Path then shows the "MathMaster was just updated" page, as a screen does today when its code cannot be fetched.
- `tests/browser/pathTopicBrowser.mjs`: all scenes pass.
- It joins the 17 listed pull requests with no conflict.

## Not checked

- A real Chromebook or a slow school network.
- PacingControls, the Path simulator and the assessment skill inspector in a browser. A test checks that each brings the wording with it.
- The server emulator files. A test checks that the server's Path plan, the server code that stores the wording, still loads all of it.
