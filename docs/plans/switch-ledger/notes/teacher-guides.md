# Teacher guides: why each hunk has its box

Lane `claude/lane-teacher-guides`. The design is
`docs/plans/2026-12-22-built-in-ai-design.md`, part B; the owner accepted AI-5
and AI-6 on 22 December 2026 (guides and a plain search, no AI; the owner checks
the first ten before a teacher sees one). No server function, no request and no
stored record is new or changed.

## The switch

`TEACHER_GUIDES` (`src/platform/teacher/guides/teacherGuidesSwitch.js`),
**false** in every patch. `vite.config.js` defines
`globalThis.__TEACHER_GUIDES__` from it. Turning it on is the owner's decision.

**What proves off changes nothing:** the whole build. Two exact builds (the same
commit stamp and time), `main` d542afea7 and the slice, then `diff -r`: no
difference in any of 783 files.

## Slice B1: every hunk is (b)

New files only: the guides, their names, the owner's check, the switch and 52
pictures. Nothing in the app imports any of them yet.
