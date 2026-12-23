# TG-B2 (teacher guides: help button, panel, search), cut again two ways

From the guides lane's `TG-B2-on-TG-B1.patch` (sha256 `00ee5dbe5f63`, audit eight: TAKE). TG-B1 is on main since #915. The switch `TEACHER_GUIDES` stays off. **Use one of these, not both.**

| Patch | Goes on | Tree before | Tree after | sha256 |
|---|---|---|---|---|
| `TG-B2-on-main.patch` | main `44403d0d1`, without #926 | main's own | `faef64a80b63` | `e348c3dc6d78` |
| `TG-B2-on-P25.patch` | main `44403d0d1` with #926 (P1 to P25, T1, X1) | `fa9e13d4a546` | `66a308ab6c7a` | `e333b287e51a` |

- **On main** nothing clashes: the original goes in as it is. It also applies to main `06dfdc163` (tree `de8c9042528a`).
- **On P25** git stops in two files. In `src/components/teacher/next/TeacherTopBar.jsx` both import rows stay: `import { Suspense, lazy, useEffect, useRef } from 'react';` and then `formatBuildStamp`. In that file's ledger record, all nine entries stay. Nothing else changes.
- P25 here means #926 merged with today's main, because the P25 of the first cut (main `3c11bfcef`) does not have TG-B1 under it. The patch also applies after #901, #923 and #925, alone or #901 with #923.

| Check | On main | On P25 |
|---|---|---|
| Ledger against the tree before, lint, build | exit 0 | exit 0 |
| Build with the switch off, same build stamp: files that differ from the tree before | 0 of 784 | 0 of 788 |
| Teacher and guide tests | 572 pass, 0 fail | 610 pass, 0 fail |
| `walk.mjs`, new view and usual view | 10 guides, 0 problems in each | 10 guides, 0 problems in each |
| `panel.mjs` | 0 problems | 0 problems |

Audit nine: TAKE, either cut. Two notes for the next change to its tests: `walk.mjs` should wait for "DOL reopened" before the press (it can miss it on a busy machine), and `panel.mjs` should look at storage right after the secret is typed as well as at the end.

Not run: the full platform suite on either. If TG-B2 and #926 ever go to main in one pull request, one ledger record of `TeacherTopBar.jsx` (the import rows) has to be cut again.
