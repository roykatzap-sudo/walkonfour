'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { GroupLink, GROUP_CLICKED_KEY } from '@/components/shared/GroupLink'
import { cameFromFacebook } from '@/lib/arrival'
import { cityThreadUrl, citySlugFromPath } from '@/lib/cityThreads'
import { GROUP_INVITES_ON } from '@/lib/social'
import { groupInviteFor, isQuietPath } from '@/lib/groupInvite'

/**
 * הזמנה צפה לקבוצת הפייסבוק. הכללים:
 * - רק אחרי שבאמת קראו: חצי דקה בעמוד (כשהלשונית פתוחה לפניכם) וגם גלילה של 40% ממנו.
 * - לכל היותר פעם אחת בביקור. עברו לעמוד אחר, היא לא חוזרת.
 * - סגרו אותה, או לחצו על קישור לקבוצה: לא מופיעה 30 יום.
 * - הדפדפן חוסם שמירה, ואי אפשר לזכור שסגרו? לא מציגים בכלל, כדי לא להציק בכל עמוד.
 * - לא בעמודי חירום, רפואה ואובדן, ולא בכלים ובטפסים (lib/groupInvite.ts).
 * - לא מכסה קישור, כפתור, שדה או מפה. נמדד לפי המקום האמיתי שלה במסך, והיא נעלמת כשמשהו כזה מתחתיה.
 * - לא גונבת פוקוס. אפשר להגיע אליה ב-Tab, ו-Escape סוגר.
 */
const CLOSED_KEY = 'kv-cta-closed-at'
const SHOWN_KEY = 'kv-cta-shown'
const QUIET_MS = 30 * 24 * 60 * 60_000
const MIN_SECONDS = 30
const MIN_DEPTH = 0.4
/** כמה זמן המקום צריך להישאר פנוי לפני שהיא מופיעה, כדי שלא תהבהב בזמן גלילה. */
const CLEAR_MS = 700

const CONTROLS = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, label, video, iframe, [role="button"], [role="tab"], [role="slider"], [contenteditable="true"], .leaflet-container'

function recent(key: string): boolean {
  const at = Number(window.localStorage.getItem(key) || 0)
  return at > 0 && Date.now() - at < QUIET_MS
}

/** מותר להציג? כל תקלה בזיכרון של הדפדפן נחשבת "לא". */
function mayShow(): boolean {
  try {
    const probe = 'kv-cta-probe'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    window.sessionStorage.setItem(probe, '1')
    window.sessionStorage.removeItem(probe)
    return !recent(CLOSED_KEY) && !recent(GROUP_CLICKED_KEY) && !window.sessionStorage.getItem(SHOWN_KEY)
  } catch {
    return false
  }
}

/** האם החלונית יושבת על משהו שלוחצים עליו, או שרואים במסך הזמנה אחרת לקבוצה. */
function blocked(box: HTMLElement): boolean {
  const r = box.getBoundingClientRect()
  const gap = 8
  const hits = (el: Element) => {
    if (box.contains(el)) return false
    const e = el.getBoundingClientRect()
    return e.width > 0 && e.height > 0
      && e.left < r.right + gap && e.right > r.left - gap && e.top < r.bottom + gap && e.bottom > r.top - gap
  }
  if (Array.from(document.querySelectorAll(CONTROLS)).some(hits)) return true
  // מסך נמוך (טלפון שוכב, זום גדול): החלונית תתפוס חלק גדול מדי ממנו
  if (window.innerHeight < 500) return true
  // הפוטר על המסך, או שהפוקוס בתוכו: לא מסתירים את הקישורים שלו
  if (document.activeElement?.closest('footer')) return true
  if (Array.from(document.querySelectorAll('footer')).some((f) => { const e = f.getBoundingClientRect(); return e.top < window.innerHeight && e.bottom > 0 })) return true
  // מקלידים: מחכים, גם אם השדה עצמו לא מכוסה (בנייד המקלדת מזיזה הכול).
  if (document.activeElement?.matches('input, select, textarea, [contenteditable="true"]')) return true
  return Array.from(document.querySelectorAll<HTMLElement>('a[data-group-src]')).some((a) => {
    if (box.contains(a) || a.dataset.groupSrc?.startsWith('nav')) return false
    const e = a.getBoundingClientRect()
    return e.width > 0 && e.height > 0 && e.bottom > 70 && e.top < window.innerHeight
  })
}

