/* ════════════════════════════════════════════════════════════
   סינון תגובות בסקרים, לפני שהן עולות. העיקרון זהה למדריך העסקים:
   לא מוחקים, מסמנים. תגובה שנתפסה מחכה לאישור בפאנל הניהול.
   עדיף לעכב תגובה תמימה מאשר להעלות טלפון של מישהו או איום.
   ════════════════════════════════════════════════════════════ */

import { hasProfanity, hasSpam, normalize } from './directory/moderation'

/** עלבונות, כינויי גנאי ואיומים. התאמת מילה שלמה, גם עם תחילית (ו/ה/ל/ב/ש). */
const INSULTS = [
  'מפגר', 'מפגרת', 'מפגרים', 'מטומטם', 'מטומטמת', 'מטומטמים', 'אידיוט', 'אידיוטית', 'אידיוטים', 'דביל', 'דבילית', 'דבילים',
  'כושי', 'כושים', 'כושית', 'ערבוש', 'ערבושים', 'קוקסינל', 'הומואים', 'נאצי', 'נאצים', 'נאצית', 'פדופיל', 'מחבל', 'מחבלים',
  'אונס', 'כוסית', 'שרמוטות', 'זונות', 'מניאקים', 'בנזונה', 'חארות', 'פסיכופת', 'פסיכופתית', 'נוכל', 'נוכלת',
  'nigger', 'nigga', 'faggot', 'fag', 'retard', 'retarded', 'rape', 'nazi', 'idiot', 'moron', 'bastard', 'dick', 'pussy', 'kys',
]

const THREATS = [
  'אהרוג', 'נהרוג', 'להרוג', 'תהרגו', 'ארצח', 'לרצוח', 'אשבור לך', 'אשבור לו', 'אשבור לה', 'אשרוף', 'לשרוף', 'אפוצץ', 'תמות', 'תמותו', 'ימות', 'ימותו', 'לך תמות',
  'להרעיל', 'ארעיל', 'נרעיל', 'תרעילו', 'לשים רעל', 'אשים רעל', 'יודע איפה אתה גר', 'יודע איפה את גרה', 'יודעת איפה אתה גר', 'אירה בו', 'אירה בך', 'אירה בה',
  'kill you', 'kill your', 'kill him', 'kill her', 'i will kill', 'poison',
]

/** שמות שיכולים להיראות כאילו האתר עצמו מדבר. */
const RESERVED_NICKS = ['קהילה על ארבע', 'הנהלה', 'הנהלת האתר', 'מנהל', 'מנהלת', 'צוות האתר', 'מערכת', 'admin', 'walkonfour']

const PREFIXES = /^(?:וה|שה|כש|וש|ול|וב|[והלבשכמ])/
const INSULT_SET = new Set(INSULTS)

function hasInsult(norm: string): boolean {
  return norm.split(' ').some((w) => INSULT_SET.has(w) || INSULT_SET.has(w.replace(PREFIXES, '')))
}

/** מילה שפורקה לאותיות כדי לעקוף את הסינון: "ז ו נ ה", "ז.ו.נ.ה". */
function joinSpelledOut(norm: string): string {
  return norm.replace(/(?:^| )((?:[֐-׿a-z] ){2,}[֐-׿a-z])(?= |$)/g, (_, run: string) => ` ${run.replace(/ /g, '')}`)
}

/** מנקה תווי בקרה, תווים נסתרים והיפוכי כיוון, ומצמצם שורות ריקות. הטקסט עצמו לא משתנה. */
export function cleanText(v: unknown, max: number, oneLine = false): string {
  if (typeof v !== 'string') return ''
  let s = v
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F­​‌‎‏‪-‮⁠-⁩﻿]/g, '')
    .replace(/[^\S\n]+/g, ' ')
  s = oneLine ? s.replace(/\n+/g, ' ') : s.replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n')
  return Array.from(s.trim()).slice(0, max).join('').trim()
}

/** צורה אחידה להשוואה בין תגובות (חזרות). */
export const normText = (s: string): string => normalize(s)

/** הסיבות לעכב את התגובה. רשימה ריקה = עולה מיד. */
export function screenComment(input: { body: string; nick: string | null }): string[] {
  const raw = `${input.nick ?? ''}\n${input.body}`
  const norm = normalize(raw)
  const joined = joinSpelledOut(norm)
  const reasons: string[] = []

  if (/https?:|www\.|\b[a-z0-9-]+\s?\.\s?(?:com|net|org|il|co|info|io|me|ly|gl|gg|app|shop|site|link|xyz|online|ru)\b/i.test(raw)) reasons.push('קישור')
  if (/@/.test(raw)) reasons.push('כתובת מייל או תיוג')
  if (/(?:\d[\s\-.()/+]{0,2}){7,}/.test(raw)) reasons.push('מספר שנראה כמו טלפון או תעודת זהות')
  if (hasProfanity(norm) || hasProfanity(joined)) reasons.push('שפה פוגענית')
  if (hasInsult(norm) || hasInsult(joined)) reasons.push('עלבון או כינוי גנאי')
  if (THREATS.some((x) => ['', 'ו', 'ש'].some((pre) => ` ${norm} `.includes(` ${pre}${x} `)))) reasons.push('חשד לאיום')
  if (hasSpam(norm)) reasons.push('חשד לספאם')
  if (/(\S)\1{7,}/.test(raw) || /(?:^| )(\S+)(?: \1){4,}(?: |$)/.test(norm)) reasons.push('טקסט שחוזר על עצמו')

  const letters = raw.match(new RegExp('\\p{L}', 'gu'))?.length ?? 0
  const known = raw.match(/[֐-׿a-zA-Z]/g)?.length ?? 0
  if (letters < 2) reasons.push('אין טקסט')
  else if (known / letters < 0.7) reasons.push('שפה שהמסנן לא מכיר')

  const nick = input.nick ? normalize(input.nick) : ''
  if (nick && RESERVED_NICKS.some((n) => nick === n || nick.includes('קהילה על ארבע') || nick.includes('walkonfour'))) reasons.push('כינוי ששמור לאתר')

  return reasons
}
