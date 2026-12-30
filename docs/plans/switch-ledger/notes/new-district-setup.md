# Setting up a new district on screen: why each hunk has its box

Lane `claude/lane-new-district-setup`. Design: `docs/plans/2026-12-29-new-district-setup.md`.

## Part 1: the district administrator's two tabs (`DISTRICT_ADMIN_SCREENS`, off)

- **What it is:** the screens patch of `claude/lane-roles-district-admins` (S, audited 19 December), brought to `9c9f13f819e7`. The owner approved the screens on 18 December.
- **Left out of it:** the screen for the company's own account. What that account may see is the owner's open question (Q684's entry).
- **One change of behaviour from S:** the page shown is decided by `canAdminister`, as the workspace decides, not by the label `isRootAdmin`. Today's administrator is never shown the district's page, whatever labels their sign-in carries.
- **No "Permanently delete" on this screen.** The page approved in December shows it; the owner left it off at launch on 29 December 2026 (design, question 5; lanes lead's board, 20:59 UTC).
- **Every hunk is box (b).** Off, each folds to today's code. A build with the switch off has the same content, file by file, as the base's.
- **Tests whose pins moved with the code,** each asserting the same thing of the new text: `appShellSplit`, `firstLoadTeacherHome`, `firstLoadTeacherHeadroom`, `firstLoadTeacherWorkspace`, `phase8DemoAdminPractice`, `teacherLargeTextAndTargets`, `teacherMainLandmark` (four mains, not three), `districtSettings` (`claims.district\b`), `studentAccountMergeUiWiring`, `teacherHomeStudentIdentity`, `teacherIdentityArchitecture` (three Sign-in Access screens), `adminTabList`.
- **No server function, rule, index or callable input.**

## Part 2: adding the first teachers, classes and students (`DISTRICT_SETUP_SCREENS`, off)

- **What it is:** today's three forms offered to a district administrator, "Set up your district" above them, and Home's words for an administrator with no class. Design, sections 3.1 to 3.3.
- **It stands on part 1.** The build stops if this switch is on and `DISTRICT_ADMIN_SCREENS` is off.
- **Every hunk is box (b).** Off, each folds to the code before it: a property read through `arguments[0]`, never a new name among a component's own, because an unused default stays in the build.
- **Each new module has one importer,** or it would be a file of its own in every build.
- **The server refuses the three additions today.** The forms call the callables they always called, with the same input. The browser check's answers are stand-ins (`fakeDistrictSetup.js`).
- **Audit one's two mends (29 December).** A: on both tabs, with either switch, nothing is called empty until it was read: the list, the counts, "no students / teachers / classes yet", the audit log. B: with this switch on, a student is moved to a class and never out of every class.
- **On `c7d76ab2144f` (29 December).** The base's own lines stand in `SignInAccess.jsx` and `ClassesAdmin.jsx`. A district administrator is offered none of its new parts that belong to today's administrator or to a teacher: the "Maintenance" box, "More…", the set-up codes' switch, and the sheet of set-up codes, as with the class codes. "New set-up code" on one student's row is "Reset PIN" under its new name and stays.
