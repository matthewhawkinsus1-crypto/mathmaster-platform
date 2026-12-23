/*
 * HOW TEACHERS SAY IT.
 *
 * The product says "DOL". A teacher types "exit ticket", "ticket out the door"
 * or "bell work never opened". This list is what lets a plain search find the
 * guide with no AI. Every line is a guess at how teachers talk: add to it
 * whenever a question misses.
 *
 * A phrase matches when its words come in this order with at most two others
 * between them, in any ending ("log in", "logs him in", "logging in"). `sure`
 * phrases point at one guide by themselves. `maybe` phrases need a second sign.
 * `not` phrases count against a guide that shares words with another subject.
 */
export const TEACHER_WORDS = Object.freeze({
  'first-sign-in': {
    sure: ['first time', 'first day', 'day one', 'join code', 'class code', 'code for the board', 'code for my class', 'get kids on', 'get students on', 'get everybody on', 'everybody onto', 'everyone signed in', 'everyone logged in', 'class signed in', 'whole class log in', 'set up accounts', 'student accounts', 'kids accounts', 'make a pin', 'new student log in', 'new kid log in', 'never logged in', 'never signed in', 'sign up', 'code not working', 'wrong code', 'invalid code', 'where code', 'their login', 'how kids get in', 'how students get in', 'get in for the first time', 'start of the year', 'start using mathmaster', 'onto mathmaster', 'username', 'student id', 'what id', 'which id', 'new kid', 'new student', 'showed up', 'just enrolled', 'just joined', 'started today', 'what website', 'what link', 'where do they go'],
    maybe: ['log in', 'sign in', 'login', 'get on', 'get in', 'code', 'account', 'google account', 'new student', 'new kid', 'pin', 'student id', 'id number'],
    not: ['forgot', 'reset', 'remember', 'locked', 'lost', 'my account', 'myself', 'since'],
  },
  'reset-pin': {
    sure: ['forgot pin', 'forgot password', 'forgot passcode', 'forgot login', 'forgot number', 'forgot code', 'forgot', 'reset pin', 'reset password', 'password reset', 'pin reset', 'pin', 'password', 'passcode', 'locked out', 'cannot remember', 'does not remember', 'lost pin', 'lost password', 'cannot log in', 'cannot sign in', 'cannot get in', 'will not let log in', 'will not take number', 'will not take pin', 'will not log in', 'cannot get back in', 'wrong pin', 'new pin', 'change pin', 'too many tries log in', 'change log in', 'change his log in', 'got into account', 'someone else account', 'knows his pin', 'knows her pin', 'someone knows', 'keeps rejecting', 'rejecting', 'says it is wrong', 'worked last week', 'worked yesterday', 'kicked out'],
    maybe: ['log in', 'sign in', 'login', 'four number', '4 number', 'account', 'locked', 'reset', 'remember'],
    not: ['first time', 'my account', 'myself', 'join code', 'first day', 'everybody', 'everyone', 'my password', 'my own password'],
  },
  'bell-times': {
    sure: ['bell schedule', 'bell time', 'class times', 'period times', 'class start', 'start and end', 'time class', 'what time', 'a day', 'b day', 'a b day', 'ab day', 'early release', 'early dismissal', 'late start', 'assembly', 'pep rally', 'half day', 'short day', 'shortened', 'delay', 'different schedule', 'special schedule', 'schedule today', 'schedule wrong', 'wrong schedule', 'schedule changed', 'change schedule', 'my schedule', 'wrong time', 'time wrong', 'never opened', 'never opens', 'not open by itself', 'opens at the wrong', 'open automatically', 'by itself', 'warm up not open', 'warm up did not open', 'warm up did not show', 'warm up not show', 'warm up missing', 'dol did not show', 'block schedule', 'testing block', 'delayed start', 'warm up too early', 'warm up too late', 'not scheduled today', 'no warm up', 'no dol today', 'wrong period', 'thinks it is', 'testing schedule'],
    maybe: ['schedule', 'bell', 'period', 'time', 'warm up', 'minutes', 'lunch', 'friday'],
    not: ['faculty', 'meeting', 'more time', 'extra time', 'due', 'before the bell', 'finish', 'shot'],
  },
  'assign-saved-lesson': {
    sure: ['assign', 'assign lesson', 'give to my class', 'give lesson', 'give it to', 'give this to', 'give them the lesson', 'send lesson', 'send to class', 'send to my', 'send out', 'push out', 'post lesson', 'post assignment', 'publish', 'library', 'saved lesson', 'saved one', 'already made', 'already built', 'already have', 'made last year', 'last year', 'same lesson', 'reuse', 'use again', 'another period', 'other period', 'other class', 'my other class', 'get it out', 'get out to', 'do not see the lesson', 'cannot see the lesson', 'cannot see the assignment', 'do not see assignment', 'not showing up for students', 'do not have anything', 'nothing to do', 'nothing shows', 'set due date', 'due date for the lesson', 'someone else lesson', 'shared lesson', 'teacher shared', 'tomorrow lesson', 'so the kids see it', 'so students see it', 'found the one', 'found a lesson', 'share lesson'],
    maybe: ['lesson', 'assignment', 'saved', 'give', 'due date', 'homework', 'kids', 'class'],
    not: ['excuse', 'extend', 'extension', 'build', 'create', 'one student', 'grades', 'absent', 'past due', 'make a new', 'one kid', 'exempt', 'delete', 'wrong', 'dol', 'exit ticket', 'print', 'closed', 'due date passed'],
  },
  'build-lesson': {
    sure: ['new lesson', 'new assignment', 'make lesson', 'make assignment', 'make a quiz', 'make a test', 'make my own', 'make a worksheet', 'make a warm up', 'create', 'build', 'write a lesson', 'write my own', 'write questions', 'generate', 'ai', 'chatgpt', 'gemini', 'worksheet', 'turn into a lesson', 'my own question', 'own question', 'add question', 'paste', 'upload', 'import', 'json', 'pdf', 'from scratch', 'word doc', 'google doc', 'edit question', 'change question', 'lesson plan', 'practice problems', 'own problems', 'review sheet', 'study guide', 'check question', 'before kids see', 'before students see', 'look over the questions', 'proofread', 'still working on', 'putting together', 'draft'],
    maybe: ['lesson', 'question', 'quiz', 'test', 'assignment', 'make', 'write', 'worksheet', 'topic', 'problems', 'type up'],
    not: ['already', 'print', 'saved', 'up a test', 'make up', 'excuse', 'library', 'grades', 'parent', 'last year'],
  },
  'dol-open-close': {
    sure: ['take the dol', 'needs to take the dol', 'open dol', 'dol open', 'reopen', 'open back up', 'open again', 'open it again', 'start dol', 'start the dol', 'close dol', 'stop dol', 'end dol', 'unlock', 'dol early', 'let them do the dol', 'do the dol', 'dol now', 'dol locked', 'dol closed', 'dol close', 'dol another day', 'dol tomorrow', 'dol later', 'move dol', 'push dol', 'dol to friday', 'dol yesterday', 'did not get to the dol', 'ran out of time', 'more minutes', 'add minutes', 'timer', 'fire drill', 'dol time', 'more time on the dol', 'finish the dol', 'missed the dol', 'dol end', 'cancel dol', 'skip dol', 'no time for the dol', 'dol before', 'dol restart', 'lockdown', 'shut off', 'shut it off', 'turn off', 'lock dol', 'lock it', 'done with dol', 'stop working', 'changing answers', 'end it', 'cut it off'],
    maybe: ['dol', 'open', 'close', 'before the bell', 'early', 'ended', 'minutes', 'today'],
    not: ['print', 'attempt', 'shot', 'chance', 'never opens', 'by itself', 'schedule', 'retake', 'redo', 'try', 'grade', 'weakest', 'report', 'late work', 'paper'],
  },
  'more-tries': {
    sure: ['more tries', 'another try', 'one more try', 'extra try', 'try again', 'second try', 'more attempts', 'another attempt', 'extra attempt', 'attempt', 'out of tries', 'used all', 'second chance', 'another chance', 'more chances', 'how many chances', 'second shot', 'another shot', 'one more shot', 'another go', 'one more go', 'retry', 'redo', 'retake', 'do over', 'do it over', 'take it again', 'take the dol again', 'do the dol again', 'start over', 'submitted blank', 'submitted by accident', 'accidentally submitted', 'hit submit', 'bombed', 'reteach and', 'retest on the exit ticket', 'failed the dol', 'reset the dol', 'clear the dol'],
    maybe: ['dol', 'again', 'tries', 'chance', 'submitted', 'reteach', 'retaught', 'retest'],
    not: ['log in', 'password', 'pin', 'due', 'try a tool', 'corrections'],
  },
  'extra-time': {
    sure: ['extra time', 'more time', 'extend', 'extension', 'extra day', 'extra days', 'more days', 'few days', 'longer', 'late work', 'turn in late', 'turn it in late', 'past due', 'due date passed', 'missed the deadline', 'deadline', 'absent', 'absence', 'sick', 'out all week', 'was out', 'been out', 'in the hospital', 'suspension', 'iss', 'field trip', 'make up work', 'make up', 'makeup', 'assignment closed', 'assignment is closed', 'closed for one', 'one student finish', 'let one finish', 'let him finish', 'let her finish', 'finish it', 'still finish', 'until monday', 'until tuesday', 'until wednesday', 'until thursday', 'until friday', 'until tomorrow', 'until next week', 'change the due date for one', 'different due date', 'incomplete', 'trip', 'came back', 'came back from', 'everything missed', 'says closed', 'old assignment', 'reopen assignment', 'open an assignment', 'single student'],
    maybe: ['one student', 'one kid', 'just him', 'just her', 'just one', 'due date', 'time', 'late', 'due', 'closed', 'finish', 'missed'],
    not: ['excuse', 'exempt', 'whole class', 'fire drill', 'minutes', 'everybody', 'take attendance', 'parent', 'schedule', 'grades due', 'mark absent', 'pass'],
  },
  'message-family': {
    sure: ['parent', 'guardian', 'mom', 'dad', 'mother', 'father', 'grandma', 'grandmother', 'family', 'families', 'email home', 'call home', 'called home', 'text home', 'home about', 'nice home', 'note home', 'message home', 'contact home', 'letter home', 'write home', 'let home know', 'phone call', 'contact log', 'good news', 'schoolstatus', 'conference'],
    maybe: ['email', 'text', 'message', 'call', 'contact', 'home', 'outlook', 'log'],
    not: ['log in', 'parent account', 'parent login', 'portal', 'parents see'],
  },
  'send-to-teams': {
    sure: ['teams', 'send grades', 'grades sent', 'push grades', 'sync grades', 'sync', 'export grades', 'transfer grades', 'post grades', 'grades over', 'grades go', 'went over', 'go over', 'grades not showing', 'grades not in', 'grades missing', 'grades into', 'put grades in', 'enter grades', 'type grades', 'district gradebook', 'official gradebook', 'gradebook', 'grade book', 'report card', 'progress report', 'grades due', 'section number', 'grades by hand', 'extension not working', 'extension installed', 'chrome extension', 'grades did not', 'blank in teams'],
    maybe: ['grades', 'grade', 'export', 'link', 'district', 'extension'],
    not: ['teams meeting', 'microsoft', 'extension for', 'for one student', 'fix the grade', 'change a grade', 'curve', 'marked wrong', 'wrong but'],
  },
});

