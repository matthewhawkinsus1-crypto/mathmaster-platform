# Slice N: why each box

Slice N (the browser carries its district, and its role-wide lists ask by district; January steps 2 and 5), cut for `main` on top of slice M. Its hunks under `src/` and the box of each. The boxes and their wording were taken by key from the spine's records, where the switches lane gave them. Two hunks in `src/app/teacher/workspaceAssignmentActions.js` have no spine record of their own: on the spine they sit inside decision 74's rewrite of the same lines (slice V), so here they are boxed in the same words as their neighbours.

The two switches, both off as shipped, in `src/platform/district/browserCarriesDistrict.js`: `BROWSER_CARRIES_DISTRICT` (the browser's 22 creates and whole saves) and `QUERIES_ASK_BY_DISTRICT` (its seven role-wide lists). The build turns each into a constant (`vite.config.js`, `define`), so with both off every site builds to `main`'s code. What holds it:
- `tests/platform/browserCarriesDistrict.test.mjs`: "the switch is off as shipped, the build defines its constant from it, and in node it reads off"; "off, each site writes exactly today's record"; the 22 sites, each in one of its two forms; nothing else in `src/` asks the switch;
- `tests/platform/queriesAskByDistrict.test.mjs`: each of the seven sites, off, is today's query;
- the first load, measured with `npm run budget:exact` against the base: the same first-load files with the same raw sizes (the slice's status file has the figures);
- `tests/rules/browserCarriesDistrictRules.test.mjs` and `tests/rules/queriesAskByDistrict.test.mjs`: what the draft rules do with each write and list when the switch is on.

Boxes: (b) 44, (c) 1. None (a), none (d), none (e).

## For the owner, in plain words: what the switches do once they are on

Nothing here happens while the switches are off, as shipped.

- **A sign-in whose token carries no district.** With the lists' switch on, such a person's lists ask exactly as they do today, with no district. Once the two-district rules are enforced, the rules refuse that kind of list, so that person's sign-in fails as a whole: the screen does not load. It fails closed, never open: no one ever sees another district's records this way. Before enforcement nothing changes for them.
- **Writes made in the first moment after sign-in.** Five of the 22 writes are made at once rather than from a step that can wait (presence, the walkthrough's sync and end in `App.jsx`, the spotlight frame, the teacher's topic style). The walkthrough's end was made to wait for the token anyway. The other four do not wait: one made before the signed-in person's token has been read carries no district, and each is written again soon afterwards. The table below says what happens to each.
- **A new short wait.** With the writes' switch on, retiring an out-of-date walkthrough session (`src/app/teacher/teacherPreviewNavigation.js`, line 127) first waits for the token to be read, before the teacher's fresh start. Reading the token is local, so the wait is short. With the switch off there is no wait.
- **A session left while it waited.** With the lists' switch on, sign-in's lists wait for the token; if the person signs out or switches account during that wait, nothing more is sent for the old session (`if (cancelled) return`, `src/App.jsx`).

## Before the first token is read

The window is only between a sign-in (or a change of user) and the reading of that user's token, which is local and short. A refreshed token is not a window: the same user's district is carried until the new token is read. Before the rules are enforced, a write without the district is accepted as today; under enforcement it is refused. (From the switches lane's notes on the spine, decided by the lead on 2026-12-13.)

| Write | What happens to one sent too early | Retried? |
| --- | --- | --- |
| presence (`App.jsx`, heartbeat) | Refused under enforcement. The failure is swallowed ("a missed heartbeat self-heals on the next one"). | **Yes:** the heartbeat repeats every 20 s (`HEARTBEAT_INTERVAL_MS`), and the next beat carries it. |
| walkthrough sync (`App.jsx`) | Refused under enforcement and logged ("Could not synchronize Walkthrough"). | **Not by itself.** It is rewritten on the next change of the live session. |
| walkthrough end (`App.jsx`) | It waits for the token first, so it is not sent too early. | (It is one-shot, so it was made to wait.) |
| spotlight frame (`useStudentSpotlight.js`) | Refused under enforcement. The student sees "Presentation connection interrupted…". | **Yes:** frames repeat as the student works. |
| teacherPreferences (`teacherTopicStyle.js`) | Refused under enforcement. On the sync path: "Not saved this time; the next sync tries again". On the chooser: returns false, and the browser's own copy stands. | **On the next sync** (opening the Classroom screen). It is a click, in practice long after sign-in. |

## `src/App.jsx`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+3509,6` | `02857a7cc5dda07d` | b | the end of a walkthrough waits for the token, then adds `district` from the caller's own token claim (none on the token: no field), only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build inlines it to today's write, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+1942` | `3594c3ab38fde126` | b | a role-wide list asks where('district', '==', the caller's own token claim) (none on the token: today's query), only with QUERIES_ASK_BY_DISTRICT on (off as shipped: the build folds it to today's query, first-load bytes unchanged); queriesAskByDistrict.test.mjs and tests/rules/queriesAskByDistrict.test.mjs | `queriesAskByDistrict.test.mjs` |
| `+2699` | `46a49b774033d6f5` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+3296` | `4a2f8bdb1b9054ce` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+1982` | `5ead98e14307ed2b` | b | a role-wide list asks where('district', '==', the caller's own token claim) (none on the token: today's query), only with QUERIES_ASK_BY_DISTRICT on (off as shipped: the build folds it to today's query, first-load bytes unchanged); queriesAskByDistrict.test.mjs and tests/rules/queriesAskByDistrict.test.mjs | `queriesAskByDistrict.test.mjs` |
| `+2247,8` | `1baaed60821e70fa` | b | the sign-in path waits once for the token to be read before any list it sends, only with QUERIES_ASK_BY_DISTRICT on (off as shipped: the build folds it to today's query, first-load bytes unchanged); queriesAskByDistrict.test.mjs and tests/rules/queriesAskByDistrict.test.mjs A session left while it waits sends nothing (if (cancelled) return, inside the same switch: off, it folds away with the wait). | `queriesAskByDistrict.test.mjs` |
| `+3507` | `a10df9bba29480fa` | b | the end of a walkthrough waits for the token, then adds `district` from the caller's own token claim (none on the token: no field), only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build inlines it to today's write, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+2252` | `a43c5583967f24c6` | b | a role-wide list asks where('district', '==', the caller's own token claim) (none on the token: today's query), only with QUERIES_ASK_BY_DISTRICT on (off as shipped: the build folds it to today's query, first-load bytes unchanged); queriesAskByDistrict.test.mjs and tests/rules/queriesAskByDistrict.test.mjs | `queriesAskByDistrict.test.mjs` |
| `+1821,3` | `dc3ad168f1818446` | b | a role-wide list asks where('district', '==', the caller's own token claim) (none on the token: today's query), only with QUERIES_ASK_BY_DISTRICT on (off as shipped: the build folds it to today's query, first-load bytes unchanged); queriesAskByDistrict.test.mjs and tests/rules/queriesAskByDistrict.test.mjs | `queriesAskByDistrict.test.mjs` |

## `src/app/shell/useAssignmentListeners.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+13` | `d8699c4eab4d2e43` | b | a role-wide list asks where('district', '==', the caller's own token claim) (none on the token: today's query), only with QUERIES_ASK_BY_DISTRICT on (off as shipped: the build folds it to today's query, first-load bytes unchanged); queriesAskByDistrict.test.mjs and tests/rules/queriesAskByDistrict.test.mjs | `queriesAskByDistrict.test.mjs` |
| `+66,2` | `d95315abbb4475c0` | b | a role-wide list asks where('district', '==', the caller's own token claim) (none on the token: today's query), only with QUERIES_ASK_BY_DISTRICT on (off as shipped: the build folds it to today's query, first-load bytes unchanged); queriesAskByDistrict.test.mjs and tests/rules/queriesAskByDistrict.test.mjs | `queriesAskByDistrict.test.mjs` |

## `src/app/student/studentOutbox.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+133` | `bb055179861e4af6` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+100` | `d622a2a4f5e8a85b` | b | the write waits for the caller's token to be read only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/app/student/useStudentSpotlight.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+55` | `3b839c2f1eafc26c` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/app/teacher/teacherPreviewNavigation.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+127,2` | `cba5fb71353fd3fa` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/app/teacher/workspaceAssignmentActions.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+597` | `0bc73b6ed5f9ab93` | b | the write waits for the caller's token to be read only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+1243` | `0bc73b6ed5f9ab93#2` | b | Duplicate: the write waits for the caller's token to be read only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+600` | `1a0935a29f06674d` | b | publish: the assignment's create adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+608` | `9a1001c641961521` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+1264` | `e5a50eae3cf05b58` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+1236,3` | `fb15e9ef3a5c22c2` | c | comment only: Duplicate's drop of the source's `district` is on main since #784 (5e38fb903); what is left beyond main is the comment's wording, which also names the browser-carried district set a few lines below (its own hunk, boxed b). No code in this hunk | `comment only` |

## `src/components/teacher/LiveClassMonitor.jsx`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+730` | `4d6ebc34bdd2698b` | b | the write waits for the caller's token to be read only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+740` | `64a92c5129366ad2` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/firebase.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+20,11` | `9c0d7be5ec697b98` | b | the role-wide lists' switch QUERIES_ASK_BY_DISTRICT (off as shipped) and its helper db.callerDistrictWhere(), wired onto db only while a district switch is on (off: nothing runs and nothing is imported; first-load bytes unchanged); queriesAskByDistrict.test.mjs | `queriesAskByDistrict.test.mjs` |
| `+8,2` | `c1f33e891e7bc9a0` | b | the role-wide lists' switch QUERIES_ASK_BY_DISTRICT (off as shipped) and its helper db.callerDistrictWhere(), wired onto db only while a district switch is on (off: nothing runs and nothing is imported; first-load bytes unchanged); queriesAskByDistrict.test.mjs | `queriesAskByDistrict.test.mjs` |
| `+11` | `dbd65184a8018033` | b | import used only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/platform/assignments/studentAssignmentScope.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+57,13` | `93848767be1df44d` | b | a role-wide list asks where('district', '==', the caller's own token claim) (none on the token: today's query), only with QUERIES_ASK_BY_DISTRICT on (off as shipped: the build folds it to today's query, first-load bytes unchanged); queriesAskByDistrict.test.mjs and tests/rules/queriesAskByDistrict.test.mjs | `queriesAskByDistrict.test.mjs` |

## `src/platform/classroom/teacherTopicStyle.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+47` | `f69e324b4191337b` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/platform/district/browserCarriesDistrict.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+1,125 (added)` | `0ea2bf06af06f336` | b | the role-wide lists' switch QUERIES_ASK_BY_DISTRICT (off as shipped) and its helper db.callerDistrictWhere(), wired onto db only while a district switch is on (off: nothing runs and nothing is imported; first-load bytes unchanged); queriesAskByDistrict.test.mjs | `queriesAskByDistrict.test.mjs` |

## `src/platform/path/pathStore.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+424,2` | `b88abb53170f09c2` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/platform/persistence/workspaceDraftStore.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+64` | `32ed2562a333fa3b` | b | the write waits for the caller's token to be read only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+29` | `584c9f6e74d6aba6` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+43` | `c661c58d8ba31064` | b | the held-draft transaction waits for the caller's token to be read only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/platform/preflight/assignmentQuestionReviewStore.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+63,2` | `f03561435e781ef4` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/platform/preflight/incompleteAssignmentDraftStore.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+78,2` | `f9bc2f23963fbfd6` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/platform/preflight/teacherReviewScreenshotStore.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+36,2` | `8f532cf344f91d49` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/platform/recovery/recoveryAnswerDraftStore.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+40` | `32937ca3a89f9a46` | b | the held-draft transaction waits for the caller's token to be read only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+49` | `75d7d00ed79bdad9` | b | the write waits for the caller's token to be read only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+26` | `8f5bf266ebfbdc9d` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/platform/supports/askTeacherStore.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+80,2` | `36f270832dcfc73d` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+99,2` | `ebf7bd8fd7834e6d` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/platform/teacher/parentContactStore.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+26,2` | `ed2daca15efed350` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |
| `+43,2` | `ed2daca15efed350#2` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/platform/teacher/studentSupportStore.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+111,2` | `c61bb7d85de36c2a` | b | the create or whole save adds `district` from the caller's own token claim (none on the token: no field) only with BROWSER_CARRIES_DISTRICT on (off as shipped: the build folds it to today's code, first-load bytes unchanged); browserCarriesDistrict.test.mjs | `browserCarriesDistrict.test.mjs` |

## `src/platform/teacher/teacherClassControls.js`

| at | key | box | why | held by |
|---|---|---|---|---|
| `+122,7` | `bad99453d8af0dfb` | b | a role-wide list asks where('district', '==', the caller's own token claim) (none on the token: today's query), only with QUERIES_ASK_BY_DISTRICT on (off as shipped: the build folds it to today's query, first-load bytes unchanged); queriesAskByDistrict.test.mjs and tests/rules/queriesAskByDistrict.test.mjs | `queriesAskByDistrict.test.mjs` |
