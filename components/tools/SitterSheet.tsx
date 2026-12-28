'use client'

import { useState } from 'react'
import { fitText, wrapAll } from '@/lib/canvasText'

/**
 * דף למי ששומר על הכלב: אוכל, תרופות, טיולים, פחדים, טלפונים ומה עושים בחירום.
 * הכול נוצר בדפדפן. הפרטים לא נשלחים לשרת ולא נשמרים, גם לא במכשיר.
 * אפשר למלא ולשלוח כתמונה, להדפיס, או להדפיס ריק ולמלא ביד.
 */

const CREDIT = 'הוכן באתר קהילה על ארבע · walkonfour.org'
const INK = '#241a12'
const GOLD = '#c99a5b'

type Field = { key: string; label: string; hint?: string; ltr?: boolean; max: number; long?: boolean }
type Group = { title: string; fields: Field[] }

const GROUPS: Group[] = [
  {
    title: 'טלפונים',
    fields: [
      { key: 'owner', label: 'הטלפון שלנו', ltr: true, max: 30 },
      { key: 'close', label: 'אדם קרוב, אם אנחנו לא עונים', hint: 'שם וטלפון', max: 60 },
      { key: 'vet', label: 'הווטרינר הקבוע', hint: 'שם וטלפון', max: 60 },
      { key: 'night', label: 'וטרינר שפתוח בלילה ובשבת', hint: 'שם, טלפון וכתובת', max: 90 },
      { key: 'budget', label: 'עד איזה סכום אפשר לאשר טיפול בלי להשיג אותנו', hint: 'למשל: עד 1,500 ש"ח', max: 60 },
    ],
  },
  {
    title: 'היום שלו',
    fields: [
      { key: 'food', label: 'אוכל: מה, כמה ובאיזו שעה', hint: 'למשל: כוס אחת ב-7:00 ובשעה 19:00', max: 160, long: true },
      { key: 'meds', label: 'תרופות: מה, כמה ומתי', hint: 'מעתיקים מהמדבקה של הווטרינר', max: 160, long: true },
      { key: 'walks', label: 'טיולים: מתי, כמה זמן ואיפה', max: 160, long: true },
      { key: 'sleep', label: 'איפה ישן, וכמה זמן נשאר לבד', max: 120, long: true },
    ],
  },
  {
    title: 'חשוב לדעת',
    fields: [
      { key: 'no', label: 'מה אסור לו', hint: 'למשל: עצמות, ספה, אוכל מהשולחן, אלרגיה לעוף', max: 160, long: true },
      { key: 'fear', label: 'ממה הוא מפחד, ומה מרגיע אותו', max: 160, long: true },
      { key: 'dogs', label: 'איך הוא עם כלבים, ילדים וזרים', max: 160, long: true },
      { key: 'where', label: 'איפה הרצועה, האוכל והפנקס', max: 120, long: true },
      { key: 'chip', label: 'מספר שבב', ltr: true, max: 20 },
    ],
  },
]

/* לפי עמוד הבריאות והחירום של האתר (lib/health.ts), שם נמצאים ההסברים והמקורות. */
const URGENT = [
  'קשה לו לנשום, הוא התמוטט או לא מגיב',
  'פרכוס',
  'בטן נפוחה וקשה, והוא מנסה להקיא ולא יוצא כלום',
  'אכל שוקולד, ענבים, בצל, מסטיק, תרופה או רעל. לא גורמים לו להקיא',
  'חולשה או התנשפות שלא נרגעת אחרי חום',
  'מנסה להשתין ולא יוצא, או דימום שלא נעצר',
]

