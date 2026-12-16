/* ════════════════════════════════════════════════════════════
   שרשור לכל עיר בקבוצת הפייסבוק שלנו ("איזו גינה הכי שווה אצלכם?").
   בעמוד של עיר שיש לה שרשור, כפתורי ההצטרפות מובילים ישר אליו, כך שמי שמגיע
   לקבוצה רואה מיד שיחה על העיר שלו ולא קבוצה כללית.
   כרגע אף עיר לא מפנה לשרשור (READY ריק). בבדיקה של 16.12.2026 היו בשרשורים עד שתי
   תגובות, ובשישה מהם כתוב מספר גינות שונה ממה שבאתר. לכן כפתורי הערים פותחים את הקבוצה עצמה.
   מוסיפים עיר ל-READY אחרי שתיקנו את המספר בפוסט ויש בו לפחות שלוש תגובות של חברים.
   להוסיף שרשור: לפתוח שרשור בקבוצה, להעתיק את הקישור הישיר לפוסט (בלי פרמטרים).
   ════════════════════════════════════════════════════════════ */

const GROUP = 'https://www.facebook.com/groups/2421586375002894'

const THREADS: Record<string, string> = {
  ashdod: `${GROUP}/posts/2559648594530004/`,
  'tel-aviv': `${GROUP}/posts/2559649104529953/`,
  rishon: `${GROUP}/posts/2559649581196572/`,
  herzliya: `${GROUP}/posts/2559652227862974/`,
  'ramat-gan': `${GROUP}/posts/2559652654529598/`,
  netanya: `${GROUP}/posts/2559653064529557/`,
  jerusalem: `${GROUP}/posts/2580092622485601/`,
  haifa: `${GROUP}/posts/2580093202485543/`,
  'petah-tikva': `${GROUP}/posts/2580093935818803/`,
}

const READY = new Set<string>([])

/** קישור לשרשור של העיר, או null אם אין שרשור שמוכן לקבל אנשים. */
export function cityThreadUrl(slug: string): string | null {
  return READY.has(slug) ? THREADS[slug] ?? null : null
}

/** מחלץ את ה-slug מנתיב כמו /city/ashdod. */
export function citySlugFromPath(path: string): string | null {
  const m = path.match(/^\/city\/([a-z0-9-]+)\/?$/)
  return m ? m[1] : null
}
