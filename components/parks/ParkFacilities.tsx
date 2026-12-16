'use client'

import { useEffect, useState } from 'react'

/* טבלת המתקנים של גינה. מגיעה מוכנה מהשרת, עם מה שידוע ממפות ומרשימות.
   בדפדפן מתווספים סימוני מבקרים שאושרו (אותו מקור כמו בדפי הערים).
   מה שלא ידוע נשאר "לא ידוע", ולא הופך ל"אין". */

type Tri = boolean | null | undefined
export type FacilityRow = {
  key: 'fence' | 'light' | 'wheelchair' | 'hours' | 'shade' | 'water' | 'dogSizes' | 'size' | 'surface' | 'doubleGate' | 'entrances' | 'enclosures'
  label: string
  /** טקסט לתצוגה: "כן" או שעות. null = לא ידוע. */
  value: string | null
  source: string | null
  sourceUrl: string | null
  date: string | null
}

const VISITOR = 'סימון של מבקרים, אחרי בדיקה שלנו'

export function ParkFacilities({ rows, parkId, citySlug, caption }: { rows: FacilityRow[]; parkId: number; citySlug: string | null; caption: string }) {
  const [seen, setSeen] = useState<{ shade?: Tri; water?: Tri; fence?: Tri }>({})

  useEffect(() => {
    if (!citySlug) return
    let alive = true
    fetch(`/api/park-features?city=${citySlug}`)
      .then((r) => r.json())
      .then((d) => {
        const f = d?.ok ? d.features?.[String(parkId)] : null
        if (alive && f) setSeen(f)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [citySlug, parkId])

  return (
    <table className="pk-table">
      <caption className="kv-sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">מה בודקים</th>
          <th scope="col">מה ידוע</th>
          <th scope="col">מקור ותאריך</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const v = r.key === 'shade' || r.key === 'water' || r.key === 'fence' ? seen[r.key] : null
          const visitor = v === true || v === false
          const dispute = visitor && r.value !== null && v === false
          const text = dispute ? 'במחלוקת' : (r.value ?? (visitor ? (v ? 'כן' : 'לא') : null))
          const tone = dispute ? 'mixed' : text === null ? 'unknown' : text === 'לא' ? 'no' : text === 'חלקית' || text.startsWith('כמעט בלי') ? 'mixed' : 'yes'
          return (
            <tr key={r.key}>
              <th scope="row">{r.label}</th>
              <td><span className={`pk-v pk-v-${tone}`}>{text ?? 'לא ידוע'}</span></td>
              <td className="pk-src">
                {r.source && (
                  <span>
                    {r.sourceUrl ? <a href={r.sourceUrl} {...(r.sourceUrl.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{r.source}</a> : r.source}
                    {r.date && <>, <time>{r.date}</time></>}
                  </span>
                )}
                {visitor && <span>{r.source ? `${dispute ? 'מבקרים סימנו שלא' : 'גם מבקרים סימנו שכן'}` : VISITOR}</span>}
                {!r.source && !visitor && <span>עוד אין דיווח</span>}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
