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
| Base | main `c9734b4b6` (tree `6df8b59b64b9f5ca36e2bfe4a34b0e4eccc0fd7f`) |
| Tree after it | `ea2e2568a38420554533a3708ff9835d95b912f9` |
| Patch | `COUNT-LATE-ARRIVALS.patch` |
| sha256 | `ca0889ce5fe6487004349034c4d8ff4a0137958c0c5d79b487429caf549dc584` |
| Switch ledger | no entry: no app code |

It prints what it leaves out: Warm-Ups, work a teacher recovered from a saved draft, and receipts that name no
student or assignment. Work whose close cannot be read is printed as not judged. Section closes are not looked at. Its tests are `tests/platform/lateArrivalsCount.test.mjs`.
