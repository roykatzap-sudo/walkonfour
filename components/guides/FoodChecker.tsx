'use client'

import { useMemo, useState } from 'react'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { FOODS, VERDICTS, type Food, type Verdict } from '@/lib/foodSafety'
import { FOOD_HREFS } from '@/lib/foodLinks'

/** משווה בלי גרשיים, מקפים ורווחים כפולים, כדי ש"חמאת-בוטנים" ו"חמאת בוטנים" ייתפסו שניהם. */
const norm = (s: string) => s.replace(/["'׳״\-־]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase()

const ORDER: Verdict[] = ['ok', 'care', 'no', 'danger']

function matches(f: Food, q: string) {
  if (!q) return true
  return [f.name, ...(f.aka ?? [])].some((n) => norm(n).includes(q))
}

/** טבלת "מותר או אסור" עם חיפוש. כל השורות מרונדרות בשרת, ולכן נקראות גם בלי JavaScript. */
export function FoodChecker() {
  const [query, setQuery] = useState('')
  const [verdict, setVerdict] = useState<Verdict | null>(null)

  const q = norm(query)
  const shown = useMemo(() => FOODS.filter((f) => matches(f, q) && (!verdict || f.verdict === verdict)), [q, verdict])

  return (
    <section aria-labelledby="food-h" className="fc">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2 id="food-h" className="fc-h">{FOODS.length} מאכלים: מה מותר לכלב ומה אסור</h2>

      <div className="fc-controls no-print">
        <label htmlFor="food-q" className="fc-label">איזה מאכל לבדוק?</label>
        <input
          id="food-q"
          className="fc-input"
          type="search"
          inputMode="search"
          autoComplete="off"
          placeholder="למשל: אפרסמון"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="fc-chips" role="group" aria-label="סינון לפי תשובה">
          <button type="button" className="fc-chip" aria-pressed={verdict === null} onClick={() => setVerdict(null)}>הכול</button>
          {ORDER.map((v) => (
            <button key={v} type="button" className="fc-chip" aria-pressed={verdict === v} onClick={() => setVerdict(verdict === v ? null : v)}>
              {VERDICTS[v].label}
            </button>
          ))}
        </div>
        <p className="fc-count" role="status" aria-live="polite">
          {shown.length === FOODS.length ? `כל ${FOODS.length} המאכלים מוצגים` : shown.length === 1 ? 'נמצא מאכל אחד' : `נמצאו ${shown.length} מאכלים`}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="fc-empty">
          המאכל הזה עוד לא ברשימה. עד שתדעו בוודאות שהוא בטוח, אל תתנו אותו לכלב. אם הכלב כבר אכל, התקשרו לווטרינר.
        </p>
      ) : (
        <table className="fc-table" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">מאכל</th>
              <th scope="col" role="columnheader">התשובה</th>
              <th scope="col" role="columnheader">מה חשוב לדעת</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {shown.map((f) => (
              <tr key={f.slug} id={`food-${f.slug}`} role="row">
                <th scope="row" role="rowheader">
                  {FOOD_HREFS[f.slug] ? <Link href={FOOD_HREFS[f.slug]} className="link fc-name">{f.name}</Link> : f.name}
                </th>
                <td role="cell">
                  <span className={`fc-badge fc-${f.verdict}`}>
                    <VerdictIcon verdict={f.verdict} />
                    {VERDICTS[f.verdict].label}
                  </span>
                </td>
                <td role="cell">
                  {f.text}{' '}
                  <a className="link fc-src" href={f.source.url} target="_blank" rel="noopener noreferrer" aria-label={`המקור לגבי ${f.name}: ${f.source.label}`}>
                    {f.source.label}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

/** הסימן שונה בצורה לכל תשובה, כך שלא צריך להבחין בין צבעים. */
function VerdictIcon({ verdict }: { verdict: Verdict }) {
  const common = { viewBox: '0 0 20 20', width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
  if (verdict === 'ok') return <svg {...common}><path d="M4 10.5l4 4 8-9" /></svg>
  if (verdict === 'care') return <svg {...common}><path d="M4 10h12" /></svg>
  if (verdict === 'no') return <svg {...common}><path d="M5 5l10 10M15 5L5 15" /></svg>
  return <svg {...common}><path d="M10 3l8 14H2z" /><path d="M10 8.5v3.5M10 14.6v.1" /></svg>
}

const CSS = `
.fc { margin: 0 0 38px; }
.fc-h { font-size: 25px; font-weight: 900; color: #2a2018; margin: 0 0 14px; }
.fc-controls { background: #fdf6e9; border: 1px solid rgba(201,154,91,.3); border-radius: 16px; padding: 18px 20px; margin-bottom: 14px; }
.fc-label { display: block; font-size: 16.5px; font-weight: 800; color: #2a2018; margin-bottom: 8px; }
.fc-input { width: 100%; box-sizing: border-box; font: inherit; font-size: 18px; padding: 12px 14px; border-radius: 12px; border: 1.5px solid #8a6431; background: #fff; color: #2a2018; }
.fc-input:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
.fc-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.fc-chip { font: inherit; font-size: 15.5px; font-weight: 700; min-height: 44px; padding: 8px 16px; border-radius: 999px; border: 1.5px solid #8a6431; background: #fff; color: #2a2018; cursor: pointer; transition: transform 140ms cubic-bezier(.23,1,.32,1); }
.fc-chip[aria-pressed="true"] { background: #2a2018; border-color: #2a2018; color: #fff; }
.fc-chip:active { transform: scale(.97); }
.fc-chip:focus-visible { outline: 3px solid #5c3d17; outline-offset: 2px; }
.fc-count { margin: 12px 0 0; font-size: 15px; color: #5a4b3a; }
.fc-empty { font-size: 16.5px; line-height: 1.8; color: #3a3128; background: #fff; border: 1px solid rgba(201,154,91,.3); border-radius: 14px; padding: 16px 18px; }
.fc-table { width: 100%; border-collapse: separate; border-spacing: 0; background: #fff; border: 1px solid rgba(201,154,91,.3); border-radius: 14px; overflow: hidden; font-size: 16px; line-height: 1.7; color: #3a3128; }
.fc-table th, .fc-table td { padding: 12px 14px; text-align: start; vertical-align: top; border-bottom: 1px solid rgba(201,154,91,.2); }
.fc-table thead th { background: #fdf6e9; font-weight: 800; color: #2a2018; }
.fc-table tbody th { font-weight: 800; color: #2a2018; width: 22%; }
.fc-table tbody tr:last-child th, .fc-table tbody tr:last-child td { border-bottom: none; }
.fc-table tbody tr { scroll-margin-top: 110px; }
.fc-table tbody tr:target { background: #fff7e2; }
.fc-src { font-size: 14px; white-space: nowrap; }
.fc-name { display: inline-block; padding: 7px 0; font-weight: 800; }
.fc-badge { display: inline-flex; align-items: center; gap: 6px; font-weight: 800; font-size: 15px; white-space: nowrap; border-radius: 999px; padding: 4px 12px; border: 1.5px solid currentColor; }
.fc-ok { color: #1f6b3a; background: #eef8f1; }
.fc-care { color: #7a5200; background: #fff6df; }
.fc-no { color: #9c2f1c; background: #fdf0ec; }
.fc-danger { color: #fff; background: #a81f1f; border-color: #a81f1f; }
@media (max-width: 640px) {
  .fc-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .fc-table, .fc-table tbody { display: block; }
  .fc-table tr { display: block; padding: 14px 16px; border-bottom: 1px solid rgba(201,154,91,.25); }
  .fc-table tbody tr:last-child { border-bottom: none; }
  .fc-table tbody th, .fc-table td { display: block; width: auto; border-bottom: none; padding: 0; }
  .fc-table tbody th { font-size: 18px; margin-bottom: 6px; }
  .fc-table td + td { margin-top: 8px; }
}
@media (prefers-reduced-motion: reduce) { .fc-chip { transition: none; } }
`
