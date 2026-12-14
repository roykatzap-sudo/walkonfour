/* ════════════════════════════════════════════════════════════
   תגובות בסקרים. רק מי שהצביע יכול להגיב, והתגובה מוצגת ליד התשובה שלו.
   סטטוס: live = מוצגת, pending = מחכה לבדיקה, hidden = הוסתרה בפאנל הניהול.
   לא נשמרת כתובת IP. אסור להכניס לכאן תגובות שלא כתב אדם אמיתי.
   ════════════════════════════════════════════════════════════ */

import { pollMemory, withPollDb } from './pollDb'
import { memoryVote } from './pollVotes'
import { normText, screenComment } from './pollModeration'
import { polls, type PollComment } from './polls'

/** כמה תגובות מותר לכתוב בסקר אחד. */
const PER_VOTER = 3
/** אחרי כמה דיווחים התגובה מוסתרת עד לבדיקה. */
const REPORTS_TO_HIDE = 2
const LIST_LIMIT = 100

export type CommentStatus = 'live' | 'pending' | 'hidden'
export type AdminComment = PollComment & { poll: string; status: CommentStatus; reasons: string | null; reports: number }
export type AddResult = { status: 'live' | 'pending'; comment: PollComment } | 'novote' | 'limit' | null
export type MarkKind = 'like' | 'report'

/* ── זיכרון, לפיתוח בלבד ── */
type MemComment = AdminComment & { voter: string; norm: string; marks: Set<string> }
const mem: { list: MemComment[]; next: number } = ((globalThis as { __pollComments?: { list: MemComment[]; next: number } }).__pollComments ??= { list: [], next: 1 })
const pub = ({ id, opt, nick, city, body, likes, at }: PollComment): PollComment => ({ id, opt, nick, city, body, likes, at })

const COLS = `id, opt, nick, city, body, likes, (extract(epoch from created_at) * 1000)::float8 as at`

export async function listComments(poll: string): Promise<PollComment[] | null> {
  if (pollMemory) return mem.list.filter((c) => c.poll === poll && c.status === 'live').map(pub).reverse().slice(0, LIST_LIMIT)
  return withPollDb('comments', async (client) => {
    const r = await client.query(`select ${COLS} from public.poll_comments where poll = $1 and status = 'live' order by id desc limit ${LIST_LIMIT}`, [poll])
    return r.rows as PollComment[]
  })
}

export async function addComment(c: { poll: string; voter: string; body: string; nick: string | null; showCity: boolean }): Promise<AddResult> {
  const reasons = screenComment(c)
  const norm = normText(c.body)
  // משפט קצר ("נכון") יכול לחזור אצל אנשים שונים. משפט ארוך זהה הוא כמעט תמיד הדבקה.
  const copyLength = 15

  if (pollMemory) {
    const vote = memoryVote(c.poll, c.voter)
    if (!vote) return 'novote'
    const here = mem.list.filter((x) => x.poll === c.poll)
    if (here.filter((x) => x.voter === c.voter).length >= PER_VOTER) return 'limit'
    if (here.some((x) => x.norm === norm && (x.voter === c.voter || norm.length >= copyLength))) reasons.push('אותה תגובה כבר נכתבה')
    const status = reasons.length ? 'pending' as const : 'live' as const
    const row: MemComment = { poll: c.poll, voter: c.voter, body: c.body, nick: c.nick, city: c.showCity ? vote.city : null, id: mem.next++, opt: vote.opt, likes: 0, reports: 0, at: Date.now(), status, reasons: reasons.join(', ') || null, norm, marks: new Set() }
    mem.list.push(row)
    return { status, comment: pub(row) }
  }

  return withPollDb<AddResult>('comment', async (client) => {
    const vote = await client.query('select opt, city from public.poll_votes where poll = $1 and voter = $2', [c.poll, c.voter])
    if (!vote.rows[0]) return 'novote'
    const prior = await client.query(
      `select count(*) filter (where voter = $2)::int as mine,
              count(*) filter (where norm = $3 and (voter = $2 or $4::boolean))::int as same
         from public.poll_comments where poll = $1 and (voter = $2 or norm = $3)`,
      [c.poll, c.voter, norm, norm.length >= copyLength],
    )
    if (prior.rows[0].mine >= PER_VOTER) return 'limit'
    if (prior.rows[0].same > 0) reasons.push('אותה תגובה כבר נכתבה')
    const status = reasons.length ? 'pending' : 'live'
    const r = await client.query(
      `insert into public.poll_comments (poll, opt, nick, city, body, norm, voter, status, reasons)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning ${COLS}`,
      [c.poll, vote.rows[0].opt, c.nick, c.showCity ? vote.rows[0].city : null, c.body, norm, c.voter, status, reasons.join(', ') || null],
    )
    return { status, comment: r.rows[0] as PollComment }
  })
}

