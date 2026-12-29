/** קבוצת הפייסבוק של קהילה על ארבע - היעד המרכזי של האתר. */
export const FB_GROUP_URL = 'https://www.facebook.com/groups/2421586375002894'

/** מתג אחד לכל ההזמנות שבתוך התוכן ולהזמנה הצפה. false מכבה אותן, והכפתור שבתפריט ועמוד /facebook נשארים. */
export const GROUP_INVITES_ON = true

/** יעד של קישור לקבוצה: הקבוצה, או פוסט שנמצא בתוכה. כל כתובת אחרת נופלת לקבוצה עצמה. */
export function groupHref(href?: string | null): string {
  return href && /^\/(posts|permalink)\/\d+\/?$/.test(href.startsWith(FB_GROUP_URL) ? href.slice(FB_GROUP_URL.length) : '') ? href : FB_GROUP_URL
}

/**
 * "הכלב של השבוע": התוכנית השבועית בקבוצה. on=false מוריד את הכרטיס מכל האתר.
 * כבוי מ-29.12.2026: התוכנית הופסקה, לא להדליק בלי החלטה של בעל האתר.
 * post: הפוסט שבו מעלים מועמדים. כשפותחים שבוע חדש בפוסט אחר, מחליפים כאן.
 */
export const WEEKLY_DOG = { on: false, post: `${FB_GROUP_URL}/posts/2602233336938196/` }
