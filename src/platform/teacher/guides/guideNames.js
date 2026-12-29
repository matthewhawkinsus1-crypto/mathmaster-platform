/*
 * THE NAMES A GUIDE MAY SAY.
 *
 * A guide never writes a button's name itself. It writes a token, `{dol.open}`,
 * and the words are filled in here (guideText.js). So a name is written once,
 * and one line changed here changes every guide that says it.
 *
 * WHAT KEEPS THEM TRUE
 * - Places and screens (`{place.setup}`, `{screen.access}`) are not in this list:
 *   they are read live from teacherPlaces.js, the list the teacher view itself is
 *   drawn from. Renamed there, the guides say the new name with nothing to do.
 * - Every other name is held by tests/platform/teacherGuideNames.test.mjs. It
 *   reads the file named in `in` as code and looks for the words on a control of
 *   the kind given. Renamed or removed there, the test fails, names the guide,
 *   and the change cannot merge until this line (or the guide) is put right.
 * - tests/browser/teacherGuides/walk.mjs finds each name on the real screen
 *   before it presses anything.
 *
 *   words   what the teacher reads
 *   in      the file that draws them
 *   on      'control' a button, a fold, or a list of actions a button is drawn from
 *           'field'   a box's own label
 *           'text'    a heading or a status
 *   code    the fixed part of the words, when the code fills in the rest
 *           ("Draft 1 message" is written `Draft ${count} …`)
 */
const ACCESS = 'src/SignInAccess.jsx';
const LOGIN = 'src/LoginScreen.jsx';
const SCHEDULE = 'src/components/teacher/ClassScheduleSettings.jsx';
const LESSON_LIST = 'src/app/teacher/assignmentsTabView.jsx';
const REVIEW = 'src/components/teacher/LessonPreflightModal.jsx';
const BUILDER = 'src/AssignmentIntakeBase.jsx';
const CREATE = 'src/assignmentDestinations.js';
const DOL_ROW = 'src/platform/teacher/classLessonControls.js';
const DOL_ASK = 'src/app/teacher/controls/dolClassControls.js';
const LESSONS = 'src/components/teacher/ClassLessonControls.jsx';
const GRADEBOOK = 'src/app/teacher/gradebookTabView.jsx';
const EXTRA = 'src/components/teacher/StudentExtraTimeControl.jsx';
const FAMILY = 'src/components/teacher/FamilyMessageCreator.jsx';
const FAMILY_WORDS = 'src/platform/teacher/familyOutreachModel.js';
const TEAMS = 'src/components/teacher/TeamsSyncClassCard.jsx';
const SIDEBAR = 'src/TeacherSidebar.jsx';
const name = (words, file, on = 'control', code = words) => Object.freeze({ words, in: file, on, code });

