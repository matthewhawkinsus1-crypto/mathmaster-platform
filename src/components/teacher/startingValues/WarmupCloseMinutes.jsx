/*
 * WHEN THE WARM-UP CLOSES, ON THE LESSON (S26; behind TEACHING_SETTINGS).
 * Ten minutes into class was written into every lesson with no box for it. A
 * class can now start with another number, so the lesson has to show it.
 */
export default function WarmupCloseMinutes({ draft, setDraft, labelStyle, inputStyle }) {
  if (draft.warmupEnabled === false) return null;
  const opens = Number(String(draft.warmupMinutesBeforeStart ?? '').trim() || 7);
  const minutes = draft.warmupCloseMinutesAfterStart ?? 10;
  return (
    <>
      <label style={{ ...labelStyle, marginTop: 12, maxWidth: 320 }}>
        Close after class starts (minutes)
        <input type="number" min="1" max="60" value={minutes} onChange={(event) => { const { value } = event.target; setDraft((current) => ({ ...current, warmupCloseMinutesAfterStart: value })); }} style={inputStyle} />
      </label>
      <p style={{ margin: '10px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.5 }}>
        The Warm-Up opens {opens > 0 ? `${opens} minutes before that class begins` : 'as class starts'} and closes {minutes || 10} minutes after it starts, only on its instructional date. You can close it early from the Live Class Hub; students keep their saved work but the section becomes read-only.
      </p>
    </>
  );
}
