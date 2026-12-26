// THE STUDENT'S OWN SENTENCES, SHOWN TO A TEACHER (Q459).
//
// Why a skill is suggested, or closed, is written once, for the student. A teacher looking at the
// student's Path reads the same sentences under this label, so the two can never drift apart. On the
// student's own screen (`on` false) nothing is added.
export default function StudentReads({ on = false, children }) {
  if (!on) return children;
  return (
    <div data-student-reads>
      <p style={{ margin: '0 0 3px', fontSize: 'calc(11 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-muted)' }}>What the student reads</p>
      {children}
    </div>
  );
}
