# The made-up demo district: its record, its people, and emptying it. The prompt for the owner's terminal

> **SKELETON, not a page to paste.** Written on 27 December from the last-three-switches lane's branch (`e2856d021b20`) and the demo lane's rehearsal (`4bcc1c7fb`, 13 of 13). Every `<…>` is a blank. A line that starts with **CHECK** is for the integrator or this lane and goes out before the owner sees the page. The lines that say STOP stay.

> **Tried on 27 December** on `e2856d021b20` (the lane's newer commit `6c9d74da79dd` has the same program files; only the readiness tool's line 6 and tests differ), on the test emulators with made-up records, with the two settings switches stood in as on, and with no wrong-guess record there (see the export's mend below): every command of parts one, two and four that is not `gcloud`, git or `--whats-live`, in this order, with 6 teachers, 6 classes and 60 students: record, fill, empty, a leftover lesson, empty again, open, fill again. The real district's records and sign-ins were the same, byte for byte, at the end. **Not tried:** the way back at the end of part one from its own two commands (the same tool ran in part four), `--resume`, the check that this computer has exactly the live code (the tools ask it only of the real project), Google's console, stored files, the release of the screens, and anything on the real project.

**This page is not a yes.** Everything it writes is made up: no real school, no real person, nothing copied from the real district. Each part has its own typed yes. Not run by anybody yet.

It comes after R7, after the small set for a second district, and after the second settings release with its last comparison (all below). `SCREENS_FOLLOW_DISTRICT` stays off until just before the first visitor (part three).

## For the owner: what changes

- **Part one** writes the record of a second, made-up district, `mathmaster-demo`. From then on the program knows two districts. Your teachers and students should notice nothing.
- **What goes wrong if something was missed:** a class, a student or a staff record of your district without its label works today and **stops working at the moment the demo's record is written.** That is why everything is counted again in the same half hour.
- **Part two** fills it: 6 made-up teachers, 6 classes, 60 made-up students, and the demo's own bells, marking periods and folders.
- **Part three** is what must be true before the first visitor.
- **Part four** empties it between two groups of visitors. That deletes, and cannot be taken back. It reaches the demo's records only.
- Your own administrator account cannot change anything in the demo, and does not see its classes, students or work. That was your decision. The administrators' log may show the lines this page's tools write, with made-up names.

## What the integrator fills in

| | |
|---|---|
| Live before it | `<LIVE_COMMIT>`, website and functions the same |
| **The two settings releases** | the first between R4 and the rules' switch (`SETTINGS-ONE-RELEASE-PROMPT.md`), the second after the small set (`SETTINGS-TWO-RELEASE-PROMPT.md`): `<SETTINGS2_COMMIT>`, live. **They come before the demo's record:** the copy tool refuses as soon as a second district has a record, even an ended one, and a record is never deleted. **From the demo's record on, even once it is ended, no release from before `<SETTINGS2_COMMIT>` goes back on:** the server would write the demo's settings over the real district's, and show it the real ones |
| The demo's changes on `main` | the export that knows a demo district, `--add`, and the demo's own settings: **CHECK** that all three are in `<LIVE_COMMIT>` (they are in `6c9d74da79dd`, the last-three-switches lane's end commit) |
| **The small set "before a second district"** | `<BEFORE_SECOND_COMMIT>`, live. The last-three-switches lane, seven patches on `e9cc70b5e780` up to `2e15628c9e26`, no switch, audit four: take. Its own release, after R7 and **before part one**, on its own page (`BEFORE-SECOND-DISTRICT-RELEASE-PROMPT.md`): with the demo's record there are two districts |
| **The mend of the export** | `<EXPORT_MEND_COMMIT>`. **Not on `main` yet (31 December).** It is the fourth cut in `slice-patches/export-complete-beside-a-wrong-guess/` on `claude/lane-ci-repair` (`11faabae9`): scripts and tests only. Step 10's first look is written for it. When somebody types a student ID that nobody has, the server counts the wrong guess in `authThrottle` without a district, on purpose. The export then calls itself `NOT COMPLETE` for the demo, and both deletions refuse. Found on 27 December with one such record; without it everything passes. **Parts one and two do not need the mend; no group is let in before it is live** (part four could not empty the demo) |
| The master account (your decision Q1, company-owned with a hardware key, before any second district) | **settled:** your yes of 28 December (Q646): it does not hold up the made-up demo school. **Any real second district still waits for it** |
| The yes numbers | record `<NUMBER_1>`, people `<NUMBER_2>`; each emptying gets its own yes on its day |

---

You are helping me, the owner of MathMaster, in my own terminal, on the LIVE project.

## Rules

- One step at a time. If anything is not as written here, STOP: run nothing more, show me what it said word for word, and wait. Do not repair, retry or work around it.
- Until I type the yes a step names, run only the steps before it. A yes covers that one thing, once.
- **The only district this page writes or deletes is `mathmaster-demo`.** If a command or a plan that writes, marks or deletes names `tx-desoto` as the one it changes: STOP.
- **Never set any `MATHMASTER_DEPLOY_ALLOW_…` variable**, not even when a tool or a report prints a command with one. Never set an emulator variable.
- No commit, no push, no edit of a tracked file, no force. No rollback without a new yes from me.
- **Never touch `~/mathmaster-purge-2` or `~/mathmaster-live-purge-20261226`**: no command in them, nothing moved, nothing read.
- Not in this prompt, each its own yes: every release, `SCREENS_FOLLOW_DISTRICT`, `refuseInactiveDistrict`, any other switch, any other district.
- The TEAMS rules stay: automatic sync OFF in the browser extension, and nobody presses Run now or a preview.
- Never print a student's or a teacher's name, an account's address or the project's id in a public place.
- My computer stays on, awake and online.
- The files with the demo's addresses and passwords stay in the notes folder or on paper, never in the repository or in a message.

# Part one: the record

## 1. Look (reads only)

Ask me to confirm, and wait: R7's page says yes to all its points; the second settings release's page says yes to all its points, and the last comparison said `Nothing differs`; no class is running; nobody merges to `main` or releases while this page runs.

```
mkdir -m 700 ~/mathmaster-demo-district
grep '^export PATH=' ~/mathmaster-next-release/names.sh ; ls ~/google-cloud-sdk/bin/gcloud
command -v node ; node --version
env | grep -E 'EMULATOR|MATHMASTER_|FIREBASE_'
```

Expect a path for `node`, Node 22, and **nothing** from `env`. **`gcloud` is not found by its name in a new terminal here:** the `grep` shows the line of the last release that names its folder, like `/home/…/google-cloud-sdk/bin`, and `ls` finds the program there. STOP if neither shows it. Write `~/mathmaster-demo-district/names.sh`; GCLOUD_DIR is that folder. Do not add a `umask`.

```
export PATH="GCLOUD_DIR:$PATH"
export NOTES="$HOME/mathmaster-demo-district"
export CHECKOUT="$HOME/mathmaster-platform"
export OLD='<R7_COMMIT>'
export NEW='<LIVE_COMMIT>'
export DEMO=mathmaster-demo
export DISTRICT=tx-desoto
cd "$CHECKOUT" || return 1
export LIVE="$(node -p 'JSON.parse(require("fs").readFileSync(".firebaserc", "utf8")).projects.default')"
[ "${#OLD}" = 40 ] && [ "${#NEW}" = 40 ] && [ -n "$LIVE" ] || { echo "STOP: a name is missing"; return 1; }
command -v gcloud > /dev/null || { echo "STOP: gcloud is not found"; return 1; }
[ -z "$(env | grep -E '^MATHMASTER_|EMULATOR|^FIREBASE_')" ] || { echo "STOP: a variable is set that must not be"; return 1; }
```

**Every command below starts with `. ~/mathmaster-demo-district/names.sh &&`.** If it says STOP, stop.


```
. ~/mathmaster-demo-district/names.sh && git status --porcelain && git fetch origin && git checkout "$NEW" && git rev-parse HEAD && echo "$NEW"
. ~/mathmaster-demo-district/names.sh && npm ci && npm ci --prefix functions && npm ci --prefix functions-path-admin
. ~/mathmaster-demo-district/names.sh && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-demo-district/names.sh && node --input-type=module -e "const {DISTRICT_TENANCY:t}=await import('./functions/shared/districtTenancy.mjs');for(const k of Object.keys(t).filter((k)=>typeof t[k]==='boolean'))console.log(k+'='+t[k])"
. ~/mathmaster-demo-district/names.sh && git grep -hE '^(export )?const (BROWSER_CARRIES_DISTRICT|QUERIES_ASK_BY_DISTRICT|OWN_SETTINGS|SCREENS_FOLLOW_DISTRICT) = ' -- src
```

Expect: nothing from `status`; twice the same commit; **Hosting and Functions both run that commit.** `refuseInactiveDistrict` is the only `false` of the first list. In the second: the first two `true`, `OWN_SETTINGS = 'readOwn'`, and `SCREENS_FOLLOW_DISTRICT` `false` or not there yet. **STOP on any difference.** Part two refuses unless this checkout is exactly what the live functions run.

## 2. The files (nothing of the project is read)

The demo needs an internet domain of its own with Google accounts on it, which no real teacher uses. I have it: I type it when asked. Write `files.sh` in the notes folder:

```
# bash files.sh   : asks for the demo's domain and writes the two private files.
cd "${NOTES:?}" || exit 1
[ ! -e profile.json ] && [ ! -e people.json ] || { echo "STOP: the files are there already"; exit 1; }
printf 'The demo domain (like demo.example.org): '; read -r D
node -e 'const fs=require("fs"),d=process.argv[1].trim().toLowerCase();if(!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(d)){console.log("STOP: not a domain");process.exit(1)}
const off=["gradebookSync","studentGradebookView","attendanceMirror","failureNotices","familyMessaging","disciplineTracker","lmsSync","aiAssist"];
const p={id:"mathmaster-demo",name:"MathMaster Demo District",shortName:"Demo District",state:"Texas",identity:{allowedEmailDomains:[d]},features:Object.fromEntries(off.map((n)=>[n,false])),demo:true};
const who=["one","two","three","four","five","six"].map((n)=>n+"@"+d);
const c=[["Demo Algebra I A","algebra1","standard"],["Demo Algebra I B","algebra1","standard"],["Demo Algebra I Honors","algebra1","honors"],["Demo Algebra II A","algebra2","standard"],["Demo Algebra II B","algebra2","standard"],["Demo Algebra II Honors","algebra2","honors"]];
const q={kind:"mathmaster-demo-people-input",district:"mathmaster-demo",teachers:who,classes:c.map(([name,course,courseLevel],i)=>({name,course,courseLevel,period:String(i+1),teacher:who[i],students:10}))};
for(const [n,v] of [["profile.json",p],["people.json",q]])fs.writeFileSync(n,JSON.stringify(v,null,2)+"\n",{mode:0o600});console.log("written: profile.json, people.json")' "$D"
```

```
. ~/mathmaster-demo-district/names.sh && bash "$NOTES/files.sh"
. ~/mathmaster-demo-district/names.sh && node scripts/write-district-record.mjs --profile "$NOTES/profile.json" --project "$LIVE" | tee "$NOTES/record-plan.txt"
```

Expect `written: profile.json, people.json`; then two documents under `districts/mathmaster-demo` with `"demo": true`, `"status": "active"`, my demo domain and every tool `false`, and `PLAN FINGERPRINT`. It also prints a `NOTE: a record written from a file is INERT for now … until … knownDistrictsFromRecords is on`: **it is on, so this record works at once.** STOP on `REFUSED`.

**If the domain is one that my real teachers use: STOP.**

## 3. Is everything ready? (reads only)

```
. ~/mathmaster-demo-district/names.sh && gcloud firestore indexes composite list --database='(default)' --project "$LIVE" --format=json > "$NOTES/indexes.json"
. ~/mathmaster-demo-district/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --indexes "$NOTES/indexes.json" --expect dualWriteDistrictSettings=true --expect readDistrictSettings=true --expect enforced=true --expect claimRequired=true --expect scopeJobWalks=true --expect knownDistrictsFromRecords=true --json > "$NOTES/ready.json" ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/ready.json","utf8"));const l3=r.lines.filter((l)=>l.number===3);console.log("line 3:",l3.length,"kinds,",l3.filter((l)=>l.status!=="ready").length,"not ready");for(const l of r.lines.filter((l)=>l.status==="not ready"||[1,2,4,6,7,9,11,12,13,19,20,21,22,23,24].includes(l.number)))console.log(l.number,l.status.toUpperCase(),l.topic,"|",l.why);console.log(r.checkedAt,r.ready?"READY":"NOT READY")'
```

| Line | Must read |
|---|---|
| 1, 6 (both), 7, 9, 11, 13, 20, 21, 23, 24 | READY. Line 7 with `enforced is true, expected true` |
| 2 | READY, `no other district has a record`. **Line 6 matters most today:** the tool that marks sign-ins also refuses once a second record exists |
| **3** | `0 not ready` |
| **4** | **READY**, every settings document `is there and equal to its source`. `differs` or `not copied`: STOP. The copy cannot be made after the demo's record |
| **12, 19, 22** | **READY, not NOTED.** They count students in no class, students whose record does not name their class's teacher, and lessons in no class. A number there means people or work that stop working today: STOP, the integrator |
| The last line | READY, exit 0 |

**STOP on anything else.** Any line that says NOT READY is printed too.

## 4. Count, and my yes (reads only)

The count is good for 30 minutes.

```
. ~/mathmaster-demo-district/names.sh && node scripts/backfill-district.mjs --count-all --project "$LIVE" --district "$DISTRICT" --out "$NOTES/count.json" > "$NOTES/count.txt" ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && grep -E ' records, [1-9][0-9]* without' "$NOTES/count.txt" ; tail -3 "$NOTES/count.txt"
```

Only `authThrottle` may have records without a label. **STOP on any other.**

I have ready: my own teacher window and a private window with made-up student one of `R2 check`, both signed in.

STOP here. PLAN is the code after `PLAN FINGERPRINT` in `record-plan.txt`. Tell me the time of the count. Wait until I type exactly:

`yes, write the made-up demo district's record (<NUMBER_1>)`

## 5. The record (this writes two documents)

```
. ~/mathmaster-demo-district/names.sh && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$NOTES/record-start.txt"
. ~/mathmaster-demo-district/names.sh && node scripts/write-district-record.mjs --profile "$NOTES/profile.json" --project "$LIVE" --confirm-project "$LIVE" --plan PLAN --completeness "$NOTES/count.json" --operator "MY FULL NAME" --out "$NOTES/record" --execute ; echo "exit $?"
```

Expect `"outcome": "written"`, a `Receipt:`, exit 0. **Keep the folder `record`.**

- `REFUSED.` → nothing was written. STOP. (`a report must be under 30 minutes old`: step 4 again, with another file name for the count and a new yes.)
- `WRITTEN.` with an error, or `NOT KNOWN` → STOP. Run nothing. Show me.

**Wait two minutes:** the servers keep the list of districts for one.

## 6. Does the real district still work? (at once)

**Every Google sign-in is a real click of my own mouse.** A click made by a script is blocked as a pop-up, and then nothing happens and nothing says why.

| | What I do | What I should see |
|---|---|---|
| 1 | I load my teacher window again | The same classes, lessons and students |
| 2 | I save a lesson for `R2 check` | Saved |
| 3 | Student one loads again and answers a question | Feedback |
| 4 | Student one signs out, and in by PIN; student two with Google; I with Google | Home, three times |
| 5 | I open the students' list and the bell schedule | As before |

```
. ~/mathmaster-demo-district/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --indexes "$NOTES/indexes.json" --expect dualWriteDistrictSettings=true --expect readDistrictSettings=true --expect enforced=true --expect claimRequired=true --expect scopeJobWalks=true --expect knownDistrictsFromRecords=true --json > "$NOTES/ready-after.json" ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && node -e 'const r=JSON.parse(require("fs").readFileSync(process.env.NOTES+"/ready-after.json","utf8"));const l3=r.lines.filter((l)=>l.number===3);console.log("line 3:",l3.length,"kinds,",l3.filter((l)=>l.status!=="ready").length,"not ready");for(const l of r.lines.filter((l)=>l.status==="not ready"||[1,2,4,6,7,9,11,12,13,19,20,21,22,23,24].includes(l.number)))console.log(l.number,l.status.toUpperCase(),l.topic,"|",l.why);console.log(r.checkedAt,r.ready?"READY":"NOT READY")'
. ~/mathmaster-demo-district/names.sh && cp ~/mathmaster-r2/night.sh "$NOTES/" ; bash "$NOTES/night.sh" "$LIVE" "$(cat "$NOTES/record-start.txt")"
```

The same as step 3, but line 2 now reads READY, `other record mathmaster-demo`, `valid, "active"`, and line 20 speaks of two active districts. The log shows no refusal.

**If anything is refused, empty or missing: the way back first, the cause later.** On my word `yes, end the demo now`:

```
. ~/mathmaster-demo-district/names.sh && node scripts/mark-district-ended.mjs --project "$LIVE" --district "$DEMO" --ended-at "$(date -u +%Y-%m-%d)" | tee "$NOTES/end-plan.txt"
. ~/mathmaster-demo-district/names.sh && node scripts/mark-district-ended.mjs --project "$LIVE" --district "$DEMO" --ended-at "$(date -u +%Y-%m-%d)" --execute --confirm-project "$LIVE" --plan END_PLAN --operator "MY FULL NAME" --out "$NOTES/ended-at-once" --i-understand-this-writes
```

END_PLAN is the code after `PLAN FINGERPRINT` in `end-plan.txt`. Two minutes later the program knows one active district again. The record itself stays, marked ended.

# Part two: its people

May follow on the same day, when part one's step 6 is right in all points and one hour has passed.

## 7. The six Google accounts (by hand)

On the demo's domain I make six accounts, `one@` to `six@`, each with its own new password. **I give no password to anybody yet.** No real teacher's account is one of them.

## 8. What would be written, and my yes (reads only)

```
. ~/mathmaster-demo-district/names.sh && git rev-parse HEAD && echo "$NEW" && git status --porcelain && node scripts/release-firebase.mjs --whats-live
. ~/mathmaster-demo-district/names.sh && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --indexes "$NOTES/indexes.json" --expect dualWriteDistrictSettings=true --expect readDistrictSettings=true --expect enforced=true --expect claimRequired=true --expect scopeJobWalks=true --expect knownDistrictsFromRecords=true --json > "$NOTES/ready-people.json" ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && node scripts/write-demo-people.mjs --input "$NOTES/people.json" --project "$LIVE" --confirm-project "$LIVE" --operator-email MY_EMAIL --readiness "$NOTES/ready-people.json" --out "$NOTES/people-plan" | tee "$NOTES/people-plan.txt"
```

Expect: the live commit is still this one; exit 0; `"teachers": 6`, `"classes": 6`, `"students": 60`, `"settings": 7`; a `PLAN FINGERPRINT`; `Dry run: nothing was written`. STOP on `REFUSED`; it names every reason at once. MY_EMAIL is my administrator's address; the log keeps it.

STOP here. The report is good for 30 minutes. PEOPLE_PLAN is the code after `PLAN FINGERPRINT`. Wait until I type exactly:

`yes, fill the demo with 66 made-up people (<NUMBER_2>)`

## 9. The people (this writes)

```
. ~/mathmaster-demo-district/names.sh && node scripts/write-demo-people.mjs --input "$NOTES/people.json" --project "$LIVE" --confirm-project "$LIVE" --operator-email MY_EMAIL --readiness "$NOTES/ready-people.json" --out "$NOTES/people" --execute --plan PEOPLE_PLAN --operator "MY FULL NAME" --confirm "WRITE 66 DEMO PEOPLE TO mathmaster-demo" ; echo "exit $?"
```

Expect `WRITTEN. Receipt and journal in …`, exit 0.

- `REFUSED` → nothing was written. STOP. (`this checkout must be what the deployed functions run`: somebody released, or a file lies here that does not belong; the integrator.)
- `STOPPED: …` or the terminal was cut off → on my word the same command once more with ` --resume` at the end. Nothing is written twice. A second stop: STOP.

Then I sign in as `one@` in a private window: a teacher's Home, the demo's six classes, **no name, class or lesson of my real district.** I set the bells by one minute, save, load again: it is there. In my own window my real bell schedule is as it was. I set the demo's back. **STOP if anything of the real district shows in the demo, or of the demo in the real district.**

# Part three: before the first visitor

No visitor gets a password before every line is yes:

1. **The demo's screens are released** (`SCREENS_FOLLOW_DISTRICT` on, `<SCREENS_COMMIT>`), on a page and a yes of their own. Before that the menus show tools that the demo does not have, and some open on a red message. **It must not go on earlier than needed, and not later than this.**
2. After that release I walked through the demo as `one@`: the menus name no TEAMS, Google Classroom, SchoolStatus or Discipline Tracker, and no red message shows.
3. The sample lessons are loaded, and I opened each once in **Review / Edit Setup**.
4. As a visitor would, I made one student's sign-in: **Setup, Accounts, Class join codes, Create code**; in another private window **I'm a student, First time here?**, the ID, the code, a new PIN.
5. The visitors' guide says: the demo is shared; never type a real student's name, ID or work; everything is deleted when the group's time ends; the MathMaster administrator cannot help inside the demo.
6. **The mend of the export is live** (`<EXPORT_MEND_COMMIT>`), so that the demo can be emptied afterwards.
7. The integrator says yes.

# Part four: emptying it between two groups (this deletes; there is no undo)

At most two groups a week. **Start at least two hours before the next group.** Each emptying is its own yes, on its day. Run step 1's `names.sh` line first. The checkout must again be exactly the live commit: if there was a release since, the integrator gives the new `<LIVE_COMMIT>` for `NEW`, and step 1's five commands run again. Then:

```
. ~/mathmaster-demo-district/names.sh && mkdir -m 700 "$NOTES/empty-$(date -u +%Y%m%d-%H%M)" && ls -d "$NOTES"/empty-* | tail -1 > "$NOTES/run.txt" ; cat "$NOTES/run.txt"
. ~/mathmaster-demo-district/names.sh && gcloud storage buckets list --project "$LIVE" --format="value(name)" | grep -xE "$LIVE\.(appspot\.com|firebasestorage\.app)" | tee "$NOTES/bucket.txt"
```

The second must show exactly one name. STOP on none or two.

## 10. End it, copy it, and look (this marks the demo ended)

I told the group that its time is over.

**First a copy, while the demo is still active** (reads only). Once it is ended, its people may no longer be able to sign in, and then a sign-in counter cannot be cleared:

```
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/export-district-data.mjs --district "$DEMO" --execute --project "$LIVE" --out "$RUN/look-before-end" --operator "MY FULL NAME" ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/verify-district-export.mjs "$RUN/look-before-end" ; echo "exit $?"
```

Expect `Complete`, then `Verified`, exit 0 twice.

- `Not this district's, and not against completeness: authThrottle: …` → right, nothing to do. Those are wrong guesses at IDs nobody has. They stay where they are.
- `THIS EXPORT IS NOT COMPLETE` with `authThrottle: … named for one of this district's own people` → do not end the demo yet. It gives a number and no names. A made-up student's counter goes when that student next signs in, or when a demo teacher resets that student's PIN (the student then chooses a new one). A Google account's counter goes when that account is linked to its student ID; a PIN reset does nothing for it. Then both commands once more, with `look-before-end-2` in the place of `look-before-end`: the folder must be new.
- `NOT COMPLETE` with anything else → STOP and tell the integrator.

**Go on only when it says `Complete`.** This copy is only a look: the deletion uses the one made after the end. Wait until I type exactly:

`yes, end the demo for this group and prepare its deletion`

```
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/mark-district-ended.mjs --project "$LIVE" --district "$DEMO" --ended-at "$(date -u +%Y-%m-%d)" | tee "$RUN/end-plan.txt"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/mark-district-ended.mjs --project "$LIVE" --district "$DEMO" --ended-at "$(date -u +%Y-%m-%d)" --execute --confirm-project "$LIVE" --plan END_PLAN --operator "MY FULL NAME" --out "$RUN/ended" --i-understand-this-writes ; echo "exit $?"
```

END_PLAN is the code after `PLAN FINGERPRINT`. The plan changes only `status` and `endedAt` of `mathmaster-demo`. **Keep the folder `ended`: opening the demo again needs it.** Wait two minutes. Then:

```
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/export-district-data.mjs --district "$DEMO" --execute --project "$LIVE" --out "$RUN/export" --operator "MY FULL NAME" ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/verify-district-export.mjs "$RUN/export" ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/purge-district-data.mjs --district "$DEMO" --export "$RUN/export" --project "$LIVE" | tee "$RUN/data-plan.txt"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/purge-district-accounts.mjs --district "$DEMO" --export "$RUN/export" --execute --project "$LIVE" --bucket "$(cat "$NOTES/bucket.txt")" --i-understand-this-deletes --delete-sign-in-accounts-and-files --operator "MY FULL NAME" --out "$RUN/accounts" | tee "$RUN/accounts-plan.txt"
```

Expect: the export `Complete`, then `Verified`, exit 0 twice; the third says what would be deleted and gives no reason to refuse; the fourth, although it says `--execute`, **writes a list and stops**: how many sign-in accounts and files, and a code. **STOP if:** a plan names another district; more than 60 students or 6 teachers (and those added with `--add`) would lose their sign-in; `unlabelled` is not 0; anything says `REFUSED`, `WOULD REFUSE` or `NOT COMPLETE`. With `NOT COMPLETE` and `authThrottle`: a counter came in after the first look, or the mend is missing. The integrator says which; delete nothing. `NOT COMPLETE` with another collection: records there have no district, most likely the real district's. STOP; the integrator says whose they are, and they are labelled on a yes of their own, as on R4's page. Then a new export into another folder. The demo stays ended meanwhile, and nobody can use it.

STOP here. Show me the numbers. Wait until I type exactly:

`yes, delete the demo's <records> records, <accounts> sign-ins and <files> files. I know it cannot be taken back`

## 11. Delete

```
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/purge-district-data.mjs --district "$DEMO" --export "$RUN/export" --project "$LIVE" --execute --i-understand-this-deletes --operator "MY FULL NAME" --out "$RUN/data" ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/purge-district-accounts.mjs --district "$DEMO" --export "$RUN/export" --execute --project "$LIVE" --bucket "$(cat "$NOTES/bucket.txt")" --i-understand-this-deletes --delete-sign-in-accounts-and-files --operator "MY FULL NAME" --out "$RUN/accounts" --plan ACCOUNTS_PLAN ; echo "exit $?"
```

ACCOUNTS_PLAN is the code the list gave. Expect the numbers of my yes, exit 0 twice.

- The first refuses because the database holds something else than the copy → somebody saved in between. Nothing was deleted. Make a new export into `"$RUN/export-b"`, verify it, both plans again from it, and a new yes.
- Cut off part-way → on my word the same command with ` --resume`. Otherwise STOP.

## 12. New passwords, by hand (your decision Q617: one set of six accounts)

**Only after step 11 has finished.** In the demo domain's Google console I change the password of **all six** accounts and sign each one out there. I write the six new ones down on paper. Then I say so, and:

```
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && date -u +%Y-%m-%dT%H:%M:%SZ | tee "$RUN/passwords-changed.txt"
```

**Never fill the demo while an old password still works:** its holder would be let in beside the next group.

## 13. One whole hour later: once more

A browser that was left open can still read and save until its sign-in runs out, up to one hour. So wait until one hour after `passwords-changed.txt`. The first command counts it:

```
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node -e 'const m=Math.floor((Date.now()-Date.parse(require("fs").readFileSync(process.argv[1],"utf8").trim()))/6e4);console.log(m,m>=60?"minutes: go on":"minutes: STOP, wait")' "$RUN/passwords-changed.txt"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/export-district-data.mjs --district "$DEMO" --execute --project "$LIVE" --out "$RUN/export-2" --operator "MY FULL NAME" ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/verify-district-export.mjs "$RUN/export-2" ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/purge-district-data.mjs --district "$DEMO" --export "$RUN/export-2" --project "$LIVE" | tee "$RUN/data-plan-2.txt"
```

Show me the number: usually 0, or a few saved in that hour. **STOP if it is more than 20.** Then wait until I type `yes, delete these <number> too` (also when it is 0), and:

```
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/purge-district-data.mjs --district "$DEMO" --export "$RUN/export-2" --project "$LIVE" --execute --i-understand-this-deletes --operator "MY FULL NAME" --out "$RUN/data-2" ; echo "exit $?"
```

The demo is now empty: its record, marked ended, and nothing else. **If no group follows, stop here.** It may stay like this.

## 14. Open it and fill it again (its own yes)

Wait until I type exactly: `yes, open the demo again and fill it with 66 made-up people`

```
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/mark-district-ended.mjs --undo --receipt "$RUN/ended/district-end-receipt.json" --project "$LIVE" --district "$DEMO" | tee "$RUN/open-plan.txt"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/mark-district-ended.mjs --undo --receipt "$RUN/ended/district-end-receipt.json" --project "$LIVE" --district "$DEMO" --execute --confirm-project "$LIVE" --plan OPEN_PLAN --operator "MY FULL NAME" --out "$RUN/opened" --i-understand-this-writes ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/district-readiness.mjs --project "$LIVE" --district "$DISTRICT" --indexes "$NOTES/indexes.json" --expect dualWriteDistrictSettings=true --expect readDistrictSettings=true --expect enforced=true --expect claimRequired=true --expect scopeJobWalks=true --expect knownDistrictsFromRecords=true --json > "$RUN/ready.json" ; echo "exit $?"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/write-demo-people.mjs --input "$NOTES/people.json" --project "$LIVE" --confirm-project "$LIVE" --operator-email MY_EMAIL --readiness "$RUN/ready.json" --out "$RUN/people-plan" | tee "$RUN/people-plan.txt"
. ~/mathmaster-demo-district/names.sh && RUN="$(cat "$NOTES/run.txt")" && node scripts/write-demo-people.mjs --input "$NOTES/people.json" --project "$LIVE" --confirm-project "$LIVE" --operator-email MY_EMAIL --readiness "$RUN/ready.json" --out "$RUN/people" --execute --plan PEOPLE_PLAN --operator "MY FULL NAME" --confirm "WRITE 66 DEMO PEOPLE TO mathmaster-demo" ; echo "exit $?"
```

The codes and the words are as in steps 8 to 10. Then the sample lessons again, points 2 to 4 of part three, and only then the six new passwords to the next group.

**If the district's own readiness is NOT READY here:** STOP. The demo is open and empty, which harms nobody. The integrator says what the line means.

## When may the next step start?

After part one, and after part two, show me the list, each with yes or no:

1. Step 6 is right in all five rows, and the report after it is READY.
2. The log of at least one hour after `record-start.txt` shows no refusal and no error with words.
3. Nobody in the real district reported something refused or missing.
4. After part two: `one@` sees only the demo, and my own window only the real district.
5. The integrator says what comes next: part two, or the release of the demo's screens.

The first night, the next morning: the log once more with `record-start.txt`. The nightly jobs then ran for two districts for the first time.

Report, then STOP:

```
Commit live, switches as printed:         Report before / after (READY, time):
Count: time, without a label:             Record written: time, receipt folder:
My yeses, word for word, and their times: Step 6, rows 1 to 5:
People: teachers, classes, students:      The hour's log: refused / 403 / errors:
Emptied: records, sign-ins, files:        Passwords changed at, second purge at:
When may the next start, 1 to 5:          Report files' names:
```