export function SitterSheet() {
  const [v, setV] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ text: string; bad: boolean } | null>(null)

  const val = (k: string) => (v[k] ?? '').trim()
  const set = (k: string, x: string) => setV((s) => ({ ...s, [k]: x }))
  const title = val('name') ? `הדף של ${val('name')}` : 'דף למי ששומר על הכלב'
  const filled = GROUPS.some((g) => g.fields.some((f) => val(f.key)))

  async function build(): Promise<Blob | null> {
    const W = 1080, PAD = 60, TW = W - PAD * 2
    const family = getComputedStyle(document.body).fontFamily || 'Arial, sans-serif'
    try { await document.fonts.ready } catch { /* ממשיכים עם הגופן שיש */ }
    const m = document.createElement('canvas').getContext('2d')
    if (!m) return null
    m.direction = 'rtl'

    // קודם מודדים ואז מציירים. התמונה מתארכת לפי הטקסט, ושום שורה לא נחתכת.
    const LABEL = `800 32px ${family}`, VALUE = `700 42px ${family}`, GROUP = `900 46px ${family}`, LIST = `700 36px ${family}`
    const head = fitText(m, title, TW, { weight: 900, family, size: 74, min: 44 }, 2)
    const headH = 60 + head.lines.length * head.size * 1.2
    m.font = VALUE
    const groups = GROUPS.map((g) => ({
      title: g.title,
      rows: g.fields.filter((f) => val(f.key)).map((f) => ({ label: f.label, ltr: !!f.ltr, lines: wrapAll(m, val(f.key), TW) })),
    })).filter((g) => g.rows.length)
    const back = val('back') ? wrapAll(m, `חוזרים: ${val('back')}`, TW) : []
    m.font = LIST
    const urgent = URGENT.map((u) => wrapAll(m, u, TW - 90))

    let H = headH + 40 + back.length * 54
    for (const g of groups) { H += 90; for (const r of g.rows) H += 50 + r.lines.length * 52 + 14 }
    const boxH = 100 + urgent.reduce((n, l) => n + l.length * 48 + 8, 0)
    H += 40 + boxH + 110

    const c = document.createElement('canvas')
    c.width = W; c.height = Math.ceil(H)
    const ctx = c.getContext('2d')
    if (!ctx) return null
    ctx.direction = 'rtl'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fffaf1'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = INK
    ctx.fillRect(0, 0, W, headH)
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.font = head.font
    head.lines.forEach((ln, i) => ctx.fillText(ln, W / 2, 30 + head.size * 0.62 + i * head.size * 1.2))

    ctx.textAlign = 'right'
    const X = W - PAD
    let y = headH + 50
    ctx.fillStyle = INK
    ctx.font = VALUE
    for (const ln of back) { ctx.fillText(ln, X, y); y += 54 }
    for (const g of groups) {
      y += 44
      ctx.font = GROUP
      ctx.fillStyle = INK
      ctx.fillText(g.title, X, y)
      ctx.fillStyle = GOLD
      ctx.fillRect(PAD, y + 32, TW, 4)
      y += 66
      for (const r of g.rows) {
        ctx.font = LABEL
        ctx.fillStyle = '#7a5a2e'
        ctx.fillText(r.label, X, y)
        y += 48
        ctx.font = VALUE
        ctx.fillStyle = INK
        ctx.direction = r.ltr ? 'ltr' : 'rtl'
        for (const ln of r.lines) { ctx.fillText(ln, X, y); y += 52 }
        ctx.direction = 'rtl'
        y += 14
      }
    }
    y += 10
    ctx.fillStyle = '#fdeceb'
    ctx.fillRect(PAD - 20, y, TW + 40, boxH)
    ctx.fillStyle = '#a3271c'
    ctx.font = `900 42px ${family}`
    ctx.fillText('מתקשרים לווטרינר מיד אם:', X, y + 50)
    y += 110
    ctx.font = LIST
    for (const lines of urgent) {
      ctx.fillStyle = '#a3271c'
      ctx.beginPath(); ctx.arc(X - 14, y, 8, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = INK
      for (const ln of lines) { ctx.fillText(ln, X - 44, y); y += 48 }
      y += 8
    }
    ctx.fillStyle = '#6b6156'
    ctx.textAlign = 'center'
    ctx.font = `600 27px ${family}`
    ctx.fillText(CREDIT, W / 2, H - 42)
    return await new Promise<Blob | null>((resolve) => c.toBlob((b) => resolve(b), 'image/jpeg', 0.92))
  }

  async function share() {
    if (!filled) { setMsg({ text: 'כתבו קודם לפחות פרט אחד, למשל טלפון או שעות האוכל.', bad: true }); return }
    setBusy(true); setMsg(null)
    try {
      const blob = await build()
      if (!blob) { setMsg({ text: 'לא הצלחנו ליצור את התמונה בדפדפן הזה. אפשר להדפיס או לצלם מסך.', bad: true }); return }
      const file = new File([blob], 'dog-sitter-sheet.jpg', { type: 'image/jpeg' })
      const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean }
      if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
        try { await nav.share({ files: [file], title }); return } catch (e) {
          // ביטלו את חלון השיתוף: לא מורידים קובץ שלא ביקשו
          if ((e as DOMException)?.name === 'AbortError') return
        }
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = 'dog-sitter-sheet.jpg'; a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 4000)
      setMsg({ text: 'התמונה ירדה למכשיר. עכשיו אפשר לשלוח אותה בהודעה.', bad: false })
    } finally { setBusy(false) }
  }

  const input = (f: Field) => {
    const props = {
      value: v[f.key] ?? '',
      maxLength: f.max,
      placeholder: f.hint,
      dir: f.ltr ? ('ltr' as const) : undefined,
      autoComplete: 'off',
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(f.key, e.target.value),
    }
    return (
      <label key={f.key} className="sit-f">
        <span>{f.label}</span>
        {f.long ? <textarea rows={2} {...props} /> : <input type="text" inputMode={f.key === 'owner' ? 'tel' : f.key === 'chip' ? 'numeric' : undefined} {...props} />}
      </label>
    )
  }

  return (
    <div className="sit">
      <form className="sit-form no-print" onSubmit={(e) => e.preventDefault()}>
        {input({ key: 'name', label: 'שם הכלב', max: 24 })}
        {input({ key: 'back', label: 'מתי חוזרים', hint: 'יום ושעה', max: 40 })}
        {GROUPS.map((g) => (
          <fieldset key={g.title} className="sit-g">
            <legend>{g.title}</legend>
            {g.fields.map(input)}
          </fieldset>
        ))}
        <div className="sit-actions">
          <button type="button" className="sit-b sit-b1" onClick={share} disabled={busy}>{busy ? 'מכין תמונה...' : 'שליחה כתמונה'}</button>
          <button type="button" className="sit-b" onClick={() => window.print()}>{filled ? 'הדפסה' : 'הדפסת דף ריק'}</button>
        </div>
        <p className={`sit-msg${msg?.bad ? ' sit-bad' : ''}`} role="status" aria-live="polite">{msg?.text}</p>
        <p className="sit-note">הפרטים לא נשלחים לאתר ולא נשמרים אחרי שסוגרים את העמוד. קוד לדלת או לאזעקה עדיף למסור בעל פה.</p>
      </form>

      <section className="sit-sheet" aria-label="תצוגה מקדימה של הדף">
        <div className="sit-head">{title}</div>
        <div className="sit-body">
          {!val('name') && <p className="sit-back"><b>שם הכלב:</b> <i className="sit-line" /></p>}
          <p className="sit-back"><b>חוזרים:</b> {val('back') || <i className="sit-line" />}</p>
          {GROUPS.map((g) => (
            <div key={g.title} className="sit-sec">
              <div className="sit-h">{g.title}</div>
              <dl>
                {g.fields.map((f) => (
                  <div key={f.key} className={f.long ? 'sit-long' : undefined}>
                    <dt>{f.label}</dt>
                    <dd>{val(f.key) ? (f.ltr ? <bdi dir="ltr">{val(f.key)}</bdi> : val(f.key)) : <i className="sit-line" />}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <div className="sit-urgent">
            <div className="sit-h">מתקשרים לווטרינר מיד אם:</div>
            <ul>{URGENT.map((u) => <li key={u}>{u}</li>)}</ul>
          </div>
          <div className="sit-credit">{CREDIT}</div>
        </div>
      </section>

      <style jsx global>{`
        .sit { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 28px; align-items: start; }
        .sit-form { background: #fff; border: 1px solid rgba(201,154,91,.3); border-radius: 18px; padding: 22px; }
        .sit-g { border: 0; margin: 18px 0 0; padding: 14px 0 0; border-top: 1px solid rgba(201,154,91,.3); min-width: 0; }
        .sit-g legend { float: inline-start; width: 100%; font-size: 19px; font-weight: 900; color: var(--ink); padding: 0; margin: 0 0 12px; }
        .sit-f { display: block; margin-bottom: 14px; clear: both; }
        .sit-f > span { display: block; font-size: 15.5px; font-weight: 800; color: var(--ink); margin-bottom: 5px; }
        .sit-f input, .sit-f textarea { display: block; width: 100%; min-height: 48px; padding: 10px 14px; font: inherit; font-size: 16.5px; line-height: 1.5; border: 1.5px solid rgba(90,77,60,.4); border-radius: 12px; background: #fff; color: #2a2018; resize: vertical; }
        .sit-f input[dir='ltr'] { text-align: right; }
        .sit-f input::placeholder, .sit-f textarea::placeholder { color: #6b6156; opacity: 1; }
        .sit-f input:focus-visible, .sit-f textarea:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
        .sit-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 6px; }
        .sit-b { min-height: 50px; padding: 0 22px; border-radius: 999px; cursor: pointer; font: inherit; font-size: 16px; font-weight: 800; background: #fff; color: #7a5a2e; border: 1.5px solid rgba(201,154,91,.55); }
        .sit-b1 { background: #241a12; color: #fff; border-color: #241a12; }
        .sit-b:disabled { opacity: .6; cursor: default; }
        .sit-b:focus-visible { outline: 3px solid #5c3d17; outline-offset: 3px; }
        .sit-msg { min-height: 22px; margin: 10px 0 0; font-size: 15px; font-weight: 700; color: #1b7a43; }
        .sit-bad { color: #a23c2e; }
        .sit-note { margin: 6px 0 0; font-size: 14.5px; line-height: 1.7; color: #5f574c; }

        .sit-sheet { background: #fffaf1; border: 1px solid rgba(0,0,0,.14); border-radius: 14px; overflow: hidden; box-shadow: 0 14px 40px rgba(42,32,24,.16); }
        .sit-head { background: #241a12; color: #fff; font-weight: 900; font-size: 26px; line-height: 1.25; text-align: center; padding: 14px; overflow-wrap: anywhere; }
        .sit-body { padding: 14px 18px 16px; }
        .sit-back { margin: 0; font-size: 17px; color: #241a12; overflow-wrap: anywhere; }
        .sit-sec { margin-top: 14px; }
        .sit-h { font-size: 19px; font-weight: 900; color: #241a12; }
        .sit-sec .sit-h { border-bottom: 2px solid #c99a5b; padding-bottom: 3px; }
        .sit-sec dl { margin: 0; }
        .sit-sec dl > div { padding: 7px 0 5px; border-bottom: 1px solid rgba(201,154,91,.28); }
        .sit-sec dt { font-size: 14.5px; font-weight: 800; color: #7a5a2e; }
        .sit-sec dd { margin: 1px 0 0; font-size: 17px; font-weight: 700; line-height: 1.45; color: #241a12; overflow-wrap: anywhere; min-height: 25px; }
        .sit-line { display: block; height: 24px; }
        .sit-back .sit-line { display: inline-block; width: 60%; border-bottom: 1px solid rgba(90,77,60,.5); vertical-align: bottom; }
        .sit-urgent { margin-top: 16px; background: #fdeceb; border: 1px solid #e3aaa4; border-radius: 12px; padding: 12px 16px; }
        .sit-urgent .sit-h { color: #a3271c; }
        .sit-urgent li::marker { color: #a3271c; }
        .sit-urgent ul { margin: 6px 0 0; padding-inline-start: 20px; list-style: disc; font-size: 16px; line-height: 1.6; color: #241a12; }
        .sit-credit { margin-top: 12px; text-align: center; font-size: 14px; color: #6b6156; font-weight: 600; }

        @media (max-width: 860px) { .sit { grid-template-columns: minmax(0, 1fr); } }
        @media print {
          @page { size: A4; margin: 11mm; }
          .sit { display: block; }
          .sit-sheet { box-shadow: none; border: 0; border-radius: 0; overflow: visible; background: #fff; }
          .sit-head { -webkit-print-color-adjust: exact; print-color-adjust: exact; font-size: 20pt; padding: 6px; }
          .sit-body { padding: 8px 0 0; }
          .sit-sec { margin-top: 9px; break-inside: avoid; }
          .sit-h { font-size: 13pt; }
          .sit-sec dl { display: grid; grid-template-columns: 1fr 1fr; column-gap: 22px; }
          .sit-sec dl > div { padding: 4px 0 2px; border-bottom-color: #8d8272; }
          .sit-sec dt { font-size: 10.5pt; color: #4d3a1d; }
          .sit-sec dd { font-size: 12pt; min-height: 22px; }
          .sit-long .sit-line { height: 40px; }
          .sit-urgent { margin-top: 11px; padding: 7px 12px; break-inside: avoid; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .sit-urgent ul { columns: 2; column-gap: 26px; font-size: 11pt; line-height: 1.4; }
          .sit-urgent li { break-inside: avoid; }
          .sit-credit { margin-top: 6px; font-size: 10pt; }
        }
      `}</style>
    </div>
  )
}
