# Publishing the Path questions: the prompt for the owner's terminal

**Filled in on 30 December.** The owner's yes is Q695: to publish now, after R6 and before R5. It is ready to paste.

**This page is not a yes.** It publishes one release of My Math Path's own questions, `course-path-v2-65a44afd38ab611f`. The owner presses one button on the site. The terminal reads before and after, and adds the district's label to the one log record that the button leaves. Two typed yeses: one for the button, one for the label. No program is released. Not run by anybody yet.

## For the owner: what changes

- **A student** meets better questions in My Math Path and in new Live Challenge games: repaired wording, repaired answers and explanations, and 17 new questions for grades 6 to 8. Some questions that were marked wrongly are marked rightly from then on.
- **A student in the middle of a question** keeps that question as it was given, with its old answer. The next one is new.
- **A teacher** sees the same on the content coverage page: 1,178 questions instead of 1,161, if the version before 25 December is the one published now (step 2 says).
- **Nothing is marked again.** Answers, grades, mastery and assignments stay as they are, also where an old question was wrong. Lessons and assignments you made keep their own questions.
- Digital SAT, ACT, TSIA2 and ASVAB are not touched.

**What cannot be undone:** answers that students give after the button are marked by the new questions and stay so. The log line stays. The questions themselves can go back, but not by a button: see "The way back".

## What the integrator fills in

| | |
|---|---|
| The release | `course-path-v2-65a44afd38ab611f`, 1,178 questions: grade 6 241, grade 7 218, grade 8 234, Algebra I 245, Algebra II 240 |
| Where it is already | on the server and in the website since R2's release, and in every release after it. **It is not published by a release of the program:** that needs this button |
| When | between two releases, when the one before it says yes to all its points and the next has not begun. Never during a release |
| Does it need R6 or the rules' switch? | no. It uses its own four functions, and their program is the same from R3 to the second settings release |
| The owner's yes | `Q695` |
| The release before this one | R6, closed: its closing list 1 to 4 all yes at about 00:35Z on 30 December. The website and the functions both run `9c66336b559e` |
| The next one | the small set of pull request 1033, then R5. **Main may move while this page runs: that is no STOP.** The page works in the checkout as R6 left it, and never fetches or pulls |

