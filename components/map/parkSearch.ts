import type { DogPark } from '@/types'

/* חיפוש גינות בעברית כמו שאנשים מקלידים: עם גרשיים או בלי, עם מקף או רווח,
   קרית או קריית, ת"א או תל אביב. פונקציות טהורות, בלי תלות במפה. */

/** צורה אחידה להשוואה. לא מיועד להצגה. */
export function norm(text: string | null | undefined): string {
  return (text ?? '')
    .toLowerCase()
    .replace(/[֑-ֽֿ-ׇ‎‏]/g, '')
    .replace(/["'`´׳״‘’“”„]/g, '')
    .replace(/[-–—־_/.,()]/g, ' ')
    .replace(/יי+/g, 'י')
    .replace(/וו+/g, 'ו')
    .replace(/\s+/g, ' ')
    .trim()
}

/** שמות וקיצורים מקובלים, אל השם שמופיע בנתונים. */
const ALIASES = new Map<string, string>(
  (
    [
      ['תל אביב-יפו', 'תל אביב'],
      ['ת"א', 'תל אביב'],
      ['תל-אביב יפו', 'תל אביב'],
      ['ראשל"צ', 'ראשון לציון'],
      ['ראשון', 'ראשון לציון'],
      ['ב"ש', 'באר שבע'],
      ['פ"ת', 'פתח תקווה'],
      ['ר"ג', 'רמת גן'],
      ['י-ם', 'ירושלים'],
      ['כפ"ס', 'כפר סבא'],
      ['כ"ס', 'כפר סבא'],
      ['רמה"ש', 'רמת השרון'],
      ['הוד"ש', 'הוד השרון'],
      ['מודיעין-מכבים-רעות', 'מודיעין'],
      ['שהם', 'שוהם'],
      ['זיכרון יעקב', 'זכרון יעקב'],
      ['יוקנעם', 'יקנעם עילית'],
      ['יקנעם', 'יקנעם עילית'],
      ['נצרת עילית', 'נוף הגליל'],
      ['באר יעקוב', 'באר יעקב'],
      // באותיות לועזיות
      ['tel aviv', 'תל אביב'], ['jaffa', 'תל אביב'], ['jerusalem', 'ירושלים'], ['haifa', 'חיפה'], ['rishon lezion', 'ראשון לציון'],
      ['rishon le zion', 'ראשון לציון'], ['rishon', 'ראשון לציון'], ['petah tikva', 'פתח תקווה'], ['petach tikva', 'פתח תקווה'], ['ashdod', 'אשדוד'],
      ['ashkelon', 'אשקלון'], ['netanya', 'נתניה'], ['beer sheva', 'באר שבע'], ['beersheba', 'באר שבע'], ['beersheva', 'באר שבע'],
      ['holon', 'חולון'], ['bat yam', 'בת ים'], ['bnei brak', 'בני ברק'], ['ramat gan', 'רמת גן'], ['givatayim', 'גבעתיים'], ['herzliya', 'הרצליה'],
      ['herzliyya', 'הרצליה'], ['kfar saba', 'כפר סבא'], ['raanana', 'רעננה'], ['hod hasharon', 'הוד השרון'], ['ramat hasharon', 'רמת השרון'],
      ['rehovot', 'רחובות'], ['rehovoth', 'רחובות'], ['ness ziona', 'נס ציונה'], ['nes ziona', 'נס ציונה'], ['modiin', 'מודיעין'], ['lod', 'לוד'],
      ['ramla', 'רמלה'], ['hadera', 'חדרה'], ['afula', 'עפולה'], ['nahariya', 'נהריה'], ['acre', 'עכו'], ['akko', 'עכו'], ['karmiel', 'כרמיאל'],
      ['tiberias', 'טבריה'], ['eilat', 'אילת'], ['yavne', 'יבנה'], ['omer', 'עומר'], ['rosh haayin', 'ראש העין'], ['beit shemesh', 'בית שמש'],
      ['dimona', 'דימונה'], ['arad', 'ערד'], ['sderot', 'שדרות'], ['netivot', 'נתיבות'], ['kiryat gat', 'קריית גת'], ['kiryat ata', 'קריית אתא'],
      ['kiryat bialik', 'קריית ביאליק'], ['kiryat motzkin', 'קריית מוצקין'], ['kiryat ono', 'קריית אונו'],
    ] as const
  ).map(([from, to]) => [norm(from), norm(to)]),
)

/** מזהה אחיד לעיר: "תל אביב" ו"תל אביב-יפו" הן אותה עיר, "יבנה" ו"גן יבנה" לא. */
export function cityKey(city: string | null | undefined): string {
  const n = norm(city)
  return ALIASES.get(n) ?? n
}

const GENERIC_NAME = /^(גינת|גן|פארק|גינה ל)\s?ה?כלבים$/

/** שם להצגה. לרוב הגינות אין שם משלהן, ולכן נעזרים ברחוב הקרוב או בשכונה. */
export function parkTitle(p: DogPark): string {
  const name = p.name?.trim()
  if (name && !GENERIC_NAME.test(name)) return name
  if (p.near) return `גינת כלבים ליד ${p.near}`
  if (p.hood) return `גינת כלבים ב${p.hood}`
  return 'גינת כלבים'
}

const hayCache = new WeakMap<DogPark, string>()
function hay(p: DogPark): string {
  let h = hayCache.get(p)
  if (h === undefined) {
    h = ` ${[p.name, p.city, p.hood, p.near, p.address].map(norm).filter(Boolean).join(' ')} ${cityKey(p.city)} `
    hayCache.set(p, h)
  }
  return h
}

type Level = 'word' | 'prefix' | 'part'
function has(h: string, token: string, level: Level): boolean {
  if (level === 'word') return h.includes(` ${token} `)
  if (level === 'prefix' || token.length < 3) return h.includes(` ${token}`)
  return h.includes(token)
}

/** המילה עצמה, או בלי אות יחס: "בחולון" מוצא את חולון. */
function forms(token: string): string[] {
  return token.length >= 4 && /^[בל]/.test(token) ? [token, token.slice(1)] : [token]
}

export function searchParks(parks: DogPark[], query: string): DogPark[] {
  // "גינת כלבים בחולון" היא חיפוש של חולון
  const q = norm(query).replace(/(^| )(גינת|גינות|גינה|גן|גני|פארק) [הל]?כלבים(?= |$)/g, ' ').trim()
  if (!q) return parks

  // שם מלא של עיר: רק העיר הזאת, ולא כל מקום שהשם שלה מופיע בו
  for (const f of forms(q)) {
    const key = cityKey(f)
    const inCity = parks.filter((p) => cityKey(p.city) === key)
    if (inCity.length) return inCity
  }

  const tokens = q.split(/ +/).flatMap((t) => (ALIASES.get(t) ?? t).split(' '))
  // קודם מילים שלמות ("הרצל" הוא הרחוב ולא הרצליה), ורק אם אין, תחילת מילה או חלק ממנה
  for (const level of ['word', 'prefix', 'part'] as const) {
    const hits = parks.filter((p) => tokens.every((t) => forms(t).some((f) => has(hay(p), f, level))))
    if (hits.length) return hits
  }
  return []
}

/** מרחק בק"מ, קו ישר. */
export function distKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = (d: number) => (d * Math.PI) / 180
  const h =
    Math.sin(rad(bLat - aLat) / 2) ** 2 +
    Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLng - aLng) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

export function distLabel(d: number): string {
  return d < 1 ? `${Math.max(50, Math.round((d * 1000) / 50) * 50)} מטר` : `${d.toFixed(1)} ק"מ`
}

export function countLabel(n: number): string {
  return n === 1 ? 'גינה אחת' : `${n} גינות`
}
