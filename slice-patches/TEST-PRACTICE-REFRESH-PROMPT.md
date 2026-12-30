# The two test-practice buttons (ASVAB, and SAT / ACT / TSIA2): the prompt for the owner's terminal

**It is not ready to paste.** Each button waits for the owner's own yes and number: `<NUMBER_SAT>` and `<NUMBER_ASVAB>`. **The ASVAB button also waits for a mend: two ASVAB questions are wrong in the program itself**, see below. The SAT / ACT / TSIA2 button does not.

**This page is not a yes.** The owner presses the buttons on the site. The terminal only reads, before and after, and writes nothing. No program is released. The two buttons may be pressed on different days: then the page is used twice. Not run by anybody yet.

## For the owner: what changes

- **A student** who practises for a test in My Math Path, or meets test practice in a new Live Challenge game, gets the newest questions. SAT, ACT and TSIA2: mostly better hints, and some repaired wording and explanations. ASVAB: repaired wording, answers' choices and explanations, 54 tables that were missing, and two questions that marked a wrong choice right.
- **A student in the middle of a question** keeps it as it was given. The practice goes on, and the next question is new.
- **For some seconds while a button works**, no student can start or go on to a new test-practice question, in any of the four tests: `practice is being updated`. A question already open can be finished. **If the button stops half-way, that stays so until it is pressed again.** So: no class running.
- **The timed simulations** (SAT, ACT, TSIA2, CAT-ASVAB) do not wait for these buttons. They take their questions from the program itself and have had the newest since the last release.
- **A teacher** sees no new number: the counts stay 1,176 for ASVAB and 1,000 for the other three.
- **Nothing is marked again.** Answers, grades, mastery, assignments and lessons stay. My Math Path's course questions are not touched.

**What cannot be undone:** answers that students give after the button are marked by the new questions and stay so, and two log lines for each press stay. Back to the old questions: see "The way back".

## The two ASVAB questions that are wrong (M90 and M91)

They were found on 22 December and are on main today. **The button does not mend them: it would write the same wrong ones again.**

| | What the student reads | Marked right today | Really right |
|---|---|---|---|
| **M90** (6.2D) | "Which of these negative values is the least?", for example with −424/5 and −85 | −424/5, which is −84.8 | **−85** |
| **M91** (8.8C) | "Solve 2x + 28 = 4(x − 1)" | 14 | **16, which is not among the four choices** |

M90 marks the wrong choice in every version that a student can get. M91 does too, and its right number is hardly ever among the choices (2 of 300 versions tried). A student meets them in ASVAB practice, and in the CAT-ASVAB simulation, where there is one try. The mend is a change of the program. It is ready and audited, and is to go out with R7. **From that release on the simulation is right; the practice is right only after the ASVAB button.**

**The same set brings back 54 tables.** Those ASVAB questions speak of a table that the student is not shown today. Two more are mended with them: in one (7.10C) a second choice also fitted the equation and was marked wrong, so its words change from "was cut by" to "was raised by"; in the other (A.3F) the right choice was always in the middle of the table.

## What the integrator fills in

| | |
|---|---|
| When | between two releases, when the one before says yes to all its points and the next has not begun. Never during a release. Not while the course questions are being published |
| Does it need R6 or the rules' switch? | no |
| The mend of M90 and M91 is in the program that runs | `69f365799b5a62b3e82e8e063197869fed484847` |
| The yes for SAT / ACT / TSIA2 | `<NUMBER_SAT>` |
| The yes for ASVAB | `<NUMBER_ASVAB>` |

