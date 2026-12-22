# Monitoring for a one-person company: ten alerts (proposal)

**Status: PROPOSED. Nothing here is set up.** Every step needs the owner's Google Cloud console. None was done, and no filter below was run against a real log. The reasons are in `docs/handoffs/lanes/review-operations.md`.

**Where an alert goes:** one notification channel with the owner's email **and** phone (SMS or the Cloud console app). An alert that only reaches email is read after first period.

**Where to click:** Monitoring → Alerting (channels, metric alerts), Monitoring → Uptime checks, Logging → Logs Explorer → "Create log alert" (paste the filter, send a test match before trusting it).

**About the filters.** Function logs are under `resource.type="cloud_run_revision"`; the service name is the function's name in lower case. For an ERROR, the logger puts the words from the code at the start of `jsonPayload.message`, followed by a stack, so the filters use `:` (contains). Set each log alert to notify at most once an hour.

## The alerts

| # | Alert | Keys on | First thing to do |
|---|---|---|---|
| 1 | The site is down | Uptime check, every 5 min, `GET https://mathmaster-aleks.web.app/mathmaster-build.json`, expect 200 containing `gitSha` | Open the site in a private window; if it broke after a release, roll Hosting back |
| 2 | The server does not answer | Uptime check, `POST https://us-central1-mathmaster-aleks.cloudfunctions.net/platformBuildInfo`, body `{"data":{}}`, `Content-Type: application/json`, expect 200 containing `gitSha` (try it once by hand first) | `node scripts/release-firebase.mjs --whats-live` |
| 3 | A function was killed (memory or time) | `resource.type="cloud_run_revision" AND (textPayload:"Memory limit of" OR textPayload:"request has been terminated because it has reached the maximum request timeout")`. These are Google's own lines, not the code's | If the service is a grade trigger, run Reconcile on the affected assignments |
| 4 | A scheduled job failed | `resource.type="cloud_scheduler_job" AND severity>=ERROR` (every job that throws) **or** `jsonPayload.message:"Weekly Path grade publishing failed for one class"` (which does not throw) | Read the job's log. Monday: publish the closed week from the class's Weekly Path panel |
| 5 | The scheduler has stopped | Metric absence: `run.googleapis.com/request_count`, service `drainclassroompushqueue`, none for 10 minutes | Cloud Scheduler: is the job enabled? |
| 6 | Grades are not reaching Classroom | Log-based counter over `jsonPayload.message:"Grade passback failed for student" OR jsonPayload.message:"Section grade passback failed"`; alert above 20 in 15 minutes | Classroom Manager → grade monitor; read the row's error |
| 7 | A teacher's Google connection is dead | `jsonPayload.error="invalid_grant"` | Ask that teacher to reconnect Google Classroom, then Retry all failed |
| 8 | A missing index or an exhausted quota | `resource.type="cloud_run_revision" AND ("requires an index" OR "RESOURCE_EXHAUSTED")`. Firestore's and Google's words | Index: the error carries the link that builds it. Quota: see which API |
| 9 | Deadline work is being left behind | `jsonPayload.message:"Could not finalize a response checkpoint" OR jsonPayload.message:"checkpoint scan stopped at its limit" OR jsonPayload.message:"were not checkpointed"` | Find the checkpoint or assignment id in the entry |
| 10 | People are getting errors | Log-based counter over `resource.type="cloud_run_revision" AND severity>=ERROR AND jsonPayload.message:"Unhandled error"` (firebase-functions' line for a callable that threw); alert above 10 in 10 minutes | Logs Explorer, group by service name |

## Limits of this set

- **Alert 4 and the lost reason.** Until finding 4 of the review is fixed, several of these lines do not say why. The alert still fires.
- **Alert 7 sees only calls that log the `error` field** (the two passback lines). The weekly job's line loses it (finding 4).
- **Alert 8 misses** an index or quota error that the code catches and logs under a `message` key, for the same reason. Fixing finding 4 makes it complete.
- **A grade dropped with no log line** (finding 6) is seen only through alert 3, when the drop was a kill.
- **Browser-side failures** are not covered. Turning crash counting on (Administration → Classes → Platform health) gives counts to look at, not an alert.

## Alongside, not alerts

A budget alert on the Google Cloud billing account (console, five minutes), and the daily database backup schedule (point-in-time recovery is recorded as already on; finding 2).
