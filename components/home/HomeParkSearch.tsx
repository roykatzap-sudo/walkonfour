'use client'

import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { cityKey, norm } from '@/components/map/parkSearch'

export type HomePlace = { city: string; href: string; count: number }

const MAX = 6

/** "גינות כלבים בחולון" הוא חיפוש של חולון. */
const clean = (q: string) => norm(q).replace(/(^| )(גינת|גינות|גינה|גן|גני|פארק) [הל]?כלבים(?= |$)/g, ' ').trim()

/** התאמה מלאה (כולל קיצור כמו ת"א, או "בחולון") קודמת, ואחריה שמות שמתחילים במה שהוקלד, ואז כל שאר ההתאמות. */
export function matchPlaces(places: HomePlace[], query: string): { exact: HomePlace | null; list: HomePlace[] } {
  const q = clean(query)
  if (!q) return { exact: null, list: [] }
  const forms = q.length >= 4 && q.startsWith('ב') ? [q, q.slice(1)] : [q]
  for (const f of forms) {
    const exact = places.find((p) => cityKey(p.city) === cityKey(f))
    if (exact) return { exact, list: [exact, ...places.filter((p) => p !== exact && norm(p.city).startsWith(f))].slice(0, MAX) }
  }
  for (const f of forms) {
    const starts = places.filter((p) => norm(p.city).split(' ').some((w, i, all) => all.slice(i).join(' ').startsWith(f)))
    if (starts.length) return { exact: null, list: starts.slice(0, MAX) }
  }
  return { exact: null, list: [] }
}

/** חיפוש גינה לפי עיר בראש עמוד הבית: מקלידים ובוחרים מההצעות. בלי JavaScript הטופס פותח את חיפוש האתר. */
export function HomeParkSearch({ places }: { places: HomePlace[] }) {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(-1)
  const [err, setErr] = useState('')
  const { exact, list } = useMemo(() => matchPlaces(places, q), [places, q])
  const shown = open && list.length > 0

  function choose(p: HomePlace) {
    setQ(p.city)
    setOpen(false)
    router.push(p.href)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const hit = (shown && at >= 0 && list[at]) || exact || (list.length === 1 ? list[0] : null)
    if (hit) { choose(hit); return }
    document.getElementById('hps-city')?.focus()
    if (!q.trim()) setErr('כתבו שם של עיר, למשל חולון.')
    else if (list.length) { setOpen(true); setErr('יש כמה ערים כאלה. בחרו אחת מהרשימה.') }
    else setErr('עוד לא מיפינו גינה במקום בשם הזה. בדקו את הכתיב, או חפשו לפי רחוב במפה.')
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' && shown) { e.preventDefault(); setOpen(false); setAt(-1) }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && list.length) {
      e.preventDefault()
      setOpen(true)
      setAt((i) => (e.key === 'ArrowDown' ? (i + 1) % list.length : (i <= 0 ? list.length : i) - 1))
    }
  }

  return (
    <form className="hps" onSubmit={submit} action="/search" role="search" aria-label="חיפוש גינת כלבים לפי עיר">
      <div className="hps-top">
        <label htmlFor="hps-city" className="hps-l">גינת כלבים לפי עיר</label>
        <Link href="/near-me" className="hps-near">הכי קרובה אליי</Link>
      </div>
      <div className="hps-row">
        <div className="hps-box" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false) }}>
          <input
            id="hps-city" name="q" type="text" value={q} placeholder="באיזו עיר אתם?" autoComplete="off" enterKeyHint="search"
            role="combobox" aria-expanded={shown} aria-controls="hps-list" aria-autocomplete="list"
            aria-activedescendant={shown && at >= 0 ? `hps-o${at}` : undefined}
            aria-invalid={err ? true : undefined} aria-describedby={err ? 'hps-err' : undefined}
            onChange={(e) => { setQ(e.target.value); setOpen(true); setAt(-1); setErr('') }}
            onFocus={() => setOpen(true)} onKeyDown={onKey}
          />
          <ul id="hps-list" role="listbox" aria-label="ערים" hidden={!shown}>
            {list.map((p, i) => (
              <li
                key={p.city} id={`hps-o${i}`} role="option" aria-selected={i === at}
                onPointerDown={(e) => e.preventDefault()} onClick={() => choose(p)}
              >
                <b>{p.city}</b> <span>{p.count === 0 ? 'הגינות הקרובות' : p.count === 1 ? 'גינה אחת' : `${p.count} גינות`}</span>
              </li>
            ))}
          </ul>
        </div>
        <button type="submit">לגינות</button>
      </div>
      <p className="hps-e" id="hps-err" role="alert">
        {err}{err.includes('במפה') && <> <Link href="/map" prefetch={false}>למפת הגינות</Link></>}
      </p>
    </form>
  )
}
