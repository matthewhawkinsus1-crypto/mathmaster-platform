// THE REPORT CARD PAGE STEPS (extensions/teams-sync/lib/teamsPage.js
// openReportCard / readReportCard / leaveReportCard) IN A REAL BROWSER,
// against a stand-in built from the read-only map of TEAMS's live screens
// (docs/plans/2026-12-05-long-game-grades.md): the gradebook's "Report Card"
// link among MP1 MP2 MP4 MP5 MP6 / Progress / Credit; the Section Report Card
// Grades page with #tablebotLeft1 / #tablebottomRight1 / #tabletopRight1
// td.borderLeftHeading, value cells <td cellkey><span>90</span></td>, blank
// cells, and the buttons the extension must never press.
//
//   node tests/browser/teamsReportCardPage.mjs
//
// Nothing here reaches TEAMS. Synthetic IDs only. Exits non-zero on any failure.
import { teamsPage } from '../../extensions/teams-sync/lib/teamsPage.js';
import { buildTeamsReportCard } from '../../extensions/teams-sync/lib/reportCard.js';
import { normalizeTeamsReportCard } from '../../functions/shared/teamsReportCardCopy.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage();
const pages = new Map();
await page.route('https://desoto.teams.hosting/**', (route) => {
  const url = new URL(route.request().url());
  route.fulfill({ status: 200, contentType: 'text/html', body: pages.get(url.pathname) || '<html><body>other</body></html>' });
});
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const step = async (action, args = {}) => page.evaluate(([fn, a, b]) => {
  // eslint-disable-next-line no-new-func
  const run = new Function(`return (${fn})`)();
  return run(a, b);
}, [teamsPage.toString(), action, args]);
const until = async (action, args = {}) => {
  for (let i = 0; i < 40; i += 1) {
    let result;
    try { result = await step(action, args); } catch { result = { value: { waiting: true } }; }
    if (result.error) return result;
    if (!result.value?.waiting) return result;
    await page.waitForTimeout(150);
  }
  return { error: `timed out: ${action}` };
};

// Presses on the forbidden buttons are recorded by the page itself.
const PRESSED = `<script>window.__pressed = []; document.addEventListener('click', (e) => { if (e.target.id) window.__pressed.push(e.target.id); }, true);</script>`;
const GRADEBOOK = `<html><head><title>Gradebook</title></head><body>${PRESSED}
<input id="selectedSectiontxt" value="15001/03 - Algebra I - S1 , S2 - A/03">
<div id="MP3_TAB" class="tabsActive">MP3</div>
<a href="#">MP1</a> <a href="#">MP2</a> <a href="#">MP4</a> <a href="#">MP5</a> <a href="#">MP6</a>
<a href="/grading/SectionFinalGradesStartAction.do">Report Card</a> <a href="/grading/SectionProgressGradesStartAction.do">Progress</a> <a href="/grading/SectionGradingCreditStartAction.do">Credit</a>
<div id="tabletopRight1"><table><tr><td><a href="/x?assignmentId=3001">1. Warm-up</a></td></tr><tr><td>100x1</td></tr><tr><td>Daily</td></tr><tr><td>Nov 17</td></tr></table></div>
<div id="tablebotLeft1"><table><tr><td>All</td></tr></table></div><div id="tablebottomRight1"><table><tr><td></td></tr></table></div>
<button id="return">Return to Search Results</button></body></html>`;
const HEAD = ['MP1', 'MP2', 'MP3', 'EX1', 'S1', 'MP4', 'MP5', 'MP6', 'EX2', 'SM2', 'F'];
const valueRow = (r, sis, values) => `<tr>${values.map((v, c) => `<td id="r${r}td${c}" cellkey="${sis}~2^${HEAD[c]}" class="borderLeftGrading">${v === '' ? '' : `<span id="${sis}~2^${HEAD[c]}">${v}</span>`}</td>`).join('')}</tr>`;
const blank = (values) => [...values, ...Array(11 - values.length).fill('')];
const REPORT = `<html><head><title>Section Report Card Grades</title></head><body>${PRESSED}
<div id="tabletopRight1"><table><tr>${HEAD.map((h) => `<td class="borderLeftHeading">${h}</td>`).join('')}</tr></table></div>
<div id="tablebotLeft1"><table id="tableHeaderTable" class="tblHeaderGrading">
<tr><td>All</td></tr>
<tr><td>Scheduled Students With Ownership</td></tr>
<tr><td>1500101</td><td>Student, Synthetic A</td><td>09</td><td>001</td></tr>
<tr><td>1500102</td><td>Student, Synthetic B</td><td>09</td><td>001</td></tr>
<tr><td>Dropped Students With Ownership</td></tr>
<tr><td>1500199</td><td>Student, Synthetic Z</td><td>09</td><td>001</td></tr>
</table></div>
<div id="tablebottomRight1"><table id="tableHeaderTable" class="tblHeaderGrading">
<tr><td></td></tr><tr><td></td></tr>
${valueRow(3, '1500101', blank(['90', '84']))}
${valueRow(4, '1500102', blank(['61', '']))}
<tr><td></td></tr>
${valueRow(6, '1500199', blank(['70', '70']))}
</table></div>
<button id="finalize">Finalize</button><button id="values">Show Values</button><button id="initiateGradeChange">Initiate Grade Change</button>
<button id="return" onclick="location.href='/grading/SectionFinalGradesReturnAction.do'">Return to Search Results</button>
</body></html>`;
const SECTIONS = `<html><body><table id="resultsTableTable"><tr><th>h</th></tr></table></body></html>`;
pages.set('/grading/SectionGradingSearchResultsSelectAction.do', GRADEBOOK);
pages.set('/grading/SectionFinalGradesStartAction.do', REPORT);
pages.set('/grading/SectionFinalGradesReturnAction.do', SECTIONS);

