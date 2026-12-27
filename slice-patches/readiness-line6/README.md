# Readiness line 6: a sign-in account with no record to read

**Not part of R2. For before the rules' switch goes on.** Made on the rules lane's join, `3e95be0f4b3d`. Not yet audited.

| File | sha256 |
|---|---|
| `patch-1-an-account-with-no-record-is-not-ready.patch` | `193d1ffe5967089eeee1d43ef436e1e403028ebc4603077279184750437b7584` |

## Why

An account can have a role, no district label, and no record to take one from: for a student, no roster row; for a teacher, no staff record. Nothing gives such an account a label, so the rules refuse it everything once their switch is on. Line 6 counted it and still said READY.

Found in rehearsal with a made-up student. Whether real accounts are in this state is not known.

## What it does

With `--expect issueDistrictClaim=true`, staff and students apart:

- **No label and no record:** NOT READY, with the code `no-record`. The line says what to do: put the record back, or disable or delete the account.
- **The same, but the account is disabled:** counted and said, not judged. Nobody can sign in with it.
- **No label, and a record that names no district:** NOT READY as before, and now counted apart on the line. The label tool labels these.

Without the expectation the line is NOTED, as it is for an account that lacks the label. The output holds counts only.

**The tool for the rules' switch** (`set-district-rules-flag.mjs`) reads line 6. It now also refuses an older report that says READY beside such an account.

The label tool's dry run prints two more counts: `noRecordDisabled` and `recordNamesNone`. What it writes is unchanged.

## What it does not cover

- An account that has the label and no record: the label is what the rules read. Line 24 counts these for staff.
- An account that carries another district's label: line 6 still counts it and can be READY.

It applies before or after the "No teacher yet" patch (`slice-patches/r2-labels/`).
