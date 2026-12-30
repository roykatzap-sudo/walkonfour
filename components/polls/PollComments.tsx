'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { pollCityName as cityName } from '@/lib/pollCities'
import { COMMENT_MAX, NICK_MAX, type Poll, type PollComment } from '@/lib/polls'
import { Paw } from './PollScene'
import type { MyVote } from './pollStore'
import { timeLimit } from '@/lib/timeLimit'

/* תגובות מתחת לשאלה. כותב רק מי שהצביע, והתשובה שלו מוצגת ליד התגובה.
   הטקסט מוצג כטקסט רגיל בלבד (React), בלי קישורים ובלי HTML. */

const REFRESH_MS = 15_000
const PROBLEMS: Record<string, string> = {
  rate: 'כתבתם כמה תגובות ברצף. חכו דקה ונסו שוב.',
  limit: 'אפשר לכתוב עד שלוש תגובות בכל שאלה.',
  long: `התגובה ארוכה מ-${COMMENT_MAX} תווים.`,
  short: 'כתבו לפחות כמה מילים.',
  novote: 'צריך להצביע לפני שכותבים תגובה.',
}

function ago(at: number, now: number): string {
  const min = Math.max(0, Math.round((now - at) / 60_000))
  if (min < 2) return 'עכשיו'
  if (min < 60) return `לפני ${min} דקות`
  const h = Math.round(min / 60)
  if (h < 24) return h === 1 ? 'לפני שעה' : h === 2 ? 'לפני שעתיים' : `לפני ${h} שעות`
  const d = Math.round(h / 24)
  if (d < 7) return d === 1 ? 'אתמול' : d === 2 ? 'לפני יומיים' : `לפני ${d} ימים`
  return new Date(at).toLocaleDateString('he-IL', { day: 'numeric', month: 'long' })
}

