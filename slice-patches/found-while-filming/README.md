# Three mends from the filming

Made on `claude/lane-after-release-set` at 7e54fc738. Apply in order with `git apply --index`. The tree after all three is `cc5f61b05d665ce6e2c016b973ce19d6338579a3`. The files are separate, so any one can also go alone.

**03 was cut again after audit six** (first cut `e49ab5b6f9d4`, tree `ea25b0dd345e`; 01 and 02 are unchanged). See "What the audit found" below.

**For the launch trial use `03-after-33`** in place of 03. 01 and 02 are already in that trial, as 31 and 32. It was cut on tip d84b42b9a with 02 to 32 and then number 33, THE-LAST-PLACES-FOLLOW-THE-DISTRICT (`13cdbc315c31`): tree `79959a0c3973` before, `d7f7d834e4a6` after. 33 already mends a student's closed assignment and the count of missing work, in the same words as mine. Those two are left out here, so no sentence is changed twice. The rest is as in 03. **Audit six: TAKE** on both; use one or the other, never both. It replaces `03-joined-on-the-launch-trial` (`c2102fa2ab15`). Checked on it: 1,415 tests in the suites that read its files, the ledger, lint and the writing standard. The full platform suite on tree d7f7d834e4a6: 25,693 passed, 0 failed, 2 skipped by the suite itself.

| Patch | Mends | A real user sees |
| --- | --- | --- |
| 01-regression-calculator-y-column | Math Tools Lab, Regression Calculator: the y column was out of sight and the graph lost its right side | Yes, a teacher in the Lab: the graph above, the whole table below. Lessons are unchanged |
| 02-support-status-label | Support profile: "End supports from this date" fell below its circle | Yes: the two stay on one line |
| 03-words-the-district-does-not-have | The last words about Google Classroom and TEAMS, for a district without them | No: behind `SCREENS_FOLLOW_DISTRICT`, off. No new switch |

sha256:

```
3368213ac924bf213ac579040765fe90bae62dab53cb7778e7211f156370cf5e  01-regression-calculator-y-column.patch
0811aa1ef24cde545a81de26dd38e8cdd539debf74c55e5e883ea6131a7df672  02-support-status-label.patch
f3a88a63214a2fda7cbd35184862f86dd2cf663cecf24b233de6d1bb7fe6f964  03-after-33.patch
3bdfcf905546a1d166f308591fab10963d2d04015f2060639be9afc252b2987e  03-words-the-district-does-not-have.patch
```

## Why the words were on screen in the first place

The Secure Exams, assignment review and My Rewards words were already mended behind the switch. They were seen because the switch is off. Patch 03 is what a full sweep still found: a student's missing-work line (Home and Grades), deleting a student's account, joining two accounts, the Recovery report, the notes request a teacher copies for an outside AI, a student's closed assignment, and the list of refused Late Passes.

There is no districtTools.js on this line. The question is asked with `lacksClassroom` and `lacksGradebook` (`src/platform/rewards/practicePassWords.js`), as the first sweep does.

Left alone, and why: the sign-in page (nobody has signed in yet, so the district is not known); the authoring rules in the other requests to an AI; the production reset page, which only MathMaster's own administrator opens.

## What the audit found

- **A student's closed assignment** ended "or your Google Classroom score", in two sentences. Mended. My search had listed it and I passed over it, and the browser walk had not opened a closed assignment. Every line that names either tool has been listed and read again since.
- **The notes request** still named Google Classroom once, in the authoring rules at its end. Mended.
- **The list of refused Late Passes** named TEAMS when it could not be read. Mended.

## Checked

- Each new test failed first, for the right reason, and passes now.
- `npm run test:platform` on the final tree cc5f61b05d66: exit 0, 25,566 passed, 0 failed, 2 skipped by the suite itself. `tests/tools`, first cut: 2165 of 2165. Lint and the writing standard: clean.
- Bytes, both builds stamped alike: six built files differ, all loaded on demand (CombineAccountsDialog.js +33, SupportProfileEditor.js +36, LessonPreflightModal.js +16, StudentAssignmentResult.js -21, MathToolsLab.css +474, RegressionCalculator.css +53, before gzip). Every other file is the same once name fingerprints are set aside, so no first load gains anything.
- In a browser: the calculator at 1536, 1366 and 1000 wide, the label at 1366 and 390. The made-up school was also opened as a district with every optional tool off and searched for these words: the older teacher view, the newer teacher view and a student's pages.
- Ledger: `node scripts/switch-ledger.mjs --base 9c9f13f81` exits 0.

Not run: the rules suites and the browser walks. Nothing here touches the rules or the server.
