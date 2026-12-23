# A student's first load: the exam list leaves it

Every hunk is (c). Nothing here is behind a switch, and nothing on a screen changes.

- **`src/platform/ccmr/frameworkLabels.js`**: the four exam names' keys are
  written out, where they were read from `examDomainRegistry.js`, which brought
  every exam's domains to Home. The names are the same object as before, and
  `firstLoadFrameworkLabels.test.mjs` holds the keys to the registry's.
- **`src/App.jsx`, `src/components/student/StudentAssignmentResult.jsx`**: the
  result page works out the skill "Practice this skill" opens, where App did
  and handed it over. Same rule (`assignmentPathLaunch.js`), same assignment,
  question and section; the button is there for the same assignments. Its code
  now comes with the result page, which Home fetches while the browser is idle.
