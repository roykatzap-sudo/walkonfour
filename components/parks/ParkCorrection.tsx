'use client'

import { useState } from 'react'

/* "מצאתם טעות?" - נשלח לאותו תור הצעות שקיים בדפי הערים (/api/suggestions), ונבדק ידנית.
   לא מבקשים שם, טלפון או מייל. הודעת תודה מופיעה רק אחרי שהשרת אישר ששמר. */
export function ParkCorrection({ label, city }: { label: string; city: string }) {
  const [text, setText] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'soon' | 'error'>('idle')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (state === 'sending' || text.trim().length < 3) return
    setState('sending')
    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: window.location.pathname, city: city || null, type: 'park', name: `תיקון: ${label}`.slice(0, 80), details: text }),
      })
      const d = await res.json()
      setState(d.ok ? 'done' : d.configured === false ? 'soon' : 'error')
    } catch {
      setState('error')
    }
  }

  return (
    <details className="pk-fix">
      <summary>מצאתם טעות? שלחו תיקון</summary>
      {state === 'done' ? (
        <p role="status" className="pk-fix-ok">תודה. התיקון התקבל לבדיקה.</p>
      ) : (
        <form onSubmit={submit}>
          <label htmlFor="pk-fix-text">מה לא נכון? למשל: הגינה נסגרה, הכניסה מרחוב אחר, השם שונה.</label>
          <textarea id="pk-fix-text" rows={3} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
          <p className="pk-fix-note">כתבו רק על הגינה, בלי שמות וטלפונים.</p>
          <button type="submit" className="pk-btn pk-btn-main" disabled={state === 'sending' || text.trim().length < 3}>
            {state === 'sending' ? 'שולח...' : 'שליחת התיקון'}
          </button>
          <p role="status" aria-live="polite" className="pk-fix-err">
            {state === 'error' ? 'משהו השתבש. נסו שוב בעוד רגע.' : state === 'soon' ? 'השליחה עוד לא פעילה. נסו שוב בקרוב.' : ''}
          </p>
        </form>
      )}
    </details>
  )
}
