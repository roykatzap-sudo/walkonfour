/* ════════════════════════════════════════════════════════════
   הכתובת והשם של עמוד גינה: /dog-parks/<עיר>/<גינה>.
   צד שרת בלבד. המפה בדפדפן מקשרת לפי מזהה, דרך /dog-parks/go/<מזהה>.

   הכתובת יציבה:
   - אם ב-parkOverrides.json יש slug, זו הכתובת.
   - אחרת: תעתיק של השם או הרחוב + מזהה הגינה. המזהה לא תלוי בסדר הנתונים,
     והעמוד מזהה גינה לפיו. גם אם השם ישתנה, הכתובת הישנה תמשיך לעבוד.
   ════════════════════════════════════════════════════════════ */
import type { DogPark } from '@/types'
import { communities } from './communities'
import rawOverrides from './parkOverrides.json'

export type ParkOverride = {
  /** מזהה הגינה הראשית. הכתובת של הכפילות מפנה אליה. */
  dupOf?: number | string | null
  name?: string | null
  city?: string | null
  hood?: string | null
  slug?: string | null
  /** כתובות קודמות של העמוד. כל אחת מפנה לכתובת של היום. */
  from?: string[]
  /** היישוב השכן, כשהנקודה במרחק מטרים מהגבול ואין מקור שמכריע. */
  border?: string
  /** מקום לכלבים שאינו גינה ציבורית (אילוף, פנסיון). לא מופיע באתר ולא נספר. */
  notPark?: boolean
  /** הסימון נמחק מ-OpenStreetMap ואין לגינה מקור אחר. הכתובת הישנה מפנה לדף העיר. */
  gone?: boolean
  /** הרשומה ממתינה לבדיקה: העמוד קיים, אבל לא נכנס לגוגל. */
  hold?: boolean | string | null
}

export const parkOverrides = rawOverrides as Record<string, ParkOverride>

/** יישובים שיש בהם גינות ואין להם דף עיר. הכתובות קבועות, לא משנים אותן. */
const TOWN_SLUGS: Record<string, string> = {
  'אור עקיבא': 'or-akiva', 'יקנעם עילית': 'yokneam-illit', 'כפר תבור': 'kfar-tavor', 'מועצה אזורית דרום השרון': 'drom-hasharon',
  'נוף הגליל': 'nof-hagalil', 'ערד': 'arad', 'קריית מוצקין': 'kiryat-motzkin', 'בית שמש': 'beit-shemesh',
  'בנימינה - גבעת עדה': 'binyamina-givat-ada', 'גדרה': 'gedera', 'גני תקווה': 'ganei-tikva', 'דימונה': 'dimona',
  'זכרון יעקב': 'zichron-yaakov', 'כוכב יאיר צור יגאל': 'kochav-yair-tzur-yigal', 'כפר ורדים': 'kfar-vradim', 'מגדל העמק': 'migdal-haemek',
  'מועצה אזורית חוף הכרמל': 'hof-hacarmel', 'מיתר': 'meitar', 'נתיבות': 'netivot', 'פרדסיה': 'pardesiya', 'צור הדסה': 'tzur-hadassah',
  'קריית טבעון': 'kiryat-tivon', 'קרית עקרון': 'kiryat-ekron', 'אורנית': 'oranit', 'אזור': 'azor', 'אירוס': 'irus', 'בית דגן': 'beit-dagan',
  'טבריה': 'tiberias', 'טירת כרמל': 'tirat-carmel', 'ירוחם': 'yeruham', 'להבים': 'lehavim', 'מועצה אזורית עמק יזרעאל': 'emek-yizrael',
  'מועצה אזורית רמת נגב': 'ramat-negev', 'מעוז ציון': 'maoz-zion', 'מעלות תרשיחא': 'maalot-tarshiha', 'מצפה רמון': 'mitzpe-ramon',
  'סביון': 'savyon', 'סתריה': 'sitria', 'קרית מלאכי': 'kiryat-malakhi', 'קרית שמונה': 'kiryat-shmona', 'ראש פינה': 'rosh-pina',
  'אריאל': 'ariel', 'קיסריה': 'caesarea', 'אלון הגליל': 'alon-hagalil', 'צור יצחק': 'tzur-yitzhak', 'מדרשת בן גוריון': 'midreshet-ben-gurion',
  'רמת ישי': 'ramat-yishai', 'רשפון': 'rishpon',
}

/** גינות שלא ידוע באיזה יישוב הן. */
export const NO_CITY_SLUG = 'israel'

