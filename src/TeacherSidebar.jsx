import { teacherTabOn } from './platform/district/districtProfile.js';
import { formatBuildStamp } from './platform/runtime/buildInfo.js';

/*
 * Grouped navigation rail.
 *
 * The tab list grew to thirteen entries as Analytics, Secure Exams, the Math
 * Tools Lab and Administration landed. A flat list that long stops being
 * scannable — everything looks equally important and finding "Grades" means
 * reading every label. Grouping into four labelled sections keeps each group
 * to three or four items, which is a length the eye can take in at once.
 *
 * Icons are per-tab rather than the previous first-letter badge, because with
 * thirteen entries several now collide (Classes/Class Schedule,
 * Assignments/Analytics) and a letter badge stopped disambiguating anything —
 * which mattered most in collapsed mode, where the badge is all you get.
 */

const TAB_LABELS = {
  home: 'Home',
  demo: 'Demo Experience',
  liveChallenge: 'Live Challenge',
  assignments: 'Assignments',
  library: 'Library',
  mathTools: 'Math Tools Lab',
  simulator: 'Path Simulator',
  students: 'Students',
  classesWorkspace: 'Classes',
  attendanceHistory: 'Attendance History',
  parentContacts: 'Parent Contacts',
  discipline: 'Discipline Tracker',
  actionCenter: 'Action Center',
  classes: 'Class & Bell Schedule',
  pacing: 'Curriculum Pacing',
  weeklyPath: 'Weekly Path',
  grades: 'Grades',
  gradeTransfer: 'Grade Export',
  standards: 'TEKS & Mastery',
  analytics: 'Analytics',
  exams: 'Secure Exams',
  classroom: 'Google Classroom',
  access: 'Student Access',
};

const TAB_ICONS = {
  home: '🏠',
  demo: '▶️',
  liveChallenge: '⚡',
  assignments: '📄',
  library: '🗂️',
  mathTools: '🧪',
  simulator: '🧭',
  students: '👥',
  classesWorkspace: '🏫',
  attendanceHistory: '📋',
  parentContacts: '☎️',
  discipline: '🚩',
  actionCenter: '✅',
  classes: '🕘',
  pacing: '📐',
  weeklyPath: '🗓️',
  grades: '📊',
  gradeTransfer: '📤',
  standards: '🎯',
  analytics: '📈',
  exams: '🔒',
  classroom: '🎓',
  access: '🔑',
};

/*
 * GROUPED BY WHEN A TEACHER REACHES FOR IT, NOT BY WHAT IT IS.
 *
 *   "Do not change this merely to reduce tab count. Use teacher workflow as the
 *    deciding factor."
 *
 * So nothing was merged or removed to make the list shorter. What moved, moved
 * because the old grouping put things a teacher touches every period beside
 * things they touch twice a semester, and the eye pays for that on every visit.
 *
 *   Class & Bell Schedule left "Classes". It is configuration — set in August,
 *   edited when the bell schedule changes — and sitting it next to the daily
 *   class workspace made a settings screen look like a place to work.
 *
 *   Demo, Math Tools and the Path Simulator left "Teach" for their own group.
 *   None of them touch a real student: they are for exploring the platform,
 *   trying a tool before assigning it, and seeing what the engine would do.
 *   Grouping them with Assignments implied a daily role none of them has.
 *
 *   Live Challenge went with them, for the same reason in reverse — it is a
 *   real classroom activity, but an occasional one, and it was crowding the
 *   three screens a teacher opens every single day.
 *
 * "Teach" is now the daily loop and nothing else: what needs attention, what is
 * assigned, and where the assignments live.
 */
const TAB_GROUPS = [
  { id: 'teach', label: 'Teach', tabs: ['home', 'assignments', 'library'] },
  { id: 'people', label: 'Classes', tabs: ['classesWorkspace', 'students', 'weeklyPath', 'pacing'] },
  { id: 'support', label: 'Student Support', tabs: ['actionCenter', 'attendanceHistory', 'parentContacts', 'discipline'] },
  { id: 'insight', label: 'Evidence', tabs: ['grades', 'gradeTransfer', 'standards', 'analytics', 'exams'] },
  { id: 'explore', label: 'Explore', tabs: ['liveChallenge', 'mathTools', 'simulator', 'demo'] },
  { id: 'admin', label: 'Setup', tabs: ['classes', 'classroom', 'access'] },
];

// The rail as this district sees it. A tab for an optional feature exists only
// for a district that has the feature (platform/district/districtProfile.js
// the screen `teacher.<tab>`); a group left with no tab is not drawn.
const DISTRICT_TAB_GROUPS = TAB_GROUPS
  .map((group) => ({ ...group, tabs: group.tabs.filter((tab) => teacherTabOn(tab)) }))
  .filter((group) => group.tabs.length > 0);

