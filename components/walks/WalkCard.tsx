'use client'

import { useEffect, useMemo, useState } from 'react'
import { Icon, type IconName } from '@/components/shared/Icon'
import { PageArt } from '@/components/shared/PageArt'
import { walkAnchor, walkDate, walkNavUrl, type Walk } from '@/lib/walks'

/* כרטיס מקום: קודם הכללים, אחר כך התיאור, ובסוף המקור ותאריך הבדיקה.
   אין כאן תמונות: לא היו לנו צילומים של המקומות עצמם. */

const MUZZLE: Record<Walk['policy']['muzzle'], string> = {
  required: 'חובה',
  'not-mentioned': 'לא מוזכר במקור',
  unknown: 'לא ידוע',
  'not-relevant': '',
}
const WATER: Record<Walk['policy']['water'], string> = {
  forbidden: 'אסור',
  unknown: 'לא ידוע',
  'not-relevant': '',
}

function Rule({ icon, label, value, strong }: { icon: IconName; label: string; value: string; strong?: boolean }) {
  return (
    <div className={`wk-rule${strong ? ' wk-rule-strong' : ''}`}>
      <dt>
        <Icon name={icon} size={18} />
        {label}
      </dt>
      <dd>{value}</dd>
    </div>
  )
}

function Sources({ walk }: { walk: Walk }) {
  const p = walk.policy
  const all = [{ name: p.sourceName, url: p.sourceUrl }, ...(p.moreSources ?? [])]
  return (
    <div className="wk-src">
      <span>נבדק ב-{walkDate(p.checkedAt)}. מקור:</span>
      {all.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.name}, לגבי ${walk.name} (נפתח בחלון חדש)`}>
          {s.name}
        </a>
      ))}
    </div>
  )
}

function Place({ walk }: { walk: Walk }) {
  return (
    <p className="wk-place">
      {walk.city} · {walk.kind}
      {walk.lengthKm !== null && ` · כ-${walk.lengthKm} ק״מ`}
      {walk.difficulty !== 'לא ידוע' && ` · ${walk.difficulty}`}
    </p>
  )
}

function Alternatives({ ids, walks, onPick }: { ids?: string[]; walks: Walk[]; onPick: (anchor: string) => void }) {
  const alts = (ids ?? []).map((id) => walks.find((w) => w.id === id)).filter((w): w is Walk => Boolean(w))
  if (alts.length === 0) return null
  return (
    <div className="wk-alt">
      <span>במקום זה, מותר עם כלב:</span>
      {alts.map((a) => (
        <a key={a.id} href={`#${walkAnchor(a.id)}`} onClick={() => onPick(walkAnchor(a.id))}>
          {a.name}
        </a>
      ))}
    </div>
  )
}

export function WalkCard({ walk, hidden }: { walk: Walk; hidden?: boolean }) {
  const p = walk.policy
  return (
    <li id={walkAnchor(walk.id)} className="wk-card" hidden={hidden}>
      <h3>{walk.name}</h3>
      <Place walk={walk} />
      <dl className="wk-rules">
        <Rule icon="checklist" label="רצועה" value="חובה" strong />
        <Rule icon="shield" label="מחסום פה" value={MUZZLE[p.muzzle]} strong={p.muzzle === 'required'} />
        <Rule icon="drop" label="כניסת הכלב למים" value={WATER[p.water]} strong={p.water === 'forbidden'} />
      </dl>
      <p className="wk-desc">{walk.description}</p>
      {p.note && <p className="wk-note">{p.note}</p>}
      <Sources walk={walk} />
      <a
        href={walkNavUrl(walk)}
        target="_blank"
        rel="noopener noreferrer"
        className="wk-nav"
        aria-label={`ניווט לאזור ${walk.name} (נפתח בחלון חדש)`}
      >
        <Icon name="pin" size={20} />
        ניווט לאזור
      </a>
    </li>
  )
}

/** מקום אסור או מקום שלא אומת: שאלה, תשובה, מקור וחלופה. בלי כפתור ניווט. */
function AnswerCard({ walk, walks, kind, hidden, onPick }: { walk: Walk; walks: Walk[]; kind: 'no' | 'open'; hidden?: boolean; onPick: (anchor: string) => void }) {
  return (
    <li id={walkAnchor(walk.id)} className={`wk-card wk-${kind}`} hidden={hidden}>
      <h3>{kind === 'no' ? `מותר להיכנס עם כלב ל${walk.name}?` : walk.name}</h3>
      <Place walk={walk} />
      {kind === 'open' && (
        <p className="wk-tag">{walk.policy.entry === 'disputed' ? 'המקורות סותרים זה את זה' : 'לא מצאנו כלל רשמי'}</p>
      )}
      <p className="wk-desc">{walk.description}</p>
      {walk.policy.note && <p className="wk-note">{walk.policy.note}</p>}
      <Sources walk={walk} />
      <Alternatives ids={walk.alternatives} walks={walks} onPick={onPick} />
    </li>
  )
}

const SHOW = [
  { key: 'all', label: 'הכול' },
  { key: 'allowed', label: 'מותר' },
  { key: 'forbidden', label: 'אסור' },
  { key: 'open', label: 'עוד לא אימתנו' },
] as const
type ShowKey = (typeof SHOW)[number]['key']

const groupOf = (w: Walk): Exclude<ShowKey, 'all'> =>
  w.policy.entry === 'allowed' ? 'allowed' : w.policy.entry === 'forbidden' ? 'forbidden' : 'open'

