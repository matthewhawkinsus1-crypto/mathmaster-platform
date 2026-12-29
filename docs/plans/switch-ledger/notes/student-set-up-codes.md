# Set-up codes, one for each student (lane: support records)

The owner said yes on 28 December 2026 (Q670). It is behind a switch, `platformFlags/studentSetupCodes`, which is off as shipped and which only the administrator turns, on the Administration screen.

**Off (as shipped):** first sign-in works with the class code, as before. Two things can be seen. The box a student types the class code in is now called "Code from your teacher", because one screen serves both ways. Administration has a "Set-up codes: off" card with its button.

**On:** each student needs their own code from their teacher the first time they sign in, and the class code is not used. In Student Access, "Print set-up codes" makes a sheet for each class, and "New set-up code" on a student's row takes the place of Reset PIN. A code works once and has a last day.

**Either way:** a student who is set up already signs in as before, and nobody is signed out by turning it.

The design is `docs/plans/2026-12-28-student-set-up-code-design.md`. Held by `npm run test:student-first-sign-in:emulator` and, in a real browser, `npm run test:student-first-sign-in-browser:emulator`.
