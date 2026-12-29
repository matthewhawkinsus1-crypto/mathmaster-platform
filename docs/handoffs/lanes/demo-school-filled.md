# Lane: the made-up school filled (track 1b, Q691)

Branch `claude/lane-demo-school-filled`. Base `c7d76ab2144fbb693adca84636d7f500e1953a82` (tree `eb25ffd68496`). Newest first.

## 29 December 2026: the claim. Nothing is edited until the lanes lead answers "claimed"

**Where demo data lives today: two places.**

| | The made-up school | Demo Experience (in the app) |
| --- | --- | --- |
| Data | `demoDistrict.js`, `demoDistrictSeed.js`, `demoDistrictLessons.mjs`, `demoSchool*.js`, `demoOwnLessons.js` in `tests/browser/teacherWorkflow/`, on `claude/lane-demo-school-administrator` only | `src/demo/demoExperienceData.js`, `src/demo/demoAssignmentBank.json`, on the base |
| Size | 13 classes, 240 students, 17 lessons, about 10 weeks | 4 classes of 5, 2, 1 and 1; 14 lessons |
| Loaded | Its own page; never in the app's build | With the Demo Experience screen, not on a first load |

**Measured on the made-up school, 20 January 2027 as "today":** class middles 52% to 94%; not started 4% to 27%; class sizes 4 to 30; best class (Honors) has a student at 100%. No Test, no Live Challenge, no support log for the district's classes, no pacing of its own.

**It does not apply to this base as it is:** four files meet (`fakeAuth.js`, `fakeFirestore.js`, `fixture.js`, `vite.config.mjs`), each side adding lines. And the harness labels its records with the current district; the demo page must carry the demo district's own label.

**The school to build** (change from today in the last column)

| Class | Students | Middle | Change |
| --- | --- | --- | --- |
| Quillfen, Algebra II, Period 3 (meeting now) | 28 to 30 | about 74% | Test given, Live Challenge played, supports used |
| Quillfen, Algebra I, Period 1 | 12, then about 20 | about 80% | more students; the script's own students kept |
| Quillfen, Algebra I, Period 5 | 18 | about 75% | a Live Challenge |
| Quillfen, Algebra II Lab, Period 7 | 4, then about 10 | about 58% | more students, raised a little |
| The nine other classes | 17 to 22 | 65% to 88% | a Test each course; the Honors class eased below 90% |

Over all: eight weeks of lessons; about one in six strong, two in three middling, one in six struggling; 5% to 20% of work missing by class; two students who need attention, with a reason a teacher can see; no class at 100%.

**Not known yet:** whether Analytics, Demand & Complexity and CCMR Readiness fill on this base (they were empty on the school's old base). Checked first after the claim.

## Polish notes

| where | what a visitor sees | embarrassing in a demo | who sees it | file and line | made-up data used |
| --- | --- | --- | --- | --- | --- |
