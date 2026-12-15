'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Icon } from '@/components/shared/Icon'
import { useDialogFocus } from '@/components/a11y/useDialogFocus'
import { SUGGEST_EVENT } from './SuggestButton'

// גוזר סוג ברירת-מחדל מהעמוד שממנו מציעים (האדמין יכול לראות גם את העמוד עצמו).
function typeForPath(path: string): string {
  if (path.startsWith('/breeds') || path.startsWith('/articles')) return 'breed'
  if (path.startsWith('/walks')) return 'route'
  if (path.startsWith('/map') || path.startsWith('/city') || path.startsWith('/cities') || path.startsWith('/community')) return 'park'
  return 'general'
}

// בעמודים האלה כבר יש מנגנון הצעה ייעודי/לא רלוונטי - לא מציגים את הכפתור הצף.
// במפה (/map) - כי יש שם כפתור "דווח על גינה חסרה" + כדי לא לכסות את המפה.
// בקהילה (/community) - חוויית הקהילה הסגורה לא צריכה כפתור הצעה כללי.
// בעמוד עיר (/city/...) יש טופס "מה חסר" ייעודי, ובכלים האינטראקטיביים הכפתור מכסה את הטופס בנייד.
const HIDE_ON = ['/admin', '/unsubscribe', '/privacy', '/terms', '/map', '/community', '/city/', '/tools/', '/near-me', '/search', '/quiz', '/polls', '/post-kit', '/how-we-check']

export function GlobalSuggest() {
  const pathname = usePathname() || '/'
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [details, setDetails] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error' | 'soon'>('idle')
  const boxRef = useRef<HTMLDivElement>(null)
  useDialogFocus(open, boxRef, reset)

  // הכפתור שבפוטר (SuggestButton) פותח את אותו חלון
  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener(SUGGEST_EVENT, show)
    return () => window.removeEventListener(SUGGEST_EVENT, show)
  }, [])

  const floating = !HIDE_ON.some((p) => pathname.startsWith(p))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (state === 'sending' || !name.trim()) return
    setState('sending')
    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: pathname, type: typeForPath(pathname), name, details }),
      })
      const data = await res.json()
      if (data.ok) setState('done')
      else if (data.configured === false) setState('soon')
      else setState('error')
    } catch {
      setState('error')
    }
  }

  function reset() {
    setOpen(false)
    setTimeout(() => { setName(''); setDetails(''); setState('idle') }, 200)
  }

  return (
    <>
      {floating && (
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="gsug-fab">
          <Icon name="bulb" size={22} /> יש לכם הצעה?
        </button>
      )}
      {/* בטלפון אין כפתור צף: הוא ישב על התשובות של הסקר ועל סופי שורות. שם החלון נפתח מהפוטר. */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .gsug-fab { position: fixed; bottom: 84px; inset-inline-end: 18px; z-index: 600; display: inline-flex; align-items: center; gap: 7px;
              background: var(--brand); color: #241a12; border: none; border-radius: 999px; padding: 11px 18px; font-size: 15px; font-weight: 800;
              font-family: inherit; cursor: pointer; box-shadow: 0 8px 24px rgba(201,154,91,.45); min-height: 48px; }
            .gsug-x { position: absolute; top: 6px; inset-inline-end: 6px; width: 44px; height: 44px; display: grid; place-items: center;
              background: none; border: none; border-radius: 12px; font-size: 20px; color: #5a4d3f; cursor: pointer; line-height: 1; }
            .gsug-field { display: grid; gap: 6px; font-size: 16px; font-weight: 800; color: var(--ink); }
            .gsug-field input, .gsug-field textarea { padding: 13px 16px; border-radius: 14px; border: 1.5px solid #94724a; font-size: 16px; font-weight: 400; font-family: inherit; color: inherit; }
            .gsug-field textarea { resize: vertical; }
            @media (max-width: 760px) { .gsug-fab { display: none; } }
            @media print { .gsug-fab { display: none; } }
          `,
        }}
      />

      {open && (
        <div
          role="dialog" aria-modal="true" aria-label="הצעה לתוספת"
          onClick={reset}
          style={{ position: 'fixed', inset: 0, zIndex: 12000, display: 'grid', placeItems: 'center', padding: 16, background: 'rgba(42,32,24,.55)', backdropFilter: 'blur(4px)' }}
        >
          <div ref={boxRef} onClick={(e) => e.stopPropagation()} className="card" style={{ width: 'min(440px, 100%)', padding: '26px 22px', position: 'relative' }}>
            <button type="button" onClick={reset} aria-label="סגירה" className="gsug-x"><span aria-hidden="true">✕</span></button>

            {state === 'done' ? (
              <div role="status" style={{ textAlign: 'center', padding: '8px 0' }}>
                <div style={{ fontSize: 19, fontWeight: 900, color: 'var(--ink)', marginTop: 4 }}>תודה! ההצעה התקבלה</div>
                <p style={{ fontSize: 16, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.6 }}>נעבור עליה ונוסיף אם היא מתאימה.</p>
                <button type="button" onClick={reset} className="btn btn-ghost" style={{ marginTop: 16 }}>סגירה</button>
              </div>
            ) : (
              <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
                <div>
                  <h2 style={{ fontSize: 21, fontWeight: 900, color: 'var(--ink)', margin: 0 }}>יש לכם הצעה?</h2>
                  <p style={{ fontSize: 14.5, color: '#5b4d3c', margin: '6px 0 0', lineHeight: 1.55 }}>
                    חסר גזע, גינה, מסלול או כל דבר אחר? ספרו לנו ונוסיף.
                  </p>
                </div>
                <label className="gsug-field">
                  מה תרצו שנוסיף?
                  <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
                </label>
                <label className="gsug-field">
                  פרטים (לא חובה)
                  <textarea value={details} onChange={(e) => setDetails(e.target.value)} maxLength={500} rows={3} />
                </label>
                <button type="submit" className="btn btn-primary" disabled={state === 'sending'} style={{ fontSize: 16 }}>
                  {state === 'sending' ? 'שולח...' : 'שליחת הצעה'}
                </button>
                {state === 'soon' && <div role="status" style={{ fontSize: 15, color: '#6f5426', textAlign: 'center' }}>התכונה נפתחת בקרוב</div>}
                {state === 'error' && <div role="alert" style={{ fontSize: 15, color: '#a23c2e', textAlign: 'center' }}>משהו השתבש. נסו שוב.</div>}
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
