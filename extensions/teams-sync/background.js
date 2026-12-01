// The toolbar button opens (or brings forward) the sync page. Syncs and reads
// by hand run on that page, while the teacher watches it.
import { createAttendanceAdapter, readAttendance } from './lib/attendanceReader.js';
import { createAttendanceAuto } from './lib/attendanceAuto.js';
import { MATHMASTER_URLS, TEAMS_URLS, callMathMasterAttendance, findTab, runInTeamsAttendance } from './lib/chromeTabs.js';
import { createTeamsLock, storageArea } from './lib/teamsLock.js';

chrome.action.onClicked.addListener(async () => {
  const url = chrome.runtime.getURL('panel.html');
  const [tab] = await chrome.tabs.query({ url });
  if (tab) await chrome.tabs.update(tab.id, { active: true });
  else await chrome.tabs.create({ url });
});

// Attendance after the teacher posts it: off until they turn it on there
// (lib/attendanceAuto.js). attendanceWatch.js, on TEAMS's attendance pages, is
// the only sender.
const session = storageArea(chrome.storage.session);
const today = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; };
const auto = createAttendanceAuto({
  local: storageArea(chrome.storage.local),
  session,
  lock: createTeamsLock({ session }),
  today,
  run: async ({ tabId, refs, dateKey }) => {
    // Another TEAMS tab shares this one's sign-in, and could have a roster open.
    if (await findTab(TEAMS_URLS, 'DeSoto TEAMS') !== tabId) throw new Error('TEAMS is open in another tab.');
    const call = callMathMasterAttendance(await findTab(MATHMASTER_URLS, 'MathMaster'));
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

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message?.from !== 'attendanceWatch' || sender.id !== chrome.runtime.id || !sender.tab?.id || sender.frameId !== 0) return false;
  auto.handle(message, sender.tab.id).then(reply, (error) => reply({ action: 'notice', bad: true, text: String(error?.message || error) }));
  return true;
});
