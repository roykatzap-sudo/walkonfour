/* ════════════════════════════════════════════════════════════
   helper משותף לכל מייל יוצא של walkonfour.
   - footer אחיד עם זיהוי מפעיל, סיווג תפעולי/שיווקי, ופניות פרטיות
   - לינק הסרה חתום HMAC: לא צריך להיות מחובר כדי להסיר
   - הפרדה: מיילים תפעוליים (לא ניתן להסיר - חובה לפעולה) /
            מיילים שיווקיים (חובה לכלול הסרה לפי סעיף 30א)
   ════════════════════════════════════════════════════════════ */

import { createHmac } from 'crypto'

const SITE_URL = process.env.SITE_URL || 'https://walkonfour.org'
const UNSUB_SECRET = process.env.SESSION_SECRET || ''

export type EmailKind = 'operational' | 'marketing'

/** נושא של מייל שיווקי. לפי סעיף 30א המילה "פרסומת" צריכה לפתוח אותו. */
export function marketingSubject(subject: string): string {
  return /^פרסומת(?![א-ת])/.test(subject.trim()) ? subject.trim() : `פרסומת: ${subject.trim()}`
}

/** שם המפרסם, כתובת ודרך לפנות אליו. חובה במייל שיווקי, ונקבעים רק בידי בעל האתר.
 *  בלי כל השלושה אי אפשר לבנות מייל שיווקי: עדיף שהשליחה תיכשל. */
function advertiser(): string {
  const parts = [process.env.MARKETING_ADVERTISER_NAME, process.env.MARKETING_ADVERTISER_ADDRESS, process.env.MARKETING_ADVERTISER_CONTACT].map((v) => v?.trim())
  if (parts.some((v) => !v) || UNSUB_SECRET.length < 32) {
    throw new Error('marketing mail blocked: advertiser details or SESSION_SECRET missing')
  }
  return parts.join(', ')
}

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** יוצר טוקן הסרה חתום שלא צריך session - המייל מצורף לטוקן.
 *  הטוקן תקף לתמיד (אין סיבה להגביל - אם המשתמש רוצה להסיר, שיוכל). */
export function buildUnsubToken(email: string): string {
  const payload = Buffer.from(email.toLowerCase()).toString('base64url')
  const sig = createHmac('sha256', UNSUB_SECRET).update(payload).digest('base64url').slice(0, 24)
  return `${payload}.${sig}`
}

/** מאמת טוקן הסרה. מחזיר את המייל אם תקין, null אחרת. */
export function verifyUnsubToken(token: string | null | undefined): string | null {
  if (!token || !UNSUB_SECRET) return null
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return null
  const expectedSig = createHmac('sha256', UNSUB_SECRET).update(payload).digest('base64url').slice(0, 24)
  if (sig !== expectedSig) return null
  try {
    return Buffer.from(payload, 'base64url').toString('utf-8').toLowerCase()
  } catch {
    return null
  }
}

export function unsubscribeUrl(email: string): string {
  return `${SITE_URL}/unsubscribe?t=${buildUnsubToken(email)}`
}

/** ה-footer המשפטי של כל מייל יוצא. שונה לפי תפעולי/שיווקי. */
export function emailFooterHtml(opts: { email: string; kind: EmailKind }): string {
  const { email, kind } = opts
  const unsubLink = `<a href="${unsubscribeUrl(email)}" style="color:#8a7c66;text-decoration:underline">להסרה מדיוור שיווקי</a>`
  const kindLine = kind === 'operational'
    ? 'מייל זה הוא <strong>תפעולי</strong> (פעולה הכרחית) ואינו דיוור.'
    : `מייל זה הוא <strong>דבר פרסומת</strong> לפי סעיף 30א לחוק התקשורת. המפרסם: ${escapeHtml(advertiser())}. ${unsubLink}.`
  return `<div style="max-width:480px;margin:18px auto 0;padding:0 8px;font-size:11px;color:#8a7c66;text-align:center;line-height:1.7;direction:rtl">
    <div><strong>קהילה על ארבע</strong> · <a href="${SITE_URL}" style="color:#8a7c66">walkonfour.org</a></div>
    <div style="margin-top:6px">${kindLine}</div>
    <div style="margin-top:4px">נשלח דרך תשתית של ez-suit.org (אותו מפעיל). תגובות יגיעו ל-community@walkonfour.org.</div>
    <div style="margin-top:4px">לשאלות פרטיות / עיון / מחיקה: <a href="mailto:community@walkonfour.org" style="color:#8a7c66">community@walkonfour.org</a></div>
  </div>`
}

export function emailFooterText(opts: { email: string; kind: EmailKind }): string {
  const { email, kind } = opts
  const kindLine = kind === 'operational'
    ? 'מייל זה הוא תפעולי (פעולה הכרחית) ואינו דיוור.'
    : `מייל זה הוא דבר פרסומת לפי סעיף 30א. המפרסם: ${advertiser()}. להסרה: ${unsubscribeUrl(email)}`
  return `---
קהילה על ארבע · ${SITE_URL}
${kindLine}
נשלח דרך תשתית של ez-suit.org (אותו מפעיל).
פניות פרטיות: community@walkonfour.org`
}
