'use client'

/** כשהדפדפן חוסם העתקה: מציגים את הטקסט מסומן, כדי שאפשר יהיה להעתיק ביד. */
export function ManualCopy({ text }: { text: string }) {
  return (
    <label role="alert" style={{ display: 'block', width: '100%', flexBasis: '100%', fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>
      ההעתקה נחסמה בדפדפן. לחצו על הטקסט והעתיקו ידנית:
      <textarea
        readOnly
        rows={3}
        value={text}
        onFocus={(e) => e.currentTarget.select()}
        style={{ display: 'block', width: '100%', marginTop: 6, padding: '10px 12px', font: 'inherit', fontSize: 16, fontWeight: 500, color: '#2a2018', background: '#fff', border: '1.5px solid #94724a', borderRadius: 12 }}
      />
    </label>
  )
}
