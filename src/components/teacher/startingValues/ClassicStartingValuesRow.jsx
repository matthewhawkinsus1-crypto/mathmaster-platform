import OpenStartingValues from './OpenStartingValues.jsx';
import { CLASSIC_STARTING_VALUES_WORDS as WORDS } from './classicStartingValuesWords.js';
import './startingValues.css';

/*
 * CLASSIC VIEW → CLASS SETTINGS: "How new lessons start" (behind
 * CLASSIC_STARTING_VALUES). The same page the new view opens, for the class in
 * hand; the page itself comes when the button is pressed.
 */
export default function ClassicStartingValuesRow({ classes = [], classId = null, assignments = [] }) {
  return (
    <section aria-labelledby="classic-starting-values" className="nls-strip" data-starting-values="classic" style={{ marginBottom: 16 }}>
      <h3 id="classic-starting-values" style={{ margin: 0 }}>{WORDS.title}</h3>
      <p className="nls-text">{WORDS.does}</p>
      <p className="nls-text">{WORDS.studentsNotice}</p>
      <div className="nls-strip__line">
        <OpenStartingValues classes={classes} classId={classId} assignments={assignments}>{WORDS.button}</OpenStartingValues>
      </div>
    </section>
  );
}
