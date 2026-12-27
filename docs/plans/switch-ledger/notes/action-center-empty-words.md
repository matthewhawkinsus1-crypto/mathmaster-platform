# An empty Action Center does not speak of filters nobody set (lane: polish fixes, teacher data)

Box **a**, a visible change of words with no switch. **It waits for the owner's yes**, by number, to merge.

**Where:** Action Center, when it has no rows (coordinator's first hour, rank 23).

| | Today | Proposed |
| --- | --- | --- |
| No filter chosen | No open actions match these filters. | No open actions to show right now. |
| A class or an action type chosen | No open actions match these filters. | The same |
| Completed chosen | No completed actions match these filters. | The same |

The new sentence says only what is on the screen. It does not promise that nothing is waiting: the screen is told when grade exports are still loading, but not when family follow-ups, support events, discipline rows or retests are late or could not be read (audit three).

While grade exports are still being checked, it says neither, as before. `tests/browser/teacherWorkflow/actionCenterReopenJourneys.mjs` watches that, and now looks for both sentences. `tests/platform/actionCenterSpeed.test.mjs` holds the wait word for word; its line has the new sentence, after the same wait.

On top of `ACTION-CENTER-TABLE`, which changes the same line. Held by `tests/platform/actionCenterEmptyWords.test.mjs`.
