import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { appFactorySource } from './helpers/appScreens.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
// Since the App split (slice 7) the identity shell, the pack-up line and the
// Warm-Up banner are createStudentShellViews' (src/app/student/studentShellViews.jsx),
// which App calls once, by position.
const shellViewsSource = () => appFactorySource('createStudentShellViews');

test('authenticated student render paths use the identity shell with the student record', () => {
  const app = read('src/App.jsx');
  // The shell is createStudentShellViews' since the App split: it ends where
  // the next function of that module, renderStudentScreen, begins.
  const shellViews = shellViewsSource();
  const shell = region(shellViews, 'const renderStudentIdentityShell =', 'const renderStudentScreen =', 'authenticated student shell');
  assert.match(shellViews, /import StudentIdentityBar(?:, \{[^}]+\})? from ['"]\.\.\/\.\.\/components\/student\/StudentIdentityBar\.jsx['"]/);
  assert.match(shell, /data-authenticated-student-shell=/);
  assert.match(shell, /<StudentIdentityBar[\s\S]*student=\{preview \? null : \{ \.\.\.studentRecord, \.\.\.user \}\}/);
  assert.match(shell, /onLogout=\{preview \? null : handleLogout\}/);

  const studentRoutes = region(app, "if (user.role === 'student' && activeView === 'dashboard')", 'return null;', 'student route rendering');
  // renderStudentScreen is the identity shell with a main landmark (NAV-15).
  assert.match(shellViews, /const renderStudentScreen = \(content\) => renderStudentIdentityShell\(content, \{ main: true \}\);/);
  assert.match(studentRoutes, /renderStudent(?:IdentityShell|Screen)\(\s*<>[\s\S]{0,300}<LiveChallengeStudent/);
  assert.match(studentRoutes, /renderStudentIdentityShell\(renderAssignmentWorkspace\(false\)\)/);
});

test('identity bar shows a full natural name, period, and normal not-you logout path', () => {
  const source = read('src/components/student/StudentIdentityBar.jsx');
  // A student with no name on file sees the neutral "Student" — the
  // teacher-facing "Name unavailable" and the id are never their own label.
  assert.match(source, /formatStudentName\(student, \{ lastFirst: false, neutralLabel: STUDENT_SELF_NEUTRAL_LABEL \}\)/);
  assert.match(source, /import \{[^}]*\bSTUDENT_SELF_NEUTRAL_LABEL\b[^}]*\} from '\.\.\/\.\.\/platform\/studentName\.js'/);
  assert.match(source, /`Period \$\{period\}`/);
  assert.match(source, /Not you\?/);
  // Log Out goes through handleLogoutPress, which asks first only when work
  // is still unsent (logoutRisk) and otherwise calls onLogout directly.
  assert.match(source, /onClick=\{handleLogoutPress\}[\s\S]*Log Out/);
  assert.match(region(source, 'const handleLogoutPress = () => {', '};', 'Log Out press'), /else onLogout\?\.\(\);/);
  assert.match(source, /position: 'sticky'/, 'the thin identity row must remain visible in compact and mobile layouts');
});