export function PollComments({ poll, me, remember, onVote }: { poll: Poll; me: MyVote; remember: (v: MyVote) => void; onVote: () => void }) {
  const base = `/api/polls/${poll.slug}/comments`
  const ids = useId()
  const [shown, setShown] = useState<PollComment[] | null>(null)
  const [waiting, setWaiting] = useState<PollComment[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [body, setBody] = useState('')
  const [nick, setNick] = useState('')
  const [showCity, setShowCity] = useState(true)
  const [trap, setTrap] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const [liking, setLiking] = useState<number | null>(null)
  const [confirming, setConfirming] = useState<number | null>(null)
  const shownRef = useRef<PollComment[] | null>(null)
  shownRef.current = shown
  const voted = me.opt !== null
  const myCity = cityName(me.city)
  const wrote = me.wrote ?? []
  const liked = me.liked ?? []
  const reported = me.reported ?? []

  // תגובות חדשות לא קופצות באמצע הקריאה: מוצג כפתור. ספירות ומחיקות מתעדכנות במקום.
  const load = useCallback(async () => {
    try {
      const data = await (await fetch(base, { signal: timeLimit() })).json()
      if (!data.ok) throw new Error(data.error)
      const list = data.comments as PollComment[]
      setFailed(false)
      const cur = shownRef.current
      if (!cur) { setShown(list); return }
      const known = new Set(cur.map((c) => c.id))
      const newest = cur.reduce((m, c) => Math.max(m, c.id), 0)
      const byId = new Map(list.map((c) => [c.id, c]))
      const isNew = list.some((c) => !known.has(c.id) && c.id > newest)
      setWaiting(isNew ? list : null)
      // תגובה שנכתבה ממש עכשיו עדיין לא נמצאת בעותק השמור, ולכן לא מסירים אותה בדקה הראשונה.
      setShown(cur.filter((c) => byId.has(c.id) || Date.now() - c.at < 60_000).map((c) => byId.get(c.id) ?? c))
    } catch {
      setFailed(true)
    }
  }, [base])

  useEffect(() => {
    load()
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') load() }, REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [load])

  async function call(url: string, method: string, data: object) {
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ voter: me.voter, ...data }), signal: timeLimit() })
    return (await res.json().catch(() => ({ ok: false }))) as { ok: boolean; error?: string; status?: string; comment?: PollComment; likes?: number; hidden?: boolean }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    if (body.trim().length < 2) { setNote({ ok: false, text: PROBLEMS.short! }); return }
    setBusy(true)
    setNote(null)
    try {
      const d = await call(base, 'POST', { body, nick, showCity: Boolean(myCity) && showCity, website: trap })
      if (!d.ok) { setNote({ ok: false, text: PROBLEMS[d.error ?? ''] ?? 'התגובה לא נשמרה. נסו שוב.' }); return }
      if (d.comment) remember({ ...me, wrote: [...wrote, d.comment.id] })
      if (d.status === 'live' && d.comment) {
        setShown((cur) => [d.comment!, ...(cur ?? [])])
        setNote({ ok: true, text: 'התגובה עלתה.' })
      } else {
        setNote({ ok: true, text: 'קיבלנו. התגובה תעלה אחרי בדיקה קצרה. תגובות עם קישור, מספר טלפון או מילים קשות מחכות לאישור.' })
      }
      setBody('')
    } catch {
      setNote({ ok: false, text: 'התגובה לא נשמרה. בדקו את החיבור ונסו שוב.' })
    } finally {
      setBusy(false)
    }
  }

  async function like(c: PollComment) {
    // המספר והסימון משתנים רק אחרי שהשרת אישר ששמר.
    if (liking !== null) return
    const on = !liked.includes(c.id)
    setLiking(c.id)
    const d = await call(`${base}/${c.id}`, 'POST', { action: on ? 'like' : 'unlike' }).catch(() => null)
    setLiking(null)
    if (!d?.ok) { setNote({ ok: false, text: 'הסימון לא נשמר. נסו שוב.' }); return }
    remember({ ...me, liked: on ? [...liked, c.id] : liked.filter((x) => x !== c.id) })
    if (typeof d.likes === 'number') setShown((cur) => cur?.map((x) => (x.id === c.id ? { ...x, likes: d.likes! } : x)) ?? null)
  }

  async function report(c: PollComment) {
    setConfirming(null)
    const d = await call(`${base}/${c.id}`, 'POST', { action: 'report' }).catch(() => null)
    if (!d || (!d.ok && d.error !== 'gone')) {
      setNote({ ok: false, text: d?.error === 'rate' ? 'הדיווח לא נשמר. ייתכן שכבר דיווחו על התגובה הזו מהרשת שלכם. אפשר לנסות שוב בעוד שעה.' : 'הדיווח לא נשלח. נסו שוב.' })
      return
    }
    remember({ ...me, reported: [...reported, c.id] })
    if (d.hidden || d.error === 'gone') setShown((cur) => cur?.filter((x) => x.id !== c.id) ?? null)
  }

  async function remove(c: PollComment) {
    setConfirming(null)
    const d = await call(base, 'DELETE', { id: c.id }).catch(() => null)
    if (d?.ok || d?.error === 'gone') {
      setShown((cur) => cur?.filter((x) => x.id !== c.id) ?? null)
      setNote({ ok: true, text: 'התגובה נמחקה.' })
    } else setNote({ ok: false, text: 'המחיקה לא הצליחה. נסו שוב.' })
  }

  const left = COMMENT_MAX - Array.from(body).length
  const now = Date.now()
  const newCount = waiting ? waiting.filter((c) => !shown?.some((s) => s.id === c.id)).length : 0

  return (
    <section className="plc" aria-labelledby={`${ids}-h`}>
      <h2 id={`${ids}-h`}>{shown?.length ? `תגובות (${shown.length})` : 'תגובות'}</h2>

      {voted ? (
        <form className="plc-form" onSubmit={submit}>
          <label className="plc-ask" htmlFor={`${ids}-b`}>{poll.prompt}</label>
          <textarea id={`${ids}-b`} className="plc-in" rows={3} maxLength={COMMENT_MAX} value={body} onChange={(e) => setBody(e.target.value)} placeholder="כמה מילים ממה שקרה לכם" aria-describedby={`${ids}-r`} />
          <p className="plc-rule" id={`${ids}-r`}>
            <span>בלי שמות של אנשים ובלי פרטים אישיים.</span>
            {left <= 120 && <span className="plc-left">נשארו {left} תווים</span>}
          </p>
          <div className="plc-who">
            <label><span>כינוי</span><input className="plc-in" type="text" maxLength={NICK_MAX} value={nick} onChange={(e) => setNick(e.target.value)} placeholder="אנונימי" autoComplete="off" /></label>
            {myCity && <label className="plc-chk"><input type="checkbox" checked={showCity} onChange={(e) => setShowCity(e.target.checked)} /><span>להציג שאני מ{myCity}</span></label>}
          </div>
          <div className="plc-trap" aria-hidden="true"><label>לא למלא<input type="text" name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label></div>
          <button type="submit" className="pl-go" aria-disabled={busy}>{busy ? 'שולח' : 'לפרסם תגובה'}</button>
          <p className="pl-priv">התגובה והכינוי גלויים לכולם. <Link href="/privacy">מה נשמר?</Link></p>
        </form>
      ) : (
        <p className="plc-empty">מי שהצביע יכול גם להגיב. <button type="button" className="pl-link plc-inl" onClick={onVote}>להצביע</button></p>
      )}
      {note && <p className={note.ok ? 'plc-note' : 'pl-err'} role={note.ok ? 'status' : 'alert'}>{note.text}</p>}

      {newCount > 0 && (
        <button type="button" className="plc-new" onClick={() => { setShown(waiting); setWaiting(null) }}>{newCount === 1 ? 'תגובה חדשה אחת' : `${newCount} תגובות חדשות`}, להציג</button>
      )}

      {shown === null ? (
        <p className="plc-empty">{failed ? 'התגובות לא נטענו. ננסה שוב בעוד כמה שניות.' : 'טוען תגובות'}</p>
      ) : shown.length === 0 ? (
        <p className="plc-empty">עוד אין תגובות.{voted ? ' אפשר לפתוח את הדיון.' : ''}</p>
      ) : (
        <ul className="plc-list">
          {shown.map((c) => {
            const own = wrote.includes(c.id)
            const isLiked = liked.includes(c.id)
            return (
              <li key={c.id}>
                <p className="plc-by"><b dir="auto">{c.nick || 'אנונימי'}</b>{cityName(c.city) && <span>{cityName(c.city)}</span>}<span>{ago(c.at, now)}</span></p>
                <p className="plc-opt">הצביעו: {poll.options[c.opt] ?? ''}</p>
                <p className="plc-body" dir="auto">{c.body}</p>
                <div className="plc-act">
                  {own ? (
                    <span className="plc-likes"><Paw size={20} />{c.likes}</span>
                  ) : (
                    <button type="button" className={`plc-like${isLiked ? ' plc-on' : ''}`} aria-pressed={isLiked} aria-busy={liking === c.id} aria-label={`אהבתי, ${c.likes}`} onClick={() => like(c)}><Paw size={20} filled={isLiked} />{c.likes > 0 ? c.likes : 'אהבתי'}</button>
                  )}
                  {confirming === c.id ? (
                    <span className="plc-sure">
                      <button type="button" onClick={() => (own ? remove(c) : report(c))}>{own ? 'כן, למחוק' : 'כן, לדווח'}</button>
                      <button type="button" onClick={() => setConfirming(null)}>ביטול</button>
                    </span>
                  ) : reported.includes(c.id) ? (
                    <span className="plc-said">דיווחתם, נבדוק</span>
                  ) : (
                    <button type="button" className="plc-rep" onClick={() => setConfirming(c.id)}>{own ? 'מחיקה' : 'דיווח'}</button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
