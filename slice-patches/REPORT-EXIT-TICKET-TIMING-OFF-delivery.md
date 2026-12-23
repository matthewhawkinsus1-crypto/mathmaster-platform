# A count of lessons with exit ticket timing off

For the owner's terminal, before ROW-405. **Nobody has run it on a real project.**

| | |
| --- | --- |
| Patch | `REPORT-EXIT-TICKET-TIMING-OFF.patch` |
| sha256 | `cf26149bb28e94f8e59ef57a330c4732f538b691c19c5a74b15c3a1e5d034c10` |
| Base | `main` `5e709c6d28ac` |
| Resulting tree | `3a77f561ec6f9f9d8aa9517b1651f5f11d73073b` |

```
node scripts/report-exit-ticket-timing-off.mjs --project <project-id> --confirm-project <project-id>
```

- It prints counts only: timing on, never set, and off. "Off" is split into Library lessons, lessons past their last deadline, and lessons students can still work on. ROW-405 matters for the last group.
- `--titles` also lists that last group: lesson id, title, number of classes, exit ticket day, closing time.
- It reads every lesson once (one Firestore read each) and only the fields it names. No student record, no write, no file.
- It cannot tell a teacher's choice from an "off" saved without one, and says so.

**Checks:** 2 tests pass, and the operator tool guard tests pass. The real command ran on the Firestore emulator with 205 made-up lessons, over two pages; nothing changed. Ledger exit 0, lint 0. Full platform suite: see the lane's status page. It changes nothing in the app.