What each would change, by the age of what is stored now (measured from the program's history; nothing is ever added or removed):

| | stored since before 23 December | stored on 23 December, first set | stored since 25 December |
|---|---|---|---|
| ASVAB, 1,176, with the mends | 488 to 493 | 62 | 61 |
| Digital SAT, 664 | about 601 | 556 | 0 |
| ACT, 136 | 136 | 128 | 0 |
| TSIA2, 200 | 60 to 70 | 39 | 0 |

The ASVAB row is measured with the mend, because its button waits for it.

Tried on 30 December on R6's program files, on the test emulators, with the buttons' own server code, a made-up administrator and the real questions: older questions stored first, then each button. The reading said 451 / 601 / 136 / 60 change, and 0 after each button; each took about four seconds, about one of them with practice held. A second press changed nothing. A press that had stopped half-way: the other button was refused, the same button put it right. The log lines had their district, and the readiness report stayed READY. **Not tried:** the page on the site with a real sign-in, step 1, and anything against the real project. The two wrong questions were shown wrong with the server's own marking, on the same files. **With the ASVAB mend in the files, tried again the same day:** 488 change for ASVAB, 0 after its button, all 1,176 accepted.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- **I press the button myself.** The terminal never does it, and never calls the site's functions.
- On that page I press only the button that the step names. **Not** `Publish certified course Path release` (it has its own page), not `Recompute from bank`, nothing under `Older way`, `Fresh installation only`, `Secure Test questions` or `Import`.
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable.** Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force, no release of the program.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- The made-up class `R2 check` and its two students stay.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.

## 1. Look (reads only)

Ask me to confirm, and wait: the release before this says yes to all its points; no release runs and none starts before this page is done; **no class is running, no Live Challenge game is open**; and which button I have said yes to.

```
mkdir -m 700 ~/mathmaster-prep-refresh
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder. STOP if neither shows it. **The second time this page is used, the folder is there already: leave out `mkdir`, and use its `names.sh` as it is.** The first time, write `~/mathmaster-prep-refresh/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-prep-refresh"
export CHECKOUT="$HOME/mathmaster-platform"
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-prep-refresh/names.sh &&`.** If it says STOP, stop. **This page changes nothing in the checkout: it stays where the last release left it.**

```
. ~/mathmaster-prep-refresh/names.sh && git status --porcelain --untracked-files=no ; git rev-parse HEAD
. ~/mathmaster-prep-refresh/names.sh && node scripts/release-firebase.mjs --whats-live
```

Expect: nothing from `status`; Hosting and Functions both run the commit of HEAD. STOP otherwise. **For the ASVAB button also**, with the commit of the table above (STOP if it says no):

```
. ~/mathmaster-prep-refresh/names.sh && git merge-base --is-ancestor 69f365799b5a62b3e82e8e063197869fed484847 HEAD && echo "the mend is in" || echo "no"
```

## 2. What is stored now, and what each button would do (reads only)

The buttons have no dry run. This is one. Write `prep-look.mjs` in the notes folder:

```
// READS ONLY. What the two test-practice buttons would write: every stored question against this checkout's.
// Prints numbers only. The names of the questions go to the notes folder.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual as same } from 'node:util';
const { CHECKOUT, LIVE, NOTES } = process.env; const at = (p) => path.join(CHECKOUT, p); const req = createRequire(at('functions/index.js'));
const { openDatabase } = await import(pathToFileURL(at('scripts/lib/districtDataCli.mjs')));
const { compilePathRecordForStorage: compiled } = req(at('functions/lib/pathFirestoreShape.js'));
const opened = await openDatabase(LIVE); const db = opened.db ?? opened;
const bank = new Map((await db.collection('pathQuestionBank').get()).docs.map((d) => [d.id, d.data()]));
const m = (await db.doc('pathContentReleases/current').get()).data(); const t = (await db.doc('pathBankReleases/tsia2').get()).data();
console.log('questions taken out by hand:', [...bank.values()].filter((q) => q.withdrawnAt).length);
const RUNTIME = 'path-bank-2026-08-30-r13-asvab-challenge'; const out = {};
console.log('state:', m?.status ?? 'none', '| last button:', m?.updateOperation ?? '-', '| active:', JSON.stringify(m?.activeReleases ?? {}), '| TSIA2 mark:', t?.release ?? 'none');
for (const [name, extra] of [['asvab', { ccmrContentRelease: RUNTIME }], ['digitalSAT', {}], ['act', {}], ['tsia2', {}]]) {
  const file = JSON.parse(fs.readFileSync(at(`functions/seeds/pathQuestionBank/${name}_pathQuestionBank_seed.json`), 'utf8'));
  const items = Array.isArray(file) ? file : (file.documents || file.items || file.questions); const ids = new Set(items.map((q) => q.id));
  const r = { questions: items.length, add: [], change: [], leave: 0, remove: [], strangers: [] };
  for (const item of items) {
    const { document } = compiled({ ...item, builtInPathSeed: 'mathmaster-built-in-path-bank', builtInPathSeedRelease: RUNTIME, ...extra, active: item.active !== false });
    const have = bank.get(item.id); if (!have) { r.add.push(item.id); continue; }
    const { seededAt: _a, seededBy: _b, id: _c, ...stored } = have; const { id: _d, ...wanted } = document;
    if (same(stored, JSON.parse(JSON.stringify(wanted)))) r.leave += 1; else r.change.push(item.id);
  }
  for (const [id, q] of bank) if (q.assessmentContext?.framework === name && !ids.has(id)) (q.builtInPathSeed === 'mathmaster-built-in-path-bank' || q.seedMetadata?.source === 'MathMaster curated starter coverage' ? r.remove : r.strangers).push(id);
  console.log(`${name}:`, r.questions, 'questions |', r.add.length, 'add,', r.change.length, 'change,', r.leave, 'leave,', r.remove.length, 'remove |', r.strangers.length, 'of another origin'); out[name] = r;
}
fs.writeFileSync(path.join(NOTES, `prep-look-${Date.now()}.json`), JSON.stringify(out, null, 1), { flag: 'wx' });
process.exit(0);
```

```
. ~/mathmaster-prep-refresh/names.sh && node "$NOTES/prep-look.mjs" | tee "$NOTES/look-before.txt"
```

- `questions taken out by hand: 0`. **Any other number: STOP.** A button would put such a question back in front of students.
- `state: active`, with all four tests in `active`, and `TSIA2 mark: tsia2-v2.1-authentic-language`. **`updating`: STOP**, an earlier press stopped half-way and test practice is held now; show the integrator at once. `none`, a test missing, or another TSIA2 mark: STOP too, the button would then also end practices that are open.
- For the test of my button: **`0 add`, `0 remove`, `0 of another origin`**, and a change that the table above allows. STOP otherwise. **`0 change` for it: nothing to do; do not press it.**

**The log before it:**

```
. ~/mathmaster-prep-refresh/names.sh && node scripts/backfill-district.mjs --count --project "$LIVE" --collection adminAuditLog --district "$DISTRICT" | tee "$NOTES/log-before.txt"
```

It must say `0 carry none, 0 carry another district`. STOP otherwise.

I sign in as the main administrator **with my own mouse** and open Administration, then `Path content coverage`, and find `Activate built-in Path content`. Then do step 3, or step 4, or one after the other: **never both at once.**

## 3. SAT / ACT / TSIA2 (this changes what students get)

Wait until I type exactly:

`yes, refresh SAT, ACT and TSIA2 (<NUMBER_SAT>)`

I press **`Refresh SAT / ACT / TSIA2 release`** once and leave the page open until it is done, a minute at most. Expect `Validated / stored: 1000`, `Superseded built-in documents removed: 0`, and `Import complete.` Then step 5.

## 4. ASVAB (this changes what students get)

Not before step 1 has said `the mend is in`. Wait until I type exactly:

`yes, refresh ASVAB (<NUMBER_ASVAB>)`

I press **`Refresh ASVAB release`** once and leave the page open. Expect `Validated / stored: 1176`, `Superseded built-in documents removed: 0`, and `Import complete.` Then step 5.

**If a button does not end like that:**

- `Nothing was written.` → nothing has changed for a student. STOP, and show the integrator what is under `Why the package was rejected`.
- Any other error, or the page was closed: run step 2's reading. `state: active` and `0 change` for my test: it is done. **`state: updating`: practice for all four tests is held.** I press **the same button** once more, on the same yes; the other one would be refused. If it stops again: STOP, and the integrator at once.

## 5. The check after each button (reads only)

```
. ~/mathmaster-prep-refresh/names.sh && node "$NOTES/prep-look.mjs" | tee -a "$NOTES/look-after.txt"
. ~/mathmaster-prep-refresh/names.sh && node scripts/backfill-district.mjs --count --project "$LIVE" --collection adminAuditLog --district "$DISTRICT" | tee -a "$NOTES/log-after.txt"
```

Expect: `state: active`; `0 add, 0 change, 0 remove` for the tests of that button, and the other lines as before; the log has 2 records more, with `0 carry none, 0 carry another district`. STOP otherwise.

Then the made-up class: student one opens My Math Path, chooses one of the tests of that button if one is offered, and answers one question. It must work and give feedback. If no test is offered to that student, say so in the report; that is not a STOP.

## The way back

There is no button for it. The old questions come back only by a release of the program that holds them, and then the same button again, on its own yes: some hours in all. It would bring the old mistakes back too. One wrong question is better mended by itself: tell the integrator its words.

## When may the next release start?

1. Step 5: all as written, after every button that was pressed.
2. The integrator has said that the next page is ready.

Report, then STOP:

```
Which button(s), and when:                My yeses, word for word:
State before / after:                     Change before / after, by test:
The site's last words:                    The made-up class:
The log, before / after:                  Anything not as written:
```
