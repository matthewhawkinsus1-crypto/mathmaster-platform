# R3: the browser carries its district

R3 is the third of the seven switch-on changes (R1 to R7). It is stacked on R2. The lead ordered "Cut R2, R3 and R4" on 2026-12-19. Cutting R3 is not a yes to merge or release it.

**The owner's yes.** R3 is step 2 of the January order and step 20 of the owner's steps page (`docs/plans/2026-12-17-owner-steps-to-two-districts.md`, on the rehearsal lane): the owner says yes at its release. It has no G number, and the yes is not given yet. R3 is held until it is.

**What changes.** `BROWSER_CARRIES_DISTRICT` in `src/platform/district/browserCarriesDistrict.js` ships on. The production build (`vite.config.js`) turns it into the constant `globalThis.__BROWSER_CARRIES_DISTRICT__`. Each of the browser's 22 creates and whole saves, into 17 collections, then adds `district` from the signed-in person's own token, and only when the token carries one. Writes that run in an async function wait for the token to be read first. Five synchronous writes do not wait (the module's header names them).

**Who sees it.** Nobody. The rules in force today accept these records with and without `district` (`tests/rules/browserCarriesDistrictRules.test.mjs`, "under the rules in force today"). Nothing refuses a record without it until the rules check districts.

**The first load.** Measured with `npm run budget:exact`, switch on against switch off: the sign-in page is unchanged (133.7 KB gzip); the student's first load is 690.5 → 691.1 KB and the teacher's 802.7 → 803.3 KB, both within the baseline.

**Box.**
- The switch line is box (a): the January order's step 2, on the owner's yes at release.
- The two comments that said the switch ships off are box (c), comments only.

**The undo** is a release with it off. Records that already carry `district` keep it, and the rules accept them either way. Off is still proven: in node nothing defines the constant, so every site reads off, and `browserCarriesDistrict.test.mjs` ("off, each site writes exactly today's record") still runs both ways.