/** מי שכתב יכול למחוק את התגובה שלו. */
export async function deleteOwnComment(poll: string, id: number, voter: string): Promise<boolean | null> {
  if (pollMemory) {
    const i = mem.list.findIndex((c) => c.poll === poll && c.id === id && c.voter === voter)
    if (i >= 0) mem.list.splice(i, 1)
    return i >= 0
  }
  return withPollDb('comment delete', async (client) => {
    const r = await client.query('delete from public.poll_comments where id = $1 and poll = $2 and voter = $3', [id, poll, voter])
    return (r.rowCount ?? 0) > 0
  })
}

/** אהבתי, ביטול אהבתי, או דיווח. כל מפתח נספר פעם אחת, והכותב לא יכול לסמן את עצמו. */
export async function markComment(m: { poll: string; id: number; voter: string; kind: MarkKind; on: boolean }): Promise<{ likes: number; hidden: boolean } | 'gone' | null> {
  const on = m.kind === 'report' ? true : m.on
  if (pollMemory) {
    const c = mem.list.find((x) => x.poll === m.poll && x.id === m.id && x.status === 'live')
    if (!c) return 'gone'
    const key = `${m.kind}:${m.voter}`
    if (on && c.voter !== m.voter && !c.marks.has(key)) { c.marks.add(key); if (m.kind === 'like') c.likes++; else c.reports++ }
    if (!on && c.marks.delete(key)) c.likes--
    if (c.reports >= REPORTS_TO_HIDE) { c.status = 'pending'; c.reasons = 'דווחה על ידי גולשים' }
    return { likes: c.likes, hidden: c.status !== 'live' }
  }
  return withPollDb<{ likes: number; hidden: boolean } | 'gone'>('comment mark', async (client) => {
    // הסימון והספירה נשמרים יחד או לא נשמרים בכלל.
    await client.query('begin')
    const changed = on
      ? await client.query(
          `insert into public.poll_comment_marks (comment_id, kind, voter)
           select id, $3::text, $4::text from public.poll_comments where id = $1 and poll = $2 and status = 'live' and voter <> $4::text
           on conflict do nothing`,
          [m.id, m.poll, m.kind, m.voter],
        )
      : await client.query('delete from public.poll_comment_marks where comment_id = $1 and kind = $2 and voter = $3', [m.id, m.kind, m.voter])
    const step = (changed.rowCount ?? 0) > 0 ? 1 : 0
    const likeStep = m.kind === 'like' ? (on ? step : -step) : 0
    const reportStep = m.kind === 'report' ? step : 0
    const r = await client.query(
      `update public.poll_comments set
         likes = greatest(0, likes + $3::int),
         reports = reports + $4::int,
         reasons = case when reports + $4::int >= ${REPORTS_TO_HIDE} then 'דווחה על ידי גולשים' else reasons end,
         status = case when reports + $4::int >= ${REPORTS_TO_HIDE} then 'pending' else status end
       where id = $1 and poll = $2 and status = 'live' returning likes, status`,
      [m.id, m.poll, likeStep, reportStep],
    )
    await client.query('commit')
    const row = r.rows[0] as { likes: number; status: string } | undefined
    return row ? { likes: row.likes, hidden: row.status !== 'live' } : 'gone'
  })
}

