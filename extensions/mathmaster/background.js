// The MathMaster extension's background: the toolbar button opens its page,
// a Chrome alarm runs the TEAMS sync every 30 minutes, 6 am–10 pm Central,
// when the teacher has turned automatic sync on (lib/teams/schedule.js), and
// attendance is read by itself after the teacher posts it, when they have
// turned that on (lib/teams/attendanceAuto.js). All of it takes the one TEAMS
// lock (lib/lock.js), so nothing here overlaps the page's own buttons.
//
// Each timed run is recorded for the page (chrome.storage.local
// teamsSyncLastRun, and teamsSyncLog: class labels, counts and TEAMS's own
// messages, never a student's name).

import { createAttendanceAdapter, readAttendance } from './lib/teams/attendanceReader.js';
import { createAttendanceAuto } from './lib/teams/attendanceAuto.js';
import { TEAMS_TIMER, nextSyncAt, runTimedTeamsSync, skipReason, whyNotTeams } from './lib/teams/schedule.js';
import {
  MATHMASTER_URLS, TEAMS_URLS, callAttendanceBridge, callTeamsBridge, findTab, isTabInUse, runInTeams, runInTeamsAttendance, runnerIdFor, teamsTabState,
} from './lib/chromeTabs.js';
import { createTeamsAdapter } from './lib/teams/teamsAdapter.js';
import { createTeamsLock, storageArea } from './lib/teams/teamsLock.js';
import { teamsBusy, withTeamsLock } from './lib/lock.js';

const ALARM = 'mathmaster-teams-sync';
const LOG_MAX = 300;

chrome.action.onClicked.addListener(async () => {
  const url = chrome.runtime.getURL('panel.html');
  const [tab] = await chrome.tabs.query({ url });
  if (tab) await chrome.tabs.update(tab.id, { active: true });
  else await chrome.tabs.create({ url });
});

/* ------------------------------------------------ the TEAMS grade sync */

const ensureAlarm = async () => {
  if (!(await chrome.alarms.get(ALARM))) {
    await chrome.alarms.create(ALARM, { when: nextSyncAt(Date.now()), periodInMinutes: TEAMS_TIMER.periodMinutes });
  }
};
chrome.runtime.onInstalled.addListener(ensureAlarm);
chrome.runtime.onStartup.addListener(ensureAlarm);

const appendLog = async (line) => {
  const { teamsSyncLog = [] } = await chrome.storage.local.get('teamsSyncLog');
  const stamped = `[${new Date().toLocaleString()}] ${line}`;
  await chrome.storage.local.set({ teamsSyncLog: [...teamsSyncLog, stamped].slice(-LOG_MAX) });
};

/** One run: `timer` (the alarm) or `now` (the page's Run now, any hour). */
const runTeamsSyncFromBackground = async (trigger) => {
  const at = Date.now();
  const record = async (run) => {
    await chrome.storage.local.set({ teamsSyncLastRun: { at, trigger, ...run } });
    return run;
  };
  if (trigger === 'timer') {
    const { teamsSyncAuto = false } = await chrome.storage.local.get('teamsSyncAuto');
    const skipped = skipReason({ enabled: teamsSyncAuto, nowMs: at, busy: await teamsBusy() });
    // A timer that is off says nothing; anything else is worth knowing.
    if (skipped) return teamsSyncAuto ? record({ skipped }) : { skipped };
  }
  const outcome = await withTeamsLock(async () => {
    let mathmasterTab;
    let teamsTab;
    try {
      mathmasterTab = await findTab(MATHMASTER_URLS, 'MathMaster');
      teamsTab = await findTab(TEAMS_URLS, 'DeSoto TEAMS');
    } catch (error) {
      return record({ skipped: error.message });
    }
    // Nobody is watching a timed run: before it starts, and before each class,
    // TEAMS must be somewhere it can leave. Run now is the teacher's own.
    const whyNot = async () => whyNotTeams({ state: await teamsTabState(teamsTab), inUse: await isTabInUse(teamsTab) });
    const mayContinue = trigger === 'timer' ? whyNot : async () => null;
    try {
      const skipped = await mayContinue();
      if (skipped) return record({ skipped: `${skipped} The next sync will try again.` });
      await appendLog(`${trigger === 'timer' ? 'Automatic' : 'Requested'} sync started.`);
      const call = callTeamsBridge(mathmasterTab);
      const result = await runTimedTeamsSync({
        bridge: { listClasses: () => call('listClasses'), step: (payload) => call('step', payload) },
        teams: createTeamsAdapter({ run: runInTeams(teamsTab), log: appendLog }),
        runnerId: await runnerIdFor('teamsSyncRunnerId'),
        log: appendLog,
        unattended: trigger === 'timer',
        mayContinue,
      });
      await appendLog('Sync finished.');
      return record(result);
    } catch (error) {
      await appendLog(`Sync stopped: ${error.message}`);
      return record({ error: String(error.message).slice(0, 240) });
    }
  });
  if (outcome.locked) return record({ skipped: 'Another sync or attendance read is still running.' });
  return outcome.value;
};

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM) runTeamsSyncFromBackground('timer').catch((error) => appendLog(`Automatic sync failed: ${error.message}`));
});

