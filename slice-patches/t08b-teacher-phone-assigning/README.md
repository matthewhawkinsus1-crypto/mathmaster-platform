# Track 8, lane B: making and giving work on a phone

Base: `eb49e40c08` (tree `08b3011bee22`), the tip of `claude/lane-after-release-set` at 20:01 UTC, 30 December 2026, **plus lane A's five files from `slice-patches/t08-teacher-phone/on-the-line-afc3f8d44/`** (they apply unchanged; tree `735bc8d821c6`). `git am` in number order, after those five. OFF: `TEACHER_PHONE_LAYOUT` is false. Each piece is a stylesheet, its line in `phoneLayouts.js` and a browser check; no word is added. The lesson review and the question editor open over any tab, so 09 and 10 each put one line, behind the switch, in the screen's own file instead.

| # | Tree after | What | Waits for |
| --- | --- | --- | --- |
| `06-ASSIGN-TO-CLASS` | `ae92c79b367d` | "Assign to class" and "Dates & Classes" as a page of their own | the audit; turning on waits for the owner (PH1, PH3) |
| `07-ASSIGNMENTS` | `03c203a69d5c` | the Assignments list | the same (PH1, PH7) |
| `08-LIBRARY` | `83057be0f7b8` | the Library | the same (PH1, PH8) |
| `09-LESSON-REVIEW` | `b76dbaeda9b7` | the lesson review: its notice off its steps, a class a whole line | the whole suite, the audit; PH1, PH9 |
| `10-QUESTION-EDITOR` | `370f0b941da8` | the question editor, the whole screen | the same (PH1, PH10) |
| `11-WEEKLY-PATH` | `532064ebea8f` | Weekly Path, one block a student | the same (PH1, PH11) |
| `12-PACING` | `3d9c83ec084f` | Pacing, a skill's actions as an even block | the same (PH1, PH12) |

sha256 in `SHA256SUMS`. Pictures, today first, then with the switch on: `pictures/assign-before-after.jpg` (390, 360 dark, 390 at 200% text), `pictures/assignments-before-after.jpg`, `pictures/library-before-after.jpg`, `pictures/review-before-after.jpg`, `pictures/question-editor-before-after.jpg`, `pictures/weekly-path-before-after.jpg`, `pictures/pacing-before-after.jpg`.

**No CI job runs the seven browser checks yet:** they belong in the one WORKFLOW file for lanes A, B and C.

**Possible joins:** `LessonPreflightModal.jsx` (one line after the lazy imports), `AssignmentQuestionEditor.jsx` (one line after the imports), and the list in `phoneLayouts.js` with lane C's lines. Keep both sides.
