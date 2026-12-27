'use client'

import { useEffect, useState } from 'react'
import { timeLimit } from '@/lib/timeLimit'

/* טופס פנייה אחד לשלושה דברים: טעות במידע, זכויות יוצרים, פרטיות.
   נשמר באותה טבלה של ההצעות (/api/suggestions) ומופיע בפאנל הניהול, לשונית ההצעות.
   המגבלות של השרת: name עד 80 תווים, page עד 120, details עד 500. לכן השדות כאן
   קצרים יותר, כדי ששום דבר לא ייחתך בשקט. */

const KINDS = [
  { key: 'mistake', label: 'טעות במידע', name: 'דיווח: טעות במידע' },
  { key: 'rights', label: 'זכויות יוצרים', name: 'דחוף, דיווח: זכויות יוצרים' },
  { key: 'privacy', label: 'פרטיות', name: 'דחוף, דיווח: פרטיות' },
] as const
type Kind = (typeof KINDS)[number]['key']

export function ReportForm() {
  const [kind, setKind] = useState<Kind>('mistake')
  const [link, setLink] = useState('')
  const [what, setWhat] = useState('')
  const [relation, setRelation] = useState('')
  const [contact, setContact] = useState('')
  const [missing, setMissing] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'off' | 'error'>('idle')

  // מי שהגיע מהקישור "דיווח על בעיית זכויות או פרטיות" מתחיל מהסוג הנכון
  useEffect(() => {
    const sync = () => { if (window.location.hash === '#rights') setKind('rights') }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const formal = kind !== 'mistake'

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (state === 'sending') return
    // required של הדפדפן מקבל גם רווח
    const empty = !link.trim() ? 'hwc-link' : !what.trim() ? 'hwc-what' : null
    if (empty) {
      setMissing(empty === 'hwc-link' ? 'חסר קישור או שם של עמוד.' : 'חסר תיאור של הבעיה.')
      document.getElementById(empty)?.focus()
      return
    }
    setMissing('')
    setState('sending')
    const details = [
      what.trim(),
      formal && relation.trim() ? `הקשר לחומר: ${relation.trim()}` : '',
      contact.trim() ? `לחזור אל: ${contact.trim()}` : '',
    ].filter(Boolean).join(' | ')
    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: link.trim(), type: 'other', name: KINDS.find((k) => k.key === kind)!.name, details }),
        signal: timeLimit(),
      })
      const data = await res.json()
      setState(data.ok ? 'done' : data.configured === false ? 'off' : 'error')
    } catch {
      setState('error')
    }
  }

  if (state === 'done') {
    return (
      <div className="hwc-done" role="status">
        <strong>הפנייה נשמרה.</strong> היא מחכה לנו בלוח הניהול של האתר.
        {contact.trim() ? ' אם נצטרך פרט נוסף, נחזור אליכם בדרך שהשארתם.' : ' לא השארתם דרך לחזור אליכם, ולכן לא נוכל לענות אישית.'}
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="hwc-form">
      <fieldset>
        <legend>על מה הפנייה?</legend>
        <div className="hwc-kinds">
          {KINDS.map((k) => (
            <label key={k.key} className={kind === k.key ? 'hwc-kind on' : 'hwc-kind'}>
              <input type="radio" name="hwc-kind" value={k.key} checked={kind === k.key} onChange={() => setKind(k.key)} />
              {k.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="hwc-link">קישור לעמוד, או שם העמוד</label>
      <input id="hwc-link" value={link} onChange={(e) => setLink(e.target.value)} required maxLength={120} dir="auto" />
      <label htmlFor="hwc-what">{formal ? 'באיזה טקסט, תמונה או פרט מדובר, ומה הבעיה?' : 'מה לא נכון, ומה הנכון? אם יש מקור, הוסיפו אותו'}</label>
      <textarea id="hwc-what" value={what} onChange={(e) => setWhat(e.target.value)} required maxLength={300} rows={4} aria-describedby="hwc-count" />
      <span id="hwc-count" className="hwc-hint">עד 300 תווים</span>
      {formal && (
        <>
          <label htmlFor="hwc-rel">מה הקשר שלכם לחומר?</label>
          <input id="hwc-rel" value={relation} onChange={(e) => setRelation(e.target.value)} maxLength={60} placeholder="למשל: צילמתי את התמונה, או: אני מופיע בה" />
        </>
      )}
      <label htmlFor="hwc-contact">מייל לתשובה (לא חובה)</label>
      <input id="hwc-contact" value={contact} onChange={(e) => setContact(e.target.value)} maxLength={80} dir="auto" aria-describedby="hwc-contact-h" />
      <span id="hwc-contact-h" className="hwc-hint">מייל, רק אם אתם רוצים תשובה. הפרטים נשמרים אצלנו, משמשים רק לטיפול בפנייה ולא מתפרסמים. אין צורך לשלוח תעודה מזהה.</span>
      <button type="submit" className="btn btn-primary kv-press" disabled={state === 'sending'}>{state === 'sending' ? 'שולח...' : 'שליחת הפנייה'}</button>
      <div role="alert" className="hwc-err">
        {missing}
        {state === 'off' && 'הטופס לא פעיל כרגע והפנייה לא נשמרה. נסו שוב מאוחר יותר.'}
        {state === 'error' && 'הפנייה לא נשמרה. נסו שוב בעוד רגע.'}
      </div>
    </form>
  )
}