/*
 * WHAT NO GUIDE COVERS YET. A question that says one of these is answered with
 * "I do not have a guide for that", however many other words it shares with a
 * guide: a wrong guide costs a teacher more than an honest no. When a guide is
 * written for one of these, take its line out.
 */
export const NOT_COVERED = Object.freeze([
  'calculator', 'read aloud', 'iep', 'accommodation', 'supports', 'late pass', 'practice pass', 'class points', 'reward',
  'print', 'printer', 'printed', 'excuse', 'excused', 'exempt', 'exempted', 'drop the grade', 'not count',
  'fix the grade', 'fix her grade', 'fix his grade', 'change a grade', 'change the grade', 'override', 'marked wrong', 'marked her answer wrong', 'marked his answer wrong', 'answer wrong', 'curve', 'regrade',
  'weakest', 'which teks', 'mastery', 'standards report', 'teks report',
  'add a student', 'student to my roster', 'not on my roster', 'is not on there', 'remove a student', 'delete a student', 'moved from', 'move a student', 'move him to', 'move her to', 'student to another period', 'switched class', 'change class', 'switch him', 'switch her', 'transfer student', 'new class',
  'dark mode', 'font', 'my own password', 'my password', 'my account', 'my teacher account', 'log in myself', 'google classroom', 'live challenge', 'play a game', 'review game', 'leaderboard', 'cheating', 'copied', 'tardy', 'dress code', 'discipline', 'referral', 'phone out',
  'take attendance', 'mark absent', 'faculty', 'staar practice', 'staar results', 'staar review', 'staar scores', 'tsia', 'sat test', 'act test', 'sat practice', 'act practice', 'retest on the test', 'test retest', 'retest day', 'test corrections', 'seating chart', 'substitute login', 'co teacher', 'delete an assignment', 'delete a lesson', 'archive', 'spanish', 'translate', 'weekly path', 'my math path', 'marking period', 'see what students see', 'student view', 'weather', 'lunch menu', 'parent portal', 'parent account', 'parent login',
]);
