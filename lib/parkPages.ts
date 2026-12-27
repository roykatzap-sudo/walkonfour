/* ════════════════════════════════════════════════════════════
   הנתונים של עמודי הגינות. צד שרת בלבד: הקובץ מושך את כל מאגר הגינות.
   הכול נגזר מ-allDogParks + parkOverrides.json, ואין כאן עובדות שהוקלדו ביד.
   ════════════════════════════════════════════════════════════ */
import type { DogPark } from '@/types'
import { allDogParks } from './dogParksAll'
import { manualParks } from './dogParksManual'
import { PARK_SOURCES } from './parkSources'
import { CITY_STATEMENTS, OSM_DETAILS, PARK_NOTICES, type Note } from './parkNotes'
import { communities } from './communities'
import { cityHubSlugs } from './cityHubs'
import { OSM_PARKS_DATE } from './dogParksBaked'
import measuredRaw from './parkMeasured.json'
import redirects from './parkRedirects.json'
import { NO_CITY_SLUG, citySlugByName, citySlugOf, corrected, hasProperName, mainId, ownParkPath, parkLabel, parkOverrides, parkSlug } from './parkPaths'

/** מתי עודכנה אצלנו רשימת הגינות (לא תאריך build). מעדכנים כשהנתונים משתנים באמת. */
export const parkPagesUpdated = '2026-12-16'

// ── מקורות ──────────────────────────────────────────────────

export type Source = { name: string; url: string; date: string }

