'use client'

/* ════════════════════════════════════════════════════════════
   עיון במדריכים: חיפוש, סינון לפי נושא, ורשימה לפי קטגוריות.
   כל הקישורים נמצאים ב-HTML גם בלי JavaScript, כדי שמנועי חיפוש
   יראו את כולם. מה שמקופל מוסתר ב-CSS בלבד. החיפוש רץ בדפדפן,
   ומה שמקלידים לא נשלח לשום מקום.
   ════════════════════════════════════════════════════════════ */

import { useEffect, useMemo, useRef, useState } from 'react'
import { QuietLink as Link } from '@/components/shared/QuietLink'

export type GuideCard = { slug: string; title: string; excerpt: string; category: string; readMinutes: number; photo: string }

const img = (id: string, w: number) => `https://images.unsplash.com/${id}?w=${w}&auto=format&fit=crop&q=55`

/** סדר הקטגוריות בעמוד. קטגוריה חדשה שלא כאן תופיע בסוף. */
const ORDER = ['בריאות', 'התנהגות', 'אילוף', 'בטיחות', 'גור חדש', 'תזונה', 'טיולים', 'עלויות']
/** כמה מדריכים רואים לפני שפותחים קטגוריה: במחשב ובטלפון */
const FIRST = 6
const FIRST_PHONE = 4

