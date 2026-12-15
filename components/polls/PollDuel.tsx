'use client'

import { useState } from 'react'
import { communities } from '@/lib/communities'
import { COMPARE_MIN_VOTES, cityCompare, pct, votesLabel, type Poll, type PollResults } from '@/lib/polls'

/* העיר שלי מול כל הארץ. בלי מספיק הצבעות (cityCompare) לא מציגים אחוזים ולא פער,
   אלא כמה הצבעות יש וכמה צריך: הפרש של הצבעה או שתיים הוא מקרה, לא דעה של עיר. */

const CITIES = [...communities].sort((a, b) => a.name.localeCompare(b.name, 'he'))

export function PollDuel({ poll, results, city, onCity }: { poll: Poll; results: PollResults | null; city: string | null; onCity: (slug: string | null) => Promise<boolean> }) {
  const [picking, setPicking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const name = communities.find((c) => c.slug === city)?.name ?? null
  const mine = city ? results?.cities[city] : undefined
  const total = results?.total ?? 0

  async function pick(slug: string | null) {
    if (saving) return
    setSaving(true)
    setFailed(false)
    const ok = await onCity(slug)
    setSaving(false)
    setFailed(!ok)
    if (ok) setPicking(false)
  }

  if (!name || picking) {
    return (
      <section className="pd" aria-labelledby="pd-h">
        <h2 id="pd-h"><label htmlFor="pd-city">העיר שלכם מול כל הארץ</label></h2>
        <p className="pd-p">מאיפה אתם? נראה אם אצלכם חושבים אחרת.</p>
        <select id="pd-city" className="pd-sel" value={city ?? ''} disabled={saving} aria-describedby={failed ? 'pd-err' : undefined} onChange={(e) => pick(e.target.value || null)}>
          <option value="">{city ? 'בלי עיר' : 'בחרו עיר'}</option>
          {CITIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        {failed && <p className="pl-err" id="pd-err" role="alert">העיר לא נשמרה. אפשר לנסות שוב בעוד רגע.</p>}
        {picking && <button type="button" className="pd-link" onClick={() => setPicking(false)}>ביטול</button>}
      </section>
    )
  }

  const { n, ready, missing } = cityCompare(results, city!)
  const counts = ready ? mine?.counts : undefined
  const rows = counts
    ? poll.options.map((o, i) => ({ o, c: pct(counts[i] ?? 0, mine!.n), all: pct(results!.counts[i] ?? 0, total) }))
    : []
  const gap = rows.reduce<(typeof rows)[number] | null>((a, r) => (!a || Math.abs(r.c - r.all) > Math.abs(a.c - a.all) ? r : a), null)
  const diff = gap ? gap.c - gap.all : 0

  return (
    <section className="pd" aria-labelledby="pd-h">
      <div className="pd-top">
        <h2 id="pd-h">{name} מול כל הארץ</h2>
        <button type="button" className="pd-link" aria-label={`לא מ${name}? להחליף עיר`} onClick={() => setPicking(true)}>להחליף עיר</button>
      </div>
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
          <p className="pd-p">
            {missing > 0
              ? <><b>{votesLabel(n)} מ{name}.</b> נשווה לכל הארץ מ-{COMPARE_MIN_VOTES}.</>
              : <><b>{votesLabel(n)} מ{name}.</b> נשווה כשיהיו עוד הצבעות ממקומות אחרים.</>}
          </p>
          <div className="pd-prog" aria-hidden="true"><i style={{ transform: `scaleX(${Math.min(1, n / COMPARE_MIN_VOTES)})` }} /></div>
        </>
      )}
    </section>
  )
}