const OSM: Source = { name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright', date: OSM_PARKS_DATE }

/**
 * מה שמדדנו מול השכבות הרשמיות, לפי שטח הגינה ב-OpenStreetMap (scripts/osm/measure_parks.py).
 * lamps = עמודי תאורה בגינה או עד 5 מטר ממנה. shade = אחוז השטח שמתחת לחופות עצים, מעוגל ל-5.
 * trees = עצים ממופים בתוך השטח. tap = ברזייה ממופה בתוך השטח, מהעירייה או מהמפה הפתוחה.
 */
type Measured = { lamps?: number; shade?: number; trees?: number; tap?: 'city' | 'osm' }
const measured = measuredRaw as Record<string, Measured>
const TLV = 'https://gisn.tel-aviv.gov.il/arcgis/rest/services/IView2/MapServer'
const LAYERS: Record<string, { lamps?: Source; shade?: Source; trees?: Source; tap?: Source }> = {
  'תל אביב-יפו': {
    lamps: { name: 'שכבת עמודי התאורה של עיריית תל אביב-יפו', url: `${TLV}/543`, date: '2026-12-11' },
    shade: { name: 'שכבת חופות העצים של עיריית תל אביב-יפו, 2024', url: `${TLV}/574`, date: '2025-10-01' },
    tap: { name: 'שכבת מתקני השתייה של עיריית תל אביב-יפו', url: `${TLV}/994`, date: '2025-02-17' },
  },
  'חיפה': {
    shade: { name: 'שכבת כיסוי הצמרות של עיריית חיפה', url: 'https://gis.haifa.muni.il/arcgiswebadaptor/rest/services/PublicSite/Haifa_Env_Public/MapServer/15', date: '2026-12-16' },
  },
  'מודיעין': {
    lamps: { name: 'שכבת עמודי התאורה של עיריית מודיעין', url: 'https://webgis.modiin.muni.il/arcgis/rest/services/GeoAmudTeuraNew/FeatureServer/0', date: '2026-12-16' },
  },
  'באר שבע': {
    lamps: { name: 'קובץ עמודי התאורה של עיריית באר שבע', url: 'https://data.gov.il/he/datasets/beer-sheva/street-light-br7', date: '2026-12-13' },
    trees: { name: 'קובץ העצים של עיריית באר שבע', url: 'https://data.gov.il/he/datasets/beer-sheva/trees-br7', date: '2026-12-13' },
  },
}

/** כל השכבות שמהן חישבנו, לעמוד הקרדיטים. */
export const PARK_LAYERS: Source[] = Object.values(LAYERS).flatMap((l) => Object.values(l))

const manualById = new Map(manualParks.map((p) => [p.id, p]))

// ── סף האיכות ───────────────────────────────────────────────

export type FactKind = 'fence' | 'light' | 'wheelchair' | 'hours' | 'size' | 'water' | 'doubleGate' | 'dogSizes' | 'surface' | 'entrances' | 'enclosures' | 'lamps' | 'shade' | 'tap'

/** עובדות שחוזרות על עצמן בהרבה גינות. אחת כזאת לבדה לא מבדילה עמוד אחד מהשני. */
const COMMON_FACTS: FactKind[] = ['hours', 'size', 'fence']
/** מדידות שלנו מול שכבות מפה. הן משלימות עובדה שמישהו כתב על הגינה, ולא מחליפות אותה. */
const MEASURED_FACTS: FactKind[] = ['lamps', 'shade', 'tap']

export type GateInput = {
  named: boolean
  nameUniqueInCity: boolean
  city: boolean
  /** נקודה שמופתה ב-OpenStreetMap או בקובץ רשמי. מיקום שחושב מכתובת לא נחשב. */
  trustedLocation: boolean
  /** סוגי העובדות שידועות על הגינה הזאת עצמה, ממקור שאפשר להצביע עליו. */
  facts: FactKind[]
  hold: boolean
}
export type GateReason = 'ok' | 'hold' | 'no-name' | 'name-not-unique' | 'no-city' | 'location-approximate' | 'too-few-facts'

/**
 * מי נכנס לגוגל ולמפת האתר: רק גינה שמתקיימים בה כל התנאים.
 * 1. לא ממתינה לבדיקה. 2. יש לה שם משלה, יחיד בעיר. 3. ידוע באיזה יישוב היא.
 * 4. הנקודה על המפה אמינה. 5. ידועות עליה שתי עובדות לפחות, או אחת
 * שמבדילה אותה (תאורה, נגישות, מים, הפרדה לפי גודל, משטח). שעות, שטח או גדר לבדם לא מספיקים.
 * מדידה שלנו (עמודי תאורה, צל עצים, ברזייה ממופה) נספרת רק ליד עובדה שכתובה על הגינה.
 * כתובת בלבד לא מספיקה: עמודים כאלה נבדלים זה מזה רק בשם.
 * השאר נפתחים כרגיל למי שמגיע אליהם, עם noindex, follow.
 */
export function indexGate(g: GateInput): GateReason {
  if (g.hold) return 'hold'
  if (!g.named) return 'no-name'
  if (!g.city) return 'no-city'
  if (!g.nameUniqueInCity) return 'name-not-unique'
  if (!g.trustedLocation) return 'location-approximate'
  const stated = g.facts.filter((f) => !MEASURED_FACTS.includes(f))
  if (!stated.length) return 'too-few-facts'
  if (g.facts.length < 2 && stated.every((f) => COMMON_FACTS.includes(f))) return 'too-few-facts'
  return 'ok'
}

// ── הרשומה המלאה ────────────────────────────────────────────

export type Fact = { value: true | null; source: Source | null }
export type TextFact = { value: string | null; source: Source | null }

export type ParkPage = {
  id: number
  path: string
  citySlug: string
  slug: string
  label: string
  named: boolean
  city: string
  hood: string | null
  near: string | null
  address: string | null
  lat: number
  lng: number
  website: string | null
  trustedLocation: boolean
  locationSource: Source
  listSource: Source | null
  fence: Fact
  light: Fact
  wheelchair: Fact
  water: Fact
  doubleGate: Fact
  hours: TextFact
  size: TextFact
  dogSizes: TextFact
  surface: TextFact
  entrances: TextFact
  enclosures: TextFact
  /** נמדד מול שכבות מפה, ולא נאמר על הגינה במפורש. */
  lamps: TextFact
  shade: TextFact
  tap: TextFact
  /** "לא" או "חלקית" לפי המפה, או שרק הגן שסביב הגינה מונגש לפי העירייה. לא נספר כעובדה בסף האיכות. */
  wheelchairLimit: TextFact
  notice: Note | null
  /** הנקודה צמודה לגבול עם העיר הזאת, ולא ברור מי מהשתיים אחראית לגינה. */
  border: string | null
  /** מה שהעירייה כתבה על כל הגינות שלה. */
  cityStatement: Note | null
  gate: GateReason
}

const cityKey = (p: DogPark) => `${citySlugOf(p)}|${parkLabel(p)}`
const mains = allDogParks.filter((p) => mainId(p.id) === p.id)
const labelCount = new Map<string, number>()
for (const p of mains) labelCount.set(cityKey(p), (labelCount.get(cityKey(p)) ?? 0) + 1)

const GARDEN_ACCESS = 'הגן הציבורי מונגש לפי העירייה. על גינת הכלבים עצמה לא נכתב'
const TAP_WORDS = 'ברזייה ממופה בתוך הגינה'
const lampWords = (n: number) => `${n === 1 ? 'עמוד תאורה אחד' : `${n} עמודי תאורה`} בגינה או צמוד לה`
const treeWords = (n: number) => `${n === 1 ? 'עץ אחד ממופה' : `${n} עצים ממופים`} בשטח הגינה`
const shadeWords = (pct: number) => (pct < 10 ? 'כמעט בלי צל עצים' : pct > 90 ? 'כמעט כל השטח מתחת לעצים' : `צל עצים על כ-${pct}% מהשטח`)
/** עובדה שנמדדה חייבת שכבה עם מקור ותאריך. */
const measure = (value: string | null, source?: Source): TextFact => (value && source ? { value, source } : { value: null, source: null })

function build(raw: DogPark): ParkPage {
  const p = corrected(raw)
  const manual = manualById.get(p.id)
  const onOsm = !manual?.pos
  const list: Source | null = manual ? PARK_SOURCES[manual.src] : null
  const m = manual?.facts ?? {}
  const city = (p.city ?? '').trim()
  const trustedLocation = manual?.pos !== 'approx'
  const osmDetail = OSM_DETAILS[String(p.id)] ?? {}
  const seen = measured[String(p.id)] ?? {}
  const layer = LAYERS[city] ?? {}
  // מה שהעירייה כתבה קודם לתגית במפה
  const fact = (muni?: true, osm?: boolean): Fact => ({ value: muni || osm ? true : null, source: muni ? list : osm ? OSM : null })
  const text = (muni?: string | null, osm?: string | null): TextFact => ({ value: muni || osm || null, source: muni ? list : osm ? OSM : null })
  const known = {
    fence: fact(m.fence, p.fenced),
    light: fact(m.light, p.lit),
    wheelchair: fact(m.wheelchair, p.wheelchair),
    water: fact(m.water),
    doubleGate: fact(m.doubleGate),
    hours: text(manual?.opening_hours, p.opening_hours),
    size: text(m.sizeSqm ? `${manual?.src === 'bs' ? '' : 'כ-'}${m.sizeSqm.toLocaleString('en-US')} מ"ר` : null),
    dogSizes: text(m.dogSizes, osmDetail.dogSizes),
    surface: text(m.surface, p.surface),
    entrances: text(m.entrances),
    enclosures: text(m.enclosures),
    lamps: measure(seen.lamps ? lampWords(seen.lamps) : null, layer.lamps),
    shade: seen.trees ? measure(treeWords(seen.trees), layer.trees) : measure(seen.shade === undefined ? null : shadeWords(seen.shade), layer.shade),
    tap: measure(seen.tap ? TAP_WORDS : null, seen.tap === 'osm' ? OSM : layer.tap),
  }
  // תאורה ומים שנאמרו במפורש ונמדדו הם אותה עובדה, ולא שתיים. "כמעט בלי צל" ועץ או שניים מוצגים, ולא נספרים
  const counts = (k: FactKind) =>
    !!known[k].value && !(k === 'lamps' && known.light.value) && !(k === 'tap' && known.water.value) && !(k === 'shade' && (seen.trees ? seen.trees < 3 : (seen.shade ?? 0) < 10))
  return {
    id: p.id,
    path: ownParkPath(raw),
    citySlug: citySlugOf(raw),
    slug: parkSlug(raw),
    label: parkLabel(raw),
    named: hasProperName(p.name),
    city,
    hood: p.hood && p.hood !== city ? p.hood : null,
    near: p.near ?? null,
    address: p.address?.trim() || null,
    lat: p.lat,
    lng: p.lng,
    website: p.website && /^https?:\/\//i.test(p.website) ? p.website : null,
    trustedLocation,
    locationSource: onOsm ? OSM : (list ?? OSM),
    listSource: list,
    ...known,
    wheelchairLimit: known.wheelchair.value ? text(null) : text(m.gardenWheelchair && GARDEN_ACCESS, osmDetail.wheelchair),
    notice: PARK_NOTICES[String(p.id)] ?? null,
    border: parkOverrides[String(p.id)]?.border ?? null,
    cityStatement: CITY_STATEMENTS[city] ?? null,
    gate: indexGate({
      named: hasProperName(p.name),
      nameUniqueInCity: labelCount.get(cityKey(raw)) === 1,
      city: !!city,
      trustedLocation,
      facts: (Object.keys(known) as FactKind[]).filter(counts),
      hold: !!parkOverrides[String(p.id)]?.hold,
    }),
  }
}

/** כל העמודים, בלי כפילויות. */
export const parkPages: ParkPage[] = mains.map(build)
const byId = new Map(parkPages.map((p) => [p.id, p]))
const byPath = new Map<string, ParkPage>()

// בדיקות בזמן build: כתובת כפולה או הפניה לגינה שלא קיימת מפילות את הבנייה.
for (const p of parkPages) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) throw new Error(`parkOverrides.json: slug לא תקין לגינה ${p.id}: "${p.slug}"`)
  const other = byPath.get(p.path)
  if (other) throw new Error(`שתי גינות עם אותה כתובת ${p.path}: ${other.id}, ${p.id}`)
  byPath.set(p.path, p)
}
for (const [id, o] of Object.entries(parkOverrides)) {
  if (o.dupOf && !byId.has(mainId(Number(id)))) throw new Error(`parkOverrides.json: גינה ${id} מפנה ל-${o.dupOf}, שלא קיימת`)
}