// Purely presentational, controlled navigation rail. Owns no data of its
// own — `App.jsx` still owns `teacherTab`/`sidebarCollapsed` state and is
// responsible for any side effects (like resetting the gradebook filter)
// that should run when the active tab changes; this component only reports
// which tab was clicked.
export default function TeacherSidebar({ activeTab, onSelectTab, collapsed, onToggleCollapsed, isRootAdmin = false, actionCount = 0 }) {
  const labelFor = (tab) => (tab === 'access' && isRootAdmin ? 'Administration' : TAB_LABELS[tab]);
  const buildStamp = formatBuildStamp();

  return (
    <nav
      aria-label="Teacher dashboard navigation"
      className="mm-dashboard-nav"
      style={{
        width: collapsed ? '64px' : '212px',
        flex: `0 0 ${collapsed ? '64px' : '212px'}`,
        transition: 'width 0.16s ease, flex-basis 0.16s ease',
        background: 'var(--mm-surface-sunken)',
        borderRight: '1px solid var(--mm-border-soft)',
        borderRadius: '12px 0 0 12px',
        display: 'flex',
        flexDirection: 'column',
        padding: '14px 8px',
        boxSizing: 'border-box',
      }}
    >
      <button
        type="button"
        onClick={onToggleCollapsed}
        className="mm-nav-collapse"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        style={{
          alignSelf: collapsed ? 'center' : 'flex-end',
          width: '32px',
          height: '32px',
          border: '1px solid var(--mm-border)',
          borderRadius: '8px',
          background: 'var(--mm-surface)',
          color: 'var(--mm-text-muted)',
          cursor: 'pointer',
          marginBottom: '10px',
          fontWeight: 'bold',
        }}
      >
        {collapsed ? '»' : '«'}
      </button>

      {DISTRICT_TAB_GROUPS.map((group, groupIndex) => (
        <div key={group.id} className="mm-nav-group" style={{ marginBottom: '10px' }}>
          {collapsed ? (
            // A hairline keeps the grouping legible once labels are hidden.
            groupIndex > 0 && <div aria-hidden="true" style={{ height: '1px', background: 'var(--mm-surface-control-strong)', margin: '8px 6px' }} />
          ) : (
            <div
              style={{
                padding: '4px 12px',
                fontSize: 'calc(10 * var(--mm-px))',
                fontWeight: 900,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                // Muted, not subtle: 10px labels need 4.5:1 on the rail (subtle
                // was 3.5:1 in light mode).
                color: 'var(--mm-text-muted)',
              }}
            >
              {group.label}
            </div>
          )}

          {group.tabs.map((tab) => {
            const label = labelFor(tab);
            const active = activeTab === tab;
            return (
              <button
                type="button"
                key={tab}
                onClick={() => onSelectTab(tab)}
                title={label}
                aria-current={active ? 'page' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  width: '100%',
                  minHeight: '40px',
                  padding: collapsed ? '8px 0' : '8px 12px',
                  marginBottom: '2px',
                  border: 'none',
                  borderRadius: '9px',
                  background: active ? 'var(--mm-primary-soft)' : 'transparent',
                  // Selected: primary TEXT on the soft container (7:1 in light, 8:1 in dark).
                  color: active ? 'var(--mm-primary-text)' : 'var(--mm-text)',
                  cursor: 'pointer',
                  fontWeight: active ? 800 : 600,
                  fontSize: 'calc(14 * var(--mm-px))',
                  textAlign: 'left',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '26px',
                    height: '26px',
                    flex: '0 0 26px',
                    borderRadius: '999px',
                    background: active ? '#1a73e8' : 'var(--mm-surface-control-strong)',
                    fontSize: 'calc(13 * var(--mm-px))',
                    lineHeight: 1,
                  }}
                >
                  {TAB_ICONS[tab] || '•'}
                </span>
                {!collapsed && <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}{tab === 'actionCenter' && actionCount > 0 ? ` (${actionCount})` : ''}</span>}
              </button>
            );
          })}
        </div>
      ))}

      {/*
        WHICH BUILD IS THIS BROWSER RUNNING?
        A teacher reporting "the new button isn't there" is describing either a
        defect or a cached bundle from before the fix shipped, and those need
        opposite responses. The short commit id settles it from a screenshot.
        Nothing here is a secret: a commit id and the time it was built.
      */}
      <div
        data-mathmaster-build={buildStamp.shortSha}
        title={buildStamp.detail}
        style={{
          marginTop: 'auto', paddingTop: 12, fontSize: 'calc(10 * var(--mm-px))', color: 'var(--mm-text-subtle)',
          textAlign: collapsed ? 'center' : 'left', overflowWrap: 'anywhere',
        }}
      >
        {collapsed ? buildStamp.shortSha : buildStamp.label}
      </div>
    </nav>
  );
}
