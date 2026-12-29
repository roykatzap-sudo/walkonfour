/* ════════════════════════════════════════════════════════════
   עמודי עיר (SEO) - "כל מה שכלב צריך ב<עיר>".
   מצרף, פר עיר, את כל הדאטה הציבורי שכבר יש לנו: גינות כלבים
   ומסלולי טיול - לפי קרבה גאוגרפית למרכז העיר.
   ════════════════════════════════════════════════════════════ */

import { communities, type Community } from './communities'
import { allDogParks } from './dogParksAll'
import { demoWalks as walks, type Walk } from './walks'
import type { DogPark } from '@/types'
import { cityPlaces, type CityPlace } from './cityPlaces'
import { EXCLUDED_PLACE_IDS, MUNICIPAL_PLACE_IDS, PLACE_FIXES, localPhone } from './cityPlacesFixes'
import { verifiedVets, type VetKind, type VerifiedVet } from './cityVets'

/** מרחק מקורב בק״מ (קו ישר, מספיק לצירוף עירוני). */
function distKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  return Math.hypot((aLat - bLat) * 111, (aLng - bLng) * 94)
}

/** מרפאה, שירות עירוני או חנות, כפי שמוצגים בעמוד העיר. */
export type HubPlace = {
  id: string
  name: string
  where: string | null
  /** שם היישוב, רק כשהמקום מחוץ לעיר שהעמוד שלה. */
  outside: string | null
  phone: string | null
  phoneNote: string | null
  hours: string | null
  website: string | null
  /** קישור ניווט. null כשאין נקודה או כתובת מלאה. */
  nav: string | null
  emergency: string | null
  note: string | null
  /** תאריך בדיקה מול האתר הרשמי. null כשהמידע מ-OpenStreetMap בלבד. */
  checkedAt: string | null
  sourceUrl: string | null
}

export type CityHub = {
  community: Community
  /** גינות העיר, ואחריהן גינות סמוכות ביישובים שאין להם דף. */
  parks: DogPark[]
  /** כמה מהגינות רשומות בעיר עצמה. הן הראשונות ב-parks. */
  inCityCount: number
  walks: Walk[]
  /** מרפאות וטרינריות פרטיות: קודם אלה שנבדקו מול האתר שלהן (בעיר ואז מחוצה לה, לפי א״ב), ואז OpenStreetMap לפי קרבה. */
  vets: HubPlace[]
  /** שירות וטרינרי של הרשות המקומית. לא מרפאה פרטית. */
  municipalVets: HubPlace[]
  /** חנויות לחיות מחמד ליד העיר (OpenStreetMap), לפי קרבה למרכז. */
  petShops: HubPlace[]
}

/** מרחק מקסימלי (ק״מ) לשיוך פריט לעיר הקרובה ביותר. */
const PARK_MAX_KM = 6
const R_WALKS = 30 // טיולים נשארים אזוריים (מעטים, פרוסים)

/** רדיוס (לטיולים בלבד). */
function near<T extends { lat: number; lng: number }>(items: T[], lat: number, lng: number, radius: number): T[] {
  return items
    .map((it) => ({ it, d: distKm(lat, lng, it.lat, it.lng) }))
    .filter((o) => o.d <= radius)
    .sort((a, b) => a.d - b.d)
    .map((o) => o.it)
}

/**
 * שם העיר (community) הקרובה ביותר לנקודה - או null אם כולן רחוקות מ-maxKm.
 * כך כל גינה משויכת לעיר אחת בלבד (ולא נבלעת לערים שכנות חופפות).
 */
function nearestCommunity(lat: number, lng: number, maxKm: number): string | null {
  let best: string | null = null
  let bestD = Infinity
  for (const c of communities) {
    const d = distKm(lat, lng, c.lat, c.lng)
    if (d < bestD) {
      bestD = d
      best = c.slug
    }
  }
  return bestD <= maxKm ? best : null
}

/** פריטים שהעיר הקרובה אליהם ביותר היא slug - ממוינים לפי קרבה. */
function nearestSorted<T extends { lat: number; lng: number }>(items: T[], slug: string, lat: number, lng: number, maxKm: number): T[] {
  return items
    .filter((it) => nearestCommunity(it.lat, it.lng, maxKm) === slug)
    .map((it) => ({ it, d: distKm(lat, lng, it.lat, it.lng) }))
    .sort((a, b) => a.d - b.d)
    .map((o) => o.it)
}

const communityNames = new Set(communities.map((c) => c.name))
/** גינות ביישובים שאין להם דף עיר (או בלי שיוך ליישוב). */
const parksWithoutCityPage = allDogParks.filter((p) => !communityNames.has((p.city || '').trim()))

/** שמות יישובים כפי שהם ב-OSM מול השמות אצלנו. */
function pageCityName(city: string | null): string {
  const c = (city || '').trim().replace(/^קריית /, 'קרית ')
  return c === 'מודיעין-מכבים-רעות' ? 'מודיעין' : c
}

const osmPlaces = cityPlaces
  .filter((p) => !EXCLUDED_PLACE_IDS.has(p.id))
  .map((p) => ({ ...p, ...PLACE_FIXES[p.id] }) as CityPlace & { note?: string })
const osmWithoutCityPage = osmPlaces.filter((p) => !communityNames.has(pageCityName(p.city)))

