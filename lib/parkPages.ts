/* ════════════════════════════════════════════════════════════
   הנתונים של עמודי הגינות. צד שרת בלבד: הקובץ מושך את כל מאגר הגינות.
   הכול נגזר מ-allDogParks + parkOverrides.json, ואין כאן עובדות שהוקלדו ביד.
   ════════════════════════════════════════════════════════════ */
import type { DogPark } from '@/types'
import { allDogParks } from './dogParksAll'
import { bakedParks } from './dogParksBaked'
import { manualParks } from './dogParksManual'
import { communities } from './communities'
import { cityHubSlugs } from './cityHubs'
import { OSM_DATA_DATE } from './cityPlaces'
import redirects from './parkRedirects.json'
import { NO_CITY_SLUG, citySlugOf, corrected, hasProperName, mainId, ownParkPath, parkLabel, parkOverrides, parkSlug } from './parkPaths'

/** מתי עודכנה אצלנו רשימת הגינות (לא תאריך build). מעדכנים כשהנתונים משתנים באמת. */
export const parkPagesUpdated = '2026-12-14'

// ── מקורות ──────────────────────────────────────────────────

export type Source = { name: string; url: string; date: string }

const OSM: Source = { name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright', date: OSM_DATA_DATE }

/** מקור הרשומה ברשימה הידנית, לפי טווחי המזהים שמתועדים ב-dogParksManual.ts. */
function listSource(id: number): Source {
  if (id < 900100) return { name: 'קובץ גינות הכלבים של עיריית באר שבע', url: 'https://data.gov.il', date: '2026-12-13' }
  if (id < 900200) return { name: 'הרשימה של עיריית מודיעין', url: '/dog-parks', date: parkPagesUpdated }
  if (id < 950000) return { name: 'הרשימה של עיריית ראשון לציון', url: '/dog-parks', date: parkPagesUpdated }
  return { name: 'רשימת גינות הכלבים של ארצה', url: 'https://artza.org.il/', date: parkPagesUpdated }
}

const manualById = new Map(manualParks.map((p) => [p.id, p]))
const osmPoints = new Set(bakedParks.map((p) => `${p.lat},${p.lng}`))

// ── סף האיכות ───────────────────────────────────────────────

export type GateInput = {
  named: boolean
  nameUniqueInCity: boolean
  city: boolean
  /** נקודה שמופתה ב-OpenStreetMap או בקובץ רשמי. מיקום שחושב מכתובת לא נחשב. */
  trustedLocation: boolean
  /** גדר, תאורה, נגישות או שעות פתיחה, ממקור שאפשר להצביע עליו. */
  onSiteFacts: number
  hold: boolean
}
export type GateReason = 'ok' | 'hold' | 'no-name' | 'name-not-unique' | 'no-city' | 'location-approximate' | 'no-on-site-fact'

/**
 * מי נכנס לגוגל ולמפת האתר: רק גינה שמתקיימים בה כל התנאים.
 * 1. לא ממתינה לבדיקה. 2. יש לה שם משלה, יחיד בעיר. 3. ידוע באיזה יישוב היא.
 * 4. הנקודה על המפה אמינה. 5. ידוע עליה לפחות דבר אחד מהשטח.
 * כתובת בלבד לא מספיקה: עמודים כאלה נבדלים זה מזה רק בשם.
 * השאר נפתחים כרגיל למי שמגיע אליהם, עם noindex, follow.
 */
export function indexGate(g: GateInput): GateReason {
  if (g.hold) return 'hold'
  if (!g.named) return 'no-name'
  if (!g.city) return 'no-city'
  if (!g.nameUniqueInCity) return 'name-not-unique'
  if (!g.trustedLocation) return 'location-approximate'
  if (g.onSiteFacts < 1) return 'no-on-site-fact'
  return 'ok'
}

// ── הרשומה המלאה ────────────────────────────────────────────

export type Fact = { value: true | null; source: Source | null }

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
  hours: { value: string | null; source: Source | null }
  gate: GateReason
}

const cityKey = (p: DogPark) => `${citySlugOf(p)}|${parkLabel(p)}`
const mains = allDogParks.filter((p) => mainId(p.id) === p.id)
const labelCount = new Map<string, number>()
for (const p of mains) labelCount.set(cityKey(p), (labelCount.get(cityKey(p)) ?? 0) + 1)

function build(raw: DogPark): ParkPage {
  const p = corrected(raw)
  const manual = manualById.get(p.id)
  const onOsm = osmPoints.has(`${p.lat},${p.lng}`)
  const list = manual ? listSource(p.id) : null
  const fact = (v?: boolean): Fact => (v ? { value: true, source: OSM } : { value: null, source: null })
  const city = (p.city ?? '').trim()
  const trustedLocation = onOsm || (!!manual && p.id < 900100)
  const on = [p.fenced, p.lit, p.wheelchair, p.opening_hours].filter(Boolean).length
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
    fence: fact(p.fenced),
    light: fact(p.lit),
    wheelchair: fact(p.wheelchair),
    hours: p.opening_hours ? { value: p.opening_hours, source: manual?.opening_hours ? list : OSM } : { value: null, source: null },
    gate: indexGate({
      named: hasProperName(p.name),
      nameUniqueInCity: labelCount.get(cityKey(raw)) === 1,
      city: !!city,
      trustedLocation,
      onSiteFacts: on,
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

/** הכתובת של גינה לפי מזהה. כפילות מקבלת את הכתובת של הגינה הראשית. */
export const mainParkPath = (id: number): string | null => byId.get(mainId(id))?.path ?? null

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
  for (const p of allDogParks) {
    const main = byId.get(mainId(p.id))
    if (!main || main.id === p.id) continue
    const sources = new Set([ownParkPath(p), `/dog-parks/${citySlugOf(p)}/${parkSlug(p, true)}`])
    sources.forEach((source) => out.push({ source, destination: main.path }))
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
  [p.fence.value && 'מגודרת', p.light.value && 'מוארת', p.wheelchair.value && 'נגישה לכיסא גלגלים', p.hours.value].filter(Boolean) as string[]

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
  const w = [p.fence.value && 'מגודרת', p.light.value && 'מוארת', p.wheelchair.value && 'נגישה לכיסא גלגלים'].filter(Boolean) as string[]
  if (w.length) out.push(`במפת OpenStreetMap היא מסומנת כ${joinAnd(w)}.`)
  if (p.hours.value) out.push(`שעות הפתיחה שרשומות לנו: ${p.hours.value}.`)
  if (!w.length && !p.hours.value) out.push('עדיין לא ידוע לנו אם יש בה גדר, תאורה, צל או מים.')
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
