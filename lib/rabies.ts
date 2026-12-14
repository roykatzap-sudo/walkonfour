/* ════════════════════════════════════════════════════════════
   אירועי כלבת בישראל, לפי המאגר הפתוח של משרד החקלאות וביטחון המזון:
   https://data.gov.il/he/datasets/ministry_of_agriculture/rabies-occurrence

   הדף נבנה מחדש פעמיים ביום ומושך את המאגר דרך ה-API הציבורי. אם המשיכה
   נכשלת או חוזרת עם פחות נתונים מהצילום השמור, משתמשים בצילום (rabiesSnapshot.json).
   כל המספרים בטקסט נגזרים מכאן, כדי שלא יהיו שתי גרסאות של אותו מספר.
   ════════════════════════════════════════════════════════════ */

import snapshot from './rabiesSnapshot.json'

export const RABIES_DATASET_URL = 'https://data.gov.il/he/datasets/ministry_of_agriculture/rabies-occurrence'
export const RABIES_PUBLISHED = '2026-12-14'
const RESOURCE_ID = '85cd1c27-7824-45ff-9982-22da0285fafb'
const FIELDS = 'Event,Date,Year,SpeciesNameHeb,RegionHeb,SettlementHeb,LocationNotSettlementHeb,LocationNotSettlementEng,LinkToTest,x,y'

export type RabiesEvent = {
  /** מספר האירוע בשנה, לפי המאגר (0 כשלא צוין) */
  n: number
  /** YYYY-MM-DD, או ריק כשאין תאריך במאגר */
  date: string
  year: number
  animal: string
  region: string
  place: string
  lat: number
  lng: number
  /** קישור לדוח הרשמי, או ריק */
  link: string
}

type Row = [number, string, number, string, string, string, number, number, string]

const toEvent = (r: Row): RabiesEvent => ({
  n: r[0], date: r[1], year: r[2], animal: r[3], region: r[4], place: r[5], lat: r[6], lng: r[7], link: r[8],
})

const snapshotEvents: RabiesEvent[] = (snapshot as unknown as Row[]).map(toEvent)

const HEB = /[֐-׿]/
const clean = (v: unknown) => (typeof v === 'string' ? v.replace(/\*/g, '').replace(/\s+/g, ' ').trim() : '')
const round3 = (v: number) => Math.round(v * 1000) / 1000

/** המאגר שומר מיקום ב-Web Mercator. ממירים לקווי אורך ורוחב. */
function toLatLng(x: number, y: number): [number, number] {
  const R = 6378137
  return [round3(((2 * Math.atan(Math.exp(y / R)) - Math.PI / 2) * 180) / Math.PI), round3(((x / R) * 180) / Math.PI)]
}

function parseRecord(r: Record<string, unknown>): RabiesEvent | null {
  const year = Number(r.Year)
  const x = Number(r.x)
  const y = Number(r.y)
  if (!Number.isInteger(year) || year < 2000 || year > 2100 || !x || !y) return null
  const [lat, lng] = toLatLng(x, y)
  if (lat < 29 || lat > 34 || lng < 33.5 || lng > 36.5) return null
  const he = clean(r.LocationNotSettlementHeb)
  const en = clean(r.LocationNotSettlementEng)
  // בחלק מהרשומות השם בעברית נרשם בעמודה של האנגלית ולהפך
  const alt = HEB.test(he) ? he : HEB.test(en) ? en : ''
  const date = clean(r.Date).slice(0, 10)
  const link = clean(r.LinkToTest)
  return {
    n: Math.trunc(Number(r.Event)) || 0,
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '',
    year,
    animal: clean(r.SpeciesNameHeb),
    region: clean(r.RegionHeb),
    place: clean(r.SettlementHeb) || alt,
    lat,
    lng,
    link: /^https:\/\/www\.gov\.il\/.+\.pdf$/i.test(link) ? link : '',
  }
}

