import { memo, useState } from 'react';
import TeamsSyncClassCard from './TeamsSyncClassCard.jsx';

const noName = (row) => row.sisStudentId || '';
const noStudent = () => '';
const noOptions = () => [];

/*
 * AUTOMATIC TEAMS SYNC (#612), inside Grade Export.
 *
 * Per class: link it to its TEAMS section(s), send its current grades to the
 * sync, and see what the last sync did and what needs the teacher. The
 * MathMaster extension in the teacher's own TEAMS tab does the writing; this
 * screen never touches TEAMS.
 *
 * It loads nothing until the teacher opens it, so Grade Export costs no extra
 * call for a teacher who does not use the sync. Once open, each class reads
 * its own state once (TeamsSyncClassCard.jsx), and a class that joins the
 * list later (Grade Export's class filter changed) reads its own when it
 * appears, so no card is left at "Checking…". Grades are sent only once
 * Grade Export's own history has loaded (`ready`), so the sync starts from
 * the same Practice Pass and extension state the export uses.
 *
 * This panel is drawn again only when one of its own props changes, and each
 * class only when something of its own does: a click elsewhere in Grade
 * Export, or in another class, draws nothing here.
 */
function TeamsSyncPanel({
  classes = [],
  // (classId) => sync targets for that class, projected now: what "Send now" sends
  // (teamsSync.js buildTeamsSyncTargets).
  buildTargets,
  // (classId) => the same targets as Grade Export last built them, kept until
  // a record changes: what the lists and the gradebook show.
  targetsFor = buildTargets,
  // ({ studentId, sisStudentId }) => the student's name from the roster.
  labelFor = noName,
  // (sisStudentId) => the MathMaster student with that district ID, or ''.
  studentIdFor = noStudent,
  // (classId) => [{ id, title }]: the class's assignments, to choose make-ups from.
  makeupOptionsFor = noOptions,
  ready = false,
  // The new teacher view's TEAMS tabs: which part of each class's card to draw (TeamsSyncClassCard). null: all, folded, as before.
  focus = null,
  // The new view: (focus) => open that TEAMS tab, for a message that points at a tool on another tab.
  onOpenFocus = null,
}) {
  const [opened, setOpened] = useState(false);

  const onToggle = (event) => {
    if (!event.currentTarget.open || opened) return;
    setOpened(true);
  };

  const explanation = (
    <>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        The MathMaster extension in your signed-in TEAMS tab creates each lesson&apos;s Warm-Up, Classwork, Practice and DOL
        assignments and imports the grades. While a lesson is open, scores show in TEAMS at #Count 0 and do not count toward
        the average. When it closes, #Count changes to 1 once, after every student whose open-lesson score is in TEAMS has a
        final grade (TEAMS cannot clear a score, so it waits). A grade you typed in TEAMS is never lowered; if MathMaster&apos;s grade is higher, yours is raised to it. Only a zero you
        confirmed in MathMaster for an integrity incident is written over a typed grade. Your TEAMS
        password never leaves your browser. MathMaster sends each linked class&apos;s current grades to the sync every 30 minutes
        from 6 am to 10 pm; Send now does it right away.
      </p>
      <p className="tw-small tw-muted" style={{ margin: 0 }}>
        A class whose inclusion students TEAMS keeps in their own section has two TEAMS sections: enter both, separated by a
        comma (for example 15001/05, 15001/55). Each student&apos;s grade goes to the section TEAMS lists them in.
      </p>
    </>
  );
  const cards = classes.map((entry) => (
      <TeamsSyncClassCard
        // One card per class for as long as the class is listed: a change of TEAMS tab (the new view)
        // keeps it, with the state it read and whatever "Send now" is saying. The card itself opens
        // the new tab's tool (finding 16: keyed by tab, every card was built and read again on each tab).
        key={entry.classId}
        entry={entry}
        opened={opened || Boolean(focus)}
        focus={focus}
        focusOpen={Boolean(focus) && classes.length === 1}
        buildTargets={buildTargets}
        targetsFor={targetsFor}
        labelFor={labelFor}
        studentIdFor={studentIdFor}
        makeupOptionsFor={makeupOptionsFor}
        ready={ready}
        onOpenFocus={onOpenFocus}
      />
  ));

  // The new teacher view's TEAMS tabs: no outer fold (the tab is the heading), the class cards at once,
  // and the long explanation behind "How this works" on the Sync tab only.
  if (focus) {
    return (
      <div className="tw-stack" style={{ gap: 12 }} data-teams-sync-panel data-teams-focus={focus}>
        {focus === 'sync' && (
          <details className="tn-help">
            <summary>How this works</summary>
            <div className="tw-stack" style={{ gap: 8 }}>{explanation}</div>
          </details>
        )}
        {focus !== 'sync' && classes.length > 1 && (
          <p className="tw-small tw-muted" style={{ margin: 0 }}>Choose a class in the top bar to open it here at once, or open one below.</p>
        )}
        {cards}
      </div>
    );
  }

  return (
    <details className="tw-disclosure" data-teams-sync-panel onToggle={onToggle}>
      <summary>
        Automatic TEAMS sync
        <span className="tw-small tw-muted" style={{ fontWeight: 600 }}>Link classes to TEAMS; grades go there without a file</span>
      </summary>
      <div className="tw-disclosure__body tw-stack" style={{ gap: 12 }}>
        {explanation}
        {cards}
      </div>
    </details>
  );
}

export default memo(TeamsSyncPanel);
