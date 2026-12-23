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

## Slice B2: every hunk is (b)

- **`src/components/teacher/next/TeacherTopBar.jsx`**: `return (` becomes
  `const bar = (`, and the one folded return after it. Off, the expression folds
  to `bar`. A folded `&&` among the bar's children leaves its `false` in the
  build: tried, do not.
- **`src/components/teacher/TeacherQuickSearch.jsx`**: a folded statement for the
  guides' label, the folded results, and two folded tests on a guide result.
- **New files** under `src/components/teacher/guides/` and
  `src/platform/teacher/guides/`: reached only from those folds. Off, none is in
  the build.

`tests/platform/teacherGuides.test.mjs` holds every one of these shapes.
Switched on, nothing of the guides is fetched until help is opened or something
is typed in Find (`tests/browser/teacherGuides/panel.mjs`). What is typed goes
to no address and into no storage (`teacherGuideSearch.test.mjs`, `panel.mjs`).