const clean = (s: string) => s.replace(/["'״׳.,?!:()-]/g, ' ').replace(/\s+/g, ' ').trim()
/** "בחילה" מוצאת גם "מבחילה", ו"נובח" מוצא גם "נובחים": מחפשים תת-מחרוזת, בלי אות שימוש אם צריך. */
function hits(hay: string, q: string) {
  return clean(q).split(' ').filter(Boolean).every((w) => hay.includes(w) || (w.length > 3 && /^[הבלמכשו]/.test(w) && hay.includes(w.slice(1))))
}

/** תמונה רק במקטע החדשות. ברשימה הארוכה טקסט נסרק מהר יותר, והעמוד קל יותר. */
function Card({ g, photo = false }: { g: GuideCard; photo?: boolean }) {
  return (
    <Link href={`/guides/${g.slug}`} className={photo ? 'gb-card' : 'gb-card gb-text'} prefetch={false}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {photo && <img src={img(g.photo, 480)} alt="" width={480} height={260} decoding="async" />}
      <span className="gb-body">
        <span className="gb-title">{g.title}</span>
        <span className="gb-ex">{g.excerpt}</span>
        <span className="gb-meta">{g.category} · {g.readMinutes} דקות קריאה</span>
      </span>
    </Link>
  )
}

export function GuidesBrowser({ guides, now }: { guides: GuideCard[]; now: GuideCard[] }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const ready = useRef(false)

  const groups = useMemo(() => {
    const names = Array.from(new Set(guides.map((g) => g.category)))
    names.sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99))
    return names.map((name) => ({ name, items: guides.filter((g) => g.category === name) }))
  }, [guides])
  const hay = useMemo(() => new Map(guides.map((g) => [g.slug, clean(`${g.title} ${g.excerpt} ${g.category}`)])), [guides])

  // הסינון נשמר בכתובת, כדי שאפשר יהיה לשלוח קישור לנושא ולחזור אחורה בלי לאבד אותו
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    const c = p.get('c') ?? ''
    if (groups.some((g) => g.name === c)) setCat(c)
    setQ(p.get('q') ?? '')
  }, [groups])
  useEffect(() => {
    if (!ready.current) { ready.current = true; return }
    const p = new URLSearchParams()
    if (cat) p.set('c', cat)
    if (q.trim()) p.set('q', q.trim())
    const s = p.toString()
    window.history.replaceState(window.history.state, '', s ? `/guides?${s}` : '/guides')
  }, [q, cat])

  const filtering = q.trim().length > 1 || cat !== ''
  const found = useMemo(
    () => (filtering ? guides.filter((g) => (!cat || g.category === cat) && (q.trim().length < 2 || hits(hay.get(g.slug)!, q))) : []),
    [filtering, guides, cat, q, hay],
  )

  return (
    <div className="gb">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <form role="search" className="gb-search" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur() }}>
        <label htmlFor="gb-q">מה קורה עם הכלב?</label>
        <span className="gb-field">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>
          <input id="gb-q" type="search" enterKeyHint="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder="למשל: מקיא, נובח, אוזניים" />
          {q && <button type="button" className="gb-clear" onClick={() => setQ('')}>ניקוי</button>}
        </span>
      </form>

      <div className="gb-chips" role="group" aria-label="סינון לפי נושא">
        <button type="button" aria-pressed={cat === ''} onClick={() => setCat('')}>הכל <small>{guides.length}</small></button>
        {groups.map((g) => (
          <button key={g.name} type="button" aria-pressed={cat === g.name} onClick={() => setCat(cat === g.name ? '' : g.name)}>{g.name} <small>{g.items.length}</small></button>
        ))}
      </div>

      <p className="gb-count" role="status">{filtering ? (found.length === 1 ? 'מדריך אחד' : `${found.length} מדריכים`) : ''}</p>

      {filtering && (found.length > 0 ? (
        <div className="gb-grid">{found.map((g) => <Card key={g.slug} g={g} />)}</div>
      ) : (
        <div className="gb-empty">
          <p><strong>לא מצאנו מדריך על זה.</strong> נסו מילה אחת קצרה, או שאלו בקבוצת הפייסבוק שלנו. אנשים שם עונים, וככה גם נדע על מה לכתוב.</p>
          <p className="gb-empty-a">
            <Link href="/facebook" className="btn btn-primary">לשאול בקבוצה</Link>
            <button type="button" className="gb-more" onClick={() => { setQ(''); setCat('') }}>לכל המדריכים</button>
          </p>
        </div>
      ))}

      <div hidden={filtering}>
        <section aria-labelledby="gb-now" className="gb-now">
          <h2 id="gb-now">עכשיו בחדשות</h2>
          <div className="gb-grid">{now.map((g) => <Card key={g.slug} g={g} photo />)}</div>
        </section>
        {groups.map((g) => {
          const all = open[g.name]
          const n = g.items.length
          return (
            <section key={g.name} aria-labelledby={`gb-${g.name}`} className="gb-sec">
              <h2 id={`gb-${g.name}`}>{g.name} <small>{g.items.length} מדריכים</small></h2>
              <div className="gb-grid" id={`gbl-${g.name}`} data-open={all ? '' : undefined}>{g.items.map((x) => <Card key={x.slug} g={x} />)}</div>
              {n > FIRST_PHONE && (
                <button type="button" className={n > FIRST ? 'gb-more' : 'gb-more gb-phone'} aria-expanded={!!all} aria-controls={`gbl-${g.name}`} onClick={() => setOpen({ ...open, [g.name]: !all })}>
                  {all ? 'להציג פחות' : `לכל ${n} המדריכים בנושא ${g.name}`}
                </button>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}

const CSS = `
.gb-search label { display: block; font-size: 20px; font-weight: 900; color: #2a2018; margin-bottom: 8px; }
.gb-field { display: flex; align-items: center; gap: 10px; background: #fff; border: 2px solid rgba(201,154,91,.5); border-radius: 16px; padding: 0 16px; color: #7a5226; }
.gb-field:focus-within { border-color: #7a5226; outline: 3px solid rgba(201,154,91,.35); }
.gb-field input { flex: 1; min-width: 0; min-height: 56px; border: 0; background: none; font: inherit; font-size: 18px; color: #2a2018; outline: none; }
.gb-field input::placeholder { color: #75695a; opacity: 1; }
.gb-field input::-webkit-search-cancel-button { display: none; }
.gb-clear { min-height: 44px; padding: 0 10px; border: 0; background: none; font: inherit; font-size: 15.5px; font-weight: 800; color: #7a5226; cursor: pointer; }
.gb-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 0; }
.gb-chips button { min-height: 46px; padding: 8px 16px; border-radius: 999px; border: 1.5px solid rgba(201,154,91,.5); background: #fff; font: inherit; font-size: 16px; font-weight: 800; color: #4a3b2a; cursor: pointer; touch-action: manipulation; transition: transform .14s ease-out, background-color .14s ease-out, color .14s ease-out; }
.gb-chips small { font-size: 13.5px; font-weight: 700; color: #6d5f4e; margin-inline-start: 3px; }
.gb-chips button[aria-pressed="true"] { background: #2a2018; border-color: #2a2018; color: #fff; }
.gb-chips button[aria-pressed="true"] small { color: #f0d49a; }
.gb-chips button:active, .gb-more:active, .gb-card:active { transform: scale(.98); }
.gb-count { min-height: 26px; margin: 12px 0 8px; font-size: 16px; font-weight: 700; color: #5f574c; }
.gb-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(290px, 100%), 1fr)); gap: 14px; }
.gb-now .gb-grid { grid-template-columns: repeat(auto-fill, minmax(min(236px, 100%), 1fr)); }
.gb-sec, .gb-now { margin: 0 0 40px; }
.gb-sec h2, .gb-now h2 { font-size: 27px; font-weight: 900; color: #2a2018; margin: 0 0 14px; }
.gb-sec h2 small { font-size: 16px; font-weight: 700; color: #6d5f4e; margin-inline-start: 6px; }
.gb-now { background: #fdf6e9; border: 1px solid rgba(201,154,91,.3); border-radius: 22px; padding: 20px; }
.gb-sec .gb-grid:not([data-open]) > :nth-child(n+${FIRST + 1}) { display: none; }
.gb-card { display: flex; flex-direction: column; overflow: hidden; background: #fff; border: 1px solid rgba(42,32,24,.1); border-radius: 18px; text-decoration: none; color: #2a2018; box-shadow: var(--shadow-sm); transition: transform .16s ease-out, border-color .16s ease-out; }
.gb-card img { display: block; width: 100%; height: 150px; object-fit: cover; background: #f1e6d4; }
.gb-text { border-inline-start: 4px solid #c99a5b; }
.gb-body { display: flex; flex-direction: column; gap: 6px; padding: 16px; flex: 1; }
.gb-title { font-size: 19px; font-weight: 900; line-height: 1.35; }
.gb-ex { font-size: 16px; line-height: 1.6; color: #4f463b; }
.gb-meta { margin-top: auto; padding-top: 4px; font-size: 14.5px; font-weight: 700; color: #7a5226; }
.gb-card:focus-visible, .gb-chips button:focus-visible, .gb-more:focus-visible, .gb-clear:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
.gb-more { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; margin-top: 16px; padding: 10px 22px; border-radius: 999px; border: 1.5px solid #7a5226; background: #fff; font: inherit; font-size: 16.5px; font-weight: 800; color: #7a5226; cursor: pointer; transition: transform .14s ease-out; }
.gb-empty { background: #fff; border: 1px solid rgba(201,154,91,.35); border-radius: 18px; padding: 22px; margin-bottom: 30px; font-size: 17px; line-height: 1.7; color: #3a3128; }
.gb-empty p { margin: 0; }
.gb-empty .gb-empty-a { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 14px; }
.gb-empty .gb-more { margin-top: 0; }
@media (min-width: 641px) { .gb-phone { display: none; } }
@media (hover: hover) and (pointer: fine) { .gb-card:hover { border-color: #c99a5b; } }
@media (max-width: 640px) {
  .gb-grid, .gb-now .gb-grid { grid-template-columns: 1fr; gap: 12px; }
  .gb-card { flex-direction: row; }
  .gb-card img { width: 104px; height: auto; min-height: 118px; flex: none; }
  .gb-body { padding: 12px 14px; }
  .gb-title { font-size: 17.5px; }
  .gb-ex { font-size: 15.5px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .gb-now { padding: 16px 12px; }
  .gb-more { width: 100%; }
  .gb-sec .gb-grid:not([data-open]) > :nth-child(n+${FIRST_PHONE + 1}) { display: none; }
}
@media (prefers-reduced-motion: reduce) { .gb-chips button, .gb-more, .gb-card { transition: none; } }
`