What publishing would do, by the release that is live now (measured from the program's history):

| Published now | add | change | remove |
|---|---|---|---|
| `course-path-v2-6e3353892414f158` (23 December) | 17 | 57 | 0 |
| `course-path-v2-e247ee385ea8cd93` (23 December, before four more repairs) | 17 | 665 | 0 |
| `course-path-v2-ae29536d56d74986` (22 December) | 17 | 725 | 0 |
| any other | 17 or fewer | up to about 750 | **0** |

Tried on 30 December on R6's program files, on the test emulators, with the site's own publishing code and the real questions (as the button runs them, without the page and its sign-in): the release of 23 December published first, then this one. Step 2 gave 17 add, 57 change, 0 remove, and the button's code did just that, in about two seconds; a second press changed nothing. Step 5 read 1178 of 1178, and 1177 when one question was taken away. The log line had no label, the readiness report was NOT READY for it, and step 6 put that right. **Not tried:** the page on the site with a real sign-in, step 1, and anything against the real project.

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- **I press the button myself.** The terminal never publishes, and never calls the site's functions.
- On that page I press only what is written here. **Not** `Recompute from bank`, not the ASVAB or SAT/ACT/TSIA2 buttons, nothing under `Superseded`, `Fresh installation only`, `Secure Test questions` or `Import`.
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable.** Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force, no release of the program.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- The made-up class `R2 check` and its two students stay.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.

## 1. Look (reads only)

Ask me to confirm, and wait: R6 is closed, all its points yes; no release runs and none starts before step 6 is done; no class is running, and **no Live Challenge game is open.**

```
mkdir -m 700 ~/mathmaster-path-publish
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder. STOP if neither shows it. Write `~/mathmaster-path-publish/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-path-publish"
export CHECKOUT="$HOME/mathmaster-platform"
export RELEASE='course-path-v2-65a44afd38ab611f'
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-path-publish/names.sh &&`.** If it says STOP, stop. **This page changes nothing in the checkout: it stays where the last release left it.**

```
. ~/mathmaster-path-publish/names.sh && git status --porcelain --untracked-files=no ; git rev-parse HEAD
. ~/mathmaster-path-publish/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-path-publish/names.sh && grep -c "\"releaseId\": \"$RELEASE\"" functions-path-admin/release/coursePathReleaseV2.manifest.json
```

Expect: nothing from `status`; HEAD is `9c66336b559e…`, and Hosting and Functions both run it; `1`. STOP otherwise.

## 2. What is published now, and what the button would do (reads only)

The site has no dry run of its own. This is one: it compares the published list with the new one, the way the button does. Write `path-look.mjs` in the notes folder:

```
// READS ONLY. What Path release is live, and what publishing this checkout's release would write.
// Prints numbers and question ids' count only. With --all it reads every question's own mark too.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const { CHECKOUT, LIVE, NOTES } = process.env; const at = (p) => path.join(CHECKOUT, p); const req = createRequire(at('functions/index.js'));
const { openDatabase } = await import(pathToFileURL(at('scripts/lib/districtDataCli.mjs')));
const { diffPathRelease } = await import(pathToFileURL(at('functions/shared/pathReleasePlan.mjs')));
const store = req(at('functions-path-admin/lib/releaseStore.js'));
const m = JSON.parse(fs.readFileSync(at('functions-path-admin/release/coursePathReleaseV2.manifest.json'), 'utf8'));
const opened = await openDatabase(LIVE); const db = opened.db ?? opened;
const s = await store.readReleaseState(db); const job = await store.readJob(db, m.releaseId);
console.log('published now: ', s?.releaseId ?? 'none', '|', s?.status ?? '-', '|', s?.questionCount ?? '-', 'questions |', s?.activatedAt ? new Date(s.activatedAt).toISOString() : '-');
console.log('in this build: ', m.releaseId, '|', m.questionCount, 'questions');
console.log('somebody publishing now:', s?.leaseOperationId ? 'YES' : 'no', '| this release\'s job:', job?.phase ?? 'none');
const a = await store.readActiveReleaseIndex(db, { releaseId: s?.releaseId ?? null });
const d = diffPathRelease({ incoming: m.documents, active: a.entries });
console.log('publishing would:', d.counts.added, 'add,', d.counts.changed, 'change,', d.counts.unchanged, 'leave,', d.counts.removed, 'remove | courses:', d.affectedCourses.join(', ') || 'none', '| read from', a.source);
fs.writeFileSync(path.join(NOTES, `path-look-${Date.now()}.json`), JSON.stringify({ published: s?.releaseId ?? null, build: m.releaseId, counts: d.counts, removed: d.removed, added: d.added, changed: d.changed }, null, 1), { flag: 'wx' });
if (process.argv.includes('--all')) {
  const bank = await store.scanActiveCourseBank(db); const have = new Map(bank.map((e) => [e.id, e.contentHash]));
  console.log('stored questions of this release:', m.documents.filter((e) => have.get(e.id) === e.contentHash).length, 'of', m.questionCount, '| others in the same courses:', bank.length - m.documents.filter((e) => have.has(e.id)).length);
}
process.exit(0);
```

```
. ~/mathmaster-path-publish/names.sh && node "$NOTES/path-look.mjs" | tee "$NOTES/look-before.txt"
```

- `published now:` is an older release than `course-path-v2-65a44afd38ab611f`, `active`. **It names the same release already, and the last line says `0 add, 0 change`: nothing to do. STOP, that is the end of this page.**
- `somebody publishing now: no`; the job is `none`.
- The last line: **`0 remove`**, and add and change as in the table of `What the integrator fills in`. **STOP if it would remove anything, or if it adds more than 17.**
- `updating` in the place of `active`: an earlier publishing stopped half-way. STOP and show the integrator.

**The log before it:**

```
. ~/mathmaster-path-publish/names.sh && node scripts/backfill-district.mjs --count --project "$LIVE" --collection adminAuditLog --district "$DISTRICT" | tee "$NOTES/log-before.txt"
```

It must say `0 carry none, 0 carry another district`. STOP otherwise.

## 3. The page on the site, and my yes

I sign in as the main administrator **with my own mouse** and open Administration, then `Path content coverage`. The box `Course Path release` says **`Activation required`**. I open `Release details, for support`: `Deployed (certified)` and `This browser bundle` both name `course-path-v2-65a44afd38ab611f`, and `Active in production` names the one that step 2 printed.

**`Deployment mismatch`: STOP.** I load the page again once; if it stays, the integrator. Any other word: STOP.

Then wait until I type exactly:

`yes, publish the Path questions (Q695)`

## 4. The button (this changes what students get)

```
. ~/mathmaster-path-publish/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/publish-start.txt"
```

I press **`Publish certified course Path release`** once, and leave the page open. It goes through its steps by itself, in a minute or two. Expect the green box **`Release complete.`**, with the same numbers as step 2 (`superseded` is `remove`), and at the top `Production is current`.

- **It stops, or the page was closed:** nothing is lost. I open the page again. If it says `Resume release`, I press that, once. It goes on where it stopped.
- **A red box with `Recoverable.`** → `Resume release`, once. **A red box without it, or a second red box** → STOP, and show the integrator its words. Students keep the questions that were there; some may already be new ones.

## 5. The check after it

```
. ~/mathmaster-path-publish/names.sh && node "$NOTES/path-look.mjs" --all | tee "$NOTES/look-after.txt"
```

Expect: `published now:` names `course-path-v2-65a44afd38ab611f`, `active`, 1178 questions; the job `complete`; `0 add, 0 change, 1178 leave, 0 remove`; **`stored questions of this release: 1178 of 1178`**. STOP otherwise.

Then the made-up class: student one opens My Math Path and answers two questions; I start a Live Challenge with one round for `R2 check`, and a student answers it. Both must work and give feedback.

## 6. The label on the log line (this writes one record, on its own yes)

**Why:** the button writes one line in the administrator's log, and that line has no district on it. The next release counts every record without a label and would stop. This makes it right.

```
. ~/mathmaster-path-publish/names.sh && node scripts/backfill-district.mjs --count --project "$LIVE" --collection adminAuditLog --district "$DISTRICT" | tee "$NOTES/log-after.txt"
```

Expect `1 carry none, 0 carry another district`: publishing writes it once, at its end. **Any other number: STOP**, something else wrote there too. Then wait until I type exactly:

`yes, label the log line of the Path questions`

```
. ~/mathmaster-path-publish/names.sh && node scripts/backfill-district.mjs --execute --project "$LIVE" --confirm-project "$LIVE" --district "$DISTRICT" --collection adminAuditLog --operator "MY FULL NAME" --out "$NOTES/label-log" --browser-carries-district --i-understand-this-writes ; echo "exit $?"
. ~/mathmaster-path-publish/names.sh && node scripts/backfill-district.mjs --count --project "$LIVE" --collection adminAuditLog --district "$DISTRICT"
```

Expect exit 0, then `0 carry none, 0 carry another district`.

## The way back

There is no button for it. The old questions come back only by a release of the program that holds them, and then this button again: a pull request, its checks, a release, and its own yes, some hours in all. It would also bring back the wrong answers that this release repairs. So a single bad question is better mended by itself:

- **One question is wrong or broken:** tell the integrator its words. The next publishing holds the mend.
- The name of the release that was live before stands in `look-before.txt`: keep it.

## When may the next release start?

1. Step 5: all as written, and both tries in the made-up class were right.
2. Step 6: `0 carry none`.
3. The integrator has said that the next page is ready.

Report, then STOP:

```
Published before / now:                   Added, changed, left, removed:
Stored questions, of 1178:                My yeses, word for word, and their times:
The box's last words:                     The made-up class: Path / Live Challenge:
The log line, before / after the label:   Anything not as written:
```