/* ── ניהול ── */

/** התגובות שמחכות לאישור, בלי הנוסח שלהן. משמש להתראה במייל. */
export async function pendingComments(): Promise<{ poll: string; reasons: string | null }[] | null> {
  if (pollMemory) return mem.list.filter((c) => c.status === 'pending').map(({ poll, reasons }) => ({ poll, reasons }))
  return withPollDb('pending', async (client) => {
    const r = await client.query(`select poll, reasons from public.poll_comments where status = 'pending' order by id desc`)
    return r.rows as { poll: string; reasons: string | null }[]
  })
}

/** סקרים שכבר לא מוצגים באתר ועדיין יש להם נתונים. מדיניות הפרטיות מבטיחה שהמידע נשמר רק כל עוד הסקר מוצג. */
export async function removedPollsData(): Promise<{ poll: string; votes: number; comments: number }[] | null> {
  const current = polls.map((p) => p.slug)
  if (pollMemory) return []
  return withPollDb('removed polls', async (client) => {
    const r = await client.query(
      `select poll, sum(v)::int as votes, sum(c)::int as comments from (
         select poll, 1 as v, 0 as c from public.poll_votes where not (poll = any($1::text[]))
         union all
         select poll, 0, 1 from public.poll_comments where not (poll = any($1::text[]))
       ) x group by poll order by poll`,
      [current],
    )
    return r.rows as { poll: string; votes: number; comments: number }[]
  })
}

/** מוחק לתמיד את ההצבעות והתגובות של סקר שהוסר. סקר שמוצג באתר אי אפשר למחוק מכאן. */
export async function purgeRemovedPoll(poll: string): Promise<boolean> {
  if (polls.some((p) => p.slug === poll)) return false
  const done = await withPollDb('purge', async (client) => {
    await client.query('begin')
    await client.query('delete from public.poll_comments where poll = $1', [poll])
    await client.query('delete from public.poll_votes where poll = $1', [poll])
    await client.query('commit')
    return true
  })
  return done === true
}

export async function adminListComments(status: CommentStatus): Promise<{ rows: AdminComment[]; pending: number } | null> {
  if (pollMemory) {
    return { rows: mem.list.filter((c) => c.status === status).sort((a, b) => b.reports - a.reports || b.id - a.id).map(({ voter: _v, norm: _n, marks: _m, ...c }) => c), pending: mem.list.filter((c) => c.status === 'pending').length }
  }
  return withPollDb('admin comments', async (client) => {
    const r = await client.query(`select ${COLS}, poll, status, reasons, reports from public.poll_comments where status = $1 order by reports desc, id desc limit 300`, [status])
    const n = await client.query(`select count(*)::int as n from public.poll_comments where status = 'pending'`)
    return { rows: r.rows as AdminComment[], pending: n.rows[0].n as number }
  })
}

export async function adminActOnComment(id: number, action: 'approve' | 'hide' | 'delete'): Promise<boolean> {
  if (pollMemory) {
    const i = mem.list.findIndex((c) => c.id === id)
    if (i < 0) return false
    if (action === 'delete') mem.list.splice(i, 1)
    else Object.assign(mem.list[i]!, action === 'approve' ? { status: 'live', reports: 0, reasons: null } : { status: 'hidden' })
    return true
  }
  const done = await withPollDb('admin action', async (client) => {
    const r =
      action === 'delete'
        ? await client.query('delete from public.poll_comments where id = $1', [id])
        : action === 'approve'
          ? await client.query(`update public.poll_comments set status = 'live', reports = 0, reasons = null where id = $1`, [id])
          : await client.query(`update public.poll_comments set status = 'hidden' where id = $1`, [id])
    return (r.rowCount ?? 0) > 0
  })
  return done === true
}
