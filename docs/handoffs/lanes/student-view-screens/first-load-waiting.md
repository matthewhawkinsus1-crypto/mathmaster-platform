# First load of student Home: what is waiting

Measured 23 December on main `c31cb695c453`. The limit is 709,627 bytes as downloaded (gzip 9). Main is at 705,686, so **3,941 bytes are left**.

Each row is that change alone on main. "As written" is the uncompressed size. A change of 0 as written can still move the downloaded size by up to about 40 bytes, because the names of the files inside the page change.

| Waiting change | Student Home, downloaded | As written | Teacher Home, downloaded |
| --- | --- | --- | --- |
| **This lane** | | | |
| Row 232 (#955) | +148 | +376 | +157 |
| Exit ticket timing | +75 | +98 | +368 |
| Rows 236 and 233 | +56 | +45 | +72 |
| Row 459, without its join | +27 | 0 | +224 |
| Row 405 | +11 | +22 | +13 |
| Rows 480, 494, 517, 194, 518, 519, 520 | +5 to +31 each | 0 | -2 to +50 each |
| The five in #960 together (517, 194, 518, 519, 520), measured | +24 | 0 | +28 |
| **All of this lane together, measured** | **+251** | **+541** | **+754** |
| **Open pull requests** | | | |
| #873 district claims (holds #869 to #872) | +835 | +1,902 | +906 |
| #901 a teacher sees only their own classes | +693 | +1,304 | +1,052 |
| #958 answers after solutions | +444 | +903 | +577 |
| #925 fourteen polish fixes | +163 | +389 | +219 |
| #928 accessibility group 1 (see below) | +162 | +454 | +460 |
| #954 typed-answer marking | +109 | +315 | +128 |
| #934 a question opens on its work | +94 | +187 | +105 |
| #935 inspect a right answer | +34 | 0 | +45 |
| #951 step credit | +32 | +9 | +45 |
| #945 quiz marks from the server | +30 | 0 | +11 |
| #956 Live Challenge landing 1 | +24 | 0 | +27 |
| #949 odd roots | +22 | 0 | +32 |
| #957 Test questions apart | +16 | 0 | +26 |
| #947 accessibility report gaps | +12 | -3 | +54 |
| #959 content fixes 2 to 7 | +7 | 0 | 0 |
| #885 pasted list | +2 | 0 | +6 |
| #950 student view, group 2 | 0 | 0 | 0 |
| #926 teacher view (see below) | -6 | 0 | -86 |
| **Pull requests, added up** | **+2,673** | | |
| **Everything above, added up** | **+2,924** | | |

That would leave about **1,000 bytes**.

## Limits of this table

- The pull requests were measured one at a time and added up, not built together.
- #926 and #928 conflict with main in source, so they were measured against the older main they were cut from.
- The other open pull requests either change no browser code (#952, #953, #938) or are older than 12 December and were not measured.
- Patches that wait on other lanes' branches and have no pull request yet are not here. Accessibility groups 2 and 3 are among them. The slice that made room (`FL-1`, #937) is already on main, so the 3,941 counts it.
