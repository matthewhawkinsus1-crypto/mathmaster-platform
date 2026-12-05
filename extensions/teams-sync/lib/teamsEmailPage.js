// Everything the extension does inside TEAMS's Email Parents pages. Chrome
// injects `teamsEmailPage` into a TEAMS tab (chrome.scripting.executeScript,
// world MAIN: the selection table and the message editor are page objects),
// so the function is self-contained: it uses nothing around it.
//
// Each call does one small thing and returns { value } or { error }.
// `{ value: { waiting: true } }` means the page is not there yet; the caller
// asks again.
//
// What these rely on was read from DeSoto's live TEAMS on 2026-12-04, read
// only, nothing sent (docs/plans/2026-12-04-teams-email-parents-map.md):
//   gradebook  button#emailParents, onclick window.open('GradebookSection
//              EmailParentJumpAction.do?alternate_path=2', …): a new window
//              for the section open in the gradebook
//   step 1     "Select Parents": radios input[name=selectParents]
//              (selectScheduledParents | selectFailingParents | noSelection;
//              a click submits and reloads); table#tableTable, body
//              tbody#tableBodyTable, ONE ROW PER PARENT with attributes
//              studentid (district ID), emailaddress, parent ("Last, First");
//              first cell the Group ("Scheduled Students With Ownership" or
//              "Dropped Students Without Ownership"); a selected row has class
//              tableSelected; a row's click toggles it; button#continue
//   step 2     "Submit Email": the cell after "Parents:" lists the selected
//              parents "Last, First;"; input#subj; the body is CKEditor 4
//              instance emailMessageField; radios input[name=report] (value
//              "Individual Progress Report (Secondary)" attaches each
//              student's report; "No Report" the default); radios
//              input[name=copyTeacher] Y / N; button#sendMail "Send";
//              button#return "Cancel"
//   after Send (seen on a real send, 2026-12-04): the post reloads THE SAME
//              compose form, reset, with div.message > span.info "Email was
//              sent!" (the only success sign); the body emptied, Copy Teacher
//              and the report back to their defaults, and #sendMail STILL
//              ENABLED: pressing it again would email the same parents again.
//              `pressSend` marks the page it clicks on, so `afterSend` can tell
//              that reloaded page from the one Send was pressed on.

