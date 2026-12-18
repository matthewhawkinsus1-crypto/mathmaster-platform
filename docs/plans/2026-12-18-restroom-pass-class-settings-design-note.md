# Restroom pass: the class settings and T1 to T3, a design note

Written as a design note while the owner's word on T1 to T3 was asked. **Built** with the owner's word of 2026-12-18, "All four T1 to T4" (the lane's status file says what and where). T4 (the marks' school year and "Still applies?") was built first.

**As built, the points this note left open:**

- **Off:** the answer is exactly today's `{ on: false, classes: [] }` when the district's pass is unavailable, or when none of the teacher's classes may be turned on. Otherwise it carries `classStates`, `allowed` and `at`, even with no class on, so the teacher can reach the settings.
- **`classStates`** names only classes in the caller's own district. A class carrying another district, or none, is left out, not listed with a `why`.
- **The policy** in each entry is exactly the eight fields `saveRestroomPassClassPolicy` accepts, so saving it back is never refused. The district's no-pass minutes and periods are in `allowed`, not in each class's policy.
- **"Today is different"** uses the device's date at the server's time. The district's own date would be a fifth field; it waits for the lead's word.

**No new server function, no rule and no index.** (As built.) Everything below is new answer fields on the existing `restroomPassState` (function 1, the teacher's answer only), and calls to `saveRestroomPassClassPolicy` (function 7, built in step 2). The student's answer does not change.

## What the teacher's answer would gain

| | Field | What it holds | Who gains what |
| --- | --- | --- | --- |
| **T1** | `classStates: [{ classId, enabled, mayTurnOn, why }]` | Every one of the teacher's own classes (`teacherOfRecord`), in their district. `enabled` is the class's own switch. `mayTurnOn` means the district's switch, its school list and the three-district check all pass for the class. `why` is one plain sentence when they do not, for example "The restroom pass is not on for this school." | The class's current teacher learns, about their own classes, whether the pass may be used and why not. No student data. |
| **T2** | per class, `policy` | The class's settings in force: on or off, the weekly limit, how many out at once, the reminder and long-absence minutes, the nudge, passes (tiers), and "today is different". | The teacher sees their own class's settings. |
| **T2** | once, `allowed` | What the district allows: whether a weekly limit and passes (tiers) are allowed, and the bounds of each number (`RESTROOM_PASS_BOUNDS`). The no-pass minutes and periods, so the form can say them. | The teacher sees their district's pass rules. No student data. |
| **T3** | `at` | The server's time, as the student's answer has. | The time of day. |

**`classes` stays as it is:** the ids of the classes with the pass on. The strip and its tests read it, so `classStates` is a new field beside it, not a change of its meaning.

## The class settings form

- **Where:** a "Class settings" part of the strip's More dialog, beside "Who is out", "No limits apply" and "History".
- **Per class:** the pass on or off. A class that may not be turned on shows its switch disabled, with T1's `why` beside it. The form never offers a button that will refuse (design S1).
- **The numbers:** a weekly limit (none, or a number), shown only when the district allows one. How many out at once, and the reminder and long-absence minutes, each within T2's bounds. The nudge. Passes (tiers), only when the district allows them.
- **"Today is different"** (#775 §10.3): closed today, or open now, for this period.
- **Save:** `saveRestroomPassClassPolicy(classId, policy)`. The server checks it again against the district's own bounds, so a value it refuses is shown in its own words. Nothing is saved in the browser.

## One design point for the owner: reaching the settings at all

Today the teacher's start draws nothing when no class has the pass on, so a teacher could never reach the settings to turn the first class on.

With T1, the start would draw the strip in a quiet form whenever one of the teacher's classes **may** be turned on: "Restroom pass: off for your classes · Class settings". There would be no line, no Give a pass, nothing else. A teacher whose classes may not use the pass would see nothing, as today. This is a screen rule; it needs no function beyond T1.

## The strip's clock (T3)

The time out would be worked out on the server's clock, as the student's timer is: the device's time corrected by the answer's `at`. A Chromebook whose clock is wrong would still show the right time out.

## Tests it would need

- **`restroomPassStep2.test.mjs`:**
  - T1's `classStates` for a class on, one off, one in a school not on, one whose district differs, and the district's switch off (today's answer);
  - T2's `policy` and `allowed` against the district's settings;
  - T3's `at`;
  - a marked student's data never in it;
  - the student's answer unchanged.
- **`restroomPassStep4.test.mjs`:**
  - the form's choices come only from T2;
  - a class that may not be turned on is disabled with its `why`;
  - the quiet strip appears only with a class that may be turned on;
  - the clock uses `at`.
- **The browser journey:** turn a class on, set a limit, the server refuses a number out of bounds in its words, turn it off, at both sizes, with axe, Tab and pictures.
