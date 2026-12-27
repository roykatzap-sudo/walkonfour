/* ════════════════════════════════════════════════════════════
   סוגר טבלאות לגישה ישירה דרך ה-API הציבורי של Supabase (RLS בלי מדיניות).
   בלי זה, טבלה שנוצרת ב-SQL בסכימה public עלולה להיות פתוחה לקריאה לכל מי
   שמחזיק את המפתח הציבורי של הדפדפן. החיבור של השרת הוא הבעלים של הטבלה,
   ולכן הוא ממשיך לעבוד כרגיל. אותו כלל כבר פועל בטבלאות הסקרים (pollDb).

   בודקים קודם את המצב, ומשנים רק טבלה שעדיין פתוחה. כישלון לא עוצר את הפעולה שקראה לנו.
   ════════════════════════════════════════════════════════════ */

import type { Client } from 'pg'

/** כל הטבלאות שהשרת יוצר, לסגירה מרוכזת במשימה היומית. */
export const SERVER_TABLES = [
  'waitlist', 'suggestions', 'park_features', 'park_reports', 'guide_feedback',
  'group_clicks', 'post_visits',
  'directory_businesses', 'directory_reviews',
  'community_users', 'community_otp', 'community_audit_log', 'dogs', 'park_plans',
  'park_messages', 'park_ratings', 'user_reports', 'user_blocks',
] as const

/** אושר על ידי בעל האתר ב-28.12.2026. החזרה ל-false מפסיקה נעילות חדשות, אבל לא פותחת טבלה שכבר ננעלה. */
const LOCKDOWN_APPROVED: boolean = true

/**
 * דיווחי הגינות נקראים דרך ה-API של Supabase עם מפתח השרת, והוא עוקף את הנעילה.
 * אם הוגדר שם בטעות המפתח הציבורי, הנעילה הייתה משתיקה את הדיווחים. במקרה כזה מדלגים ורושמים שגיאה.
 */
function restKeyIsPublic(): boolean {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  if (!key) return false
  if (key === process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || key.startsWith('sb_publishable_')) return true
  try {
    return JSON.parse(Buffer.from(key.split('.')[1] || '', 'base64url').toString('utf8')).role === 'anon'
  } catch {
    return false
  }
}

const locked = new Set<string>()

/** מחזיר את שמות הטבלאות שנסגרו עכשיו. */
export async function lockDown(client: Pick<Client, 'query'>, names: readonly string[]): Promise<string[]> {
  if (!LOCKDOWN_APPROVED) return []
  const todo = names.filter((n) => !locked.has(n))
  if (todo.length === 0) return []
  const closed: string[] = []
  try {
    const r = await client.query(
      `select c.relname::text as name, c.relrowsecurity as rls
         from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'r' and c.relname::text = any($1::text[])`,
      [todo],
    )
    for (const row of r.rows as { name: string; rls: boolean }[]) {
      // השם מגיע מהרשימה שלנו בלבד, ולא מקלט של גולש
      if (!todo.includes(row.name) || !/^[a-z_]+$/.test(row.name)) continue
      if (!row.rls && row.name === 'park_reports' && restKeyIsPublic()) {
        console.error('[db-lockdown] park_reports skipped: SUPABASE_SERVICE_ROLE_KEY is a public key')
        continue
      }
      try {
        if (!row.rls) {
          // מוותרים אחרי 2 שניות אם הטבלה תפוסה, כדי לא לעכב גולשים. הפעולה הבאה תנסה שוב.
          await client.query('begin')
          await client.query("set local lock_timeout = '2s'")
          await client.query(`alter table public.${row.name} enable row level security`)
          await client.query('commit')
          closed.push(row.name)
        }
        locked.add(row.name)
      } catch (e) {
        try { await client.query('rollback') } catch { /* החיבור כבר סגור */ }
        console.error(`[db-lockdown] ${row.name} failed`, e)
      }
    }
  } catch (e) {
    console.error('[db-lockdown] check failed', e)
  }
  return closed
}
