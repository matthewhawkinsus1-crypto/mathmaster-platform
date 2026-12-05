// THE EMAIL PARENTS PAGE STEPS (extensions/teams-sync/lib/teamsEmailPage.js)
// IN A REAL BROWSER, against fake HTML built from the read-only map of
// TEAMS's live screens (docs/plans/2026-12-04-teams-email-parents-map.md):
// the gradebook's Email Parents button, "Select Parents" (radios, one row per
// parent with studentid / emailaddress / parent attributes, rows that toggle
// class tableSelected, Continue) and "Submit Email" ("Parents:", #subj, a
// CKEditor 4 stand-in, report and copy-teacher radios, #sendMail).
//
//   node tests/browser/teamsEmailPage.mjs
//
// Nothing here reaches TEAMS. Exits non-zero on any failure.
import { teamsEmailPage } from '../../extensions/teams-sync/lib/teamsEmailPage.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage();
// Each fake page is served at the address TEAMS uses, so relative links resolve as they do there.
let html = '';
await page.route('https://desoto.teams.hosting/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: html }));
const show = async (content, path) => { html = content; await page.goto(`https://desoto.teams.hosting${path}`); };
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const step = async (action, args = {}) => page.evaluate(([fn, a, b]) => {
  // eslint-disable-next-line no-new-func
  const run = new Function(`return (${fn})`)();
  return run(a, b);
}, [teamsEmailPage.toString(), action, args]);

const GRADEBOOK = `<html><body><input id="selectedSectiontxt" value="15001/03 - Algebra I"><button id="emailParents" onclick="window.open('GradebookSectionEmailParentJumpAction.do?alternate_path=2', 'downloadWindow', 'width=1200,height=900')">Email Parents</button></body></html>`;
const ROWS = [
  ['Scheduled Students With Ownership', '150101', 'a@x.test', 'Lovelace, Ann', true],
  ['Scheduled Students With Ownership', '150101', 'b@x.test', 'Lovelace, Bob', true],
  ['Scheduled Students With Ownership', '150102', 'c@x.test', 'Ortiz, Cy', false],
  ['Scheduled Students With Ownership', '150103', '', 'Reyes, Ed', true],
  ['Dropped Students Without Ownership', '150999', 'f@x.test', 'Gone, Fay', true],
];
const SELECT = `<html><body><form name="SmartForm">
  <input type="radio" name="selectParents" value="selectScheduledParents" id="selectParentsselectScheduledParents" onclick="window.__mode('selectScheduledParents')">
  <input type="radio" name="selectParents" value="selectFailingParents" id="selectParentsselectFailingParents652920" checked onclick="window.__mode('selectFailingParents')">
  <input type="radio" name="selectParents" value="noSelection" id="selectParentsnoSelection1234" onclick="window.__mode('noSelection')">
  <table id="tableTable" class="ssTable"><tbody id="tableBodyTable">
  ${ROWS.map(([group, sis, email, parent, failing], index) => `<tr id="table-row--${index}" studentid="${sis}" emailaddress="${email}" parent="${parent}" rowtype="p" class="${failing && email && group.startsWith('Scheduled') ? 'tableSelected' : index % 2 ? 'odd' : 'even'}" onclick="this.classList.toggle('tableSelected')"><td>${group}</td><td>Student</td><td>60</td><td>${failing ? 'Y' : 'N'}</td><td>${parent}</td></tr>`).join('')}
  </tbody></table>
  <button id="continue" type="button" onclick="window.__continued = [...document.querySelectorAll('#tableBodyTable tr.tableSelected')].map((r) => r.getAttribute('parent'))">Continue</button>
  </form>
  <script>window.__mode = (value) => { document.querySelectorAll('#tableBodyTable tr').forEach((row) => { const sched = row.cells[0].textContent.startsWith('Scheduled') && row.getAttribute('emailaddress'); row.classList.toggle('tableSelected', value === 'selectScheduledParents' ? Boolean(sched) : false); }); };</script>
  </body></html>`;
const COMPOSE = `<html><body><table><tr><td>Parents:</td><td>Lovelace, Ann; Lovelace, Bob;</td></tr></table>
  <input id="subj" name="subj" value="From: teacher Course:15001/03">
  <input type="radio" name="copyTeacher" id="copyTeacher" value="Y"><input type="radio" name="copyTeacher" id="copyTeacher99" value="N" checked>
  <input type="radio" name="report" value="No Report" id="r1" checked>
  <input type="radio" name="report" value="Individual Progress Report (Elementary)" id="r2">
  <input type="radio" name="report" value="Individual Progress Report (Secondary)" id="r3">
  <button id="sendMail" type="button" onclick="window.__sent = { subject: document.querySelector('#subj').value, html: CKEDITOR.instances.emailMessageField.getData(), report: document.querySelector('input[name=report]:checked').value }">Send</button>
  <script>
    // CKEditor 4's standard writer (htmlwriter): getData returns HTML with a
    // newline after every <br />, a blank line between paragraphs and a
    // newline after the last one, and a double space as " &nbsp;". Reading
    // those raw newlines as line breaks failed every real message (review of #701).
    let data = '';
    window.CKEDITOR = { instances: { emailMessageField: { status: 'ready', getData: () => data, setData: (html) => {
      data = \`\${html.replace(/<br \\/>/g, '<br />\\n').replace(/<\\/p><p>/g, '</p>\\n\\n<p>').replace(/  /g, ' &nbsp;')}\\n\`;
    } } } };
  </script></body></html>`;

// The gradebook: the jump address, resolved against the page.
await show(GRADEBOOK, '/grading/SectionGradingSearchResultsSelectAction.do');
let result = await step('where');
check(result.value?.page === 'gradebook', 'gradebook recognized');
result = await step('jumpUrl');
check(result.value?.url === 'https://desoto.teams.hosting/grading/GradebookSectionEmailParentJumpAction.do?alternate_path=2', 'jump URL read from the Email Parents button', result.value?.url || result.error);

// Select Parents.
await show(SELECT, '/grading2/GradebookSectionEmailParentStartAction.do');
check((await step('where')).value?.page === 'emailSelect', 'Select Parents recognized');
result = await step('readSelect');
const rows = result.value?.rows || [];
check(result.value?.mode === 'selectFailingParents', 'the checked mode is read');
check(rows.length === 5 && rows[0].sis === '150101' && rows[0].scheduled && rows[0].hasEmail && rows[0].selected, 'rows read with district ID, group, email, selection');
check(rows[3].hasEmail === false && rows[4].scheduled === false, 'no-email and dropped rows are told apart');
check(rows.filter((row) => row.selected).length === 2, 'TEAMS preselected the failing parents with email');
result = await step('chooseMode', { value: 'noSelection' });
check(result.value?.changed === true, 'No selection chosen by value, not id');
check((await step('readSelect')).value.rows.every((row) => !row.selected), 'nothing selected after No selection');
await step('toggleRows', { indexes: [0, 1] });
const afterToggle = (await step('readSelect')).value.rows;
check(afterToggle.filter((row) => row.selected).map((row) => row.index).join() === '0,1', 'exactly the chosen rows are selected');
check(Boolean((await step('toggleRows', { indexes: [99] })).error), 'a row that is not there is refused');
await step('continue');
check(JSON.stringify(await page.evaluate(() => window.__continued)) === JSON.stringify(['Lovelace, Ann', 'Lovelace, Bob']), 'Continue pressed with the selection');
check(Boolean((await step('readCompose')).error), 'compose steps refuse on Select Parents');

// Submit Email.
await show(COMPOSE, '/grading2/GradebookSectionEmailParentContinueAction.do');
check((await step('where')).value?.page === 'emailCompose', 'Submit Email recognized');
const body = 'Dear Parent or Guardian,\n\nYour child\'s grade is below 70 <and> attached.\nLine two  with two spaces.\n\nThank you,\nMr. Hawkins';
await step('fillCompose', { subject: 'Algebra I: grade below 70', body, attachGrade: true, copyTeacher: 'Y' });
result = (await step('readCompose')).value;
check(result.parents.join('|') === 'Lovelace, Ann|Lovelace, Bob', 'the Parents: names are read', result.parents.join('|'));
check(result.subject === 'Algebra I: grade below 70', 'subject set');
check(result.body === body.replace('two  with', 'two with'), 'body round-trips through the editor as text (CKEditor\'s <br />\\n is one line break)', JSON.stringify(result.body));
const written = await page.evaluate(() => window.CKEDITOR.instances.emailMessageField.getData());
check(written.includes('<br />\n') && written.includes('</p>\n\n<p>'), 'the stand-in writes as CKEditor 4 does', JSON.stringify(written.slice(0, 120)));
check(result.attachGrade === true && result.report === 'Individual Progress Report (Secondary)', 'the Secondary progress report is attached');
check(result.copyTeacher === 'Y', 'Copy Teacher set to Y');
await step('fillCompose', { attachGrade: false });
check((await step('readCompose')).value.report === 'No Report', 'No Report for a class-wide message');
const editorHtml = await page.evaluate(() => window.CKEDITOR.instances.emailMessageField.getData());
check(editorHtml.includes('&lt;and&gt;') && !editorHtml.includes('<and>'), 'text is escaped, never HTML', editorHtml.slice(0, 80));
check(Boolean((await step('readSelect')).error) && Boolean((await step('chooseMode', { value: 'noSelection' })).error), 'select steps refuse on Submit Email');
await step('pressSend', { mark: 'mm-test-1' });
const sent = await page.evaluate(() => window.__sent);
check(sent?.subject === 'Algebra I: grade below 70' && sent?.report === 'No Report', 'Send pressed with what was filled');
result = (await step('afterSend', { mark: 'mm-test-1' })).value;
check(result.samePage === true && result.sent === false, 'before TEAMS answers: still the page Send was pressed on, not sent');

// TEAMS's answer (a real send, 2026-12-04): the same form, reloaded and reset,
// with div.message > span.info "Email was sent!", and Send still enabled.
const ANSWER = (line) => COMPOSE
  .replace('<body>', `<body><div class="message">${line}</div>`)
  .replace('value="From: teacher Course:15001/03"', 'value="Algebra I: grade below 70"');
await show(ANSWER('<span class="info">Email was sent!</span>'), '/grading2/GradebookSectionEmailParentSubmitSendMailAction.do');
result = (await step('afterSend', { mark: 'mm-test-1' })).value;
check(result.samePage === false && result.sent === true && result.errors === 0 && result.parentCount === 2, 'TEAMS\'s answer page: a new page, "Email was sent!", no error, 2 parents', JSON.stringify(result));
// An empty error placeholder beside "Email was sent!" is not an error.
await show(ANSWER('<span class="info">Email was sent!</span><span class="error"></span><span class="error">  </span>'), '/grading2/GradebookSectionEmailParentSubmitSendMailAction.do');
result = (await step('afterSend', { mark: 'mm-test-1' })).value;
check(result.sent === true && result.errors === 0, 'an empty error placeholder does not make a sent email unknown', JSON.stringify(result));
await show(ANSWER('<span class="error">Line 2: the address was refused.</span>'), '/grading2/GradebookSectionEmailParentSubmitSendMailAction.do');
result = (await step('afterSend', { mark: 'mm-test-1' })).value;
check(result.sent === false && result.errors === 1, 'an error line is read as an error, its words not returned', JSON.stringify(result));
check(!JSON.stringify(result).includes('refused'), 'no error text leaves the page');

// Signed out.
await show('<html><body><form><input name="user"><input type="password"></form></body></html>', '/SignOn.do');
check((await step('where')).value?.page === 'signin', 'the sign-in page is recognized');
check(Boolean((await step('pressSend')).error), 'Send is never pressed elsewhere');

await browser.close();
if (failures.length) { console.error(`\n${failures.length} check(s) failed.`); process.exit(1); }
console.log('\nAll checks passed.');
