/*
 * THE FIRST TEN GUIDES, in the order a new teacher needs them.
 *
 * WRITING ONE
 * - For a teacher in a hurry. Short sentences, everyday words, one thing to do
 *   in a step. What to press comes first, why comes after and only if it helps.
 * - A name on the screen is a token (guideNames.js), never typed out.
 * - `title` is what the teacher wants to do, not what the feature is called.
 * - `also`: how teachers say it. The search reads it (guideSearch.js).
 * - `for`: the screens where the guide is offered first; the first one is where
 *   "Take me there" goes.
 * - `steps`: one picture each, taken by the walk from the real screen.
 *   `shows` is the picture in words, for a teacher who cannot see it.
 * - `wrong`: what the teacher sees, then what to do.
 * - `usual`: where the older teacher view differs.
 * - `notDriven`: what could not be checked by using the real screen. It is
 *   shown at the top of the guide.
 * - Say nothing the screen does not do. Every step is walked by
 *   tests/browser/teacherGuides/walk.mjs, and a changed step goes back to the
 *   owner (guideChecks.js).
 */
const guide = (entry) => Object.freeze(entry);

export const GUIDES = Object.freeze([
  guide({
    id: 'first-sign-in',
    title: 'Get your students signed in for the first time',
    also: 'first day join code class code log in login start onboard new student kids cannot get in account set up sign up',
    for: ['access'],
    needs: 'About 5 minutes of class. Each student needs their ID number.',
    steps: [
      { text: 'Open {place.setup}, then {screen.access}.', shows: 'The Accounts screen, with the list of classes and their codes.' },
      { text: 'Under {access.codes}, find your class and press {access.create}. If it already has a code, use that one.', shows: 'A class with no code yet, and the button under it.' },
      { text: 'Write the code on the board. Each student needs it once.', shows: 'The class with its new code.' },
      { text: 'On the MathMaster sign-in page, each student chooses {login.student}, then presses {login.first}.', shows: 'The page a student signs in on.' },
      { text: 'They fill in {login.id} and {login.code}, and make up a PIN in {login.pin}. They type it once more in {login.again}, then press {login.set}.', shows: 'The boxes a student fills in the first time.' },
      { text: 'Press {access.refresh}. A student who is done says {access.pinSet}. The rest say {access.noPin}.', shows: 'The student list, with one student done.' },
    ],
    after: 'From now on a student types only their ID and PIN. A student with a school Google account can press {login.google} instead.',
    wrong: [
      { see: 'The screen has {access.printCodes} and no class codes.', fix: 'Each student has their own code. Press {access.printCodes}, print the slips and hand them out. The rest is the same.' },
      { see: 'A student is not on the list.', fix: 'They are not on your roster yet. Ask your MathMaster administrator to add them.' },
      { see: 'The code is refused.', fix: 'Check that it is the code for that student\'s own class. Someone may have pressed {access.newCode}, which stops the old one.' },
      { see: 'A student shows as "Name unavailable".', fix: 'Press {access.addName} beside them.' },
    ],
    usual: 'In the menu it is {usual.access}. The buttons are the same.',
  }),
  guide({
    id: 'reset-pin',
    title: 'Reset a student\'s PIN',
    also: 'forgot password passcode locked out cannot log in login sign in wrong pin lost forgotten new pin',
    for: ['access'],
    needs: 'Under a minute.',
    steps: [
      { text: 'Open {place.setup}, then {screen.access}.', shows: 'The Accounts screen.' },
      { text: 'Go down to {access.students}. Type the student\'s name in the box that says {access.search}.', shows: 'The search box with one student found.' },
      { text: 'Press {access.reset}. It happens at once.', shows: 'The student\'s row, with the button on the right.' },
      { text: 'The student now says {access.pending}. Give them your class code. It is higher up, under {access.codes}.', shows: 'The same row after the reset.' },
      { text: 'On the sign-in page the student chooses {login.student} and presses {login.first}. They make up a new PIN and type it twice.', shows: 'The boxes a student fills in.' },
    ],
    after: 'Their work and grades do not change.',
    wrong: [
      { see: 'The row says {access.noPin}, and the student uses Google.', fix: 'Press {access.reset}. Then they can choose a first PIN with the class code, in the next 7 days.' },
      { see: 'The button says {access.newSetupCode}.', fix: 'Press it. The student gets a code of their own, on a slip you can print or read out.' },
      { see: 'The class has no code.', fix: 'Press {access.create} under the class.' },
      { see: 'The student signs in with the wrong Google account.', fix: 'Press {access.unlink} on their row. Then they can connect the right one.' },
    ],
    usual: 'In the menu it is {usual.access}. The buttons are the same.',
  }),
  guide({
    id: 'bell-times',
    title: 'Set your bell times',
    also: 'schedule period times class time a day b day block early release assembly pep rally testing half day bell schedule different today wrong time clock start end friday',
    for: ['classes'],
    needs: 'About 5 minutes, once. The Warm-Up and the DOL open by these times.',
    steps: [
      { text: 'Open {place.setup}, then {screen.classes}. Go down to {bell.days}.', shows: 'Today\'s day, and the buttons to change it.' },
      { text: 'Under {bell.edit}, press {bell.aDay}.', shows: 'The two day buttons above the list of periods.' },
      { text: 'For each period you teach, tick {bell.meets} and type its {bell.start} and {bell.end}. Take the tick off the others.', shows: 'The list of periods with their times.' },
      { text: 'Press {bell.bDay} and do the same.', shows: 'The same list for the other day.' },
      { text: 'Press {bell.save}. Nothing is kept until you do.', shows: 'The save button at the bottom.' },
    ],
    after: 'Monday and Wednesday are A days. Tuesday and Thursday are B days. On a Friday, press {bell.useA} or {bell.useB}, then save.',
    wrong: [
      { see: 'Today is a short day or an assembly.', fix: 'Open {bell.special} and press {bell.createSpecial}. Type today\'s times, then press {bell.save}. Tomorrow goes back to normal by itself.' },
      { see: 'Your school has no A and B days.', fix: 'Type the same times on both days. On Fridays you still have to choose one.' },
      { see: 'A DOL or Warm-Up opened at the wrong time.', fix: 'Look at which day it says today is, and at that period\'s times.' },
    ],
    usual: 'In the menu it is {usual.schedule}. The screen is the same.',
  }),
  guide({
    id: 'assign-saved-lesson',
    title: 'Give a saved lesson to a class',
    also: 'assign lesson library publish post due date homework classwork reuse last year another period send to students give work',
    for: ['library', 'assignments'],
    needs: 'About 2 minutes.',
    steps: [
      { text: 'In the class box at the top left, choose {bar.allClasses}.', shows: 'The class box at the top left.' },
      { text: 'Open {place.plan}, then {screen.library}. Find the lesson and press {library.assign}.', shows: 'A lesson in the Library, with its button.' },
      { text: 'Type the {dates.due} and {dates.late} dates.', shows: 'The boxes for the dates.' },
      { text: 'Tick each class, then press {dates.save}. Students do not have it yet.', shows: 'The list of classes and the button under it.' },
      { text: 'The lesson opens for you to check. Look through it, then press {review.create} at the bottom.', shows: 'The bottom of the check, with the button.' },
    ],
    after: 'The lesson is now in {screen.assignments}. The one in the Library stays, so you can use it again.',
    wrong: [
      { see: 'You press {library.assign} and nothing seems to happen.', fix: 'One class was chosen at the top left. Choose {bar.allClasses} and press it again.' },
      { see: 'It says the lesson was not posted in Google Classroom.', fix: 'Your students have the lesson in MathMaster. That class is not linked to a Google Classroom class.' },
      { see: '{review.create} will not press.', fix: 'Read the line beside it. Most often a class or a due date is missing.' },
    ],
    usual: 'In the menu it is {usual.library}. The steps are the same.',
  }),
  guide({
    id: 'build-lesson',
    title: 'Build a new lesson',
    also: 'create make write assignment worksheet ai generate questions warm-up practice quiz test new lesson plan paste json chatgpt',
    for: ['assignments'],
    needs: 'About 10 minutes. Most of it is you reading the questions.',
    steps: [
      { text: 'Open {place.plan}, then {screen.assignments}. Open {build.open}.', shows: 'The Assignments screen, with Create and Assign at the top.' },
      { text: 'Choose the {build.course}. In {build.topic}, type what the lesson is about. Two or three sentences are better than one.', shows: 'The boxes for the lesson.' },
      { text: 'Tick the parts you want, such as Warm-Up and DOL. Set how many {build.questions} each one has.', shows: 'The parts of a lesson and their question counts.' },
      { text: 'Press {build.go}. The AI writes the lesson. This can take a few minutes, so leave the page open.', shows: 'The build button.' },
      { text: 'The lesson opens for you to check. Work every question yourself. The AI can be wrong, and so can its answers.', shows: 'The lesson, open for checking.' },
      { text: 'Press {review.library} to keep it for later. To give it out now, tick your classes, fill in {review.due}, and press {review.create}.', shows: 'The bottom of the check, with the button.' },
    ],
    after: 'A lesson you kept is in {screen.library}. Students see nothing until you give it to a class.',
    wrong: [
      { see: 'It says it could not build the assignment.', fix: 'First check that {build.topic} is filled in. Then try again.' },
      { see: 'It still will not build.', fix: 'Press {build.copy}, paste it into the AI tool your school allows, and copy what comes back. Then press {build.paste}.' },
      { see: 'One question is wrong.', fix: 'Fix it or take it out before you give the lesson to a class.' },
    ],
    usual: 'In the menu it is {usual.assignments}. The steps are the same.',
  }),
  guide({
    id: 'dol-open-close',
    title: 'Open, reopen or close a DOL (exit ticket)',
    also: 'exit ticket demonstration of learning unlock start early end stop late absent missed it not open yet timer more minutes restart again today',
    for: ['classesWorkspace', 'home'],
    needs: 'Under a minute. A DOL opens and closes by itself. Use this when class does not go to plan.',
    steps: [
      { text: 'Choose your class in the box at the top left. Open {place.class}, then {screen.classesWorkspace}.', shows: 'The class, with today\'s schedule at the top.' },
      { text: 'Find the lesson under {dol.today}. An older one is under {dol.earlier}, lower down.', shows: 'Today\'s lesson, with its DOL row.' },
      { text: 'To open it before its time, press {dol.open} in the DOL row. Then press {dol.confirmOpen}.', shows: 'The question MathMaster asks before it opens the DOL.' },
      { text: 'To end it early, press {dol.close}, then {dol.confirmClose}. Answers so far are kept and graded.', shows: 'The DOL row while the DOL is open.' },
      { text: 'To open it again after it ends, press {dol.reopen}, then {dol.reopen} again in the box.', shows: 'The DOL row after the DOL has ended.' },
    ],
    after: 'Only this class changes. To give more time while it is open, press {dol.more}.',
    wrong: [
      { see: 'It says {dol.restart}, not {dol.reopen}.', fix: 'The normal DOL time is not over yet. Press it. It does the same job.' },
      { see: 'There is no button to open it.', fix: 'The class does not meet today by your bell times. Check them in {place.setup}, {screen.classes}.' },
      { see: 'The DOL was for another day.', fix: 'Press {dol.openToday}. To move it to a later day, press {dol.notToday}.' },
      { see: 'A student has used all their tries.', fix: 'Opening the DOL does not give more tries. Read the guide "{guide.more-tries}".' },
    ],
    usual: 'In the menu it is {usual.classes}. Open your class there. The buttons are the same.',
  }),
  guide({
    id: 'more-tries',
    title: 'Give one more try on a DOL',
    also: 'another attempt extra attempts retry redo retake second chance exit ticket out of tries again bonus',
    for: ['classesWorkspace', 'grades'],
    needs: 'Under a minute. You can do it for the class or for one student.',
    steps: [
      { text: 'For the whole class: choose the class at the top left. Open {place.class}, then {screen.classesWorkspace}.', shows: 'The class, with today\'s schedule at the top.' },
      { text: 'In the lesson\'s DOL row, press {dol.try}. Then press {dol.confirmTry}.', shows: 'The question MathMaster asks before it gives the try.' },
      { text: 'For one student: open {place.grading}, then {screen.grades}. Choose the lesson under {grades.assignment}.', shows: 'The gradebook with a lesson chosen.' },
      { text: 'Press {grades.details} beside the student.', shows: 'The student\'s row in the gradebook.' },
      { text: 'Press {grades.try}. Then press {dol.confirmTry}.', shows: 'The button on the student\'s page.' },
    ],
    after: 'They get one more try on each DOL question. Old tries and scores are kept.',
    wrong: [
      { see: 'The student still cannot answer.', fix: 'The DOL is closed. Open it again. Read the guide "{guide.dol-open-close}".' },
      { see: 'There is no DOL row.', fix: 'This lesson has no DOL.' },
    ],
    usual: 'In the menu, use {usual.classes} for the class and {usual.grades} for one student. The buttons are the same.',
  }),
  guide({
    id: 'extra-time',
    title: 'Give one student more time on an assignment',
    also: 'extension extend deadline due date late work absent sick make up makeup excuse excused accommodation full credit past due reopen assignment',
    for: ['grades'],
    needs: 'About a minute.',
    steps: [
      { text: 'Choose the class at the top left. Open {place.grading}, then {screen.grades}.', shows: 'The gradebook for one class.' },
      { text: 'Choose the lesson under {grades.assignment}.', shows: 'The list of lessons.' },
      { text: 'Press {grades.details} beside the student.', shows: 'The student\'s row in the gradebook.' },
      { text: 'Press {extra.give}.', shows: 'The student\'s page, with how long the work is open for them.' },
      { text: 'Choose the new day and time. Press {extra.give} again.', shows: 'The box for the new day and time.' },
    ],
    after: 'It is for this student and this lesson only. Work done by then gets full credit, and no Late Pass is used.',
    wrong: [
      { see: 'It will not take the date.', fix: 'Choose a time that is still to come, and later than the one the student has now.' },
      { see: 'The student needs more time on the DOL, not the lesson.', fix: 'Read the guide "{guide.dol-open-close}".' },
      { see: 'You want to excuse the student from the work.', fix: 'MathMaster has no button for that yet. Give more time, or excuse it in your school\'s gradebook.' },
    ],
    usual: 'In the menu it is {usual.grades}. The steps are the same.',
  }),
  guide({
    id: 'message-family',
    title: 'Email or text a family about a student',
    also: 'parent guardian contact call home mom dad write message email text outlook schoolstatus missing work failing good news log contact',
    for: ['parentContacts', 'students'],
    needs: 'About 2 minutes. Nothing goes out until you send it yourself.',
    steps: [
      { text: 'Open {place.families}, then {screen.parentContacts}. Press {family.message}.', shows: 'The Contact screen, with the button to message a family.' },
      { text: 'The first time, fill in {family.sign}. Then press {family.save}.', shows: 'The boxes for your name and tutoring times.' },
      { text: 'Choose the class and tick the student.', shows: 'The list of students in the class.' },
      { text: 'Choose what it is about, such as {family.plan}. Choose {family.email}, then press {family.draft}.', shows: 'The reasons, the ways to send, and the draft button.' },
      { text: 'Read the message and change anything you like. Then press {family.outlook}.', shows: 'The message, ready to change.' },
      { text: 'Outlook opens in a new tab. Choose who it goes to and send it there. Come back here and press {family.sent}.', shows: 'The buttons that ask whether you sent it.' },
    ],
    after: 'MathMaster adds it to the student\'s contact history.',
    wrong: [
      { see: 'Outlook did not open.', fix: 'Your browser may have blocked the new tab. Allow it, or press {family.copy} and paste it into an email.' },
      { see: 'You changed your mind in Outlook.', fix: 'Press {family.notSent}. Nothing is recorded.' },
      { see: 'It says the message names another student.', fix: 'Take that name out. A family may read only about their own child.' },
      { see: 'You cannot send a text.', fix: 'Texts need your district\'s texting system to be turned on. Use email.' },
    ],
    usual: 'In the menu it is {usual.families}. The steps are the same.',
    notDriven: 'We could not check the part of step 6 that happens in Outlook. The rest was checked on the real screens.',
  }),
  guide({
    id: 'send-to-teams',
    title: 'Send grades to TEAMS',
    also: 'gradebook export sync transfer push grades district grade book section not showing up report card post grades link class',
    for: ['gradeTransfer'],
    needs: 'About 5 minutes the first time. You need your TEAMS section number, and the MathMaster extension in your browser.',
    steps: [
      { text: 'Open {place.teams}, then {screen.gradeTransfer}.', shows: 'The Sync screen, with one card for each class.' },
      { text: 'On your class\'s card, type its section number in {teams.section}. Press {teams.save}. You do this once for each class.', shows: 'The box for the section number.' },
      { text: 'Press {teams.send}.', shows: 'The class\'s card, linked, with the send button.' },
      { text: 'Open TEAMS in another tab and sign in. The MathMaster extension there puts the grades in.', shows: 'What the card says after you press send.' },
    ],
    after: 'After this, MathMaster sends new grades by itself every 30 minutes from 6 am to 10 pm. The extension puts them in when TEAMS is open.',
    wrong: [
      { see: 'The card says it is waiting for TEAMS.', fix: 'Open TEAMS in this browser, signed in, with the MathMaster extension on.' },
      { see: 'A student\'s grades are missing.', fix: 'Their district ID may be missing or wrong. Press {teams.ids}.' },
      { see: 'A class has two TEAMS sections.', fix: 'Type both, with a comma between them.' },
      { see: 'TEAMS and MathMaster do not agree.', fix: 'Open {screen.gradeTransfer:differences}. It gives the reason for each one.' },
    ],
    usual: 'In the menu it is {usual.teams}. Open {usual.sync} on that screen. The rest is the same.',
    notDriven: 'We could not check step 4 on the real screen, because it happens in TEAMS. Steps 1 to 3 were checked.',
  }),
]);

export const guideById = (id) => GUIDES.find((entry) => entry.id === id) || null;