export const GUIDE_NAMES = Object.freeze({
  // The top bar
  'bar.allClasses': name('All classes', 'src/components/teacher/next/TeacherTopBar.jsx', 'field'),

  // Setup, Accounts
  'access.codes': name('Class join codes', ACCESS, 'text'),
  'access.create': name('Create code', ACCESS),
  'access.newCode': name('Generate new code', ACCESS),
  'access.printCodes': name('Print set-up codes', ACCESS),
  'access.newSetupCode': name('New set-up code', ACCESS),
  'access.students': name('Student sign-in', ACCESS, 'text'),
  'access.search': name('Search by student ID, name, teacher, email or class', ACCESS, 'field'),
  'access.reset': name('Reset PIN', ACCESS),
  'access.refresh': name('Refresh', ACCESS),
  'access.unlink': name('Unlink Google', ACCESS),
  'access.addName': name('Add name', ACCESS),
  'access.noPin': name('No PIN yet', ACCESS, 'text'),
  'access.pinSet': name('PIN set', ACCESS, 'text'),
  'access.pending': name('PIN reset pending', ACCESS, 'text'),

  // The student's sign-in page
  'login.student': name("I'm a student", LOGIN),
  'login.first': name('First time here?', LOGIN),
  'login.id': name('Student ID', LOGIN, 'field'),
  'login.code': name('Code from your teacher', LOGIN, 'field'),
  'login.pin': name('Choose a PIN', LOGIN, 'field'),
  'login.again': name('Type your PIN again', LOGIN, 'field'),
  'login.set': name('Set my PIN and sign in', LOGIN),
  'login.google': name('Continue with Google', LOGIN),

  // Setup, Schedule
  'bell.days': name('A/B Bell Schedule', SCHEDULE, 'text'),
  'bell.edit': name('Edit normal bell times', SCHEDULE, 'text'),
  'bell.aDay': name('A Day', SCHEDULE, 'control', 'Day'),
  'bell.bDay': name('B Day', SCHEDULE, 'control', 'Day'),
  'bell.useA': name('Use A Day Today', SCHEDULE, 'control', 'Day Today'),
  'bell.useB': name('Use B Day Today', SCHEDULE, 'control', 'Day Today'),
  'bell.meets': name('Meets', SCHEDULE, 'text'),
  'bell.start': name('Start', SCHEDULE, 'text'),
  'bell.end': name('End', SCHEDULE, 'text'),
  'bell.special': name('Special bell schedule for today (optional)', SCHEDULE),
  'bell.createSpecial': name("Create Today's Special Times", SCHEDULE),
  'bell.save': name('Save A/B Schedule', SCHEDULE),

  // Plan, Library and Assignments
  'library.assign': name('Assign to class', 'src/AssignmentLibraryBase.jsx'),
  'dates.due': name('Regular due', LESSON_LIST, 'field'),
  'dates.late': name('Final late due', LESSON_LIST, 'field'),
  'dates.save': name('Save Dates', LESSON_LIST),
  'review.create': name('Create & Assign', CREATE),
  'review.library': name('Save to Library', CREATE),
  'review.due': name('Regular due date', REVIEW, 'field'),
  'build.open': name('Create and Assign', LESSON_LIST),
  'build.course': name('Course', BUILDER, 'field'),
  'build.topic': name('What are students learning or practicing?', BUILDER, 'field'),
  'build.questions': name('Questions', BUILDER, 'field'),
  'build.go': name('Build Assignment in MathMaster', BUILDER),
  'build.paste': name('Paste AI Assignment', BUILDER),
  'build.copy': name('Copy Complete AI Build Request', BUILDER),

  // Class, Class page
  'dol.today': name("Today's lessons", 'src/ClassesWorkspace.jsx', 'text'),
  'dol.earlier': name('Earlier lessons', LESSONS),
  'dol.open': name('Open now', DOL_ROW),
  'dol.openToday': name('Open today', DOL_ROW),
  'dol.reopen': name('Reopen DOL', DOL_ROW),
  'dol.restart': name('Restart DOL', DOL_ROW),
  'dol.close': name('Close now', DOL_ROW),
  'dol.more': name('+5 min', DOL_ROW),
  'dol.notToday': name('Not today…', DOL_ROW),
  'dol.try': name('+1 attempt', DOL_ROW, 'control', '+1 attempt'),
  'dol.confirmOpen': name('Unlock DOL', DOL_ASK),
  'dol.confirmClose': name('Close DOL', DOL_ASK),
  'dol.confirmTry': name('Grant +1 Attempt', DOL_ASK),

  // Grading, Gradebook
  'grades.assignment': name('Assignment', 'src/components/teacher/GradebookAssignmentBar.jsx', 'field'),
  'grades.details': name('Details', GRADEBOOK),
  'grades.try': name('Grant +1 DOL attempt', 'src/components/teacher/StudentDolRecoveryRow.jsx'),
  'extra.give': name('Give extra time', EXTRA),

  // Families, Contact
  'family.message': name('Message a family', 'src/components/teacher/ParentContactCenter.jsx'),
  'family.sign': name('Your name, as you sign it', FAMILY, 'field'),
  'family.save': name('Save', FAMILY),
  'family.plan': name('Plan to raise the grade', FAMILY_WORDS),
  'family.email': name('Email (Outlook)', 'functions/shared/familyOutreachDistrict.mjs'),
  'family.draft': name('Draft 1 message', FAMILY, 'control', 'Draft'),
  'family.outlook': name('Open in Outlook', FAMILY, 'control', 'Open in'),
  'family.sent': name('I sent it', FAMILY),
  'family.notSent': name('I did not send it', FAMILY),
  'family.copy': name('Copy message', FAMILY),

  // TEAMS, Sync
  'teams.section': name('TEAMS section(s)', TEAMS, 'field'),
  'teams.save': name('Save sections', TEAMS),
  'teams.send': name('Send now', TEAMS),
  'teams.ids': name('Check or correct district student IDs', 'src/components/teacher/GradeTransferCenter.jsx'),

  // The usual view's menu
  'usual.access': name('Student Access', SIDEBAR),
  'usual.schedule': name('Class & Bell Schedule', SIDEBAR),
  'usual.library': name('Library', SIDEBAR),
  'usual.assignments': name('Assignments', SIDEBAR),
  'usual.classes': name('Classes', SIDEBAR),
  'usual.grades': name('Grades', SIDEBAR),
  'usual.families': name('Parent Contacts', SIDEBAR),
  'usual.teams': name('Grade Export', SIDEBAR),
  'usual.sync': name('Automatic TEAMS sync', 'src/components/teacher/TeamsSyncPanel.jsx'),
});
