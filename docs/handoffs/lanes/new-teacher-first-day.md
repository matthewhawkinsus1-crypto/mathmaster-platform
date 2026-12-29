# Lane: a new teacher's first day (Q684, piece 2)

Branch `claude/lane-new-teacher-first-day`. Base `9c9f13f819e7` (tree `3e6118ccb1e2`). Audit: audit two.

**Now:** the design note is written (`docs/plans/2026-12-29-new-teacher-first-day.md`); building.

## Polish notes

| Where | What a visitor sees | Embarrassing in a demo | Who sees it | File and line | Made-up data |
| --- | --- | --- | --- | --- | --- |
| Classic Home, no class in session, lessons exist but none is open | Every student red, "Not started", "Check the device and the sign-in" (read in the code, not driven by this lane) | yes | teacher | `src/components/teacher/LiveClassMonitor.jsx:815` (calm only when a class is chosen) | none |
