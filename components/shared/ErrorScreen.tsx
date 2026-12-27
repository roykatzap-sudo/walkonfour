'use client'

import { useEffect, useRef, useState } from 'react'

/** קובץ של האתר שכבר לא קיים: קורה למי שהשאיר לשונית פתוחה בזמן שהאתר התעדכן, או כשהרשת נופלת. */
const STALE = /ChunkLoadError|Loading (CSS )?chunk|dynamically imported module|Importing a module script failed/i
const KEY = 'kv-reloaded-at'

/** מרעננים לבד פעם אחת בדקה לכל היותר, כדי לא להיכנס ללופ. */
function mayReload(): boolean {
  try {
    const last = Number(window.sessionStorage.getItem(KEY) || 0)
    if (Date.now() - last < 60_000) return false
    window.sessionStorage.setItem(KEY, String(Date.now()))
    return true
  } catch {
    return false
  }
}

const button = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 48, padding: '0 24px', borderRadius: 100,
  fontSize: 17, fontWeight: 800, fontFamily: 'inherit', cursor: 'pointer', textDecoration: 'none',
} as const

export function ErrorScreen({ error }: { error: Error & { digest?: string } }) {
  const title = useRef<HTMLHeadingElement>(null)
  const stale = STALE.test(`${error?.name} ${error?.message}`)
  const [reloading, setReloading] = useState(false)

  useEffect(() => {
    if (stale && navigator.onLine && mayReload()) {
      setReloading(true)
      window.location.reload()
      return
    }
    title.current?.focus()
  }, [stale])

  if (reloading) return <main style={{ minHeight: '60vh' }} aria-busy="true" />

  // קישורים רגילים ולא ניווט פנימי: אחרי תקלה צריך טעינה נקייה
  return (
    <main style={{ maxWidth: 620, margin: '0 auto', padding: '120px 20px 80px', textAlign: 'center' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/wof/still/02-sniff-search.svg" alt="" width={170} height={142} style={{ display: 'block', margin: '0 auto 14px', borderRadius: 20 }} />
      <h1 ref={title} tabIndex={-1} style={{ fontSize: 'clamp(28px, 5vw, 40px)', lineHeight: 1.2, fontWeight: 900, margin: '0 0 12px', color: '#2a2018', outline: 'none' }}>
        העמוד נתקע
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, color: '#5a4d3f', margin: '0 auto 24px', maxWidth: 460 }}>
        {stale ? 'כנראה שהאתר התעדכן בזמן שהעמוד היה פתוח, או שהחיבור לרשת נקטע. רענון אמור לפתור את זה.' : 'התקלה אצלנו, לא אצלכם. ברוב המקרים רענון של העמוד פותר אותה.'}
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button type="button" onClick={() => window.location.reload()} style={{ ...button, background: '#2a2018', color: '#fff', border: 0 }}>רענון העמוד</button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" style={{ ...button, background: '#fff', color: '#2a2018', border: '1.5px solid #94724a' }}>לדף הבית</a>
      </div>
      <p style={{ fontSize: 17, lineHeight: 1.7, color: '#5a4d3f', margin: '26px 0 0' }}>
        הכלב במצב חירום עכשיו?{' '}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/emergency" style={{ color: '#7a5200', fontWeight: 800 }}>לעמוד החירום</a>
      </p>
      {error?.digest ? <p style={{ fontSize: 14.5, color: '#6b6055', margin: '18px 0 0' }}>מספר התקלה: <span dir="ltr">{error.digest}</span></p> : null}
    </main>
  )
}