/**
 * מאתר עמוד לפי הכתובת. כתובת ישנה של גינה קיימת (הטקסט השתנה, המזהה נשאר) מציגה את
 * הגינה הנכונה, והקנוניקל מוביל לכתובת העדכנית. מזהה לא מוכר = null = 404 אמיתי.
 * הפניות 308 (כפילויות וערים) יושבות ב-parkRedirects.json ולא כאן: ב-Next 14 הפניה
 * מתוך עמוד סטטי נשמרת במטמון בלי כותרת Location, והדפדפן נתקע.
 */
export function resolvePark(citySlug: string, slug: string): ParkPage | null {
  const exact = byPath.get(`/dog-parks/${citySlug}/${slug}`)
  if (exact) return exact
  const id = Number(/(?:^|-)(\d{4,})$/.exec(slug)?.[1] ?? NaN)
  return Number.isSafeInteger(id) ? (byId.get(mainId(id)) ?? null) : null
}

const goneCity = (o: { city?: string | null }) => citySlugByName(o.city ?? '')
/** הכתובת של גינה לפי מזהה. כפילות מקבלת את הכתובת של הגינה הראשית, וגינה שירדה מהמפה את דף העיר. */
export function mainParkPath(id: number): string | null {
  const o = parkOverrides[String(id)]
  return o?.gone ? cityPath(goneCity(o)) : (byId.get(mainId(id))?.path ?? null)
}

