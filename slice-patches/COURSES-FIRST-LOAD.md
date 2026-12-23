# COURSES-FIRST-LOAD: delivery note

With the new courses on, a student's Home was 0.3 KB over its first-load limit. It is now 2.7 KB under. Behind `NEW_COURSES`, which ships **off**. No baseline raised.

- **Base:** `09f9d16f2592c8325503051cc78acc7ee50f6ffc` (the head of PRECALCULUS-E3-ENDINGS), tree `90b27bf9daf635262aea6eb75437fee1abb620e6`.
- **Patch:** `slice-patches/COURSES-FIRST-LOAD.patch` (4 commits). `git am` on the base gives the same tree.
- **Head commit:** `bbd1feda08760addaed3579b7e981e0258debe4f`; **tree:** `2c17d6a0d66965dcb5be94f0eebfcfb9bc1dd29d`.
- **sha256:** `1d1901d2a59b54bda68073075d1864156e5cb214de3f39d98ba15fdf9792b1aa`.

**What changes, courses on.** Home carried the full sentences of 106 Geometry and Precalculus standards. It now carries every code, course and strand, and no sentence. A teacher's screens wait for the sentences, as they wait for the rest of the teacher's code. A student's browser fetches them once, the first time one is read, and draws the screen again when they arrive; an open window and a half-typed answer stay. Opened offline, it asks when the device is back. If they never arrive, the student sees the code, or "This skill" in the Learning goal window, and the question works. The server is unchanged: it reads the full file.

Measured on main `c9734b4b6bbe` with all this lane's patches (gzip; the limit is the baseline plus 8.0 KB):

| | Limit | Courses off | On, before | On, now |
|---|---|---|---|---|
| Student's Home | 693.0 | 688.3 | 693.3 | **690.3** |
| Teacher's Home | 809.3 | 799.8 | 804.9 | 806.8 |
| Sign-in | 139.6 | 133.7 | 133.7 | 133.8 |

**Land it on a main that has #937** (`9354c60a3`), as main `c9734b4b6bbe` does. #937 made Home smaller. On this patch's own base, which is older, Home with the courses on is 694.8 KB, over the limit, and the new CI step would fail.

A teacher's Home grows 1.9 KB, because the sentences are now a file of their own.

**The CI job for the new courses** also opens on the four answer screens (24 of main's last 300 changes would run it), runs the new browser check, and builds the app with the courses on and holds that build to the same first-load limit (about 10 seconds).

| Check | Result |
|---|---|
| Browser, `tests/browser/newCourseStandards.mjs` | held back then arrived; never arrived; opened offline; a question with no new standard asks for nothing: all pass |
| `exactAnswers.mjs`, `planeFigures.mjs` | pass |
| Planted faults | 15 of 15 red (one was green at first: it showed that a failed request cannot be tried again in the same page, so the code now waits while offline) |
| Off build | every file of `dist/` byte for byte the same (all but Vite's own manifest), on this base and on main joined |
| Full platform suite | 22,289 tests, 22,287 pass, 0 fail, 2 skipped on this tree; joined with main `c9734b4b6bbe`: 22,391 tests, 22,389 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |

**Not covered by a check:** Home's own list of path skills is worked out again when the sentences arrive. No student can reach that yet: a class cannot be set to Geometry or Precalculus (`normalizeCourseId` reads both as Algebra I).
