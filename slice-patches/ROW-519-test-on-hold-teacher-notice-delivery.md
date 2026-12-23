# ROW-519: a Test on hold says so to its teacher

Polish walk row 519. No server change, no Firestore read added.

**The integrator, 16:58 UTC: the owner said yes (Q322). Open as #960.** `ROWS-517-194-518-519-520-Q322-notes.patch` lands last there and puts that in the ledger.

**For the owner:** when a Test is on hold, its teacher now sees that at the top of the Test on My Course Tests. A student on that Test is told "Your teacher will tell you what to do next."

| | |
| --- | --- |
| Patch | `ROW-519-test-on-hold-teacher-notice.patch` |
| sha256 | `6231a3bf87ddc21dcdf765e4dc30a702c887b0457901f50f174c0544e8777f40` |
| Base | `main` `0d0883f23` |
| Resulting tree | `73a8d2303b076c31cfb6a6568549f9d9f621e0a9` |
| Lands on | `main`. Rows 517, 194, 518, 519 and 520 also apply together, in that order, with nothing to change |

## Old and new words

| Where | Old | New |
| --- | --- | --- |
| Label by the Test's name | "Open to students" or "Scheduled" | "On hold — students cannot start" |
| Top of the Test | Nothing | "No student can start this Test right now", then the server's own sentence, as it is today |
| Box of checks, when the hold is the only problem | "Cannot be assigned securely yet", with the hold in small text after the checks | "Cannot be assigned while it is on hold" |
| By the buttons for the whole class | "Not available until this Test passes the secure preflight above." | "Not available while this Test is on hold." |

Pictures: `ROW-519-shots/`.

## Checks

- `tests/browser/secureResults.mjs`: every check about a hold passes at laptop and phone width; on main's code 7 fail at each width. 20 other checks fail here both with and without the patch. All 20 are "no console errors": this copy of the repository borrows its packages from another folder, and the test server refuses to serve files from there.
- 517 related platform tests pass.
- Ledger exit 0, ledger tests 14 pass, lint 0.
- First load, compressed / written: student Home -34 / 0 bytes, teacher Home -48 / 0, sign-in -5 / 0.
- Full platform suite, on the five rows joined (517, 194, 518, 519, 520; tree `d1aab40969c6` on main `0d0883f23`): 22,293 tests, 22,291 pass, 0 fail, 2 skipped (the two always skipped).

## A question for the owner

The notice shows on a Test that is open on the page. With several Tests only the first is open, and Home and the Action Center say nothing. Telling a teacher there needs a server change or more reads. Recommended: leave it, as a hold ends when the questions get new numbers.


## Not checked

- The label by the name when a Test is paused or archived as well as on hold: it keeps the paused or archived label.
- Dark mode, a real server, a screen reader.
