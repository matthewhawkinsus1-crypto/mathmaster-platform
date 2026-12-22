# Patches of the "new teacher's first hour" lane: which file is which

None is applied to main by this lane. Details, trees and exit codes: `docs/handoffs/lanes/review-teacher-first-hour.md`, "Patches asked for by the lead". What the owner said is as told by the lead. "Seen by the audit" is about that exact file.

| File | sha256 starts | What it is | Use it? | Seen by the audit | Owner's yes |
|---|---|---|---|---|---|
| `assign-to-class-dead-end.patch` | `3d6f623687d8` | Assign to class (finding 2) | **USE.** It is pull request #922 | Yes: TAKE | Yes, Q203 |
| `assign-to-class-focus-on-1c.patch` | `327429d16548` | The keyboard starts in the first box | **USE**, once #901 and #922 are both in, with their shared record sorted by key | Yes: confirmed, with both trees | Not yet |
| `open-administration-form-f-over-901.patch` | `eddd1a0fd9ed` | Open Administration (finding 3) | **USE**, after #901, never with it | Yes: TAKE | Yes to the words, Q166 and Q170 |
| `new-view-no-class-says-why.patch` | `3446514f3847` | No class: the new view says why (finding 51), plain sentence, 79 bytes | One of the forms the integrator can take, after #901 | Yes: TAKE | Yes to the fix, Q224, asked at about 42 bytes; the integrator takes 79 back |
| `weekly-path-no-class-words.patch` | `01d5bf4b5b20` | Weekly Path with no class: new words (finding 52), 0 bytes | **USE** once its gates are in; any order | Yes: TAKE | Yes, Q222 |
| `teacher-first-hour-no-bell-times-test.patch` | `0156515950f1` | Tests only (finding 5): shows the fault | Not for merging: it fails until finding 5 is fixed | No | Not needed |
| `assign-to-class-focus.patch` | `75645374940d` | As the focus patch above, for a main without #901 | Do not use once #901 is in: it does not apply | Yes: TAKE | Not yet |
| `open-administration-form-f.patch` | `68965c9adcaf` | Form F before #901 | Record only: replaced | Yes: TAKE | As above |
| `open-administration-for-a-teacher.patch` | `29ddb4d63528` | The first cut, 28 bytes heavier | Record only: replaced | Yes: TAKE | As above |
| `assign-to-class-dead-end-on-1c.patch` | `3b012eda2651` | Assign to class over #901 | Record only: #922 carries the change | No | As above |
| `open-administration-form-f-on-1c.patch` | `85d63b1e2d1b` | Form F over #901, without the class bar's sentence | Record only: replaced | No | As above |

## Finding 51 will have three files. Take ONE.

| File | How it says it | The stronger check | Seen by the audit |
|---|---|---|---|
| `new-view-no-class-says-why.patch` | A plain sentence, 79 bytes | No | **Yes** |
| `new-view-no-class-says-why-PLAIN-with-check.patch` (not here yet) | The same plain sentence, 79 bytes | Yes | No |
| `new-view-no-class-says-why-BAR-with-check.patch` (not here yet) | The class bar of the usual view, 34 bytes; the audit recommends this form | Yes | Not this file |

The two that are not here yet are in their gates. All three change the same line, so a second one does not apply after the first.
