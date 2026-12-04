// A fake of TEAMS's two Email Parents steps at the level of the page steps
// (extensions/teams-sync/lib/teamsEmailPage.js's actions), as the read-only
// map of 2026-12-04 describes them: one row per parent, dropped students
// listed, rows without email, "Failing" preselected rows, a radio that
// reloads, Continue, then Submit Email with the selected parents' names,
// subject, editor, report and copy-teacher radios. The real page code runs
// against fake HTML in tests/browser/teamsEmailPage.mjs; this one lets the
// driver and the runner run in Node. Synthetic data.

export const SCHEDULED = 'Scheduled Students With Ownership';
export const DROPPED = 'Dropped Students Without Ownership';

export const createFakeTeamsEmail = ({
  section = '15001/03',
  rows = [], // [{ sis, parent, email: bool, group, failing }]
  copyTeacherDefault = 'Y', // TEAMS's default is No; Y here proves the driver sets it
  // What TEAMS answers a Send with (a real send, 2026-12-04: 'sent').
  //   'sent'   the same compose form, reloaded, "Email was sent!", Send still enabled
  //   'error'  the form reloaded with an error line
  //   'sentWithError'  "Email was sent!" and an error line (a partial failure: not seen live yet)
  //   'stays'  no answer: the page Send was pressed on stays
  //   'other'  another page (signed out, an error page)
  afterSend = 'sent',
  ignoreToggles = [], // district IDs whose rows TEAMS will not select
  dropParentName = false, // Submit Email lists one parent fewer
  signedIn = true,
  loseAnswerAfterSend = false, // Chrome loses the page's answer after the click; the compose page stays
} = {}) => {
  const state = {
    gradebookSection: '',
    tabs: new Map(), // tabId -> { stage, mode, selected: Set<index>, subject, body, report, copyTeacher }
    sent: [],
    closed: [],
  };
  let nextTab = 100;
  const table = rows.map((row, index) => ({ index, sis: row.sis, parent: row.parent || `Parent${index}, P`, hasEmail: row.email !== false, scheduled: (row.group || SCHEDULED) === SCHEDULED, failing: Boolean(row.failing) }));
  const failingIndexes = () => table.filter((row) => row.failing && row.scheduled && row.hasEmail).map((row) => row.index);

  const gradebook = async (action, args = {}) => {
    if (action === 'where') {
      if (!signedIn) return { page: 'signin' };
      return state.gradebookSection ? { page: 'gradebook', sectionRef: state.gradebookSection } : { page: 'sections' };
    }
    if (action === 'openSection') { state.gradebookSection = args.sectionRef === section ? section : ''; return { done: true }; }
    throw new Error(`fake gradebook: ${action}`);
  };
  const gradebookEmail = async (action) => {
    if (action === 'jumpUrl') {
      if (!state.gradebookSection) throw new Error('TEAMS\'s Email Parents button is not on this page. Open the section\'s gradebook.');
      return { url: 'https://desoto.teams.hosting/grading/GradebookSectionEmailParentJumpAction.do?alternate_path=2' };
    }
    throw new Error(`fake gradebook email: ${action}`);
  };
  const openTab = async (url) => {
    if (!url.includes('GradebookSectionEmailParentJumpAction.do')) throw new Error('not the jump url');
    const id = nextTab++;
    // TEAMS opens on "Select Parents" with the failing parents selected.
    state.tabs.set(id, { stage: 'emailSelect', mode: 'selectFailingParents', selected: new Set(failingIndexes()), subject: `From: teacher Course:${section}`, body: '', report: 'No Report', copyTeacher: copyTeacherDefault });
    return id;
  };
  const closeTab = async (id) => { state.closed.push(id); state.tabs.delete(id); };

  const runInTab = (id) => async (action, args = {}) => {
    const tab = state.tabs.get(id);
    if (!tab) throw Object.assign(new Error('navigating'), { navigating: true });
    if (action === 'where') return { page: tab.stage };
    if (action === 'afterSend') {
      return {
        page: tab.stage,
        samePage: Boolean(args.mark) && tab.mark === args.mark,
        sent: tab.answer === 'sent' || tab.answer === 'sentWithError',
        errors: tab.answer === 'error' || tab.answer === 'sentWithError' ? 1 : 0,
        parentCount: tab.selected.size,
      };
    }
    if (action === 'readSelect') {
      if (tab.stage !== 'emailSelect') throw new Error('TEAMS is not on Email Parents → Select Parents.');
      return { mode: tab.mode, rows: table.map((row) => ({ index: row.index, sis: row.sis, hasEmail: row.hasEmail, scheduled: row.scheduled, parent: row.parent, selected: tab.selected.has(row.index) })) };
    }
    if (action === 'chooseMode') {
      tab.mode = args.value;
      tab.selected = new Set(args.value === 'noSelection' ? [] : args.value === 'selectFailingParents' ? failingIndexes() : table.filter((row) => row.scheduled && row.hasEmail).map((row) => row.index));
      return { changed: true };
    }
    if (action === 'toggleRows') {
      args.indexes.forEach((index) => {
        if (ignoreToggles.includes(table[index].sis)) return;
        if (tab.selected.has(index)) tab.selected.delete(index); else tab.selected.add(index);
      });
      return { toggled: args.indexes.length };
    }
    if (action === 'continue') {
      if (!tab.selected.size) throw new Error('Please select a parent row to continue');
      tab.stage = 'emailCompose';
      return { pressed: true };
    }
    if (action === 'readCompose') {
      const parents = [...tab.selected].sort((a, b) => a - b).map((index) => table[index].parent);
      return {
        parentsListed: true,
        parents: dropParentName ? parents.slice(1) : parents,
        subject: tab.subject,
        body: tab.body,
        attachGrade: tab.report === 'Individual Progress Report (Secondary)',
        report: tab.report,
        copyTeacher: tab.copyTeacher,
        canSend: true,
      };
    }
    if (action === 'fillCompose') {
      if (typeof args.subject === 'string') tab.subject = args.subject;
      if (typeof args.body === 'string') tab.body = args.body.trim();
      if (typeof args.attachGrade === 'boolean') tab.report = args.attachGrade ? 'Individual Progress Report (Secondary)' : 'No Report';
      if (args.copyTeacher) tab.copyTeacher = args.copyTeacher;
      return { filled: true };
    }
    if (action === 'pressSend') {
      if (tab.stage !== 'emailCompose') throw new Error('Send was not pressed.');
      state.sent.push({
        tabId: id,
        to: [...tab.selected].sort((a, b) => a - b).map((index) => table[index].sis),
        parents: [...tab.selected].map((index) => table[index].parent),
        subject: tab.subject, body: tab.body, report: tab.report, copyTeacher: tab.copyTeacher,
      });
      // The page Send was pressed on carries the mark; TEAMS's answer is a new page.
      tab.mark = args.mark;
      if (afterSend !== 'stays') {
        tab.mark = null;
        tab.answer = afterSend;
        tab.body = '';
        tab.report = 'No Report';
        tab.copyTeacher = 'N';
        if (afterSend === 'other') tab.stage = 'other';
      }
      if (loseAnswerAfterSend) throw Object.assign(new Error('navigating'), { navigating: true });
      return { pressed: true };
    }
    throw new Error(`fake email tab: ${action}`);
  };
  return { state, gradebook, gradebookEmail, openTab, runInTab, closeTab };
};
