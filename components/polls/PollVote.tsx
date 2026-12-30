'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { pollCityName as cityName } from '@/lib/pollCities'
import { PCT_MIN_VOTES, pct, votesLabel, type Poll, type PollResults } from '@/lib/polls'
import { GroupLink } from '@/components/shared/GroupLink'
import { ShareResult } from '@/components/shared/ShareResult'
import { PollComments } from './PollComments'
import { PollDuel } from './PollDuel'
import { PollShare } from './PollShare'
import { POLL_TONE, PollScene } from './PollScene'
import { lastCity, loadVote, saveVote, type MyVote } from './pollStore'
import { timeLimit } from '@/lib/timeLimit'

/* שאלה אחת בעמוד. לחיצה אחת מצביעה, והתשובות עצמן הופכות במקום לעמודות של
   התוצאות. אחר כך: העיר מול כל הארץ, ותגובות. המספרים מתרעננים כל כמה שניות,
   רק כשהעמוד גלוי. העיר מגיעה מהקישור (?city=) או נבחרת אחרי ההצבעה. */

const REFRESH_MS = 5000
/** בעמוד הבית הסקר הוא חלק מהעמוד ולא כולו: מרעננים לאט יותר. */
const REFRESH_COMPACT_MS = 15_000

type Phase = 'vote' | 'results'
type Problem = null | 'vote' | 'rate'

