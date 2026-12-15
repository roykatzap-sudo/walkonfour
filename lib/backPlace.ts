/* "חזרה למקום שבו הייתי": לפני מעבר לעמוד גינה שומרים מאיזו גינה יצאו,
   וכשחוזרים בכפתור "אחורה" הרשימה נפתחת באותה נקודה. (המפה שומרת את הגינה הפתוחה בכתובת שלה.)
   נשמר רק בלשונית הנוכחית (sessionStorage), ונמחק מיד אחרי השימוש. */

const KEY = 'kv-park-back'
let popped = false
if (typeof window !== 'undefined') window.addEventListener('popstate', () => { popped = true })

export function rememberPlace(parkId: number) {
  popped = false
  try { sessionStorage.setItem(KEY, JSON.stringify({ path: location.pathname, id: parkId })) } catch { /* גלישה פרטית */ }
}

/** מזהה הגינה שממנה יצאו, רק אם חזרו לאותו עמוד בכפתור "אחורה". */
export function takePlace(): number | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as { path: string; id: number } | null
    if (!saved || saved.path !== location.pathname) return null
    sessionStorage.removeItem(KEY)
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    return popped || nav?.type === 'back_forward' ? saved.id : null
  } catch {
    return null
  }
}
