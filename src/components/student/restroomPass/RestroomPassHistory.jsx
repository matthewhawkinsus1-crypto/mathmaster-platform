import React, { useEffect, useState } from 'react';
import { HISTORY_WORDS, studentPassHistory } from '../../../platform/restroomPass/studentPassModel.js';

/*
 * THE STUDENT'S OWN PASSES THIS SCHOOL YEAR (step 3 item 4; the owner's answer to N10). Its own chunk, fetched by
 * the card only when the student presses "My passes this year"; it asks listMyRestroomPasses once when shown.
 * Date, period, minutes, pass or emergency. No total, no count and no comparison with anyone.
 */
export default function RestroomPassHistory({ client }) {
  const [passes, setPasses] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    client.history()
      .then((answer) => { if (live) setPasses(Array.isArray(answer?.passes) ? answer.passes : []); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [client]);

  const cell = { padding: '8px 6px', borderBottom: '1px solid var(--mm-border, #dadce0)', textAlign: 'left', fontSize: 'calc(15 * var(--mm-px))' };
  const shown = passes ? studentPassHistory(passes) : null;
  return (
    <div id="mm-restroom-pass-history" data-restroom-pass-history={failed ? 'problem' : shown ? (shown.empty ? 'empty' : 'list') : 'loading'} style={{ marginTop: 12 }}>
      <h3 id="mm-restroom-pass-history-title" style={{ margin: '0 0 6px', fontSize: 'calc(18 * var(--mm-px))', color: 'var(--mm-text, #202124)' }}>{HISTORY_WORDS.title}</h3>
      <div aria-live="polite">
        {failed && <p style={{ margin: '4px 0' }}>{HISTORY_WORDS.problem}</p>}
        {!failed && !shown && <p style={{ margin: '4px 0' }}>{HISTORY_WORDS.loading}</p>}
        {shown?.empty && <p style={{ margin: '4px 0' }}>{shown.empty}</p>}
      </div>
      {shown && !shown.empty && (
        <div style={{ overflowX: 'auto' }}>
          <table aria-labelledby="mm-restroom-pass-history-title" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th scope="col" style={{ ...cell, fontWeight: 900 }}>Date</th>
                <th scope="col" style={{ ...cell, fontWeight: 900 }}>Period</th>
                <th scope="col" style={{ ...cell, fontWeight: 900 }}>Time out</th>
                <th scope="col" style={{ ...cell, fontWeight: 900 }}>Type</th>
              </tr>
            </thead>
            <tbody>
              {shown.rows.map((row) => (
                <tr key={row.key} data-restroom-pass-history-row>
                  <td style={cell}>{row.date}</td>
                  <td style={cell}>{row.period}</td>
                  <td style={cell}>{row.minutes}</td>
                  <td style={cell}>{row.kind}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