/* ------------------------------------------------ attendance, by itself */

const today = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; };
const attendance = createAttendanceAuto({
  local: storageArea(chrome.storage.local),
  session: storageArea(chrome.storage.session),
  lock: createTeamsLock(),
  today,
  run: async ({ tabId, refs, dateKey }) => {
    // Another TEAMS tab shares this one's sign-in, and could have a roster open.
    if (await findTab(TEAMS_URLS, 'DeSoto TEAMS') !== tabId) throw new Error('TEAMS is open in another tab.');
    const call = callAttendanceBridge(await findTab(MATHMASTER_URLS, 'MathMaster'));
    const classes = await call('listClasses');
    const wanted = new Set(refs);
    const results = await readAttendance({
      classes: classes.map((entry) => ({ ...entry, sections: (entry.sections || []).filter((section) => wanted.has(section.sectionRef)) })),
      teams: createAttendanceAdapter({ run: runInTeamsAttendance(tabId) }),
      mirror: (report) => call('mirror', report),
      dateKey,
      dryRun: false,
    });
    return { results, classes };
  },
});

/* ------------------------------------------------ messages */

// The page's buttons. Run now answers as soon as it has started: Chrome ends a
// background that is still answering after five minutes, and several classes
// take longer. The page shows the result when it is recorded.
const PAGE_MESSAGES = {
  'teamsSync.runNow': async () => {
    runTeamsSyncFromBackground('now').catch((error) => appendLog(`Requested sync failed: ${error.message}`));
    return { started: true };
  },
  'teamsSync.setAuto': async (message) => {
    await chrome.storage.local.set({ teamsSyncAuto: message.enabled === true });
    await ensureAlarm();
    return { enabled: message.enabled === true, nextAt: (await chrome.alarms.get(ALARM))?.scheduledTime || null };
  },
  'teamsSync.nextAt': async () => {
    await ensureAlarm();
    return { nextAt: (await chrome.alarms.get(ALARM))?.scheduledTime || null };
  },
};

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id) return false;
  if (message?.from === 'attendanceWatch') {
    if (!sender.tab?.id || sender.frameId !== 0) return false;
    attendance.handle(message, sender.tab.id).then(reply, (error) => reply({ action: 'notice', bad: true, text: String(error?.message || error) }));
    return true;
  }
  // Only the extension's own page, never a script on a web page.
  const work = Object.hasOwn(PAGE_MESSAGES, message?.type) ? PAGE_MESSAGES[message.type] : null;
  if (!work || !String(sender.url || '').startsWith(chrome.runtime.getURL('panel.html'))) return false;
  work(message).then(reply, (error) => reply({ error: String(error?.message || error) }));
  return true;
});
