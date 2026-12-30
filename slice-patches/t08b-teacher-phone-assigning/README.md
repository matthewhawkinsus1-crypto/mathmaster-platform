# Track 8, lane B: making and giving work on a phone

Base: `eb49e40c08` (tree `08b3011bee22`), the tip of `claude/lane-after-release-set` at 20:01 UTC, 30 December 2026, **plus lane A's five files from `slice-patches/t08-teacher-phone/on-the-line-afc3f8d44/`** (they apply unchanged; tree `735bc8d821c6`). `git am` in number order, after those five. OFF: `TEACHER_PHONE_LAYOUT` is false. Each piece is stylesheets, lines in `phoneLayouts.js` and a browser check; no page's code is changed and no word is added.

| # | Tree after | What | Waits for |
| --- | --- | --- | --- |
| `06-ASSIGN-TO-CLASS` | `ae92c79b367d` | "Assign to class" and "Dates & Classes" as a page of their own | the whole suite, the audit; turning on waits for the owner (PH1, PH3) |
| `07-ASSIGNMENTS` | `03c203a69d5c` | the Assignments list | the same (PH1, PH7) |
| `08-LIBRARY` | `83057be0f7b8` | the Library | the same (PH1, PH8) |

sha256 in `SHA256SUMS`. Pictures, today first, then with the switch on: `pictures/assign-before-after.jpg` (390, 360 dark, 390 at 200% text), `pictures/assignments-before-after.jpg`, `pictures/library-before-after.jpg`.

**No CI job runs the three browser checks yet:** they belong in the one WORKFLOW file for lanes A, B and C.
