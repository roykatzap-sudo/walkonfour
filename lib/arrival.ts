/* ════════════════════════════════════════════════════════════
   מאיפה המבקר הגיע בביקור הזה (למשל "fb_post:city-ashdod").
   משמש לשני דברים:
   1. מי שהגיע מפייסבוק רואה את ההזמנה לקבוצה מוקדם יותר, כי הוא כבר שם.
   2. כשמישהו לוחץ על הקישור לקבוצה, נרשם מאיזה פוסט הוא הגיע, כדי לדעת
      אילו פוסטים באמת מביאים אנשים לקבוצה ולא רק לאתר.
   נשמר רק בזיכרון של הלשונית (sessionStorage) ונמחק כשסוגרים אותה.
   זה תיוג של הפוסט, לא של האדם: אין כאן שום מזהה של המבקר.
   ════════════════════════════════════════════════════════════ */

const KEY = 'kv-arrival'

/** תיוג של קישור פנימי באתר (כפתור הסקר בעמוד עיר). הוא לא אומר מאיפה המבקר הגיע,
    ולכן לא מחליף מקור שכבר ידוע. נשמר רק כשאין שום מידע אחר. */
const INTERNAL = new Set(['city_page'])

function remember(v: string): string {
  try { window.sessionStorage.setItem(KEY, v) } catch { /* גלישה פרטית */ }
  return v
}

/** הגיע מפייסבוק בלי תיוג שלנו: לפי העמוד הקודם, הסימן שפייסבוק מוסיפה לקישור, או הדפדפן שבתוך האפליקציה. */
function facebookTrace(sp: URLSearchParams): boolean {
  if (sp.has('fbclid')) return true
  if (/\bFB(AN|AV|_IAB)\b/.test(navigator.userAgent)) return true
  try {
    return /(^|\.)facebook\.(com|katana|orca)$/i.test(new URL(document.referrer || 'https://x.invalid').hostname)
  } catch {
    return false
  }
}

function clean(v: string | null): string {
  return (v || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40)
}

/** מחזיר "מקור:קמפיין", או null אם אין מידע. בטוח לקריאה רק בדפדפן. */
export function getArrival(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const sp = new URLSearchParams(window.location.search)
    const src = clean(sp.get('utm_source'))
    const tagged = src ? `${src}:${clean(sp.get('utm_campaign'))}` : null
    if (tagged && !INTERNAL.has(src)) return remember(tagged)
    try {
      const saved = window.sessionStorage.getItem(KEY)
      if (saved) return saved
    } catch { /* גלישה פרטית */ }
    if (facebookTrace(sp)) return remember('fb_ref:')
    if (tagged) return remember(tagged)
  } catch {
    /* כתובת לא תקינה - מתעלמים */
  }
  return null
}

export function cameFromFacebook(): boolean {
  return (getArrival() || '').startsWith('fb')
}