test('classroom alerts stack below the measured identity bar instead of competing at top zero', () => {
  const app = read('src/App.jsx');
  const identity = read('src/components/student/StudentIdentityBar.jsx');
  // (createStudentShellViews' since the App split.)
  const shellViews = shellViewsSource();
  const packUp = region(shellViews, 'const renderStudentPackUpNotice =', 'const renderStudentWarmupBanner =', 'Pack-Up line');
  const warmUp = region(shellViews, 'const renderStudentWarmupBanner =', 'const renderIdleOverlay =', 'Warm-Up alert');

  assert.match(identity, /STUDENT_IDENTITY_STACK_OFFSET/);
  // The offset must follow the wrapped mobile identity height: measured again
  // whenever the bar resizes, in the frame after its observer reports it
  // (publishAfterResize.test.mjs).
  assert.match(identity, /observeThenPublish\(\{ targets: \[bar, noticeRef\.current\], publish: publishHeight \}\)/, 'the offset must follow wrapped mobile identity height');
  assert.match(identity, /zIndex: STUDENT_IDENTITY_Z_INDEX/);
  assert.match(warmUp, /position: inAssignment \? 'static' : 'sticky',[\s\S]*top: `var\(\$\{STUDENT_IDENTITY_STACK_OFFSET\}, 38px\)`/);
  assert.doesNotMatch(warmUp, /top: 0/);

  // NAV-24: the pack-up line is a row of the pinned identity stack, not a
  // fixed layer over the screen. It sticks right under the bar, and its height
  // joins the stack offset, so the sticky assignment navigator (section tabs,
  // Previous/Next) and the Warm-Up banner sit below it instead of under it.
  assert.doesNotMatch(packUp, /position: 'fixed'/);
  const publish = region(identity, 'const publishHeight = () => {', '};', 'stack height');
  assert.match(publish, /const noticeHeight = noticeRef\.current\?\.offsetHeight \|\| 0;/);
  assert.match(publish, /const barHeight = bar\.offsetHeight;/);
  assert.match(publish, /STUDENT_IDENTITY_STACK_OFFSET, `\$\{barHeight \+ noticeHeight\}px`/);
  assert.match(publish, /STUDENT_IDENTITY_BAR_HEIGHT, `\$\{barHeight\}px`/);
  // The notice row is watched with the bar (the targets above).
  assert.match(identity, /targets: \[bar, noticeRef\.current\]/);
  const noticeRow = region(identity, '{notice && (', ')}', 'notice row');
  assert.match(noticeRow, /ref=\{noticeRef\}/);
  assert.match(noticeRow, /position: 'sticky', top: `var\(\$\{STUDENT_IDENTITY_BAR_HEIGHT\}, 38px\)`/);
  // Every student screen gets it through the one shell, never a teacher preview.
  const shell = region(shellViews, 'const renderStudentIdentityShell = ', 'const renderStudentScreen = ', 'identity shell');
  assert.match(shell, /notice=\{preview \? null : renderStudentPinnedNotice\(\)\}/);
  // The pack-up line first, always; in an open assignment the Warm-Up's banner
  // is the next row of the same stack.
  const pinned = region(shellViews, 'const renderStudentPinnedNotice = ', 'const renderIdleOverlay = ', 'the pinned lines');
  assert.match(pinned, /const packUp = renderStudentPackUpNotice\(\);/);
  assert.match(pinned, /return packUp && warmup \? <>\{packUp\}\{warmup\}<\/> : packUp \|\| warmup;/);
  assert.doesNotMatch(app, /renderStudentPackUpBanner/);
  // Work saves itself, so it says so, unless this device still holds unsent work.
  // Its words come from the save status Home shows (review B2; packUpLine.test.mjs has the cases).
  assert.match(packUp, /const workLine = packUpWorkLine\(studentSaveStatusNow\(\)\);/);
  assert.match(packUp, /data-pack-up-notice=\{workLine\.kind\}/);
  assert.match(packUp, /<strong role="alert" style=\{\{ fontWeight: 900 \}\}>\s*\{workLine\.sentence\}\s*<\/strong>/);
  // A student mid-Test is never interrupted by it.
  const guards = region(shellViews, 'const renderStudentPackUpNotice =', 'return (', 'Pack-Up guards');
  assert.match(guards, /if \(secureExamActive\) return null;/);
});