const norm = (s: string) => s.replace(/["'״׳,()-]/g, ' ').replace(/\s+/g, ' ').trim()

const FIRST = 6

/** לוח המקומות: חיפוש בשם, סינון לפי אזור ולפי מה שאומת. */
export function WalkBoard({ walks }: { walks: Walk[] }) {
  const [show, setShow] = useState<ShowKey>('all')
  const [region, setRegion] = useState('')
  const [q, setQ] = useState('')
  const [all, setAll] = useState(false)

  // החלופה עלולה להיות מוסתרת על ידי הסינון, אז מנקים אותו לפני הגלילה אליה.
  const pick = (anchor: string) => {
    setShow('all')
    setRegion('')
    setQ('')
    setAll(true)
    window.setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ block: 'start' }), 60)
  }

  // בלי סינון מציגים כמה מקומות מכל סוג. כולם נמצאים ב-HTML, רק מוסתרים עד ללחיצה.
  const browsing = !all && show === 'all' && !region && !q.trim()
  const cut = (i: number) => browsing && i >= FIRST

  // כניסה מקישור ישיר למקום (#id): פותחים הכול כדי שהכרטיס לא יישאר מוסתר.
  useEffect(() => {
    const open = () => {
      const anchor = decodeURIComponent(window.location.hash.slice(1))
      if (walks.some((w) => walkAnchor(w.id) === anchor)) pick(anchor)
    }
    open()
    window.addEventListener('hashchange', open)
    return () => window.removeEventListener('hashchange', open)
  }, [walks])

  const More = ({ n }: { n: number }) =>
    browsing && n > FIRST ? (
      <button type="button" className="wk-more" onClick={() => setAll(true)}>
        להציג את כל {n} המקומות
      </button>
    ) : null

  const regions = useMemo(
    () => Array.from(new Set(walks.map((w) => w.region))).sort((a, b) => a.localeCompare(b, 'he')),
    [walks],
  )

  const found = useMemo(() => {
    const words = norm(q).split(' ').filter(Boolean)
    return walks.filter((w) => {
      if (region && w.region !== region) return false
      if (show !== 'all' && groupOf(w) !== show) return false
      const hay = norm(`${w.name} ${w.city} ${w.region} ${w.kind} ${w.policy.note ?? ''} ${w.description}`)
      return words.every((x) => hay.includes(x))
    })
  }, [walks, q, region, show])

  const allowed = found.filter((w) => groupOf(w) === 'allowed')
  const forbidden = found.filter((w) => groupOf(w) === 'forbidden')
  const open = found.filter((w) => groupOf(w) === 'open')

  return (
    <div>
      <div className="wk-filters">
        <div className="wk-field">
          <label htmlFor="walk-q">חיפוש מקום</label>
          <input id="walk-q" type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="למשל: אגמון החולה" />
        </div>
        <div className="wk-field">
          <label htmlFor="walk-region">אזור</label>
          <select id="walk-region" className="input" value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">כל הארץ</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div className="wk-chips" role="group" aria-label="סינון לפי מה שאימתנו">
          {SHOW.map((s) => (
            <button key={s.key} type="button" aria-pressed={show === s.key} onClick={() => setShow(s.key)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <p className="wk-count" aria-live="polite">
        {found.length === 0
          ? 'לא מצאנו מקום כזה ברשימה. זה לא אומר שמותר או אסור: בודקים מול מי שמנהל את המקום.'
          : `נמצאו: ${allowed.length} מותר, ${forbidden.length} אסור, ${open.length} עוד לא אימתנו`}
      </p>

      {allowed.length > 0 && (
        <section className="wk-sec" aria-labelledby="wk-allowed">
          <h2 id="wk-allowed">לאן מותר להיכנס עם כלב</h2>
          <p className="wk-lead">
            בכל מקום כאן מצאנו מקור רשמי. ברוב הגנים הלאומיים צריך כרטיס, ולפעמים גם רישום מראש. השלט בכניסה הוא הקובע.
          </p>
          <ul className="wk-grid">
            {allowed.map((w, i) => (
              <WalkCard key={w.id} walk={w} hidden={cut(i)} />
            ))}
          </ul>
          <More n={allowed.length} />
        </section>
      )}

      {forbidden.length > 0 && (
        <section className="wk-sec" aria-labelledby="wk-forbidden">
          <div className="wk-head">
            <h2 id="wk-forbidden">לאן אסור, ומה במקום</h2>
            <PageArt name="02-park-finder" size="sm" lazy />
          </div>
          <p className="wk-lead">חלק מהמקומות האלה הופיעו כאן בעבר כמתאימים לכלבים. בדקנו שוב ותיקנו.</p>
          <ul className="wk-grid">
            {forbidden.map((w, i) => (
              <AnswerCard key={w.id} walk={w} walks={walks} kind="no" hidden={cut(i)} onPick={pick} />
            ))}
          </ul>
          <More n={forbidden.length} />
        </section>
      )}

      {open.length > 0 && (
        <section className="wk-sec" aria-labelledby="wk-open">
          <h2 id="wk-open">עוד לא אימתנו את הכללים</h2>
          <p className="wk-lead">
            זו לא רשימת המלצות. במקומות האלה לא מצאנו כלל ברור על כלבים, או שהמקורות סותרים. הרבה מהם הם יערות של קק"ל, שבהם המידע של קק"ל עצמה לא אחיד. לפני שנוסעים שואלים את מי שמנהל את המקום.
          </p>
          <ul className="wk-grid">
            {open.map((w, i) => (
              <AnswerCard key={w.id} walk={w} walks={walks} kind="open" hidden={cut(i)} onPick={pick} />
            ))}
          </ul>
          <More n={open.length} />
        </section>
      )}
    </div>
  )
}