await page.goto('https://desoto.teams.hosting/grading/SectionGradingSearchResultsSelectAction.do');
check((await step('where')).value.page === 'gradebook', 'the gradebook is the gradebook');
let result = await until('openReportCard');
check(!result.error && (await step('where')).value.page === 'reportCard', 'the exact "Report Card" link opens the Section Report Card Grades page', result.error);
result = await until('readReportCard');
check(!result.error, 'the report card is read', result.error);
const raw = result.value?.reportCard;
check(JSON.stringify(raw?.headers) === JSON.stringify(HEAD), 'the header is read in TEAMS\'s order', JSON.stringify(raw?.headers));
check(!JSON.stringify(raw).includes('Synthetic'), 'no student name leaves the page');
const built = buildTeamsReportCard(raw);
const normalized = normalizeTeamsReportCard(built.reportCard, '15001/03');
check(JSON.stringify(normalized.students) === JSON.stringify([{ sis: '1500101', grades: { MP1: 90, MP2: 84 } }, { sis: '1500102', grades: { MP1: 61 } }]),
  'blank cells are left out, the dropped student is not kept', JSON.stringify(normalized.students));
check(JSON.stringify(await page.evaluate(() => window.__pressed)) === '[]', 'reading pressed nothing');
const forbidden = await page.evaluate(() => ['finalize', 'values', 'initiateGradeChange'].map((id) => document.getElementById(id)?.id));
check(forbidden.every(Boolean), 'the stand-in has the buttons the extension must never press');
result = await until('leaveReportCard');
check(!result.error && (await step('where')).value.page === 'sections', 'leaving goes back to the section list by "Return to Search Results"', result.error);

// A report card missing columns (an older page): read what is there.
pages.set('/grading/SectionFinalGradesStartAction.do', REPORT.replace(/<td class="borderLeftHeading">F<\/td>/, '').replace(/(<td id="r\d+td10"[^>]*>(?:<span[^>]*>[^<]*<\/span>)?<\/td>)/g, ''));
await page.goto('https://desoto.teams.hosting/grading/SectionFinalGradesStartAction.do');
result = await until('readReportCard');
const partial = buildTeamsReportCard(result.value.reportCard);
check(partial.reportCard.headers.length === 10 && partial.notes.some((note) => /no F column/.test(note)), 'a missing column is noted, the rest read', partial.notes.join(' '));

// Every press on this page is one of: the "Report Card" link (gradebook) and
// "Return to Search Results". The code never names the forbidden buttons.
const source = teamsPage.toString();
check(!/finalize|initiateGradeChange|['"#]values\b/.test(source.replace(/\/\/.*$/gm, '')), 'the page code names none of Finalize, Show Values, Initiate Grade Change');

await browser.close();
if (failures.length) { console.error(`${failures.length} failure(s)`); process.exit(1); }
console.log('all report card page checks passed');
