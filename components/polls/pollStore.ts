/* מה שנשמר במכשיר של המצביע בלבד: מה הצביע בכל סקר, ומאיזו עיר.
   המפתח האקראי שונה בכל סקר, ולכן אי אפשר לקשר בין הצבעות של אותו אדם. */

export type MyVote = {
  voter: string
  opt: number | null
  city: string | null
  /** תגובות שכתבתי, שסימנתי ושדיווחתי עליהן (מספרים בלבד). */
  wrote?: number[]
  liked?: number[]
  reported?: number[]
}

const KEY = (slug: string) => `kv-poll:${slug}`
const CITY_KEY = 'kv-poll-city'

function newToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
}

export function loadVote(slug: string): MyVote {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY(slug)) || 'null') as MyVote | null
    if (v && typeof v.voter === 'string') return v
  } catch {
    /* אין אחסון, או שהוא פגום: מתחילים מחדש */
  }
  return { voter: newToken(), opt: null, city: null }
}

export function saveVote(slug: string, v: MyVote): void {
  try {
    window.localStorage.setItem(KEY(slug), JSON.stringify(v))
    if (v.city) window.localStorage.setItem(CITY_KEY, v.city)
    else window.localStorage.removeItem(CITY_KEY)
  } catch {
    /* גלישה פרטית: ההצבעה נשלחה, רק לא נזכור אותה בביקור הבא */
  }
}

export function lastCity(): string | null {
  try {
    return window.localStorage.getItem(CITY_KEY)
  } catch {
    return null
  }
}

export function hasVoted(slug: string): boolean {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY(slug)) || 'null') as MyVote | null
    return typeof v?.opt === 'number'
  } catch {
    return false
  }
}
