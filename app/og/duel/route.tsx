import { ImageResponse } from 'next/og'
import { heeboFonts, vis, wrapBalanced } from '@/lib/ogText'
import { communities } from '@/lib/communities'
import { COMPARE_MIN_VOTES, cityCompare, getPoll, pct, votesLabel, type Poll, type PollResults } from '@/lib/polls'
import { pollResults } from '@/lib/pollVotes'

/**
 * תמונת השיתוף של סקר, בגודל של תצוגה מקדימה לקישור (1200x630): וואטסאפ ופייסבוק מציגים אותה
 * כשמישהו שולח את הקישור של הסקר עם עיר.
 *   GET /og/duel?s=beach&c=netanya  -> נתניה מול כל הארץ, ישר ממסד הנתונים
 *   GET /og/duel?s=beach            -> השאלה והתשובות, בלי מספרים
 * אחוזים של עיר מוצגים רק כש-cityCompare מאשר שיש מספיק הצבעות (כמו בעמוד עצמו). פחות מזה:
 * כמה הצבעות כבר יש, בלי אחוזים. אם מסד הנתונים לא זמין: השאלה והתשובות, בלי מספרים. כך אף מספר בתמונה לא מגיע מקומץ מצביעים בלי שכתוב כמה הם.
 *
 * satori מתעלם מ-direction: rtl, לכן יישור לימין נעשה במפורש (row-reverse, flex-end).
 */
export const runtime = 'nodejs'

const FONTS = heeboFonts()
const W = 1200
const H = 630
const GOLD = '#e8c887'
const BRAND = '#c99a5b'
const DARK = '#2a2018'
const SOFT = 'rgba(255,255,255,.82)'

function T({ children, size, weight, color, lh = 1.2, mt = 0 }: { children: string; size: number; weight: number; color: string; lh?: number; mt?: number }) {
  return (
    <div style={{ display: 'flex', flexShrink: 0, justifyContent: 'flex-end', alignItems: 'center', height: `${Math.round(size * lh)}px`, fontSize: `${size}px`, fontWeight: weight, color, lineHeight: 1, marginTop: `${mt}px` }}>
      {children}
    </div>
  )
}

function Lines({ lines, size, weight, color, lh = 1.2 }: { lines: string[]; size: number; weight: number; color: string; lh?: number }) {
  return (
    <div style={{ display: 'flex', flexShrink: 0, flexDirection: 'column', alignItems: 'flex-end' }}>
      {lines.map((l, i) => <T key={i} size={size} weight={weight} color={color} lh={lh}>{l}</T>)}
    </div>
  )
}

