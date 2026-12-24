# Student Home first load, report only

Branch `claude/lane-student-home-first-load-report`. Newest first.

## 2026-12-24, 08:07 UTC: the report is done

- **Result:** 85,491 bytes gzip (83.5 KB) of the 690.5 KB could leave the first load. The three best for least risk save 42,700 (41.7 KB).
- **Turning the new student view on in `main` as it stands leaves 153 bytes** before the check fails.
- **Commit** `086b69cde9bb7876279dab9443572b177f31c091`. **File** `docs/handoffs/lanes/student-home-first-load-report/REPORT.md`, sha256 `c93c8f05a35c5ca4f16c456970cc40e62180eb594c0f76d517eba3c5dea7e9ff`.
- **Base:** `main` `df50a21a8c9c63e1d60e53d56339f216e6e459f3`, still the newest at 08:06 UTC.
- **Ran:** `npm ci`, the build, the budget check (all exit 0), scratch builds with each part taken out, and Home in both student views behind the shared rig, with real sign-in on the emulators.
- **Did not run:** lint, the platform tests and CI's browser jobs, because no file of the app changed. Google sign-in, other browsers and real devices were not tried either.

The files beside it, with sha256:

| File | sha256 |
|---|---|
| `budget-output.txt` | `1f4d84eca252ca50bd9050503410ed2431966801d47005526a0635cec0aee7cf` |
| `chunks.tsv` | `551e010e78195dbf233848b29ad7be81d438c483b809d14ef65cdf5e15524879` |
| `css-rules-no-home-uses.txt` | `ee7d21ecb37bc2eda4e2a4ce2b8812ee81d913e140dd465907e2d6faaee57595` |
| `css.tsv` | `92459c9422b6ab01f1ffb83777750e44f97da65d994da5b3d00ae6c101d95025` |
| `modules.tsv` | `ef7508024bedd16f99fcf69335049ef3bbca22146eaa0ef139459fdded299e47` |
| `network.tsv` | `9579ee589bbe354f1cefb701d076460f1477d38548a071d10b6098a63711330d` |
| `trials-definition.txt` | `8c99bda54638f71e5f6bf851bb48d2b58ec65c0acee1bb94285e151bd115d399` |
| `trials.tsv` | `5cdc009587c3fa149caf5d67c50657c0b267c0ae986c0d9ab620ca382b5f5b67` |

## Polish notes

None found. This lane looked at bytes, not at how screens look.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
|---|---|---|---|---|---|
