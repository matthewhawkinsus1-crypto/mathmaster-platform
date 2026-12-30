# Three mends from the filming

Made on `claude/lane-after-release-set` at 7e54fc738. Apply in order with `git apply --index`. The tree after all three is `ea25b0dd345e4ff3263c3ca1ee0ff97ca5c4c590`. The files are separate, so any one can also go alone.

| Patch | Mends | A real user sees |
| --- | --- | --- |
| 01-regression-calculator-y-column | Math Tools Lab, Regression Calculator: the y column was out of sight and the graph lost its right side | Yes, a teacher in the Lab: the graph above, the whole table below. Lessons are unchanged |
| 02-support-status-label | Support profile: "End supports from this date" fell below its circle | Yes: the two stay on one line |
| 03-words-the-district-does-not-have | The last words about Google Classroom and TEAMS, for a district without them | No: behind `SCREENS_FOLLOW_DISTRICT`, off. No new switch |

sha256:

```
3368213ac924bf213ac579040765fe90bae62dab53cb7778e7211f156370cf5e  01-regression-calculator-y-column.patch
0811aa1ef24cde545a81de26dd38e8cdd539debf74c55e5e883ea6131a7df672  02-support-status-label.patch
e49ab5b6f9d4c26970864969fa3e129696a70e848a49f7c5a97d8ea83ec65713  03-words-the-district-does-not-have.patch
```

## Why the words were on screen in the first place

The Secure Exams, assignment review and My Rewards words were already mended behind the switch. They were seen because the switch is off. Patch 03 is what a full sweep still found: a student's missing-work line (Home and Grades), deleting a student's account, joining two accounts, the Recovery report, and the notes request a teacher copies for an outside AI.

There is no districtTools.js on this line. The question is asked with `lacksClassroom` and `lacksGradebook` (`src/platform/rewards/practicePassWords.js`), as the first sweep does.

Left alone, and why: the sign-in page (nobody has signed in yet, so the district is not known); the authoring rules sent to an AI; the production reset page, which only MathMaster's own administrator opens.

## Checked

- Each new test failed first, for the right reason, and passes now.
- `npm run test:platform`: exit 0, 25562 tests passed. The ledger, writing and three mended suites were run again on the final tree. `tests/tools`: 2165 of 2165. Lint and the writing standard: clean.
- Bytes, both builds stamped alike: four built files differ, all loaded on demand (CombineAccountsDialog.js +33, SupportProfileEditor.js +36, MathToolsLab.css +474, RegressionCalculator.css +53, before gzip). Every other file is the same once name fingerprints are set aside, so no first load gains anything.
- In a browser: the calculator at 1536, 1366 and 1000 wide, the label at 1366 and 390. The made-up school was also opened as a district with every optional tool off and searched for these words: the older teacher view, the newer teacher view and a student's pages.
- Ledger: each of these changes has a box. The line itself already had 4 hunks without a box and 8 stale entries, in districtTenancy.mjs, browserCarriesDistrict.js and ownSettingsSwitch.js. They were not touched.

Not run: the rules suites and the browser walks. Nothing here touches the rules or the server.
