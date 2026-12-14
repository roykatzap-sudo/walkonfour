'use client'

import { useState } from 'react'
import { communities } from '@/lib/communities'
import { CITY_MIN_VOTES, votesLabel, type Poll, type PollResults } from '@/lib/polls'
import { Paw } from './PollScene'

/* העיר שלי מול כל הארץ. מתחת ל-CITY_MIN_VOTES לא מציגים פילוח (גם השרת לא
   שולח אותו), אלא כמה הצבעות חסרות. */

const CITIES = [...communities].sort((a, b) => a.name.localeCompare(b.name, 'he'))
const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0)

export function PollDuel({ poll, results, city, onCity }: { poll: Poll; results: PollResults | null; city: string | null; onCity: (slug: string | null) => Promise<boolean> }) {
  const [picking, setPicking] = useState(false)
  const name = communities.find((c) => c.slug === city)?.name ?? null
  const mine = city ? results?.cities[city] : undefined
  const total = results?.total ?? 0

  if (!name || picking) {
    return (
      <section className="pd" aria-labelledby="pd-h">
        <h2 id="pd-h"><label htmlFor="pd-city">העיר שלכם מול כל הארץ</label></h2>
        <p className="pd-p">מאיפה אתם? נראה אם אצלכם חושבים אחרת.</p>
        <select id="pd-city" className="pd-sel" value={city ?? ''} onChange={async (e) => { if (await onCity(e.target.value || null)) setPicking(false) }}>
          <option value="">{city ? 'בלי עיר' : 'בחרו עיר'}</option>
          {CITIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        {picking && <button type="button" className="pd-link" onClick={() => setPicking(false)}>ביטול</button>}
      </section>
    )
  }

  const counts = mine?.counts
  const rows = counts
    ? poll.options.map((o, i) => ({ o, c: pct(counts[i] ?? 0, mine!.n), all: pct(results!.counts[i] ?? 0, total) }))
    : []
  const gap = rows.reduce<(typeof rows)[number] | null>((a, r) => (!a || Math.abs(r.c - r.all) > Math.abs(a.c - a.all) ? r : a), null)
  const diff = gap ? gap.c - gap.all : 0
  const n = mine?.n ?? 0
  const missing = CITY_MIN_VOTES - n

  return (
    <section className="pd" aria-labelledby="pd-h">
      <h2 id="pd-h">{name} מול כל הארץ</h2>
      {counts ? (
        <>
          <p className="pd-p">
            {Math.abs(diff) < 5 ? `ב${name} עונים כמעט כמו בכל הארץ.` : <>הפער הכי גדול: &quot;{gap!.o}&quot;. {gap!.c}% ב{name}, {gap!.all}% בכל הארץ.</>}
          </p>
          <div className="pd-sides" aria-hidden="true"><span><i className="pd-k1" />{name}</span><span>כל הארץ<i className="pd-k2" /></span></div>
          <ul className="pd-rows">
            {rows.map((r) => (
              <li key={r.o}>
                <span className="pd-o">{r.o}</span>
                <span className="pd-r">
                  <b><span className="kv-sr-only">{name} </span>{r.c}%</b>
                  <span className="pd-t pd-t1" aria-hidden="true"><i style={{ transform: `scaleX(${r.c / 100})` }} /></span>
                  <span className="pd-t pd-t2" aria-hidden="true"><i style={{ transform: `scaleX(${r.all / 100})` }} /></span>
                  <b><span className="kv-sr-only">כל הארץ </span>{r.all}%</b>
                </span>
              </li>
            ))}
          </ul>
          <p className="pd-s">{votesLabel(n)} מ{name}, {votesLabel(total)} בסך הכול.</p>
        </>
      ) : (
        <>
          <div className="pd-slots" role="img" aria-label={`${n} מתוך ${CITY_MIN_VOTES} הצבעות מ${name}`}>
            {Array.from({ length: CITY_MIN_VOTES }, (_, i) => <span key={i} className={i < n ? 'pd-on' : ''}><Paw size={30} filled={i < n} /></span>)}
          </div>
          <p className="pd-p"><b>{missing === 1 ? 'עוד הצבעה אחת' : `עוד ${missing} הצבעות`} מ{name}</b>, ורואים כאן אם אצלכם חושבים אחרת מכל הארץ.</p>
        </>
      )}
      <button type="button" className="pd-link" onClick={() => setPicking(true)}>לא מ{name}? להחליף עיר</button>
    </section>
  )
}
