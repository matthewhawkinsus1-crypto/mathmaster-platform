# Patch C of the AI lesson import: `storage.rules`, a deploy-target change for the owner to see first

**Date:** 2026-12-19. **What it is:** one file, `storage.rules`, and one line in `firebase.json` (`"storage": { "rules": "storage.rules" }`). **It changes nothing until the owner deploys it.** Nothing in this patch is deployed, and nothing was read from the real project.

## The line that matters

**The switch `aiLessonImport` must not go on in any district until this is deployed.** A teacher's uploaded lesson is kept in Cloud Storage under `lessonImports/{district}/{import id}/lesson.pdf`. This repository holds no Storage rules for the real project, so who may read that object from a browser depends on whatever rules the bucket has today, which nobody here has seen. With these rules, no browser may.

## What the rules say

Every path in the bucket: no read, no write, no list, no delete, for every browser, signed in or not, any role, any district. MathMaster's own code is not affected: the server uses the Admin SDK (rules do not govern it) and the signed upload URL that `startLessonImport` hands out (a signed URL is not governed by rules either; it allows one PUT of one object, of type `application/pdf`, up to 10 MB, for 10 minutes).

## What deploying it does, and the one thing to check first

`firebase deploy --only storage` **replaces the bucket's current rules** with these. If anything outside this repository relied on a browser being allowed into the bucket (a link, a tool, another app sharing the project), it would stop working. Inside this repository nothing does: no page of the app uses the browser's Storage SDK (`tests/platform/storageRulesFile.test.mjs` holds that), and the Classroom lesson-notes PDF (`storeLessonNotesPdf`) is written by the server. **Before deploying, look at the bucket's current rules in the Firebase console** (Storage, Rules) and say whether anything is expected to use them. I did not read production.

## How it is held

- `tests/integration/storageRules` (Storage emulator, `npm run test:storage-rules:emulator`, in CI): seven kinds of caller (signed out, a student, a teacher of that district, a teacher of another district, an administrator, the platform administrator, a district administrator) each try to read, get metadata, write, delete and list a lesson import's file and other paths, after the server has put the file there; every one is refused, and the file is still there. Changing the rule to let a signed-in person in, or anyone read, turns it red (6 and 7 tests).
- `tests/platform/storageRulesFile.test.mjs` (in the whole suite): the file has one match and one permission, `if false`; `firebase.json` deploys it; the comment and this page say what they must.

## The operator note (also in `docs/plans/2026-12-19-lesson-import-first-slice.md` once that page and this one are both on `main`)

1. The owner deploys `storage.rules` (`firebase deploy --only storage`) after looking at the current rules.
2. Only then: write the district's profile with `features.aiLessonImport: true`.
3. To pause AI everywhere, at any time: `platformSettings/aiKillSwitch` `allowed: false`.