/** compact: לעמוד הבית. בלי תגובות, עם קישור לעמוד המלא. */
export function PollVote({ poll, heading: H = 'h1', compact = false }: { poll: Poll; heading?: 'h1' | 'h2'; compact?: boolean }) {
  const [me, setMe] = useState<MyVote | null>(null)
  const [results, setResults] = useState<PollResults | null>(null)
  const [offline, setOffline] = useState(false)
  const [phase, setPhase] = useState<Phase>('vote')
  const [sending, setSending] = useState<number | null>(null)
  const [problem, setProblem] = useState<Problem>(null)
  const [fresh, setFresh] = useState(false)
  const [said, setSaid] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLParagraphElement>(null)
  const resRef = useRef<HTMLUListElement>(null)
  const groupRef = useRef<HTMLElement>(null)

  // תשובה שנקראה לפני מה שכבר מוצג (עותק שמור בדרך) לא דורסת אותו.
  const accept = useCallback((r: PollResults) => setResults((cur) => (cur && cur.asOf > r.asOf ? cur : r)), [])

  const load = useCallback(async () => {
    try {
      const data = await (await fetch(`/api/polls/${poll.slug}`, { signal: timeLimit() })).json()
      if (!data.ok) throw new Error(data.error)
      accept(data.results)
      setOffline(false)
    } catch {
      setOffline(true)
    }
  }, [poll.slug, accept])

  useEffect(() => {
    const mine = loadVote(poll.slug)
    const fromLink = new URLSearchParams(window.location.search).get('city')
    const city = mine.opt !== null ? mine.city : [fromLink, lastCity()].find((c) => cityName(c)) ?? null
    setMe({ ...mine, city })
    if (mine.opt !== null) setPhase('results')
  }, [poll.slug])

  // המספרים מתרעננים רק כשהלשונית גלויה והסקר עצמו על המסך
  useEffect(() => {
    const el = rootRef.current
    let timer: number | null = null
    let seen = false
    const start = () => {
      if (timer !== null) window.clearInterval(timer)
      timer = null
      if (document.visibilityState !== 'visible' || !seen) return
      load()
      timer = window.setInterval(load, compact ? REFRESH_COMPACT_MS : REFRESH_MS)
    }
    const io = new IntersectionObserver((entries) => {
      const now = entries[entries.length - 1]!.isIntersecting
      if (now === seen) return
      seen = now
      start()
    })
    if (el) io.observe(el)
    document.addEventListener('visibilitychange', start)
    return () => {
      io.disconnect()
      if (timer !== null) window.clearInterval(timer)
      document.removeEventListener('visibilitychange', start)
    }
  }, [load, compact])

  const remember = useCallback((next: MyVote) => {
    setMe(next)
    saveVote(poll.slug, next)
  }, [poll.slug])

  async function send(opt: number, city: string | null): Promise<boolean> {
    if (!me) return false
    setProblem(null)
    try {
      const res = await fetch(`/api/polls/${poll.slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opt, city, voter: me.voter }),
        signal: timeLimit(),
      })
      const data = await res.json().catch(() => ({}))
      if (!data.ok) { setProblem(res.status === 429 ? 'rate' : 'vote'); return false }
      remember({ ...me, opt, city })
      accept(data.results)
      return true
    } catch {
      setProblem('vote')
      return false
    }
  }

  async function vote(opt: number) {
    if (sending !== null || !me) return
    setSending(opt)
    const ok = await send(opt, me.city)
    setSending(null)
    if (!ok) return
    setSaid(`ההצבעה נשמרה: ${poll.options[opt]}`)
    setFresh(true)
    setPhase('results')
    window.setTimeout(() => { headRef.current?.focus({ preventScroll: true }); showNext() }, 0)
  }

  /** אחרי ההצבעה גוללים רק כמה שחסר כדי שכפתור הקבוצה ייכנס למסך, ולא יותר
      מהנקודה שבה כל התוצאות עדיין גלויות מתחת לתפריט. */
  function showNext() {
    const res = resRef.current?.getBoundingClientRect()
    const group = groupRef.current?.getBoundingClientRect()
    if (!res || !group) return
    const by = Math.min(group.bottom + 10 - window.innerHeight, res.top - 78)
    if (by < 8) return
    const root = document.documentElement
    const still = root.dataset.reduceMotion === '1' || root.classList.contains('kv-a11y-reduce-motion') || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollBy({ top: by, behavior: still ? 'auto' : 'smooth' })
  }

  async function chooseCity(slug: string | null) {
    if (!me || me.opt === null) return false
    const ok = await send(me.opt, slug)
    if (ok) setSaid(slug ? `העיר נשמרה: ${cityName(slug)}` : 'העיר נמחקה מההצבעה')
    return ok
  }

  const voted = me?.opt ?? null
  const name = cityName(me?.city)
  const total = results?.total ?? 0
  const few = total < PCT_MIN_VOTES
  const top = results && total && !few ? Math.max(...results.counts) : 0
  const tone = POLL_TONE[poll.slug] ?? POLL_TONE.beach!
  const shareUrl = useMemo(() => {
    const u = new URL(`https://walkonfour.org/polls/${poll.slug}`)
    if (me?.city) u.searchParams.set('city', me.city)
    u.searchParams.set('utm_source', 'share')
    return u.toString()
  }, [poll.slug, me?.city])

  return (
    <div className="pl" ref={rootRef} style={{ '--tone': tone.bg, '--deep': tone.deep } as CSSProperties}>
      <p className="kv-sr-only" role="status">{said}</p>

      <section className={`pl-hero${phase === 'results' ? ' pl-done' : ''}`}>
        <PollScene slug={poll.slug} happy={fresh && phase === 'results'} />
        <div className="pl-card">
          <p className="pl-live" ref={headRef} tabIndex={-1}>
            {total > 0 && !offline && <span className="pl-lw"><span className="pl-dot" aria-hidden="true" />חי</span>}
            <span className="pl-count" key={total}>
              {results ? (total ? votesLabel(total) : 'עוד אין הצבעות, תהיו הראשונים') : offline ? 'מתחבר מחדש' : 'טוען'}
            </span>
          </p>
          <H className="pl-q">{poll.q}</H>

          {phase === 'vote' ? (
            <>
              <div className="pl-opts" role="group" aria-label={poll.q}>
                {poll.options.map((o, i) => (
                  <button key={o} type="button" className={`pl-opt${voted === i ? ' pl-mine' : ''}${sending === i ? ' pl-sending' : ''}`} aria-busy={sending === i} aria-disabled={sending !== null} onClick={() => vote(i)}>
                    <span className="pl-ring" aria-hidden="true" />
                    <span className="pl-ot">{o}</span>
                    {voted === i && <span className="pl-tag">הבחירה שלכם</span>}
                  </button>
                ))}
              </div>
              <div className="pl-foot">
                <span>{voted !== null ? 'התשובה החדשה תחליף את הקודמת.' : name ? <>נספר גם ל<b>{name}</b></> : 'לחיצה אחת וזהו'}</span>
                <button type="button" className="pl-link" onClick={() => setPhase('results')}>{voted === null ? 'רק לראות תוצאות' : 'ביטול'}</button>
              </div>
              <p className="pl-priv">ההצבעה נשמרת בלי שם. <Link href="/privacy">מה כן נשמר?</Link></p>
            </>
          ) : (
            <>
              <ul className={`pl-opts pl-res${fresh ? ' pl-grow' : ''}`} ref={resRef}>
                {poll.options.map((o, i) => {
                  const n = results?.counts[i] ?? 0
                  return (
                    <li key={o} className={`pl-opt pl-row${voted === i ? ' pl-mine' : ''}`}>
                      <span className={`pl-bar${n && n === top ? ' pl-top' : ''}`} style={{ transform: `scaleX(${total ? n / Math.max(total, PCT_MIN_VOTES) : 0})` }} aria-hidden="true" />
                      <span className="pl-ot">{o}</span>
                      <span className="pl-num">
                        {voted === i && <span className="pl-tag">הבחירה שלכם</span>}
                        {results && !few && <b>{pct(n, total)}%</b>}
                        {results && (n > 0 || few) && <span>{n > 0 ? votesLabel(n) : 'אין עדיין'}</span>}
                      </span>
                    </li>
                  )
                })}
              </ul>
              <div className="pl-foot">
                <span>{results && few ? `אחוזים נציג מ-${PCT_MIN_VOTES} הצבעות.` : 'דעת המשתתפים, לא מדגם מייצג.'}</span>
                <button type="button" className={voted === null ? 'pl-go pl-go-s' : 'pl-link'} aria-label={voted === null ? undefined : 'לשנות תשובה'} onClick={() => setPhase('vote')}>{voted === null ? 'להצביע' : 'לשנות'}</button>
              </div>
            </>
          )}

          {problem && (
            <p className="pl-err" role="alert">
              {problem === 'rate' ? 'היו הרבה הצבעות מהרשת שלכם בדקה האחרונה. נסו שוב בעוד דקה.' : 'זה לא נשמר. בדקו את החיבור ונסו שוב.'}
            </p>
          )}
        </div>
      </section>

      {phase === 'results' && (
        <div className={`pl-below${compact ? ' pl-compact' : ''}`}>
          <div className="pl-col">
            {voted !== null && <PollDuel poll={poll} results={results} city={me?.city ?? null} onCity={chooseCity} />}
            <section className="pl-group" aria-labelledby="pl-group-h" ref={groupRef}>
              <h2 id="pl-group-h">{poll.groupAsk}</h2>
              <GroupLink src={`${compact ? 'home-poll' : 'poll'}-${poll.slug}`} className="pl-fb">לספר בקבוצת הפייסבוק</GroupLink>
            </section>
            {voted !== null && me?.city && <PollShare poll={poll} results={results} city={me.city} />}
            {voted !== null && !me?.city && (
              <ShareResult
                text={name ? `${poll.q} אנחנו מצביעים מ${name}, תעזרו לנו מול כל הארץ:` : poll.shareText}
                url={shareUrl}
                label={name ? `מכירים עוד אנשים מ${name}?` : 'מי יענה אחרת מכם?'}
              />
            )}
          </div>
          {compact ? (
            <Link href={`/polls/${poll.slug}`} className="pl-full">לתגובות ולעמוד השאלה</Link>
          ) : (
            <div className="pl-talk">
              {me && <PollComments poll={poll} me={me} remember={remember} onVote={() => setPhase('vote')} />}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
