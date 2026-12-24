# Set A joined with #954

#928 is on main (`96734c77e`, tree `445bad634391`). #954 goes in before set A, so set A was cut again on the tree with #954 in it. **Land this file, not `after-928/land/A-FILES-1-TO-4.patch`.** The same file also applies if #988 lands in between. Sets B, 8 and 9 apply on top as they are, on both. Apply with `git am`.

| File | sha256 | On #954, `91a552ff0ea1` | On #954 and #988, `1429c922c794` |
|---|---|---|---|
| `A-FILES-1-TO-4.patch` (here), 4 commits | `761c6054bc695597948317c4355030dcf236c09e33843367845822850ccaf0f5` | `226e1c4e7730878eaf8038634b76805334db3642` | `330cf403ca17e15e74de819539f9d4eda538b8dc` |
| `../after-928/land/B-FILES-5-TO-7.patch` | `dfdcc6c54d2a…` | `4afa69d05e57ebc46eecfc419f0981c477016e2b` | `c950c271fd7b521618a06af600299baf6dd36090` |
| `../after-928/next-two/8-…`, then `9-…` | `48d28bc7f750…`, `00efe44a4a0d…` | `9c90ee4caaf73f94576042756313923ba8d0fe87` | `63202bff7dcf2a562f2b8ef3a0b9eb9f3bb8fef1` |

## The joins, four source files, both sides kept

| File | How |
|---|---|
| `ClassesAdmin.jsx` | #954's import of `classTwin` and this set's `useRef` stand side by side |
| `LessonPreflightModal.jsx` | This set's `ref` on the footer; inside it, #954's rule that a phone says "Ready to create" only on the last step |
| `ProctorLiveMonitor.jsx` | This set's buttons; #954's rules (`proctorSessionControls`) for when Unlock, Pause and +5 min show. Submit as before |
| `AdaptivePreview.jsx` | Both imports |

The other conflicts were ledger records. One box is joined (`ProctorLiveMonitor.jsx`), and one record was pruned (`ClassesAdmin.jsx`).

| Check | Result |
|---|---|
| Ledger: A, B, then 8 and 9, on both bases | Exit 0 |
| Lint; color check; build; first-load budget | No errors; pass; builds; within baseline |
| 2,211 tests: those of either side, and of the joined files | Pass |
| First load of A over #954, as downloaded | Sign-in 5 more, student Home 173 fewer, teacher Home 403 more (over #928 they were 8 more, 172 fewer, 405 more) |
| Browser checks on the joined screens | Running |
| Full platform run on this tree | Not yet |
