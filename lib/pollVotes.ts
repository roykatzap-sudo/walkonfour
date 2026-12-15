/* ════════════════════════════════════════════════════════════
   ההצבעות בסקרים. נשמר רק: איזה סקר, איזו אפשרות, עיר (אם נבחרה) ומפתח
   אקראי שנוצר בדפדפן ושונה בכל סקר, כדי שאפשר יהיה לשנות הצבעה.
   בלי IP, בלי עוגיות ובלי שום פרט מזהה.

   אסור להכניס לכאן הצבעות שלא הצביע אדם אמיתי. לבדיקה מול מסד הנתונים החי
   יש סקר נפרד, QA_POLL, שאין לו עמוד והוא לא מופיע בשום רשימה.
   ════════════════════════════════════════════════════════════ */

import type { Client } from 'pg'
import { pollMemory, withPollDb } from './pollDb'
import { CITY_MIN_VOTES, getPoll, polls, type PollResults } from './polls'

export const QA_POLL = 'qa-check'
const QA_OPTIONS = 3

/** כמה אפשרויות יש לסקר, או 0 אם אין סקר כזה. */
export function optionCount(slug: string): number {
  if (slug === QA_POLL) return QA_OPTIONS
  return getPoll(slug)?.options.length ?? 0
}

/** המפתח האקראי של המצביע, כפי שהדפדפן יוצר אותו. */
export function isVoterKey(v: unknown): v is string {
  return typeof v === 'string' && /^[a-f0-9-]{32,36}$/.test(v)
}

type Row = { opt: number; city: string | null; n: number }

function summarize(slug: string, rows: Row[]): PollResults {
  const size = optionCount(slug)
  const counts: number[] = Array(size).fill(0)
  const byCity: Record<string, { n: number; counts: number[] }> = {}
  for (const r of rows) {
    if (r.opt < 0 || r.opt >= size) continue
    counts[r.opt]! += r.n
    if (!r.city) continue
    const c = (byCity[r.city] ??= { n: 0, counts: Array(size).fill(0) })
    c.n += r.n
    c.counts[r.opt]! += r.n
  }
  const cities: PollResults['cities'] = {}
  for (const [city, c] of Object.entries(byCity)) cities[city] = c.n >= CITY_MIN_VOTES ? c : { n: c.n }
  return { slug, total: counts.reduce((a, b) => a + b, 0), counts, cities, asOf: Date.now() }
}

/* ── זיכרון, לפיתוח בלבד ── */
type MemVote = { opt: number; city: string | null }
const memory: Map<string, Map<string, MemVote>> = ((globalThis as { __pollVotes?: Map<string, Map<string, MemVote>> }).__pollVotes ??= new Map())
const memoryRows = (slug: string): Row[] => Array.from(memory.get(slug)?.values() ?? []).map((v) => ({ ...v, n: 1 }))

/** ההצבעה של מפתח מסוים (לפיתוח בלבד). */
export const memoryVote = (slug: string, voter: string) => memory.get(slug)?.get(voter)

async function read(client: Client, slug: string): Promise<PollResults> {
  const r = await client.query('select opt, city, count(*)::int as n from public.poll_votes where poll = $1 group by opt, city', [slug])
  return summarize(slug, r.rows as Row[])
}

/** תוצאות של סקר אחד. null = אי אפשר לקרוא כרגע (לא "אפס הצבעות"). */
export async function pollResults(slug: string): Promise<PollResults | null> {
  if (pollMemory) return summarize(slug, memoryRows(slug))
  return withPollDb('read', (client) => read(client, slug))
}

/** סך ההצבעות לכל סקר, וכמה הצבעות הגיעו מכל עיר בכל הסקרים יחד (בלי סקר הבדיקה).
    חיבור אחד למסד הנתונים לשתי השאילתות. null = אי אפשר לקרוא כרגע. */
export async function pollOverview(): Promise<{ totals: Record<string, number>; cities: Record<string, number> } | null> {
  const live = new Set(polls.map((p) => p.slug))
  if (pollMemory) {
    const totals: Record<string, number> = {}
    const cities: Record<string, number> = {}
    for (const [slug, votes] of Array.from(memory)) {
      totals[slug] = votes.size
      if (!live.has(slug)) continue
      for (const v of Array.from(votes.values())) if (v.city) cities[v.city] = (cities[v.city] ?? 0) + 1
    }
    return { totals, cities }
  }
  return withPollDb('overview', async (client) => {
    const t = await client.query('select poll, count(*)::int as n from public.poll_votes group by poll')
    const c = await client.query('select city, count(*)::int as n from public.poll_votes where city is not null and poll = any($1) group by city', [Array.from(live)])
    return {
      totals: Object.fromEntries((t.rows as { poll: string; n: number }[]).map((x) => [x.poll, x.n])),
      cities: Object.fromEntries((c.rows as { city: string; n: number }[]).map((x) => [x.city, x.n])),
    }
  })
}

/** מוחק הצבעה של סקר הבדיקה בלבד, כדי שבדיקה מול מסד הנתונים החי לא תשאיר שורות. */
export async function removeQaVote(voter: string): Promise<boolean | null> {
  if (pollMemory) return memory.get(QA_POLL)?.delete(voter) ?? false
  return withPollDb('qa cleanup', async (client) => {
    const r = await client.query('delete from public.poll_votes where poll = $1 and voter = $2', [QA_POLL, voter])
    return (r.rowCount ?? 0) > 0
  })
}

/**
 * שומר הצבעה, או מעדכן הצבעה קיימת של אותו מפתח, ומחזיר תוצאות טריות.
 * city: מחרוזת = לשמור, null = למחוק את העיר, undefined = להשאיר מה שהיה.
 */
export async function castVote(v: { slug: string; opt: number; city: string | null | undefined; voter: string }): Promise<PollResults | null> {
  if (pollMemory) {
    const votes = memory.get(v.slug) ?? new Map<string, MemVote>()
    votes.set(v.voter, { opt: v.opt, city: v.city === undefined ? votes.get(v.voter)?.city ?? null : v.city })
    memory.set(v.slug, votes)
    return summarize(v.slug, memoryRows(v.slug))
  }
  return withPollDb('vote', async (client) => {
    await client.query(
      `insert into public.poll_votes as v (poll, opt, city, voter) values ($1, $2, $3, $4)
       on conflict (poll, voter) do update set
         opt = excluded.opt,
         city = case when $5::boolean then excluded.city else v.city end,
         updated_at = now()`,
      [v.slug, v.opt, v.city ?? null, v.voter, v.city !== undefined],
    )
    return read(client, v.slug)
  })
}
