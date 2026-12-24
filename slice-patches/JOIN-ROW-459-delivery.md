# ROW-459 joined with LEFT-THE-LESSON and POLISH-48

> **Out of date, 24 December.** For an older main. Use `ROW-459-morning-after-a-lesson.patch`, cut again on `df50a21a8`; join again if LEFT-THE-LESSON or POLISH-48 lands first.

Three patches change the same student card on a teacher's Home, so none of the later two applies after the first. These files join them. Each still waits for its own yes from the owner. No server change.

| Order | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `LEFT-THE-LESSON.patch` (polish fixes lane, unchanged) | `21897d53da5c9ca9e6cab4c3a89ee10af334a656add7a2d21736d68bf2dd3462` | `a4aa927181e2666aae94b890269f27bfd5d1c00e` |
| 2 | `JOIN-1-POLISH-48-on-LEFT-THE-LESSON.patch` | `0b9135d75cc0fa04042950ddd93b9e5d248cc3976344b496ed7f0a6521082e6b` | `8bfe51ead0c26ecfdace5935c8e79480adab2d5f` |
| 3 | `JOIN-2-ROW-459-on-POLISH-48.patch` | `fb359fc3d8053a1414516ef78fe0878d9807200cc0c2109ff952ac430bd409a0` | `7dc9a12da0594c98efa109f51fe68b7efc035f7d` |

Base: `main` `5e709c6d28ac`. If row 459 lands without the other two, use `ROW-459-morning-after-a-lesson.patch`.

Tried after all eight of the polish fixes lane's landing files (tree `40ed712c5f5b`): file 2 applies. File 3 meets them only in the workflow file, one ledger record and the list of CI drivers, where both sides add lines; no program file conflicts.

## What was decided in joining

- **The card's last line.** POLISH-48 removed "No assignment open" because the name line already says "Not started". A student who left the lesson keeps their line (lesson and number answered), and a class with nothing open keeps "No assignment open".
- **The order.** Nothing-to-open is asked before settling-in. The other way round, for the first five minutes, every card read "Not started" for a lesson that is not there.
- **A closed laptop.** A record from an earlier day no longer hides the work of a student who answered today and left.

## Tests of the other two that had to change

- `leftTheLessonJourneys.mjs` (in file 2) looked for "Has not started", which POLISH-48 takes off the card. It now asks for "Not started" exactly once.
- `liveSettling.test.mjs` (in file 3) drew a class with no lessons at all. The class now has one lesson, since with none nobody is late. Its checks are the same.

## Checks

- `morningAfterJourneys.mjs`: no findings in both views at both widths, now also as class begins. Without row 459's code it has 30. With the order swapped it has 4. It is now a step in `student-teacher-journeys.yml`.
- `leftTheLessonJourneys.mjs`: no findings.
- 1,535 related platform tests pass. Ledger exit 0 after each file, lint 0.
- First load against main, compressed / written: after file 2, student Home -318 / -1,758, teacher Home +212 / -173; after file 3, student Home -305 / -1,758, teacher Home +392 / +442.
- Full platform suite on the last tree: see the lane's status page.
- Firestore reads added: none.

## Not checked

- Dark mode, a screen reader, a real server.
- A Warm-Up timer still shows on a closed lesson, on main too.