test('historical support sessions and events resolve ids through the current roster', () => {
  const source = read('src/components/teacher/StudentSupportDashboard.jsx');
  const resolution = region(source, 'const namedClassEvents =', 'const classAlerts =', 'historical support identity resolution');
  assert.match(resolution, /studentId: event\.studentId, students, historicalName: event\.studentName/);
  assert.match(resolution, /studentId: summary\.studentId, students, historicalName: summary\.studentName/);
  assert.match(source, /const recent = namedClassEvents\.slice/);
  assert.match(source, /const productivityReviews = useMemo\(\(\) => namedClassSessions/);
  assert.match(source, /const archivedEntries = namedClassSessions/);
  assert.doesNotMatch(executableSource(source), /studentName \|\| 'Student'/);
});

test('teacher preview is visibly preview-only and cannot receive student logout treatment', () => {
  const app = read('src/App.jsx');
  // The preview ROUTE is the branch immediately before the teacher route;
  // `if (isTeacherPreview)` also guards a dozen handlers earlier in App.jsx,
  // and the first of those is not this route.
  const teacherRoute = app.indexOf("if (user.role === 'teacher')");
  assert.notEqual(teacherRoute, -1, 'the teacher route');
  const previewRoute = app.slice(app.lastIndexOf('if (isTeacherPreview)', teacherRoute), teacherRoute);
  assert.ok(previewRoute.startsWith('if (isTeacherPreview)') && previewRoute.length < 400, 'bound to the preview route alone');
  assert.match(previewRoute, /renderStudentIdentityShell\(renderAssignmentWorkspace\(true\), \{ preview: true \}\)/);

  const identity = read('src/components/student/StudentIdentityBar.jsx');
  assert.match(identity, /'Teacher Preview'/);
  assert.match(identity, /'Student View'/);
  assert.match(identity, /!preview && onLogout/);
});

test('walkthrough monitor delegates teacher-facing names to the canonical identity utility', () => {
  const source = executableSource(read('src/platform/teacher/walkthroughMonitor.js'));
  assert.match(source, /import \{[^}]*\bformatStudentName\b[^}]*\} from ['"]\.\.\/studentName\.js['"]/);
  // The card's name is the resolved name or the explicit "Name unavailable";
  // the id travels separately as a labelled idLabel, never as the name.
  const row = region(source, 'const resolvedName =', 'row.reason =', 'walkthrough row');
  assert.match(row, /const resolvedName = formatStudentName\(student, \{ lastFirst: false, fallbackToNeutral: false \}\)/);
  assert.match(row, /name: resolvedName \|\| STUDENT_NAME_UNAVAILABLE/);
  assert.match(row, /nameMissing: !resolvedName/);
  assert.match(row, /idLabel: studentIdLabel\(id\)/);
  assert.doesNotMatch(source, /const studentName\s*=/);
});

test('Live Challenge shared leaderboard remains alias-based', () => {
  // Every shared board — student devices, the console's live board, the
  // projector — renders through the shell's boards, which show game aliases.
  const parts = read('src/components/liveChallenge/ChallengeShellParts.jsx');
  assert.match(region(parts, 'export function StandingsBoard(', '\nexport const roundPerformanceText', 'standings board'), />\{row\.alias\}</);
  assert.match(region(parts, 'export function RoundResultsTable(', '\nexport function ConfirmDialog', 'round results'), />\{row\.alias\}</);
  const files = ['LiveChallengeStudent.jsx', 'LiveChallengeTeacher.jsx', 'LiveChallengeArenaProjector.jsx', 'ChallengeShellParts.jsx', 'ChallengeStudentShell.jsx', 'ChallengeHostConsole.jsx']
    .map((name) => [name, read(`src/components/liveChallenge/${name}`)]);
  files.forEach(([name, source]) => assert.doesNotMatch(executableSource(source), /formatStudentName/, name));
  // Names exist for the teacher's console only (a teacher-only callable): the
  // projector is never handed the roster, and never asks for it.
  const teacher = read('src/components/liveChallenge/LiveChallengeTeacher.jsx');
  const projectorProps = region(teacher, "if (projector && ['lobby', 'running', 'finished'].includes(room.status)) {", '/>;', 'projector props');
  assert.doesNotMatch(projectorProps, /roster/i);
  const projector = executableSource(read('src/components/liveChallenge/LiveChallengeArenaProjector.jsx'));
  assert.doesNotMatch(projector, /roster|getLiveChallengeHostRoster/i);
});
