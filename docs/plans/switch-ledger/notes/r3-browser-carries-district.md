# R3: the browser carries its district

R3 is the third of the seven switch-on changes (R1 to R7). It is stacked on R2. The lead ordered "Cut R2, R3 and R4" on 2026-12-19. Cutting R3 is not a yes to merge or release it.

**The owner's yes.** R3 is step 2 of the January order and step 20 of the owner's steps page (`docs/plans/2026-12-17-owner-steps-to-two-districts.md`, on the rehearsal lane): the owner says yes at its release. It has no G number, and the yes is not given yet. R3 is held until it is.

**What changes.** `BROWSER_CARRIES_DISTRICT` in `src/platform/district/browserCarriesDistrict.js` ships on. The production build (`vite.config.js`) turns it into the constant `globalThis.__BROWSER_CARRIES_DISTRICT__`. Each of the browser's 22 creates and whole saves, into 17 collections, then adds `district` from the signed-in person's own token, and only when the token carries one. Writes that run in an async function wait for the token to be read first. Five synchronous writes do not wait (the module's header names them).

**Who sees it.** Nobody. The rules in force today accept these records with and without `district` (`tests/rules/browserCarriesDistrictRules.test.mjs`, "under the rules in force today"). Nothing refuses a record without it until the rules check districts.

**The measure (the integrator, 27 December): whoever saves today still does, while one district is known.** `tests/rules/savesAsBeforeR3.test.mjs` saves each of the 17 collections as the browser writes it with R3 off and with it on, for every person who may save there, with a labelled sign-in and with one from before R2, over every label the stored record can carry: 650 compared, 216 of them accepted before.
- **Found and mended:** a stored record whose `district` is an empty text. The rules counted it as another district's, so with R3 on the save was refused, in seven collections, among them a student's answers, drafts and Path history. An empty label is no label: `browserDistrictKeyAllowed` accepts it now while the rules' flag is off: one condition, written once in the promoted `firestore.rules`. With the rules' flag on such a record is still refused; readiness line 3 counts it, and must be READY before the flag.
- **Still refused, on purpose:** a labelled sign-in's save over a record that names a district other than the one known, or whose label is no text.
- **The students and staff of R2's sweep** (`tests/platform/studentsServedAsBeforeR2.test.mjs`) reach a save with a sign-in that carries the one known district or none; both are compared here.

**R3 needs its rules live before its site.** The release tool does that: one release puts out the functions, then the rules, then the site. So R3 goes out as a full release, never the site alone. The undo is the usual one; the changed rule may stay.

**The first load.** Measured exactly (`npm run budget:exact`'s build, in bytes, gzip), on next main with the promoted rules (`3e95be0f4`), R3 against that base: sign-in 137,705 → 137,716 (+11); the student's Home 665,986 → 666,475 (+489); the teacher's Home 786,568 → 787,118 (+550). All three stay within the baseline. The first cut, on 19 December, measured the same step on that day's main as 690.5 → 691.1 KB and 802.7 → 803.3 KB.

**What came onto main after the cut (`d9b7ad8b57e4` to `7205e19b4`).** Every write in `src/` was listed again. No new create or whole save of a district's top-level record came in, so the 22 sites stand. Two whole saves are new or changed, and neither may carry a district: an emptied scratchpad page (`src/app/student/scratchpadControls.js`, a record under a roster row) and the class schedule (`src/app/teacher/controls/classSettingsControls.js`, a shared setting). The other new writes are `updateDoc` calls on one assignment's fields: they keep the district the record has. Next main (`54ecf00dc`, with the promoted rules in `3e95be0f4`) was read the same way, 27 December: its new writes are support records under a roster row, and the shared settings or a district's own copy of them, which are no record a browser labels.

**Box.**
- The switch line is box (a): the January order's step 2, on the owner's yes at release.
- The two comments that said the switch ships off are box (c), comments only.

**The undo** is a release with it off. Records that already carry `district` keep it, and the rules accept them either way. Off is still proven: in node nothing defines the constant, so every site reads off, and `browserCarriesDistrict.test.mjs` ("off, each site writes exactly today's record") still runs both ways.