const sortKey = (e: RabiesEvent) => `${e.date || `${e.year}-00-00`}-${String(e.n).padStart(4, '0')}`

export async function getRabiesEvents(): Promise<RabiesEvent[]> {
  try {
    const url = `https://data.gov.il/api/3/action/datastore_search?resource_id=${RESOURCE_ID}&limit=5000&fields=${FIELDS}`
    const res = await fetch(url, { next: { revalidate: 43200 }, signal: AbortSignal.timeout(9000) })
    if (!res.ok) return snapshotEvents
    const json = (await res.json()) as { success?: boolean; result?: { records?: Record<string, unknown>[] } }
    const events = (json.result?.records ?? []).map(parseRecord).filter((e): e is RabiesEvent => e !== null)
    if (!json.success || events.length < snapshotEvents.length) return snapshotEvents
    return events.sort((a, b) => (sortKey(a) < sortKey(b) ? 1 : -1))
  } catch {
    return snapshotEvents
  }
}

/** האם הנתונים הגיעו עכשיו מהמאגר הרשמי, או מהעותק ששמור באתר (כשהמאגר לא זמין). */
export function isLiveRabiesData(events: RabiesEvent[]): boolean {
  return events !== snapshotEvents
}

/** אותו חישוב מרחק (קו ישר) שמשמש את דפי הערים. */
export function distKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  return Math.hypot((aLat - bLat) * 111, (aLng - bLng) * 94)
}

/** ISO של היום לפני שנה. */
export function yearAgo(now = new Date()): string {
  const d = new Date(now)
  d.setFullYear(d.getFullYear() - 1)
  return d.toISOString().slice(0, 10)
}

export function countBy(events: RabiesEvent[], key: (e: RabiesEvent) => string): { k: string; n: number }[] {
  const m = new Map<string, number>()
  for (const e of events) {
    const k = key(e)
    if (k) m.set(k, (m.get(k) ?? 0) + 1)
  }
  return Array.from(m, ([k, n]) => ({ k, n })).sort((a, b) => b.n - a.n)
}

export function rabiesStats(events: RabiesEvent[]) {
  const last = events.find((e) => e.date)!
  const year = last.year
  const thisYear = events.filter((e) => e.year === year)
  const prevYear = events.filter((e) => e.year === year - 1)
  const md = last.date.slice(5)
  const prevSamePeriod = prevYear.filter((e) => e.date && e.date.slice(5) <= md).length
  const years = Array.from(new Set(events.map((e) => e.year))).sort((a, b) => b - a)
  const byYear = years.map((y) => ({ year: y, n: events.filter((e) => e.year === y).length }))
  const recordYear = byYear.every((r) => r.year === year || r.n < thisYear.length)
  const last12 = events.filter((e) => e.date && e.date >= yearAgo())
  return {
    year,
    lastDate: last.date,
    thisYear,
    prevYear,
    prevSamePeriod,
    byYear,
    firstYear: years[years.length - 1],
    recordYear,
    last12,
    animals: countBy(thisYear, (e) => e.animal),
    prevAnimals: countBy(prevYear, (e) => e.animal),
    regions: countBy(thisYear, (e) => e.region),
    prevRegions: countBy(prevYear, (e) => e.region),
  }
}

/** האם האירוע נרשם בתוך העיר עצמה. "מודיעין" תופסת גם "מודיעין-מכבים-רעות", אבל לא את "מודיעין עילית". */
export function isInCity(e: RabiesEvent, city: string): boolean {
  const n = (v: string) => v.replace(/קריית/g, 'קרית')
  return n(e.place) === n(city) || n(e.place).startsWith(`${n(city)}-`)
}

/** אירועים סביב נקודה, מהחדש לישן, עם מרחק. */
export function eventsNear(events: RabiesEvent[], lat: number, lng: number, km: number) {
  return events
    .map((e) => ({ ...e, km: distKm(lat, lng, e.lat, e.lng) }))
    .filter((e) => e.km <= km)
}