function Frame({ tag, foot, url, children }: { tag: string; foot: string; url: string; children: React.ReactNode }) {
  return (
    <div style={{ width: `${W}px`, height: `${H}px`, display: 'flex', flexDirection: 'column', background: 'linear-gradient(160deg, #2a2018 0%, #3b2d1e 55%, #221a12 100%)', padding: '38px 56px 40px', fontFamily: 'Heebo', position: 'relative' }}>
      <div style={{ position: 'absolute', top: '-220px', right: '-160px', width: '520px', height: '520px', borderRadius: '520px', background: BRAND, opacity: 0.18, display: 'flex' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '10px', background: GOLD, display: 'flex' }} />
      <div style={{ display: 'flex', flexShrink: 0, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'row-reverse', gap: '8px', fontSize: '34px', fontWeight: 900, color: '#fff' }}>
          <span>{vis('קהילה')}</span>
          <span style={{ color: GOLD }}>{vis('על ארבע')}</span>
        </div>
        <div style={{ display: 'flex', background: GOLD, color: DARK, fontSize: '30px', fontWeight: 900, padding: '8px 26px', borderRadius: '100px' }}>{vis(tag)}</div>
      </div>
      <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center' }}>{children}</div>
      <div style={{ display: 'flex', flexShrink: 0, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' }}>
        <T size={28} weight={700} color={SOFT}>{vis(foot)}</T>
        <div style={{ display: 'flex', fontSize: '30px', fontWeight: 900, color: GOLD }}>{url}</div>
      </div>
    </div>
  )
}

/** גודל גופן לשאלה, כך שהשורה הארוכה נכנסת לרוחב (שורה רחבה מדי נשברת שוב לבד ומבלבלת את סדר המילים). */
function question(q: string, max: number, chars: number) {
  const lines = wrapBalanced(q, chars)
  const size = Math.min(max, Math.floor(1060 / (Math.max(...lines.map((l) => l.length)) * 0.56)))
  return { lines, size }
}

function Duel({ poll, r, city, name }: { poll: Poll; r: PollResults; city: string; name: string }) {
  const mine = r.cities[city]!
  const counts = mine.counts!
  const many = poll.options.length > 3
  const q = question(poll.q, many ? 40 : 44, 40)
  const oSize = many ? 24 : 28
  // גובה קבוע לכל פס ולכל אחוז, כדי שגם חמש תשובות ייכנסו לגובה התמונה.
  const barH = many ? 12 : 20
  const pctSize = many ? 21 : 28
  return (
    <Frame tag={`${name} מול כל הארץ`} foot={`${votesLabel(mine.n)} מ${name}, ${votesLabel(r.total)} בסך הכול`} url={`walkonfour.org/p/${poll.slug}/${city}`}>
      <Lines lines={q.lines} size={q.size} weight={900} color="#fff" lh={1.14} />
      <div style={{ display: 'flex', flexDirection: 'row-reverse', gap: '26px', marginTop: many ? '8px' : '14px', marginBottom: many ? '0px' : '6px', fontSize: '24px', fontWeight: 700, color: SOFT }}>
        <div style={{ display: 'flex', flexDirection: 'row-reverse', alignItems: 'center', gap: '8px' }}><div style={{ display: 'flex', width: '22px', height: '22px', borderRadius: '6px', background: GOLD }} />{vis(name)}</div>
        <div style={{ display: 'flex', flexDirection: 'row-reverse', alignItems: 'center', gap: '8px' }}><div style={{ display: 'flex', width: '22px', height: '22px', borderRadius: '6px', background: 'rgba(255,255,255,.55)' }} />{vis('כל הארץ')}</div>
      </div>
      <div style={{ display: 'flex', flexShrink: 0, flexDirection: 'column', alignSelf: 'stretch' }}>
        {poll.options.map((o, i) => {
          const c = pct(counts[i] ?? 0, mine.n)
          const all = pct(r.counts[i] ?? 0, r.total)
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'row-reverse', alignItems: 'center', marginTop: many ? '8px' : '10px' }}>
              <div style={{ display: 'flex', width: '470px', flexShrink: 0, justifyContent: 'flex-end' }}>
                <Lines lines={wrapBalanced(o, 30)} size={oSize} weight={700} color="#fff" lh={1.18} />
              </div>
              <div style={{ display: 'flex', flex: 1, flexDirection: 'column', marginRight: '26px', gap: many ? '2px' : '5px' }}>
                {[{ v: c, bg: GOLD, fg: GOLD }, { v: all, bg: 'rgba(255,255,255,.55)', fg: '#fff' }].map((b, j) => (
                  <div key={j} style={{ display: 'flex', flexDirection: 'row-reverse', alignItems: 'center' }}>
                    <div style={{ display: 'flex', flex: 1, flexDirection: 'row-reverse', height: `${barH}px`, borderRadius: '20px', background: 'rgba(255,255,255,.1)' }}>
                      {b.v > 0 ? <div style={{ display: 'flex', width: `${b.v}%`, minWidth: `${barH}px`, borderRadius: '20px', background: b.bg }} /> : null}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', width: '86px', height: `${Math.round(pctSize * 1.12)}px`, lineHeight: 1, justifyContent: 'flex-start', fontSize: `${pctSize}px`, fontWeight: 900, color: b.fg, marginRight: '4px' }}>{`${b.v}%`}</div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </Frame>
  )
}

function Waiting({ poll, n, missing, city, name }: { poll: Poll; n: number; missing: number; city: string; name: string }) {
  const q = question(poll.q, 56, 34)
  return (
    <Frame tag={`${name} מול כל הארץ`} foot="לחיצה אחת, בלי הרשמה" url={`walkonfour.org/p/${poll.slug}/${city}`}>
      <Lines lines={q.lines} size={q.size} weight={900} color="#fff" lh={1.14} />
      <div style={{ display: 'flex', flexDirection: 'row-reverse', gap: '10px', marginTop: '34px' }}>
        {Array.from({ length: COMPARE_MIN_VOTES }, (_, i) => (
          <div key={i} style={{ display: 'flex', width: '34px', height: '34px', borderRadius: '34px', background: i < n ? GOLD : 'rgba(255,255,255,.08)', border: `3px solid ${i < n ? GOLD : 'rgba(232,200,135,.55)'}` }} />
        ))}
      </div>
      <T size={44} weight={900} color={GOLD} mt={26}>{vis(missing === 0 ? `${votesLabel(n)} מ${name}` : missing === 1 ? `עוד הצבעה אחת מ${name}` : `עוד ${missing} הצבעות מ${name}`)}</T>
      <T size={34} weight={700} color="#fff" mt={4}>{vis(missing === 0 ? 'וחסרות הצבעות ממקומות אחרים בארץ' : `ונראה אם ב${name} חושבים אחרת מכל הארץ`)}</T>
    </Frame>
  )
}

function Ask({ poll }: { poll: Poll }) {
  const q = question(poll.q, 60, 30)
  const opts = poll.options.filter((o) => o !== 'אין לי כלב')
  return (
    <Frame tag="השאלה של היום" foot="מצביעים ורואים מה ענו בכל הארץ" url={`walkonfour.org/p/${poll.slug}`}>
      <Lines lines={q.lines} size={q.size} weight={900} color="#fff" lh={1.14} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginTop: '22px', gap: '10px' }}>
        {opts.map((o, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'row-reverse', alignItems: 'center', padding: '6px 22px', borderRadius: '16px', background: 'rgba(232,200,135,.12)', border: '2px solid rgba(232,200,135,.45)' }}>
            <T size={opts.length > 3 ? 26 : 30} weight={700} color="#fff">{vis(o)}</T>
          </div>
        ))}
      </div>
    </Frame>
  )
}

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams
  const poll = getPoll((sp.get('s') || '').toLowerCase())
  if (!poll) return new Response('not found', { status: 404 })
  const city = communities.find((c) => c.slug === (sp.get('c') || '').toLowerCase())

  let el: React.ReactElement = <Ask poll={poll} />
  let cache = 'public, max-age=3600'
  if (city) {
    const r = await pollResults(poll.slug)
    // מסד הנתונים לא זמין? עדיף תמונה בלי מספרים מאשר תצוגה מקדימה בלי תמונה. לזמן קצר בלבד.
    if (!r) cache = 'public, max-age=0, s-maxage=30'
    else {
      const c = cityCompare(r, city.slug)
      el = c.ready ? <Duel poll={poll} r={r} city={city.slug} name={city.name} /> : <Waiting poll={poll} n={c.n} missing={c.missing} city={city.slug} name={city.name} />
      cache = 'public, max-age=0, s-maxage=60'
    }
  }
  return new ImageResponse(el, { width: W, height: H, fonts: FONTS, headers: { 'Cache-Control': cache, 'X-Robots-Tag': 'noindex' } })
}
