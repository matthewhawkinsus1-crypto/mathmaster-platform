# COUNT-LATE-ARRIVALS

A read-only count for the owner's own terminal. It changes nothing and has been run by nobody.

```
node scripts/count-late-arrivals.mjs --project <project-id> --confirm-project <project-id>
```

It prints counts only, by district and kind of activity: answers counted, how many of them arrived after the close and
how late, and how many came after that student opened the solutions. No name, student, class or assignment.

Most late arrivals are ordinary: finished offline, sent when the device was back online. Run it before
LATE-ARRIVALS is deployed. After that, answers a teacher chose to count are in the numbers too.

| | |
| --- | --- |
| Base | main `e9327740c`; it also applies to main `2e9ff54b9` |
| Tree after it | `2a02588432800a47ddba68163ec838978116e065` on `e9327740c` |
| Patch | `COUNT-LATE-ARRIVALS.patch` |
| sha256 | `7198cff081da19050839ec4b088fb0ecf713c215f4a92b4bb9cbfce12217a53b` |
| Switch ledger | no entry: no app code |

Section closes and Warm-Ups are not looked at. Its tests are `tests/platform/lateArrivalsCount.test.mjs`.
