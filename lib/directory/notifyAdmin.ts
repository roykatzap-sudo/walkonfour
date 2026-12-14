/* ================================================================
   התראת מייל לאדמין כשתוכן במדריך נתפס בסינון האוטומטי
   ועבר לסטטוס 'pending'. fire-and-forget - לא חוסם את התגובה
   למשתמש, וכישלון שליחה לא מפיל את ההגשה (הפריט מחכה באדמין בכל מקרה).
   ================================================================ */

import { sendAdminMail } from '../adminMail'

export type PendingNotice = {
  type: 'business' | 'review'
  title: string // שם העסק / שם הכותב + העסק
  reasons: string[]
  excerpt: string
}

export async function notifyPendingItem(notice: PendingNotice): Promise<void> {
  const kind = notice.type === 'business' ? 'עסק חדש' : 'ביקורת חדשה'
  const subject = `ממתין לאישור במדריך העסקים: ${kind}`
  const adminUrl = 'https://walkonfour.org/admin'

  const text = [
    `${kind} נתפס בסינון האוטומטי וממתין לאישור.`,
    '',
    `פריט: ${notice.title}`,
    `סיבות: ${notice.reasons.join(', ')}`,
    `תוכן: ${notice.excerpt.slice(0, 300)}`,
    '',
    `לאישור או דחייה: ${adminUrl} (לשונית "מדריך עסקים")`,
  ].join('\n')

  await sendAdminMail('directory/notify', subject, text)
}
