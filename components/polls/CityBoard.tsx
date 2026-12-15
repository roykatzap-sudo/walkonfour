'use client'

import { useEffect, useState } from 'react'
import { communities } from '@/lib/communities'
import { CITY_BOARD_MIN, TOTAL_SHOW_MIN, votesLabel } from '@/lib/polls'
import { lastCity } from './pollStore'

/* כמה הצביעו מכל עיר, בכל הסקרים יחד, ישר ממסד הנתונים. עיר מופיעה רק מ-CITY_BOARD_MIN
   הצבעות (השרת לא שולח פחות), והלוח כולו רק כשיש בו לפחות שתי ערים. אחרת לא מוצג כלום:
   מספר קטן שמוצג בגדול נראה כמו פעילות שאין. */

const NAME = new Map(communities.map((c) => [c.slug, c.name]))
const SHOW = 8

type Data = { totals: Record<string, number>; cities: Record<string, number> }

export function CityBoard() {
  const [data, setData] = useState<Data | null>(null)
  const [mine, setMine] = useState<string | null>(null)

  useEffect(() => {
    setMine(lastCity())
    let alive = true
    const load = () => {
      if (document.visibilityState !== 'visible') return
      fetch('/api/polls').then((r) => r.json()).then((d) => { if (alive && d.ok) setData({ totals: d.totals, cities: d.cities ?? {} }) }).catch(() => {})
    }
    load()
    const timer = window.setInterval(load, 30_000)
    return () => { alive = false; window.clearInterval(timer) }
  }, [])

  if (!data) return null
  const rows = Object.entries(data.cities)
    .filter(([slug, n]) => NAME.has(slug) && n >= CITY_BOARD_MIN)
    .sort((a, b) => b[1] - a[1])
  if (rows.length < 2) return null
  const top = rows[0]![1]
  const total = Object.values(data.totals).reduce((a, b) => a + b, 0)

  return (
    <section className="cb" aria-labelledby="cb-h">
      <h2 id="cb-h">מאיפה מצביעים</h2>
      <p className="cb-p">
        כמה הצבעות הגיעו מכל עיר, בכל השאלות יחד. מתעדכן לבד.
        {total >= TOTAL_SHOW_MIN && <> עד עכשיו: <b>{votesLabel(total)}</b>.</>}
      </p>
      <ol className="cb-rows">
        {rows.slice(0, SHOW).map(([slug, n]) => (
          <li key={slug} className={slug === mine ? 'cb-mine' : undefined}>
            <span className="cb-name">{NAME.get(slug)}{slug === mine && <span className="cb-tag">העיר שלכם</span>}</span>
            <span className="cb-bar" aria-hidden="true"><i style={{ transform: `scaleX(${n / top})` }} /></span>
            <span className="cb-n">{votesLabel(n)}</span>
          </li>
        ))}
      </ol>
      <p className="cb-s">עיר מופיעה כאן מ-{CITY_BOARD_MIN} הצבעות. העיר שלכם לא ברשימה? כל הצבעה עם עיר נספרת.</p>
    </section>
  )
}
