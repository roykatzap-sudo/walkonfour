/* ================================================================
   התראות מייל לאדמין על המדריך: פריט שמחכה לאישור, ודיווח על פריט.
   כישלון שליחה לא מפיל את הפעולה (הכול נמצא בפאנל בכל מקרה).
   ================================================================ */

import { sendAdminMail } from '../adminMail'
import { rateLimited } from '../rateLimit'

const ADMIN_URL = 'https://walkonfour.org/admin'

/* אותו ספק מייל שולח גם את קודי הכניסה, ולכן הצפה של טפסים לא יכולה לשלוח בלי סוף. */
const tooManyMails = (): boolean => rateLimited('directory-admin-mail', 30, 3_600_000)

export type PendingNotice = {
  type: 'business' | 'review'
  title: string // שם העסק / שם הכותב + העסק
  reasons: string[]
  excerpt: string
}

export async function notifyPendingItem(notice: PendingNotice): Promise<void> {
  if (tooManyMails()) return
  const kind = notice.type === 'business' ? 'עסק חדש' : 'ביקורת חדשה'
  const subject = `ממתין לאישור במדריך העסקים: ${kind}`

  const text = [
    `${kind} במדריך. לא יוצג באתר עד לאישור.`,
    '',
    `פריט: ${notice.title}`,
    notice.reasons.length ? `הסינון האוטומטי סימן: ${notice.reasons.join(', ')}` : 'הסינון האוטומטי לא סימן בעיה.',
    `תוכן: ${notice.excerpt.slice(0, 300)}`,
    '',
    `לאישור או דחייה: ${ADMIN_URL} (לשונית "מדריך עסקים")`,
  ].join('\n')

  await sendAdminMail('directory/notify', subject, text)
}

/** דיווח של גולש. מייל אחד לפריט בשעה, כדי שלחיצות חוזרות לא יציפו. */
export async function notifyReport(type: 'business' | 'review', id: number, total: number): Promise<void> {
  if (rateLimited(`directory-report-mail:${type}:${id}`, 1, 3_600_000) || tooManyMails()) return
  const kind = type === 'business' ? 'עסק' : 'ביקורת'
  const text = [
    `התקבל דיווח על ${kind} במדריך העסקים.`,
    '',
    `מספר הפריט: ${id}`,
    `סך הדיווחים על הפריט: ${total}`,
    '',
    'לפי תנאי השימוש מחליטים על כל דיווח תוך 5 ימי עסקים.',
    `לבדיקה: ${ADMIN_URL} (לשונית "מדריך עסקים")`,
  ].join('\n')
  await sendAdminMail('directory/report', `דיווח חדש במדריך העסקים: ${kind}`, text)
}
