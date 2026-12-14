/* ════════════════════════════════════════════════════════════
   מייל כשתגובה בסקר מחכה לאישור.
   נשלח רק כשהתור היה ריק, כדי שהצפה של תגובות לא תציף גם את המייל. כל עוד
   משהו מחכה, המשימה היומית שולחת תזכורת אחת ביום.
   נוסח התגובה, הכינוי והעיר לא נכנסים למייל: הם נשארים במסד הנתונים של האתר.
   ════════════════════════════════════════════════════════════ */

import { sendAdminMail } from './adminMail'
import { pendingComments } from './pollComments'
import { getPoll } from './polls'

const ADMIN_URL = 'https://walkonfour.org/admin?tab=poll-comments'
const pollName = (slug: string) => getPoll(slug)?.q ?? 'סקר הבדיקה'

/** נקרא מיד אחרי שתגובה עברה להמתנה. */
export async function alertPendingComment(): Promise<void> {
  const waiting = await pendingComments()
  if (waiting?.length !== 1) return
  const c = waiting[0]!
  await sendAdminMail('polls/alert', `תגובה מחכה לאישור: ${pollName(c.poll)}`, [
    'תגובה אחת בסקרים מחכה לאישור. היא לא מוצגת באתר עד הבדיקה.',
    '',
    `הסקר: ${pollName(c.poll)}`,
    `הסיבה: ${c.reasons ?? 'לא צוינה'}`,
    '',
    `לאישור, להסתרה או למחיקה: ${ADMIN_URL}`,
    '',
    'נוסח התגובה לא נשלח במייל, רואים אותו רק בלוח הניהול.',
    'על תגובות נוספות שייכנסו לתור לפני הבדיקה לא יישלח מייל נפרד, רק תזכורת אחת ביום.',
  ].join('\n'))
}

/** תזכורת יומית, רק אם משהו עדיין מחכה. מחזיר כמה מחכות, או null אם אי אפשר לקרוא. */
export async function remindPendingComments(): Promise<number | null> {
  const waiting = await pendingComments()
  if (!waiting) return null
  if (waiting.length === 0) return 0
  const count = waiting.length === 1 ? 'תגובה אחת מחכה לאישור' : `${waiting.length} תגובות מחכות לאישור`
  const names = Array.from(new Set(waiting.map((c) => pollName(c.poll))))
  await sendAdminMail('polls/reminder', `תזכורת: ${count} בסקרים`, [
    `${count}.`,
    '',
    ...names.map((n) => `הסקר: ${n}`),
    '',
    `לוח הניהול: ${ADMIN_URL}`,
  ].join('\n'))
  return waiting.length
}
