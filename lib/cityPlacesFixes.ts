/* ════════════════════════════════════════════════════════════
   תיקונים ידניים לנתוני OpenStreetMap שב-cityPlaces.ts.
   הקובץ ההוא נבנה אוטומטית, ולכן מתקנים כאן ולא שם: כך התיקון
   נשאר גם אחרי משיכה חדשה. כל תיקון עם סיבה.
   ════════════════════════════════════════════════════════════ */

import type { CityPlace } from './cityPlaces'

/** לא מרפאות לכלבים. */
export const EXCLUDED_PLACE_IDS = new Set([
  'way-1004169942', // בית החולים לחיות בר ברמת גן
  'way-607347416', // המרכז הארצי להצלת צבי הים
])

/** שירות וטרינרי של הרשות המקומית, לא מרפאה פרטית. */
export const MUNICIPAL_PLACE_IDS = new Set([
  'node-7542591967', // מודיעין
  'node-12572236317', // שוהם
  'node-12087483649', // רמת השרון
  'node-1684381741', // ירושלים
  'way-1021978961', // הרצליה
  'way-453824561', // ראשון לציון
  'way-95095774', // תל אביב-יפו
])

export const PLACE_FIXES: Record<string, Partial<CityPlace> & { note?: string }> = {
  // הטלפון ב-OSM חסר ספרה, ולא נמצא מספר רשמי (12/2026)
  'node-4275642716': { phone: null },
  'node-7541688313': { phone: null },
  'node-7542591967': { name: 'השירות הווטרינרי העירוני מודיעין' },
  'node-12572236317': { name: 'המועצה המקומית שוהם, חיסוני כלבת' },
  'node-1684381741': { name: 'השירות הווטרינרי העירוני ירושלים' },
  'node-278197186': { note: 'לפי השם ייתכן שזה שירות עירוני ולא מרפאה פרטית. מבררים לפני שנוסעים.' },
  // האתר שרשום ב-OSM לא נפתח (16.12.2026), ולכן גם הטלפון לא אומת
  'node-2604623154': { phone: null, website: null },
  'node-4233884489': { phone: null, website: null },
  'way-453824561': { website: null },
  // טלפון שמופיע רק ב-OSM, ולא אומת מול דף רשמי של המקום (16.12.2026)
  'node-2288503806': { phone: null },
  'node-7463282296': { phone: null },
  'node-7463282298': { phone: null },
  'node-12546691302': { phone: null },
  'node-10963988580': { phone: null },
  'node-3135831582': { phone: null },
  // שם הרחוב ב-OSM בערבית בלבד
  'node-12581438501': { street: null, phone: null },
  'node-4283847290': { street: 'רחוב הפלמ"ח 40א', phone: null },
}

/**
 * טלפון בתבנית מקומית קריאה. מספר באורך לא תקין מחזיר null:
 * עדיף בלי טלפון מאשר טלפון שלא עובד.
 */
export function localPhone(raw: string | null): string | null {
  if (!raw) return null
  let d = raw.replace(/\D/g, '')
  if (d.startsWith('972')) d = /^9721[78]00/.test(d) ? d.slice(3) : '0' + d.slice(3).replace(/^0/, '')
  if (/^1[78]00\d{6}$/.test(d)) return `1-${d.slice(1, 4)}-${d.slice(4, 7)}-${d.slice(7)}`
  if (/^0[57]\d{8}$/.test(d)) return `${d.slice(0, 3)}-${d.slice(3)}`
  if (/^0[23489]\d{7}$/.test(d)) return `${d.slice(0, 2)}-${d.slice(2)}`
  if (raw.trim().startsWith('*') && /^\d{3,5}$/.test(d)) return `*${d}`
  return null
}