// ── ערים ────────────────────────────────────────────────────

const hubSlugs = new Set(cityHubSlugs())
/** הכתובת של העמוד שמרכז את גינות העיר: דף העיר, או רשימה קצרה ביישוב שאין לו דף. */
export function cityPath(citySlug: string): string | null {
  if (hubSlugs.has(citySlug)) return `/city/${citySlug}`
  return citySlug === NO_CITY_SLUG ? null : `/dog-parks/${citySlug}`
}
export const isCommunity = (slug: string) => communities.some((c) => c.slug === slug)
export const hasCityPage = (slug: string) => hubSlugs.has(slug)
export const parkCitySlugs = () => Array.from(new Set(parkPages.map((p) => p.citySlug)))
export const parksInTown = (slug: string) =>
  parkPages.filter((p) => p.citySlug === slug).sort((a, b) => a.label.localeCompare(b.label, 'he') || a.id - b.id)

// ── הפניות קבועות ───────────────────────────────────────────

/** כל ההפניות: /dog-parks/<עיר> לדף העיר, וכתובות של כפילויות לגינה הראשית. */
export function expectedRedirects(): { source: string; destination: string }[] {
  const out = communities.filter((c) => hubSlugs.has(c.slug)).map((c) => ({ source: `/dog-parks/${c.slug}`, destination: `/city/${c.slug}` }))
  out.push({ source: `/dog-parks/${NO_CITY_SLUG}`, destination: '/dog-parks' })
  // היישוב לא מופיע יותר ברשימה: הגינה היחידה בו שייכת לקריית טבעון
  out.push({ source: '/dog-parks/ramat-hadassah', destination: '/dog-parks/kiryat-tivon' })
  for (const [id, o] of Object.entries(parkOverrides)) {
    if (o.gone) out.push({ source: `/dog-parks/${goneCity(o)}/${o.slug ?? `park-${id}`}`, destination: cityPath(goneCity(o)) ?? '/dog-parks' })
    const main = byId.get(mainId(Number(id)))
    // כתובות קודמות של הגינה: אוחדה, קיבלה שם או עברה ליישוב הנכון
    for (const source of o.from ?? []) out.push({ source, destination: main!.path })
    if (!o.dupOf) continue
    out.push({ source: `/dog-parks/${main!.citySlug}/park-${id}`, destination: main!.path })
  }
  return out
}
if (JSON.stringify(redirects) !== JSON.stringify(expectedRedirects())) {
  // הסקריפט עצמו מעדכן את הקובץ, ולכן הוא היחיד שלא נעצר כאן
  if (!process.env.PARK_REDIRECTS_WRITE) throw new Error('lib/parkRedirects.json לא מעודכן. הריצו: npx tsx scripts/check-park-pages.ts --write')
}