export function teamsEmailPage(action, args = {}) {
  const SCHEDULED = 'Scheduled Students With Ownership';
  const ATTACH = 'Individual Progress Report (Secondary)';
  const text = (node) => String(node?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const fail = (message) => ({ error: message });
  const ok = (value) => ({ value });
  const waiting = () => ok({ waiting: true });

  const editor = () => globalThis.CKEDITOR?.instances?.emailMessageField || null;
  const stage = () => {
    if (document.querySelector('input[type=password]') && !document.querySelector('#emailParents, #tableBodyTable, #sendMail')) return 'signin';
    if (document.querySelector('input[name=selectParents]') && document.querySelector('#tableBodyTable')) return 'emailSelect';
    if (document.querySelector('#sendMail') && document.querySelector('#subj')) return 'emailCompose';
    if (document.querySelector('button#emailParents')) return 'gradebook';
    return 'other';
  };
  // HTML from the editor as the text a family reads. A raw newline in HTML is
  // only whitespace: CKEditor 4's writer puts one after every <br /> and
  // between paragraphs ("a<br />\nb", "</p>\n\n<p>"), and reading those as
  // line breaks doubled every one, so every real message failed the
  // read-back (review of #701). Only <br> and block ends break lines.
  const htmlToText = (html) => {
    const box = document.createElement('div');
    box.innerHTML = String(html || '')
      .replace(/[\r\n]+/g, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h\d)>/gi, '\n\n')
      .replace(/<li[^>]*>/gi, '- ');
    return (box.textContent || '').replace(/ /g, ' ').split('\n').map((line) => line.replace(/[ \t]+/g, ' ').trim()).join('\n')
      .replace(/\n{3,}/g, '\n\n').trim();
  };
  const textToHtml = (value) => String(value || '').replace(/\r\n?/g, '\n').trim().split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').split('\n').join('<br />')}</p>`)
    .join('');
  const rows = () => [...document.querySelectorAll('#tableBodyTable > tr')];
  const radio = (name, value) => [...document.querySelectorAll(`input[name="${name}"]`)].find((input) => input.value === value) || null;
  const checked = (name) => [...document.querySelectorAll(`input[name="${name}"]`)].find((input) => input.checked)?.value || '';

  if (document.readyState !== 'complete') return waiting();

  if (action === 'where') return ok({ page: stage(), path: location.pathname });

  if (action === 'jumpUrl') {
    const button = document.querySelector('button#emailParents');
    if (!button) return fail('TEAMS\'s Email Parents button is not on this page. Open the section\'s gradebook.');
    const match = String(button.getAttribute('onclick') || '').match(/window\.open\(\s*'([^']*GradebookSectionEmailParentJumpAction\.do[^']*)'/);
    if (!match) return fail('TEAMS\'s Email Parents button is not the one MathMaster knows. Nothing was opened.');
    return ok({ url: new URL(match[1], location.href).href });
  }

  if (action === 'readSelect') {
    if (stage() !== 'emailSelect') return fail('TEAMS is not on Email Parents → Select Parents.');
    return ok({
      mode: checked('selectParents'),
      rows: rows().map((row, index) => ({
        index,
        sis: String(row.getAttribute('studentid') || '').trim(),
        hasEmail: Boolean(String(row.getAttribute('emailaddress') || '').trim()),
        scheduled: text(row.cells?.[0]) === SCHEDULED,
        parent: String(row.getAttribute('parent') || '').trim(),
        selected: row.classList.contains('tableSelected'),
      })),
    });
  }

  if (action === 'chooseMode') {
    if (stage() !== 'emailSelect') return fail('TEAMS is not on Email Parents → Select Parents.');
    const input = radio('selectParents', args.value);
    if (!input) return fail(`TEAMS has no "${args.value}" choice on Select Parents.`);
    if (input.checked && !rows().some((row) => row.classList.contains('tableSelected'))) return ok({ changed: false });
    input.click();
    return ok({ changed: true });
  }

  if (action === 'toggleRows') {
    if (stage() !== 'emailSelect') return fail('TEAMS is not on Email Parents → Select Parents.');
    const all = rows();
    const indexes = (args.indexes || []).map(Number);
    if (indexes.some((index) => !all[index])) return fail('A row MathMaster meant to select is not on TEAMS\'s list.');
    indexes.forEach((index) => all[index].click());
    return ok({ toggled: indexes.length });
  }

  if (action === 'continue') {
    if (stage() !== 'emailSelect') return fail('TEAMS is not on Email Parents → Select Parents.');
    const button = document.querySelector('#continue');
    if (!button) return fail('TEAMS\'s Continue is not on the page.');
    button.click();
    return ok({ pressed: true });
  }

  if (action === 'readCompose') {
    if (stage() !== 'emailCompose') return fail('TEAMS is not on Email Parents → Submit Email.');
    const instance = editor();
    if (!instance || instance.status !== 'ready') return waiting();
    const label = [...document.querySelectorAll('td')].find((cell) => text(cell) === 'Parents:');
    const parents = String(label?.nextElementSibling?.textContent || '').split(';').map((name) => name.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const send = document.querySelector('#sendMail');
    return ok({
      parentsListed: Boolean(label),
      parents,
      subject: String(document.querySelector('#subj')?.value || ''),
      body: htmlToText(instance.getData()),
      attachGrade: checked('report') === ATTACH,
      report: checked('report'),
      copyTeacher: checked('copyTeacher'),
      canSend: Boolean(send) && !send.disabled,
    });
  }

  if (action === 'fillCompose') {
    if (stage() !== 'emailCompose') return fail('TEAMS is not on Email Parents → Submit Email.');
    const instance = editor();
    if (!instance || instance.status !== 'ready') return waiting();
    if (typeof args.subject === 'string') {
      const subject = document.querySelector('#subj');
      subject.value = args.subject;
      subject.dispatchEvent(new Event('input', { bubbles: true }));
      subject.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (typeof args.body === 'string') instance.setData(textToHtml(args.body));
    if (typeof args.attachGrade === 'boolean') {
      const input = radio('report', args.attachGrade ? ATTACH : 'No Report');
      if (!input) return fail(args.attachGrade ? `TEAMS has no "${ATTACH}" choice.` : 'TEAMS has no "No Report" choice.');
      input.click();
    }
    if (args.copyTeacher === 'Y' || args.copyTeacher === 'N') {
      const input = radio('copyTeacher', args.copyTeacher);
      if (!input) return fail('TEAMS has no "Copy Teacher on All Emails?" choice.');
      input.click();
    }
    return ok({ filled: true });
  }

  if (action === 'pressSend') {
    if (stage() !== 'emailCompose') return fail('TEAMS is not on Email Parents → Submit Email. Send was not pressed.');
    const button = document.querySelector('#sendMail');
    if (!button || button.disabled) return fail('TEAMS\'s Send is not available. Send was not pressed.');
    // The page Send is pressed on carries this mark; the page TEAMS answers
    // with is a new document and does not.
    window.__mathmasterSendMark = String(args.mark || '');
    button.click();
    return ok({ pressed: true });
  }

  if (action === 'afterSend') {
    // The words only, never an address: an error line may hold one. An empty
    // placeholder (a span.error with no words) is not an error: counting it
    // would make every success "unknown" (review of #701).
    const messages = (selector) => [...document.querySelectorAll(selector)].map((node) => text(node)).filter(Boolean);
    const label = [...document.querySelectorAll('td')].find((cell) => text(cell) === 'Parents:');
    return ok({
      page: stage(),
      // Still the page Send was pressed on: TEAMS has not answered yet.
      samePage: Boolean(args.mark) && window.__mathmasterSendMark === String(args.mark),
      sent: messages('div.message span.info').some((line) => line === 'Email was sent!'),
      errors: messages('div.message span.error, .errorMessage, span.error').length,
      parentCount: String(label?.nextElementSibling?.textContent || '').split(';').map((name) => name.trim()).filter(Boolean).length,
    });
  }

  return fail(`Unknown step ${action}.`);
}
