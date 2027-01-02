// DISTRICT PROFILE DATA. The only file in program code that may name a
// district, its domains, its hosts or its ids (tests/platform/
// districtNameGuard.test.mjs fails on any other).
//
// One entry per district, holding ONLY what that district overrides: every
// field left out takes the platform default (districtProfile.mjs
// PLATFORM_DEFAULT_PROFILE). Nothing here is logic: no functions, no
// conditions. A value a program needs is read through
// resolveDistrictProfile(), never imported from this file directly.
//
// When district tenancy is built (docs/plans/2026-12-07-district-tenancy-design.md,
// section 8) these records move to districts/{districtId} and the resolver
// reads them there; the shape is the same.
//
// No secrets here, ever: an API key or client secret is a Secret Manager
// name, referenced by id.

/**
 * The district every record belongs to until tenancy exists. Its id is
 * PERMANENT (decided 2026-12-09, docs/plans/2026-12-09-district-platform-decisions.md,
 * Q12): it will be stamped on every record. An id is a label. Nothing may
 * read meaning out of one (its state, its name): those are fields of the
 * profile, and tests/platform/districtNameGuard.test.mjs fails on code that
 * takes an id apart.
 */
export const CURRENT_DISTRICT_ID = 'tx-desoto';

export const DISTRICT_PROFILE_DATA = Object.freeze({
  'tx-desoto': {
    name: 'DeSoto ISD',
    shortName: 'DeSoto',
    state: 'TX',

    // Sign-in is Google or student ID + PIN: the platform defaults.
    identity: {},

    // Rosters are kept by hand in MathMaster: the platform default.
    rostering: {},

    gradebook: {
      adapter: 'frontline-teams',
      // The district's TEAMS address. The browser extensions carry the same
      // address in their manifests (Chrome needs it there); a test keeps the
      // two in step.
      origin: 'https://desoto.teams.hosting',
      // What teachers here call it.
      name: 'TEAMS',
      /*
       * What DeSoto ISD's TEAMS supports, as observed on one live test
       * assignment (2026-11-26) and confirmed by the teacher (2026-11-27):
       * - #Count 0 is accepted at creation; the score shows to students and
       *   parents but is not factored into the average.
       * - No clear through the Import. The teacher expected a blank grade
       *   with Overwrite Yes to clear a cell, but on a live test assignment
       *   (2026-11-27, an empty cell) TEAMS refused the line: "Error finding
       *   student Id/Grade in the File for line number: 1", "Total number of
       *   grades added: 0". So a provisional score with no final grade cannot
       *   be cleared: the #Count switch waits for it
       *   (COUNT_HELD_FOR_FINAL_GRADE, the owner's decision of 2026-11-27),
       *   so a provisional score never counts.
       */
      capabilities: {
        provisional: 'assignment-weight-zero',
        canClearCells: false,
        // EXTRA CREDIT WRITES ARE ON (live check of 2026-12-06: the column is
        // lcstgbcaAssgnExtraCredFlg, "Assignment for Extra Credit Only? *",
        // and TEAMS takes Y on an assignment with grades, keeping them and
        // #Count). A class's stored `capabilities.extraCreditWrites: false`
        // (teamsSyncClasses/{classId}) keeps that one class off: the sync
        // then makes, sets and sends nothing for a lesson routed Extra credit
        // (EXTRA_CREDIT_OFF).
        extraCreditWrites: true,
        // CATEGORY WRITES ARE OFF until someone has watched one on the real
        // TEAMS (owner 2026-12-07). On, a Sync changes the Category of an
        // assignment it made itself when the teacher chose another (Daily or
        // Test), then sets #Count again, because choosing a Category resets
        // it in TEAMS. Off, the teacher is told to change it in TEAMS
        // (CATEGORY_CHANGE_BY_HAND) and nothing else changes. A class's
        // stored `capabilities.categoryWrites: true`
        // (teamsSyncClasses/{classId}) turns it on for that class alone.
        categoryWrites: false,
      },
      /*
       * DeSoto's TEAMS attendance codes, code -> { kind, label }, as the
       * extension reads them: the mark and its reason together
       * (attendanceReader.js attendanceCodeOf). Read from the live TEAMS
       * attendance screens on 2026-11-30 and confirmed by the teacher that
       * day: UN is TEAMS's own "Unexcused Absence"; "EXC UIL means the
       * student was absent and gets an extension"; "Tardy means the student
       * was in class", and TA is unexcused. SU was seen on 2026-12-01: "SU is
       * suspended so they get an extension". It is recorded as EXC and UIL
       * are, so the extension never waits on the unexcused setting, and its
       * label is the code alone: why a student was out is not MathMaster's
       * to say.
       *
       * A code not here (an absence or a tardy with no reason among them)
       * leaves the student as MathMaster has them and is reported; it is
       * never guessed at. A student with no code is present and needs no
       * entry.
       */
      attendanceCodes: {
        'ABS-UN': { kind: 'absentUnexcused', label: 'Unexcused absence' },
        'ABS-EXC': { kind: 'absentExcused', label: 'Excused absence' },
        'ABS-UIL': { kind: 'absentExcused', label: 'Absent for UIL' },
        'ABS-SU': { kind: 'absentExcused', label: 'Absent, code SU' },
        'TDY-TA': { kind: 'tardy', label: 'Tardy' },
      },
    },

    messaging: { adapter: 'schoolstatus', origin: 'https://secure.schoolstatus.com' },

    lms: { adapter: 'google-classroom' },

    // No outside lockdown tool (secure tests use MathMaster's own secure
    // session, which is core): the platform default.
    lockdown: {},

    // Every other setting is the platform default today.
    settings: {
      /*
       * The district's "Campus Violation Tracker" Google Form (read
       * 2026-11-27). Anyone with the link can respond: no sign-in, so
       * MathMaster's backend submits it itself. Before every batch the
       * backend reads the live form again and checks it against this
       * (disciplineTracker.mjs checkDistrictForm), so an edited form stops
       * the batch rather than recording the wrong thing.
       */
      disciplineForm: {
        formId: '1FAIpQLSfYSd6Z_xOg2btdwGG3RqzjZnQ0QTE0r2BkYcC77gbIQg2ZAw',
        title: 'Campus Violation Tracker',
        fields: {
          studentId: { title: 'Student ID', entry: '53561676' },
          firstName: { title: 'First Name', entry: '1778257346' },
          lastName: { title: 'Last Name', entry: '516660125' },
          classPeriod: { title: 'Class Period', entry: '601474741' },
          violations: { title: 'Violation Assigned', entry: '420745546' },
        },
        options: ['Dress Code', 'Tardy', 'ID Violation', 'Electronic Device Collected'],
        periodOptions: ['1st period', '2nd period', '3rd period', '4th period', '5th period', '6th period', '7th period', '8th period'],
        // Which of the form's checkboxes each violation the tracker records is.
        optionByViolation: {
          tardy: 'Tardy',
          dressCode: 'Dress Code',
          idViolation: 'ID Violation',
          deviceCollected: 'Electronic Device Collected',
        },
      },
    },

    // Everything this district has today is on, so nothing it sees changes.
    features: {
      gradebookSync: true,
      studentGradebookView: true,
      attendanceMirror: true,
      failureNotices: true,
      familyMessaging: true,
      disciplineTracker: true,
      lmsSync: true,
      aiAssist: true,
      recommendations: true,
    },
  },
});
