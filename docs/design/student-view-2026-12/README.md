# Student view pictures (decision 75)

Design pictures only. Nothing here is loaded by the app or part of any build. Every student, title and number is invented.

- `pictures/`: the proposal. Each screen has a laptop picture (`-1366.png`, 1366×768), a phone picture (`-phone.png`, 390×844), and today's screen beside the proposal (`-today-vs-proposal.png`).
  1. `01-home`
  2. `02-assignments`
  3. `03-assignment` (one assignment opened to its sections)
  4. `04-work` (working a question)
  5. `05-work-fullscreen` (the same question in full screen)
  6. `06-grades`
  7. `07-grade-detail` (one assignment's grade with its sections)
  8. `08-recovery`
  9. `09-late-pass`
  10. `10-projected`
- `teacher-preview.html`: the handout for two or three teachers. It is also rendered as `teacher-preview.png` (one long picture) and `teacher-preview.pdf` (three Letter pages). It uses the local pictures only.
- `today/`: real screenshots of today's student screens at 1366×768, 1920×1080 and a phone, from the demo school (`npm run demo:school`, in-browser stand-ins, no Firebase project).
- `mockups/`: the static HTML the pictures are rendered from.

To rebuild:
1. Make the HTML: `node build-mockups.cjs`.
2. Render the pictures: `node render-mockups.cjs`.
3. Re-take today's screenshots: `node capture-today.cjs`, with `npm run demo:school` running.

What the pictures mean, and the owner's answers: `docs/plans/2026-12-14-student-view-design.md`. How it would be built: `docs/plans/2026-12-14-student-view-build-plan.md`. Inventory of today: `docs/plans/2026-12-14-student-view-inventory.md`.
