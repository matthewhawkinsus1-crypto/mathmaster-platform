// Chrome glue: find the teacher's two tabs and run one function in each.
// Only this file and panel.js touch chrome.*; the rest is plain modules.

import { teamsAttendancePage } from './teamsAttendancePage.js';
import { teamsEmailPage } from './teamsEmailPage.js';
import { teamsPage } from './teamsPage.js';

export const MATHMASTER_URLS = ['https://mathmaster-aleks.web.app/*', 'https://app.mathmasterlearning.org/*'];
export const TEAMS_URLS = ['https://desoto.teams.hosting/*'];

export const findTab = async (urls, what) => {
  const tabs = await chrome.tabs.query({ url: urls });
  if (tabs.length === 0) throw new Error(`Open ${what} in a tab first.`);
  if (tabs.length > 1) throw new Error(`Close all but one ${what} tab, so the sync knows which one to use.`);
  return tabs[0].id;
};

// Chrome cannot run a script in a page that is loading or being replaced.
const NAVIGATING = /frame (with id \d+ )?(was|is) removed|no frame with id|cannot access contents of url|the tab was closed|error page|document is not available|page has been navigated|cannot access a chrome/i;

// Chrome refuses an argument that is `undefined` (Chrome 154: "Error at
// property 'args': Error at index 1: Value is unserializable."), and a call
// made with no input has one: listClasses, status, where. Every function run
// here takes an object, so a missing one is sent as {}.
const sendable = (args) => args.map((value) => (value === undefined ? {} : value));

const execute = async (tabId, func, args) => {
  let frames;
  try {
    frames = await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func, args: sendable(args) });
  } catch (error) {
    if (NAVIGATING.test(String(error?.message || error))) throw Object.assign(new Error('navigating'), { navigating: true });
    throw error;
  }
  const [frame] = frames || [];
  if (!frame) throw Object.assign(new Error('navigating'), { navigating: true });
  if (frame.error) throw new Error(String(frame.error.message || frame.error));
  return frame.result;
};

/** One teamsPage step in the TEAMS tab; errors from the page come back as throws. */
export const runInTeams = (tabId) => async (action, args) => {
  const result = await execute(tabId, teamsPage, [action, args]);
  if (result === null || result === undefined) throw Object.assign(new Error('navigating'), { navigating: true });
  if (result.error) throw new Error(result.error);
  return result.value;
};

/** One teamsAttendancePage step (read only) in the TEAMS tab. */
export const runInTeamsAttendance = (tabId) => async (action, args) => {
  const result = await execute(tabId, teamsAttendancePage, [action, args]);
  if (result === null || result === undefined) throw Object.assign(new Error('navigating'), { navigating: true });
  if (result.error) throw new Error(result.error);
  return result.value;
};

/** One call to MathMaster's window.mathmasterTeamsAttendance, on any teacher screen. */
export const callMathMasterAttendance = (tabId) => async (method, payload) => {
  const result = await execute(tabId, async (name, input) => {
    const api = window.mathmasterTeamsAttendance;
    if (!api) return { missing: true };
    // Before version 2 a Preview would have been recorded: never called.
    if (api.version !== 2) return { old: true };
    try {
      return { value: await api[name](input) };
    } catch (error) {
      return { error: String(error?.message || error) };
    }
  }, [method, payload]);
  if (result?.old) throw new Error('This MathMaster tab is from before attendance preview. Reload MathMaster and try again. Nothing was recorded.');
  if (result?.missing) throw new Error('Open MathMaster in a tab, signed in as a teacher, and leave it open while attendance is read.');
  if (result?.error) throw new Error(result.error);
  return result?.value;
};

/** One call to Grade Transfer's window.mathmasterTeamsSync in the MathMaster tab. */
export const callMathMaster = (tabId) => async (method, payload) => {
  const result = await execute(tabId, async (name, input) => {
    const api = window.mathmasterTeamsSync;
    if (!api || api.version !== 1) return { missing: true };
    try {
      return { value: await api[name](input) };
    } catch (error) {
      return { error: String(error?.message || error) };
    }
  }, [method, payload]);
  if (result?.missing) throw new Error('Open Grade Transfer in MathMaster (Teacher → Grade Transfer) and leave it open while the sync runs.');
  if (result?.error) throw new Error(result.error);
  return result?.value;
};

/**
 * One call to window.mathmasterTeamsNotices in the MathMaster tab, installed on
 * every teacher screen (emails to families through TEAMS: teamsEmailRunner.js).
 * A refusal keeps the server's code (`failed-precondition`, …), so the runner
 * can tell "no" from a lost connection, which it retries.
 */
export const callMathMasterNotices = (tabId) => async (method, payload) => {
  const result = await execute(tabId, async (name, input) => {
    const api = window.mathmasterTeamsNotices;
    if (!api || api.version !== 1) return { missing: true };
    try {
      return { value: await api[name](input) };
    } catch (error) {
      return { error: String(error?.message || error), code: String(error?.code || '') };
    }
  }, [method, payload]);
  if (result?.missing) throw new Error('Open MathMaster in a tab, signed in as you, and leave it open while emails send.');
  if (result?.error) throw Object.assign(new Error(result.error), { code: result.code || '' });
  return result?.value;
};

/** One teamsEmailPage step (Email Parents) in a TEAMS tab; page errors come back as throws. */
export const runInTeamsEmail = (tabId) => async (action, args) => {
  const result = await execute(tabId, teamsEmailPage, [action, args]);
  if (result === null || result === undefined) throw Object.assign(new Error('navigating'), { navigating: true });
  if (result.error) throw new Error(result.error);
  return result.value;
};

/**
 * TEAMS's Email Parents opens with window.open, which a script's click
 * cannot do (a popup needs a real click). The extension opens the same
 * address in a tab of its own, beside the teacher's TEAMS tab, and closes it
 * when the email is done.
 */
export const openTeamsEmailTab = async (url) => {
  if (!String(url).startsWith('https://desoto.teams.hosting/')) throw new Error('That is not a DeSoto TEAMS address. Nothing was opened.');
  const tab = await chrome.tabs.create({ url, active: true });
  return tab.id;
};
export const closeTeamsEmailTab = async (tabId) => {
  try { await chrome.tabs.remove(tabId); } catch { /* already closed */ }
};
