/* ════════════════════════════════════════════════════════════
   נתוני הדף /dog-parks: כמה גינות ממופות יש בכל יישוב.
   הספירה היא לפי שדה העיר של הגינה, ולא לפי מרחק. הכול נגזר מ-allDogParks,
   כך שהמספרים בדף תמיד תואמים למפה ולדפי הערים.
   ════════════════════════════════════════════════════════════ */

import { allDogParks } from './dogParksAll'
import { allCityHubs } from './cityHubs'
import { cityPath, parkPages } from './parkPages'

/** מתי עודכנה הרשימה בפועל (לא תאריך build). */
export const dogParksUpdated = '2026-12-16'
export const dogParksPublished = '2026-12-14'

export type CityRow = { city: string; count: number; slug: string }

function countByCity(): Map<string, number> {
  const m = new Map<string, number>()
  for (const p of allDogParks) {
    const c = (p.city || '').trim()
    m.set(c, (m.get(c) || 0) + 1)
  }
  return m
}

const byCount = (a: { city: string; count: number }, b: { city: string; count: number }) =>
  b.count - a.count || a.city.localeCompare(b.city, 'he')

export function dogParkTable() {
  const counts = countByCity()
  const unassigned = counts.get('') || 0
  counts.delete('')
  const slugByName = new Map(allCityHubs().map((h) => [h.community.name, h.community.slug]))
  const withPage: CityRow[] = []
  // יישוב בלי מדריך עיר: עמוד קצר עם הגינות שלו
  const townPath = new Map(parkPages.map((p) => [p.city, cityPath(p.citySlug)]))
  const others: { city: string; count: number; href: string }[] = []
  counts.forEach((count, city) => {
    const slug = slugByName.get(city)
    if (slug) withPage.push({ city, count, slug })
    else others.push({ city, count, href: townPath.get(city) ?? '/dog-parks' })
  })
  return {
    total: allDogParks.length,
    places: counts.size,
    unassigned,
    withPage: withPage.sort(byCount),
    others: others.sort(byCount),
  }
}
