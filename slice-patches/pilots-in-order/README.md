# The eight pilot patches, in the order they are placed

**Nothing here is merged, released or turned on before the owner's yes by number.** The same eight patches as in their own folders, stacked on main `666581f983f9` (pull request 1039). Each goes on the one before it with nothing to settle. They make two releases, because the pilot report is released on its own (the owner's decision 67).

## Release 1: what is recorded about use

| Patch | From | Tree after it | sha256 |
|---|---|---|---|
| `0001-Minutes-on-My-Math-Path-are-recorded-for-the-pilots.patch` | `pilot-1-path-minutes` | `695d6f784e3f8055a6cdb304793763e0df475393` | `c8b4210cbdf3f4f97a8331c7f3cfc5c2e0b7f9e6549e867ffef3cce10aced9d5` |
| `0002-Which-days-a-student-opened-MathMaster-behind-its-ow.patch` | `pilot-4-days-opened` | `2dd4eea8aafc8e6efd94eb7299993efdaf783b0d` | `1e04ee65726c035921a50a73fce11f3ee4cdf2554a7164f71cac4a142c84f285` |
| `0003-A-terminal-tool-for-the-switches-that-keep-every-ans.patch` | `pilot-6-answer-switch-tool` | `52f3cc6aabfe8865831d1446fe6d6f0c31b43579` | `7991b8b898bcfe8406406b8baa07843f337241f46cba07aaee8d4863d2b79272` |

- **It goes out as** functions and website, in either order. No rule, index, new function or schedule.
- **What changes for a student or teacher on the day:** nothing to see. Minutes on My Math Path are recorded from the release on.
- **Off until turned on, each by its own yes:** the days opened (`studentUseDays`; counsel's answer on telling families comes first), and the two switches that keep every answer. The third patch is the command that turns on those two; it is no part of the release itself, but works only from a commit that is live.
- **How the days opened are turned on:** by the function `setStudentDataCaptureSwitch`, or by the same command, which knows the third switch in this order.

## Release 2: the pilot report, alone

| Patch | From | Tree after it | sha256 |
|---|---|---|---|
| `0004-The-pilot-results-report-a-pilot-s-record-its-weeks-.patch` | `pilot-2-report-functions` | `bfb02d79fe5f8d2aae0324a85e3217f13bc91a0e` | `8cf1c83b29337728a66c649d8e3130c9cffe0993dde388749dbcd028305c732b` |
| `0005-The-pilots-start-check-and-end-check.patch` | `pilot-3-start-end-checks` | `6a2ab159076edd6e2fd3b364bc7b8288876dff18` | `ba4e7a077bba25878fece282f0483da06b0a7f0660e2b3ee6449e19f5e03222a` |
| `0006-The-pilot-report-s-growth-between-the-start-check-an.patch` | `pilot-5-growth` | `e3288170495e135b35703c0ea685e2071437353b` | `bcd5d694a469e48bdc19e2023e25bb7a877e0b1bbe1d5281fe220ebb92868bac` |
| `0007-The-Monday-command-store-a-pilot-s-ended-weeks-from-.patch` | `pilot-7-monday-command` | `383bc7e9ed550963e8e9c6d7ac8de69ca09195e3` | `e9e3fb0c039cda73572e0be207c9516f6db32e3ada0279e2ac1c85509c32bb05` |
| `0008-Start-a-pilot-from-the-terminal.patch` | `pilot-8-start-a-pilot` | `4e88c3d00ab8aef69819bda32066591a1345ca79` | `a871ed2d1acb0d6c381a139081382bd2779726bdabad1da4cd9202eefc0de0d0` |

- **It goes out as** functions and website together. Three new functions: `createPilot`, `storePilotWeeks`, `getPilotReport`. No rule, index or schedule.
- **What changes on the day:** nothing. Everything is behind `pilotReport`, off for every district.
- **Not in any patch:** turning `pilotReport` on for the pilot district. That is one line in the code, with its own yes and a release of its own.
- The last two patches are commands. They refuse while `pilotReport` is off.

## What was compared

- The finished tree is the one audit seven read on main `4c57c407a3e5`, plus only what pull request 1039 added to main. The order changed; the result did not.
- Each release was merged onto main as a trial, in a local copy: no conflict, the same trees as above, the switch ledger clean on each merge, the data map up to date.
- **If main moves:** cut the stack again, and take what `node scripts/generate-district-data-map.mjs` writes.

## Checks on the whole stack

Running; added here when done.