export function FacebookCTA() {
  const pathname = usePathname() || '/'
  const quiet = !GROUP_INVITES_ON || isQuietPath(pathname)
  // readyOn: העמוד שבו הגיע הזמן להזמין. החלונית קשורה אליו, ולכן לא עוברת לעמוד הבא.
  const [readyOn, setReadyOn] = useState<string | null>(null)
  const [visible, setVisible] = useState(false)
  const [closing, setClosing] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const ready = readyOn === pathname && !quiet

  // סופרים זמן קריאה ועומק גלילה, מחדש בכל עמוד.
  useEffect(() => {
    setReadyOn(null)
    setVisible(false)
    setClosing(false)
    if (quiet || !mayShow()) return
    let seconds = 0
    let depth = 0
    const onScroll = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight
      if (room > 0) depth = Math.max(depth, window.scrollY / room)
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') seconds += 1
      if (seconds < MIN_SECONDS || depth < MIN_DEPTH) return
      stop()
      if (mayShow()) setReadyOn(pathname)
    }, 1000)
    const stop = () => {
      window.clearInterval(timer)
      window.removeEventListener('scroll', onScroll)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return stop
  }, [pathname, quiet])

  // מופיעה רק כשהמקום פנוי, ונעלמת ברגע שמשהו לחיץ מגיע אליו.
  useEffect(() => {
    if (!ready) return
    let clearSince = 0
    const check = () => {
      const box = boxRef.current
      if (!box) return
      if (blocked(box)) {
        clearSince = 0
        setVisible(false)
        return
      }
      if (!clearSince) clearSince = Date.now()
      if (Date.now() - clearSince < CLEAR_MS) return
      try { window.sessionStorage.setItem(SHOWN_KEY, '1') } catch { /* נבדק כבר ב-mayShow */ }
      setVisible(true)
    }
    check()
    const timer = window.setInterval(check, 250)
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    document.addEventListener('focusin', check)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
      document.removeEventListener('focusin', check)
    }
  }, [ready])

  function dismiss() {
    try { window.localStorage.setItem(CLOSED_KEY, String(Date.now())) } catch { /* נבדק כבר ב-mayShow */ }
    setClosing(true)
    window.setTimeout(() => setReadyOn(null), 160)
  }

  useEffect(() => {
    if (!ready || !visible) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ready, visible])

  if (!ready) return null
  const copy = groupInviteFor(pathname)
  const slug = citySlugFromPath(pathname)
  const threadUrl = slug ? cityThreadUrl(slug) : null

  return (
    <div ref={boxRef} className={`fbcta${visible ? '' : ' waiting'}${closing ? ' closing' : ''}`} role="region" aria-label="הזמנה לקבוצת הפייסבוק">
      <div className="fbcta-row">
        <div className="fbcta-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="#fff"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.9 3.78-3.9 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.9h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94Z"/></svg>
        </div>
        <div className="fbcta-text">
          <div className="fbcta-title">{copy.title}</div>
          <div className="fbcta-sub">{copy.sub}</div>
        </div>
      </div>
      <GroupLink
        src={threadUrl ? 'popup-thread' : cameFromFacebook() ? 'popup-fb' : 'popup'}
        href={threadUrl ?? undefined}
        className="fbcta-btn"
        onClick={dismiss}
      >
        <span className="fbcta-long">לקבוצת הפייסבוק</span>
        <span className="fbcta-short" aria-hidden="true">לקבוצה בפייסבוק</span>
      </GroupLink>
      <button type="button" className="fbcta-x" aria-label="סגירת ההזמנה לקבוצה" onClick={dismiss}>
        <span aria-hidden="true">✕</span>
      </button>

      <style jsx>{`
        .fbcta {
          position: fixed;
          inset-inline-start: 20px;
          bottom: 20px;
          z-index: 490; /* מתחת לתפריט (500) ולמגירה בנייד (600) */
          width: min(350px, calc(100vw - 32px));
          background: #fff;
          border: 1px solid rgba(201, 154, 91, 0.3);
          border-radius: 20px;
          box-shadow: 0 18px 50px rgba(42, 32, 24, 0.22);
          padding: 18px 18px 16px;
          animation: fbcta-in 0.26s cubic-bezier(0.23, 1, 0.32, 1) both;
        }
        .fbcta.waiting { visibility: hidden; pointer-events: none; animation: none; }
        .fbcta.closing { animation: fbcta-out 0.16s ease-out forwards; }
        @keyframes fbcta-in { from { opacity: 0; transform: translateY(12px) scale(0.97); } to { opacity: 1; transform: none; } }
        @keyframes fbcta-out { to { opacity: 0; transform: translateY(16px); } }
        .fbcta-x {
          position: absolute; top: 6px; inset-inline-end: 6px;
          width: 44px; height: 44px; border: none; background: transparent;
          color: #5a4d3c; font-size: 17px; cursor: pointer; border-radius: 50%;
          display: grid; place-items: center;
        }
        .fbcta-x:focus-visible, .fbcta :global(.fbcta-btn:focus-visible) { outline: 3px solid #5c3d17; outline-offset: 2px; }
        .fbcta-row { display: flex; gap: 12px; align-items: flex-start; padding-inline-end: 34px; }
        .fbcta-ico { flex: none; width: 46px; height: 46px; border-radius: 14px; background: #1877f2; display: grid; place-items: center; }
        .fbcta-title { font-weight: 900; font-size: 18px; color: var(--ink); line-height: 1.3; }
        .fbcta-sub { font-size: 15.5px; color: #5b4d3c; margin-top: 4px; line-height: 1.6; }
        .fbcta :global(.fbcta-btn) {
          display: flex; align-items: center; justify-content: center; min-height: 50px; margin-top: 14px;
          background: #1565d8; color: #fff; font-weight: 800; font-size: 17px;
          padding: 0 16px; border-radius: 14px; text-decoration: none;
          transition: filter 160ms ease, transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
        }
        .fbcta :global(.fbcta-btn:active), .fbcta-x:active { transform: scale(0.97); }
        @media (hover: hover) and (pointer: fine) {
          .fbcta :global(.fbcta-btn:hover) { filter: brightness(1.07); }
          .fbcta-x:hover { background: #f3ece0; }
        }
        .fbcta-short { display: none; }

        /* נייד: פס נמוך לרוחב המסך, בלי הטקסט המשני - כדי לא להסתיר תוכן */
        @media (max-width: 600px) {
          .fbcta {
            /* משאירים מקום לכפתור הנגישות שבפינה השנייה */
            inset-inline: 10px 76px; bottom: 10px; width: auto;
            display: flex; align-items: center; gap: 6px; padding: 8px 12px; padding-inline-end: 2px; border-radius: 16px;
          }
          .fbcta-row { flex: 1; min-width: 0; align-items: center; padding-inline-end: 0; gap: 10px; }
          .fbcta-ico { display: none; }
          .fbcta-title { font-size: 15.5px; line-height: 1.3; }
          .fbcta-long { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
          .fbcta-short { display: inline; }
          .fbcta-sub { display: none; }
          .fbcta :global(.fbcta-btn) { margin-top: 0; min-height: 48px; width: 92px; padding: 4px 8px; font-size: 15.5px; line-height: 1.2; text-align: center; flex: none; position: relative; }
          .fbcta-x { position: static; flex: none; width: 44px; height: 44px; }
        }
        @media (prefers-reduced-motion: reduce) { .fbcta, .fbcta.closing { animation: none; } .fbcta :global(.fbcta-btn) { transition: none; } .fbcta :global(.fbcta-btn:active), .fbcta-x:active { transform: none; } }
        @media print { .fbcta { display: none; } }
      `}</style>
    </div>
  )
}
