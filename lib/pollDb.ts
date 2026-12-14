/* ════════════════════════════════════════════════════════════
   החיבור והטבלאות של הסקרים: הצבעות, תגובות, וסימונים (אהבתי / דיווח).
   הטבלאות נוצרות לבד בפעם הראשונה ונסגרות לגישה דרך ה-API הציבורי של
   Supabase (RLS בלי מדיניות). לא נשמרת כתובת IP בשום טבלה.
   ════════════════════════════════════════════════════════════ */

import { Client } from 'pg'
import { getDbUrl } from './dbUrl'

const DB = getDbUrl()

function dbConfigured(): boolean {
  return Boolean(DB && /^postgres(ql)?:\/\//.test(DB) && !DB.includes('your-') && !DB.includes('placeholder'))
}

/** בפיתוח מקומי בלי מסד נתונים הכול נשמר בזיכרון, רק כדי לבדוק את המסך. */
export const pollMemory = !dbConfigured() && process.env.NODE_ENV === 'development'

export function pollsConfigured(): boolean {
  return dbConfigured() || pollMemory
}

/* הסדר חשוב: הסימונים מפנים לתגובות. */
const TABLES: [name: string, sql: string][] = [
  ['poll_votes', `create table if not exists public.poll_votes (
    poll text not null,
    opt smallint not null,
    city text,
    voter text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    primary key (poll, voter)
  )`],
  ['poll_comments', `create table if not exists public.poll_comments (
    id integer generated always as identity primary key,
    poll text not null,
    opt smallint not null,
    nick text,
    city text,
    body text not null,
    norm text not null,
    voter text not null,
    status text not null default 'pending',
    reasons text,
    likes integer not null default 0,
    reports integer not null default 0,
    created_at timestamptz not null default now()
  )`],
  ['poll_comment_marks', `create table if not exists public.poll_comment_marks (
    comment_id integer not null references public.poll_comments (id) on delete cascade,
    kind text not null,
    voter text not null,
    created_at timestamptz not null default now(),
    primary key (comment_id, kind, voter)
  )`],
]

let ready = false

async function ensureTables(client: Client): Promise<void> {
  if (ready) return
  const found = await client.query(
    `select c.relname::text as name, c.relrowsecurity as rls
       from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname::text = any($1::text[])`,
    [TABLES.map(([name]) => name)],
  )
  const rls = new Map((found.rows as { name: string; rls: boolean }[]).map((r) => [r.name, r.rls]))
  for (const [name, sql] of TABLES) {
    if (!rls.has(name)) {
      try {
        await client.query(sql)
      } catch (e) {
        // שתי בקשות ראשונות באותו רגע: אחת מהן תיכשל ביצירה, והטבלה כבר קיימת.
        const code = (e as { code?: string }).code
        if (code !== '23505' && code !== '42P07') throw e
      }
    }
    if (!rls.get(name)) await client.query(`alter table public.${name} enable row level security`)
  }
  ready = true
}

/** מריץ פעולה מול מסד הנתונים וסוגר את החיבור. null = לא הצליח (ולא "אין נתונים"). */
export async function withPollDb<T>(label: string, run: (client: Client) => Promise<T>): Promise<T | null> {
  if (!dbConfigured()) return null
  const client = new Client({ connectionString: DB, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 4000 })
  try {
    await client.connect()
    await ensureTables(client)
    return await run(client)
  } catch (e) {
    console.error(`[polls] ${label} failed`, e)
    return null
  } finally {
    try { await client.end() } catch { /* כבר סגור */ }
  }
}
