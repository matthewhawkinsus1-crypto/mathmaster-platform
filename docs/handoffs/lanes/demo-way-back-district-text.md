# A. Demo commands page: replace all of section 3 (from "## 3. The way back" to the end of "What is left on purpose")

## 3. The way back

The writer has no undo of its own (the design, section 3). The existing tools, in this order. `purge-students.mjs` is not one of them: it refuses `mathmaster-demo`, which is not in the program's own list. The demo record carries `retention.purgeAfterEndDays: 0` (Q121), so all of it runs the same day. **That holds only for a record written from a commit that has DEMO-ZERO-DAY-WAIT;** an earlier record carries 30, and then Q122 applies, to the demo district alone: the end-mark tool refuses an earlier day for every real district (Q138) (type an end day at least 31 days back, and write the certificate note).

10. **Mark the district ended,** with the day the demo really ended:

    ```
    node scripts/mark-district-ended.mjs --project <project> --district mathmaster-demo --ended-at <YYYY-MM-DD>
    node scripts/mark-district-ended.mjs --project <project> --confirm-project <project> --district mathmaster-demo --ended-at <YYYY-MM-DD> \
      --execute --plan <fingerprint> --operator "<you>" --out <private>/ended --i-understand-this-writes
    ```

    Ending the record does not stop sign-ins unless `refuseInactiveDistrict` is on (the page's R7, D3).

11. **The students, classes, staff records and audit entries** (the whole demo district's data). The export, its check and the purge, one straight after the other: the purge refuses unless the database still holds exactly what the export holds.

    ```
    node scripts/export-district-data.mjs --district mathmaster-demo --execute --project <project> --out <private>/demo-export --operator "<you>"
    node scripts/verify-district-export.mjs <private>/demo-export
    node scripts/purge-district-data.mjs --district mathmaster-demo --export <private>/demo-export --project <project>
    node scripts/purge-district-data.mjs --district mathmaster-demo --export <private>/demo-export \
      --execute --project <project> --i-understand-this-deletes --operator "<you>" --out <private>/demo-purge
    ```

    Not `--assume-single-district`: two districts have records, and the demo's records carry its district.

12. **The sign-in accounts and stored files** (the demo district only, Q123). The first `--execute` deletes nothing and writes the list; read it, then run again with `--plan <sha256>`:

    ```
    node scripts/purge-district-accounts.mjs --district mathmaster-demo --export <private>/demo-export --project <project>
    node scripts/purge-district-accounts.mjs --district mathmaster-demo --export <private>/demo-export --execute --project <project> --bucket <project>.appspot.com \
      --i-understand-this-deletes --delete-sign-in-accounts-and-files --operator "<you>" --out <private>/demo-accounts
    ```

The sequence 10 to 12 is rehearsed on the emulators (`demoPeopleWayBack.test.mjs`).

**To use the demo district again after 12:** the end mark's undo, back to active. **It only re-opens an empty district,** and it was rehearsed on the emulators (`demoPeopleWayBack.test.mjs`, steps 6 and 7). `scripts/lib/districtEndMark.mjs` says the undo is for a mark made by mistake, before any purge, and brings nothing back; it applies here only because the purge keeps the record.

```
node scripts/mark-district-ended.mjs --undo --receipt <private>/ended/<its receipt>.json --project <project> --district mathmaster-demo
```

and the same with `--confirm-project <project> --execute --plan <fingerprint> --operator "<you>" --out <private>/unended --i-understand-this-writes`. Then from step 5.

**What is left:** the district's record and its settings. A training account that never signed in has nothing to delete; one the tool cannot prove is the district's is listed by name in its certificate.

# B. Owner's steps, step 31: replace the "Can it be undone?" bullet

- **Can it be undone?** Yes, and all of it the same day: the end mark, export, check and data purge remove the students, classes and staff records, then the accounts purge removes the sign-in accounts (demo district only, Q123). `purge-students.mjs` does not work on the demo district. The demo record waits 0 days (Q121). Written and rehearsed on the emulators before the writer is first run [Demo page, step 19].

# C. Q122: the certificate note (only for a demo record written before the zero-day change, which waits 30 days, when an earlier end day was typed)

Keep as `<private>/demo-purge/certificate-note.md`, beside the certificates. **Do not edit the certificate files:** their checksum covers them.

> **Note to the deletion certificate of district "mathmaster-demo", project <project>**
>
> The end date stated in this certificate, <date typed>, is not the day the demo district stopped being used. That day was <real date>. The earlier date was typed on <date run> so that the made-up district could be emptied without waiting the 30 days its record carries.
>
> This district holds only made-up people. The owner allowed this for this district only (Q122, 2026-12-22).
>
> It applies to: deletion-certificate.md and .json, checksum <certificate checksum>; account-deletion-certificate.md and .json, checksum <checksum>; and the end-mark receipt.
>
> <operator's full name>, <date>