function fromOsm(p: CityPlace & { note?: string }, cityName: string): HubPlace {
  const town = (p.city || '').trim()
  return {
    id: p.id,
    name: p.name,
    where: [p.street, town].filter(Boolean).join(' · ') || null,
    outside: town && pageCityName(town) !== cityName ? town : null,
    phone: localPhone(p.phone),
    phoneNote: null,
    hours: p.hours,
    website: p.website,
    nav: `https://waze.com/ul?ll=${p.lat},${p.lng}&navigate=yes`,
    emergency: null,
    note: p.note ?? null,
    checkedAt: null,
    sourceUrl: null,
  }
}

function fromVerified(v: VerifiedVet, cityName: string): HubPlace {
  return {
    id: v.id,
    name: v.name,
    where: `${v.address} · ${v.outside ?? cityName}`,
    outside: v.outside ?? null,
    phone: v.phone,
    phoneNote: v.phoneNote,
    hours: null,
    website: v.website,
    nav: v.navQuery ? `https://waze.com/ul?q=${encodeURIComponent(v.navQuery)}&navigate=yes` : null,
    emergency: v.emergency,
    note: null,
    checkedAt: v.checkedAt,
    sourceUrl: v.sourceUrl,
  }
}

const host = (u: string | null) => (u ? u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0].toLowerCase() : null)

/** הרשימה הידנית קודמת. מקום מ-OSM עם אותו טלפון, אתר או שם לא מוצג פעמיים. */
function mergeVets(slug: string, cityName: string, kind: VetKind, osm: HubPlace[]): HubPlace[] {
  const own = verifiedVets
    .filter((v) => v.citySlug === slug && v.kind === kind)
    .sort((a, b) => Number(!!a.outside) - Number(!!b.outside) || a.name.localeCompare(b.name, 'he'))
    .map((v) => {
      const card = fromVerified(v, cityName)
      return { ...card, nav: card.nav ?? osm.find((p) => p.id === v.osmId)?.nav ?? null }
    })
  const replaced = new Set(verifiedVets.map((v) => v.osmId).filter(Boolean))
  // שירות עירוני אחד לעיר: אם יש רשומה שנבדקה, היא מחליפה את זו של OSM
  if (kind === 'municipal' && own.length > 0) return own
  const rest = osm.filter(
    (p) => !replaced.has(p.id) && !own.some((o) => (p.phone && p.phone === o.phone) || (host(p.website) && host(p.website) === host(o.website)) || p.name === o.name),
  )
  return [...own, ...rest]
}

export function getCityHub(slug: string): CityHub | null {
  const community = communities.find((c) => c.slug === slug)
  if (!community) return null
  // קודם כל הגינות שרשומות בעיר עצמה, לפי שדה העיר. אחריהן גינות סמוכות ביישובים
  // שאין להם דף משלהם. קודם השיוך היה לפי המרחק למרכז העיר, ולכן בדף של תל אביב
  // חסרו גינות בצפון ובדרום העיר, והן הופיעו בדפים של רמת השרון ובת ים.
  const inCity = allDogParks
    .filter((p) => (p.city || '').trim() === community.name)
    .map((p) => ({ p, d: distKm(community.lat, community.lng, p.lat, p.lng) }))
    .sort((a, b) => a.d - b.d)
    .map((o) => o.p)
  const nearby = nearestSorted(parksWithoutCityPage, slug, community.lat, community.lng, PARK_MAX_KM)
  const parks = [...inCity, ...nearby]
  // גם מרפאות וחנויות משויכות קודם לפי שדה העיר. לפי מרחק בלבד, מרפאות של
  // רמת גן הופיעו רק בדף של גבעתיים.
  const placesInCity = osmPlaces
    .filter((p) => pageCityName(p.city) === community.name)
    .map((p) => ({ p, d: distKm(community.lat, community.lng, p.lat, p.lng) }))
    .sort((a, b) => a.d - b.d)
    .map((o) => o.p)
  const places = [...placesInCity, ...nearestSorted(osmWithoutCityPage, slug, community.lat, community.lng, PARK_MAX_KM)]
  const osmVets = places.filter((p) => p.kind === 'vet')
  const toHub = (p: CityPlace) => fromOsm(p, community.name)
  return {
    community,
    parks,
    inCityCount: inCity.length,
    walks: near(walks, community.lat, community.lng, R_WALKS),
    vets: mergeVets(slug, community.name, 'clinic', osmVets.filter((p) => !MUNICIPAL_PLACE_IDS.has(p.id)).map(toHub)),
    municipalVets: mergeVets(slug, community.name, 'municipal', osmVets.filter((p) => MUNICIPAL_PLACE_IDS.has(p.id)).map(toHub)),
    petShops: places.filter((p) => p.kind === 'pet_shop').map(toHub),
  }
}

/** רק ערים עם מספיק דאטה כדי שלא ייווצרו עמודים דלים. */
export function cityHubSlugs(): string[] {
  return communities
    .filter((c) => {
      const h = getCityHub(c.slug)
      if (!h) return false
      return h.parks.length + h.walks.length >= 3
    })
    .map((c) => c.slug)
}

/** כל העמודים שנוצרים, עם ספירות - לעמוד האינדקס ולקישור פנימי. */
export function allCityHubs(): CityHub[] {
  return cityHubSlugs()
    .map((s) => getCityHub(s)!)
    .sort((a, b) => b.parks.length - a.parks.length)
}
