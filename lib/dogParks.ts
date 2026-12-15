import type { DogPark } from '@/types'

export const MAP_CITIES = [
  { label: 'הכל', value: 'all' },
  { label: 'ת״א', value: 'תל אביב' },
  { label: 'ירושלים', value: 'ירושלים' },
  { label: 'חיפה', value: 'חיפה' },
  { label: 'רמת גן', value: 'רמת גן' },
  { label: 'נתניה', value: 'נתניה' },
  { label: 'ראשל״צ', value: 'ראשון לציון' },
  { label: 'הרצליה', value: 'הרצליה' },
  { label: 'רעננה', value: 'רעננה' },
  { label: 'באר שבע', value: 'באר שבע' },
  { label: 'מודיעין', value: 'מודיעין' },
]

/**
 * מרכזי הערים לסינון גאוגרפי. רוב גינות ה-OSM מגיעות בלי תגית
 * addr:city, ולכן מסננים לפי קרבה למרכז העיר במקום לפי טקסט.
 */
const CITY_CENTERS: { city: string; lat: number; lng: number }[] = [
  { city: 'תל אביב', lat: 32.0809, lng: 34.7806 },
  { city: 'ירושלים', lat: 31.7683, lng: 35.2137 },
  { city: 'חיפה', lat: 32.794, lng: 34.9896 },
  { city: 'רמת גן', lat: 32.07, lng: 34.8235 },
  { city: 'נתניה', lat: 32.3215, lng: 34.8532 },
  { city: 'ראשון לציון', lat: 31.973, lng: 34.7925 },
  { city: 'הרצליה', lat: 32.1624, lng: 34.8443 },
  { city: 'רעננה', lat: 32.1847, lng: 34.8707 },
  { city: 'באר שבע', lat: 31.2518, lng: 34.7913 },
  { city: 'מודיעין', lat: 31.8928, lng: 35.0103 },
]

/** מרחק מקורב בק״מ בין שתי נקודות (קו ישר, מספיק לסינון עירוני). */
function distKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  return Math.hypot((aLat - bLat) * 111, (aLng - bLng) * 94)
}

/** שם העיר הקרובה ביותר (עד 8 ק״מ), אחרת מחרוזת ריקה. */
export function nearestCity(lat: number, lng: number): string {
  let best = ''
  let bestD = Infinity
  for (const c of CITY_CENTERS) {
    const d = distKm(lat, lng, c.lat, c.lng)
    if (d < bestD) {
      bestD = d
      best = c.city
    }
  }
  return bestD <= 8 ? best : ''
}

/** ממלא את שדה ה-city לפי קרבה גאוגרפית, היכן שהוא ריק. */
export function withCities(parks: DogPark[]): DogPark[] {
  return parks.map((p) => (p.city ? p : { ...p, city: nearestCity(p.lat, p.lng) }))
}
