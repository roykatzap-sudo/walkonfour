/* מייל פנימי למי שמנהל את האתר. כישלון בשליחה לא מפיל את הפעולה שקראה לו:
   מה שמחכה לאישור נשאר בלוח הניהול בכל מקרה. */

import { Resend } from 'resend'

const RESEND_KEY = process.env.RESEND_API_KEY
const FROM = process.env.COMMUNITY_EMAIL_FROM || 'קהילה על ארבע <community@ez-suit.org>'
const TO = process.env.DIRECTORY_ADMIN_EMAIL || 'ezsuit@ez-suit.org'
/** לא מחכים לספק המייל יותר מזה, כי מי ששלח את התגובה מחכה לתשובה. */
const TIMEOUT_MS = 4000

export const adminMailConfigured = (): boolean => Boolean(RESEND_KEY)

/** true = ספק המייל קיבל את ההודעה. */
export async function sendAdminMail(label: string, subject: string, text: string): Promise<boolean> {
  if (!RESEND_KEY) {
    console.warn(`[${label}] RESEND_API_KEY missing - skipping admin email`)
    return false
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS) })
    const res = await Promise.race([new Resend(RESEND_KEY).emails.send({ from: FROM, to: TO, subject, text }), timeout])
    if (!res.error) return true
    console.error(`[${label}] Resend rejected:`, res.error)
  } catch (e) {
    console.error(`[${label}] send failed:`, e)
  } finally {
    clearTimeout(timer)
  }
  return false
}
