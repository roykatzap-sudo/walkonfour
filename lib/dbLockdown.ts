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

/** כבוי עד אישור של בעל האתר: זה שינוי הרשאות בבסיס הנתונים החי. כשמאשרים, משנים ל-true. */
const LOCKDOWN_APPROVED: boolean = false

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
      try {
        if (!row.rls) {
          await client.query(`alter table public.${row.name} enable row level security`)
          closed.push(row.name)
        }
        locked.add(row.name)
      } catch (e) {
        console.error(`[db-lockdown] ${row.name} failed`, e)
      }
    }
  } catch (e) {
    console.error('[db-lockdown] check failed', e)
  }
  return closed
}
