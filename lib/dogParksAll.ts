/* ════════════════════════════════════════════════════════════
   מקור גינות מאוחד: OSM (bakedParks) + רשימה ידנית (manualParks:
   רשימות עירוניות ורשימת הגינות של ארצה).
   כלל (תוסף-בלבד): שתי הרשימות מתמזגות. גינת OSM נשמטת רק אם היא
   כפילות אמיתית - בתוך ~120מ' מגינה רשמית. כך אף גינה קיימת לא
   נמחקת; הרשימות הרשמיות רק מוסיפות כיסוי ומחליפות כפילויות מדויקות.
   ════════════════════════════════════════════════════════════ */
import type { DogPark } from '@/types'
import { bakedParks } from './dogParksBaked'
import { manualParks } from './dogParksManual'

function distKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  return Math.hypot((aLat - bLat) * 111, (aLng - bLng) * 94)
}

/** מרחק (מטרים) שמתחתיו גינת OSM נחשבת כפילות של גינה רשמית ונשמטת. */
const DEDUP_M = 120

/** אותו יישוב בכתיבים שונים בין המקורות. בלי זה העיר מופיעה פעמיים בסינון ובספירה. */
const CITY_ALIASES: Record<string, string> = {
  'באר-שבע': 'באר שבע',
  'מודיעין-מכבים-רעות': 'מודיעין',
  'שהם': 'שוהם',
  'צורן': 'קדימה-צורן',
  'קריית אונו': 'קרית אונו',
  'קריית ביאליק': 'קרית ביאליק',
  'קריית ים': 'קרית ים',
}

export function normalizeCity(p: DogPark): DogPark {
  const city = CITY_ALIASES[(p.city || '').trim()]
  return city ? { ...p, city } : p
}

/**
 * מצרף את שתי הרשימות. גינת OSM שנמצאת בתוך 120 מ' מגינה ברשימה הידנית היא אותה
 * גינה: נשארת הרשומה הידנית (יש לה שם וכתובת), והיא מקבלת מ-OSM את מה שמופה בשטח -
 * המיקום, גדר, תאורה, נגישות, רחוב ושכונה. קודם המאפיינים האלה הלכו לאיבוד.
 */
export function withManual(primary: DogPark[]): DogPark[] {
  const kept: DogPark[] = []
  const matches = new Map<number, { osm: DogPark; m: number }>()
  for (const p of primary) {
    let best: DogPark | null = null
    let bestM = DEDUP_M
    for (const m of manualParks) {
      const d = distKm(p.lat, p.lng, m.lat, m.lng) * 1000
      if (d < bestM) {
        best = m
        bestM = d
      }
    }
    if (!best) {
      kept.push(p)
      continue
    }
    const prev = matches.get(best.id)
    if (!prev || bestM < prev.m) matches.set(best.id, { osm: p, m: bestM })
  }
  const manual = manualParks.map((m) => {
    const o = matches.get(m.id)?.osm
    if (!o) return m
    return {
      ...m,
      lat: o.lat,
      lng: o.lng,
      opening_hours: m.opening_hours ?? o.opening_hours,
      website: m.website ?? o.website,
      ...(o.near ? { near: o.near } : {}),
      ...(o.hood ? { hood: o.hood } : {}),
      ...(o.fenced ? { fenced: true } : {}),
      ...(o.lit ? { lit: true } : {}),
      ...(o.wheelchair ? { wheelchair: true } : {}),
    }
  })
  return [...kept, ...manual].map(normalizeCity)
}

/** המקור המלא לתצוגה. */
export const allDogParks: DogPark[] = withManual(bakedParks)
