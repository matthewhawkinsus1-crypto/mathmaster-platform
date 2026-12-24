# Set A, for the main it lands on

The lead's order, 24 December 2026: #954, #988, #990, `LATE-ANSWER-MOVES`, #955, #960, #962, then set A. That main was rebuilt here, tree `0f7be71e27d07814895e4fc5bca54792e5da2abd`. **Land the file here, not the one in `after-928/land/`.** Apply with `git am`. If main's tree is another one on the day, tell this lane first.

**How that tree was made.** `1429c922c794` (#928, #954, #988); the screens lane's three joins on it, which give their `7af5218d1f9b`; then `STUDENT-PURGE-SPEED-after-988.patch` (`60d19b1ca49c`) and `LATE-ANSWER-MOVES.patch` (`7d2f2210507c`). Neither of the last two touches a file the others do.

| File | sha256 | Tree after it |
|---|---|---|
| `A-FILES-1-TO-4.patch` (here), 4 commits | `87c952e4fd9aa05a0b65a0526a855ecaa30c23751c56c1fdd408660a5d09274b` | `0bb41a1a240abd7840345475c0ad6806a577bd48` |
| `../after-928/land/B-FILES-5-TO-7.patch`, as it is | `dfdcc6c54d2a…` | `83391452c8ffd7278dd5a72be4ce6fc0b9bd696f` |
| `../after-928/next-two/8-…`, as it is | `48d28bc7f750…` | `59201a6ef3ff8e7e7d61f607506d53620fe518f3` |
| `../after-928/next-two/9-…`, as it is | `00efe44a4a0d…` | `b3ee4b4e176d0f07aff15c84d5a10c7d2a0c66b5` |

## The joins: five source files, both sides kept

| File | Meets | How |
|---|---|---|
| `workspaceAssignmentActions.js` | #960 | #960's words, "Assigned in MathMaster", told after "Published" like the other Google Classroom notices |
| `ClassesAdmin.jsx` | #954 | Its import of `classTwin` and this set's `useRef` stand side by side |
| `LessonPreflightModal.jsx` | #954 | This set's `ref` on the footer; inside it, #954's rule that a phone says "Ready to create" only on the last step |
| `ProctorLiveMonitor.jsx` | #954 | This set's buttons; #954's rules (`proctorSessionControls`) for when Unlock, Pause and +5 min show. Submit as before |
| `AdaptivePreview.jsx` | #954 | Both imports |

One browser check follows #960's words: `publishedComesFirstJourneys.mjs`. The other conflicts were ledger records: two boxes are joined (`ProctorLiveMonitor.jsx`, `workspaceAssignmentActions.js`).

| Check, on tree `0bb41a1a240a` | Result |
|---|---|
| Ledger: A, B, 8, 9, each on the one before | Exit 0 |
| Lint; color check; build; first-load budget | No errors; pass; builds; within baseline |
| First load of A over that main, as downloaded | Sign-in 2 more, student Home 142 fewer, teacher Home 430 more |
| 20 browser checks on the screens where these meet | Running |
| Full platform run | Running |