// ── גינות קרובות ────────────────────────────────────────────

function meters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (d: number) => (d * Math.PI) / 180
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 6371000 * 2 * Math.asin(Math.sqrt(h))
}

/** מרחק בקו אווירי, מעוגל בכנות: אנחנו לא יודעים איפה הכניסה. */
export function distanceLabel(m: number): string {
  return m < 1000 ? `כ-${Math.max(50, Math.round(m / 50) * 50)} מטר` : `כ-${(m / 1000).toFixed(1).replace(/\.0$/, '')} ק"מ`
}

/** עד שלוש גינות במרחק של עד 5 ק"מ. נקודות במרחק פחות מ-40 מטר הן כנראה אותה גינה. */
export function nearbyParks(p: ParkPage, count = 3): { park: ParkPage; m: number }[] {
  return parkPages
    .filter((o) => o.id !== p.id && o.gate !== 'hold')
    .map((park) => ({ park, m: meters(p, park) }))
    .filter((o) => o.m >= 40 && o.m <= 5000)
    .sort((a, b) => a.m - b.m || a.park.id - b.park.id)
    .slice(0, count)
}

// ── ניסוח ───────────────────────────────────────────────────

export const factWords = (p: ParkPage): string[] =>
  [
    p.fence.value && 'מגודרת', p.light.value && 'מוארת', p.wheelchair.value && 'נגישה לכיסא גלגלים', p.water.value && 'מים לכלבים', !p.light.value && p.lamps.value && 'עמודי תאורה', !p.water.value && p.tap.value && 'ברזייה ממופה', p.shade.value,
    p.dogSizes.value && 'הפרדה בין קטנים לגדולים', p.surface.value && `משטח: ${p.surface.value}`, p.size.value && `שטח ${p.size.value}`, p.hours.value,
  ].filter(Boolean) as string[]