const WORDS: Record<string, string> = {
  שדרות: 'sderot', "שד'": 'sderot', דרך: 'derech', סמטת: 'simtat', סימטת: 'simtat', כיכר: 'kikar', שביל: 'shvil', טיילת: 'tayelet',
  כביש: 'kvish', פארק: 'park', גן: 'gan', גינת: 'ginat', גינה: 'gina', הגינה: 'hagina', חורשת: 'horshat', שכונת: 'shchunat', חוף: 'hof', נחל: 'nahal',
}
const LETTERS: Record<string, string> = {
  א: 'a', ב: 'b', ג: 'g', ד: 'd', ה: 'h', ז: 'z', ח: 'h', ט: 't', כ: 'k', ך: 'k', ל: 'l', מ: 'm', ם: 'm', נ: 'n', ן: 'n',
  ס: 's', ע: 'a', פ: 'p', ף: 'f', צ: 'ts', ץ: 'ts', ק: 'k', ר: 'r', ש: 'sh', ת: 't',
}

function translitWord(w: string): string {
  if (WORDS[w]) return WORDS[w]
  const s = w.replace(/["'׳״]/g, '').replace(/וו/g, 'v')
  let out = ''
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === 'ו') out += i === 0 ? 'v' : 'o'
    else if (c === 'י') out += i === 0 ? 'y' : 'i'
    else if (c === 'ה' && i === s.length - 1 && i > 0) out += 'a'
    else out += LETTERS[c] ?? (/[a-z0-9]/i.test(c) ? c.toLowerCase() : '')
  }
  return out
}

/** תעתיק פשוט וקבוע לאותיות לטיניות. אותו קלט נותן תמיד אותה תוצאה. */
export function translit(text: string, max = 40): string {
  const words = text.split(/[\s\-/,.()]+/).map(translitWord).filter(Boolean)
  let out = ''
  for (const w of words) {
    const next = out ? `${out}-${w}` : w
    if (next.length > max) break
    out = next
  }
  return out
}

/** שמות שהם סוג מקום ולא שם. גינה כזאת מזוהה לפי הרחוב שלידה. */
const GENERIC = /^ה?(גינת|גן|פארק|גינה ל|מתחם|מתחם לאילוף|פנסיון)\s?ה?כלבים$/
export function hasProperName(name: string | null | undefined): boolean {
  const n = (name ?? '').trim()
  return /[א-ת]/.test(n) && !GENERIC.test(n)
}

/** הרשומה אחרי תיקוני השם, העיר והשכונה שב-parkOverrides.json. */
export function corrected(p: DogPark): DogPark {
  const o = parkOverrides[String(p.id)]
  if (!o) return p
  return { ...p, name: o.name?.trim() || p.name, city: o.city?.trim() || p.city, hood: o.hood?.trim() || p.hood }
}

/** השם לתצוגה. "פארק קפלן" נשאר כמו שהוא, ו"שרת" הופך ל"גינת כלבים שרת". */
export function parkLabel(raw: DogPark): string {
  const p = corrected(raw)
  const name = (p.name ?? '').trim()
  if (hasProperName(name)) return /(^|\s)ה?(גינת|גינה|גן|פארק|חורשת|כלבים)(\s|$)/.test(name) ? name : `גינת כלבים ${name}`
  if (p.near) return `גינת כלבים ליד ${p.near}`
  if (p.hood && p.hood !== p.city) return `גינת כלבים ב${p.hood}`
  return 'גינת כלבים'
}

const slugByCommunity = new Map(communities.map((c) => [c.name, c.slug]))

export const citySlugOf = (raw: DogPark): string => citySlugByName((corrected(raw).city ?? '').trim())

export function citySlugByName(city: string): string {
  if (!city) return NO_CITY_SLUG
  return slugByCommunity.get(city) ?? TOWN_SLUGS[city] ?? (translit(city) || NO_CITY_SLUG)
}

/** auto = הכתובת האוטומטית גם כשיש slug מפורש. */
export function parkSlug(raw: DogPark, auto = false): string {
  const explicit = auto ? '' : parkOverrides[String(raw.id)]?.slug?.trim()
  if (explicit) return explicit
  const p = corrected(raw)
  const base = hasProperName(p.name) ? (p.name as string).replace(/^גינת ה?כלבים\s+/, '') : (p.near ?? '').replace(/^רחוב\s+/, '')
  const t = translit(base)
  return t ? `${t}-${raw.id}` : `park-${raw.id}`
}

/** הכתובת של הרשומה עצמה. לכפילויות יש להשתמש ב-mainId כדי להגיע לגינה הראשית. */
export const ownParkPath = (p: DogPark) => `/dog-parks/${citySlugOf(p)}/${parkSlug(p)}`

/** מזהה הגינה הראשית: עוקב אחרי dupOf עד הסוף. לולאה בנתונים מפילה את ה-build. */
export function mainId(id: number): number {
  let cur = id
  const seen = new Set<number>()
  for (;;) {
    const next = parkOverrides[String(cur)]?.dupOf
    if (next === null || next === undefined || next === '') return cur
    if (seen.has(cur)) throw new Error(`parkOverrides.json: לולאה ב-dupOf סביב גינה ${id}`)
    seen.add(cur)
    cur = Number(next)
  }
}
