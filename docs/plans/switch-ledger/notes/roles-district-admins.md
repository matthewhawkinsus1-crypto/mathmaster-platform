# Roles and district administrators: why each hunk has its box

Lane `claude/lane-roles-district-admins`. Plan: `docs/plans/2026-12-17-district-admin-build-plan.md`; work list: `docs/plans/2026-12-17-district-admin-option-a-work-list.md`.

## A1 (step 1): the platform's list, the predicates and the two role labels

- **The switch:** `ROLE_SWITCHES.issueRoleClaims`, off as shipped, in the new server-only module `functions/shared/platformRoles.mjs`. Nothing in `src/` imports it (`platformRoles.test.mjs`, last test), so it adds nothing to the first load.
- **(b), behind the switch:**
  - the module itself;
  - `signInClaims` applying the role labels;
  - a platform administrator's claims getting no district;
  - `resolveSignedInRole`'s platform branch and its label re-check;
  - `refuseInactiveSignIn` skipping a platform administrator's claims, and its loader.

  Off, `signInClaims` returns the very object it was given. `resolveSignedInRole` reads nothing new and writes exactly what it wrote: `platformRoles.test.mjs` ("resolveSignedInRole off"), and `districtSignInClaims.test.mjs` ("off, as shipped: every sign-in path writes exactly the claims it wrote before"). `PLATFORM_ADMIN_EMAILS` is empty as shipped, so even with the switch on no account is a platform administrator until the owner's account is added (step 4).
- **(c), no behaviour change:** the lazy `platformRoles()` loader in `functionsCommon.js`, its export and its import in `accountsFunctions.js`. It is a dynamic import of a pure module, as `classModel()` is.
- **The audit's take (row `e2128ea72`), applied in the re-cut on `a35d81551`:**
  - `districtAdmin` is given only when the staff record names its own district, a non-empty text. A record naming none would otherwise be read as the current district's, a guess.
  - The skip in `refuseInactiveSignIn` is gated on the switch.
  - The import test also forbids `src/` from importing `districtTenancy.mjs`.
- **The one test assertion changed:** `districtSignInClaims.test.mjs` ("every caller hands assignClaims the account's own record, or clears the account"). It counts 11 claim-writing calls (was 10), with one named exception: `assignClaims(uid, roles.platformAdminClaims(), null)` in `accountsFunctions.js`. Its claims are exactly `{ platformAdmin: true }`, which `signInClaims` hands back with no district. That is the behaviour the assertion protects (no call gives an account the current district without its record), and it holds. Mutation-checked: see the lane's status file.

## A2a (step 2, part A): the three gates, the no-district set, the platform's own log and stamp

- **The switch:** `ROLE_SWITCHES.districtAdminGates`, off as shipped (`platformRoles.mjs`).
- **It stays off until each of the eleven district callables refuses another district's record.** Today none does: `listAdminAuditLog` reads the whole log, and `setStudentAccountStatus` takes any student id (the audit, row `aef00da43`). A test holds this: `callableIsolationCoverage.test.mjs` ("the district administrators' gates stay off ...") fails if the switch is on while any of the eleven lacks a district administrator's refused row in the callable isolation table. Today it reports all eleven.
- **It also stays off until `platformAuditLog` has a reader.** On, the platform's five logged actions go to `platformAuditLog`, which nothing reads yet, so today's administrator would stop seeing them on the audit screen. The reader comes in slice A3 (the browser's administrator screens), with a rules draft letting the platform's administrator read that collection. It needs no new server function.
- **(c), no behaviour change:**
  - the 34 gate swaps, each callable to its named list's gate;
  - the import lists;
  - the five platform callables' audit writes, now through `writePlatformAudit`;
  - the five platform record stamps, now through `platformRecordStampFor`;
  - `platformAuditLog` registered as a platform collection.

  With the switch off:
  - each gate is `requireRootAdmin` exactly. `districtAdminGates.test.mjs` ("off: ...") runs every kind of caller through all three, inside the request wrapper, and requires today's decision and message;
  - `writePlatformAudit` is `writeAdminAudit`;
  - `platformRecordStampFor` is `districtStampFor`.

  `rolePolicy.test.mjs` holds that each callable awaits its own list's gate.
- **(b), behind the switch:**
  - the gates' new branches, the platform log writer and the platform stamp;
  - the module's lists.

  None is reached while the switch is off.
- **The test assertions changed:**
  - Nine text pins of `requireRootAdmin(request)` now name the callable's own gate: `adminAuthority`, `assignmentIntegratedAiWiring`, `disciplineCallables`, `pathCoverageArchitectureV2`, `phase8DemoAdminPractice` (through `gateFor`), `preproductionReset` (2), `studentAccountMerge` and `teamsNoticeCallables`. Each protects "this callable is the administrator's alone, gated before anything", which holds: off, the gate is `requireRootAdmin` exactly.
  - The stamping test's import pattern, and the stamp-stripping helper (`functionsBackendSource.mjs`), recognise the platform stamp as stamp wiring. It is the same capability, asking for no district.
  - The harness takes the three gates and `currentDistrictRequest`.