const joinAnd = (w: string[]) => (w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} ו${w[w.length - 1]}`)

/** "גינת כלבים בפארק קפלן" - לכותרת הדפדפן, כשהשם לבדו לא אומר שזו גינת כלבים. */
export function dogPhrase(p: ParkPage): string {
  if (/כלבים/.test(p.label)) return p.label
  if (/^ה?(פארק|גן|חורשת)\s/.test(p.label)) return `גינת כלבים ב${p.label.replace(/^ה/, '')}`
  return `${p.label}, גינת כלבים`
}

/** איך קוראים לגינה אחרי "ב": "בפארק קפלן", "בגינת הכלבים ליד רחוב הרצל". */
export const inPark = (p: ParkPage) => `ב${p.label.replace(/^גינת כלבים/, 'גינת הכלבים').replace(/^ה(גינה|פארק|גן)(?=\s|$)/, '$1')}`

export const inCity = (p: ParkPage) => (p.city ? ` ב${p.city}` : '')

/** שתיים-שלוש שורות: איפה, ומה ידוע. רק מה שיש לנו בנתונים. */
export function introText(p: ParkPage, near: { park: ParkPage; m: number }[]): string[] {
  const out: string[] = []
  const where: string[] = []
  if (p.address) where.push(`הכתובת ברשימה: ${p.address}`)
  if (p.near && !p.label.includes(p.near) && !(p.address && p.address.includes(p.near.replace(/^רחוב\s+/, '')))) where.push(`הרחוב הקרוב: ${p.near}`)
  if (p.hood && !p.label.includes(p.hood)) where.push(`האזור: ${p.hood}`)
  const kind = /כלבים/.test(p.label) ? p.label : `${p.label}: גינת כלבים`
  out.push(`${kind}${p.city && !p.label.includes(p.city) ? ` ב${p.city}` : ''}.${where.length ? ` ${where.join('. ')}.` : ''}`)
  const marks: [Fact, string][] = [[p.fence, 'מגודרת'], [p.light, 'מוארת'], [p.wheelchair, 'נגישה לכיסא גלגלים']]
  const by = (osm: boolean) => marks.filter(([f]) => f.value && (f.source === OSM) === osm).map(([, w]) => w)
  const city = by(false)
  const map = by(true)
  if (city.length) out.push(`לפי העירייה היא ${joinAnd(city)}.`)
  if (map.length) out.push(`במפת OpenStreetMap היא מסומנת כ${joinAnd(map)}.`)
  if (p.water.value) out.push('יש בה מים לכלבים.')
  if (p.dogSizes.value) out.push(`חלוקה לפי גודל: ${p.dogSizes.value}.`)
  if (p.size.value) out.push(`השטח: ${p.size.value}.`)
  if (p.surface.value) out.push(`המשטח: ${p.surface.value}.`)
  if (p.enclosures.value) out.push(`יש בה ${p.enclosures.value}.`)
  if (p.entrances.value) out.push(`כניסות: ${p.entrances.value}.`)
  if (p.hours.value) out.push(`שעות הפתיחה שרשומות לנו: ${p.hours.value}.`)
  if (p.lamps.value && !p.light.value) out.push(`לפי מפת העירייה: ${p.lamps.value}.`)
  if (p.shade.value) out.push(`לפי מפת העצים של העירייה: ${p.shade.value}.`)
  if (p.tap.value && !p.water.value) out.push('בתוך הגינה ממופה ברזייה. לא ידוע לנו אם יש בה קערה לכלבים.')
  if (!factWords(p).length) out.push('עדיין לא ידוע לנו אם יש בה גדר, תאורה, צל או מים.')
  if (!where.length && !p.city && !p.near && near[0]) out.push(`הגינה הממופה הקרובה אליה היא ${near[0].park.label}${inCity(near[0].park)}, ${distanceLabel(near[0].m)} בקו אווירי.`)
  const twin = near.find((o) => o.park.label === p.label && o.park.city === p.city)
  if (twin) out.push(`יש עוד גינה ממופה בשם דומה, ${distanceLabel(twin.m)} מכאן בקו אווירי.`)
  return out
}

export function metaTitle(p: ParkPage): string {
  const words = [p.fence.value && 'מגודרת', p.light.value && 'מוארת', p.wheelchair.value && 'נגישה', p.hours.value && (/24/.test(p.hours.value) ? 'פתוחה 24 שעות' : 'שעות פתיחה')].filter(Boolean) as string[]
  const base = `${dogPhrase(p)}${p.city && !p.label.includes(p.city) ? `, ${p.city}` : ''}`
  // עובדות קודם: אם הכותרת ארוכה מדי יורד "מפה וניווט", ואחר כך העובדות מהסוף
  const tails = [[...words, 'מפה וניווט'], ...words.map((_, i) => words.slice(0, words.length - i)), ['מפה וניווט']].map((t) => `: ${t.join(', ')}`)
  for (const tail of [...tails, '']) if ((base + tail).length <= 65) return base + tail
  return base
}

export function metaDescription(p: ParkPage, near: { park: ParkPage; m: number }[]): string {
  const bits = [
    p.address ? `כתובת: ${p.address}.` : p.near && !p.label.includes(p.near) ? `ליד ${p.near}.` : p.hood && !p.label.includes(p.hood) ? `באזור ${p.hood}.` : '',
    factWords(p).length ? `מה ידוע: ${factWords(p).join(', ')}.` : 'עוד לא ידוע אם יש גדר, צל או מים.',
    'ניווט ב-Waze וב-Google Maps.',
    near[0] ? `הגינה הקרובה: ${near[0].park.label}, ${distanceLabel(near[0].m)}.` : '',
  ]
  return `${dogPhrase(p)}${p.city && !p.label.includes(p.city) ? ` ב${p.city}` : ''}. ${bits.filter(Boolean).join(' ')}`
}

// ── מפת האתר ────────────────────────────────────────────────

/** רק עמודים שעברו את הסף. */
export const parkSitemap = parkPages.filter((p) => p.gate === 'ok').map((p) => ({ path: p.path, updated: parkPagesUpdated }))
