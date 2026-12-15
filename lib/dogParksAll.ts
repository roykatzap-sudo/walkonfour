/* ════════════════════════════════════════════════════════════
   כל גינות הכלבים באתר: OpenStreetMap (bakedParks) ורשימות של עיריות (manualParks).
   אין כאן איחוד אוטומטי לפי מרחק. כשרשומה עירונית ושטח ב-OSM הם אותה גינה, זה כתוב
   במפורש בשדה osm של הרשומה: השם והכתובת מהעירייה, המיקום והתגיות מ-OSM.
   תיקוני שם ויישוב, וכפילויות (dupOf), נמצאים ב-parkOverrides.json. כפילות לא נספרת
   ולא מופיעה, והכתובת שלה מפנה לגינה הראשית.
   ════════════════════════════════════════════════════════════ */
import type { DogPark } from '@/types'
import { bakedParks } from './dogParksBaked'
import { manualParks } from './dogParksManual'
import rawOverrides from './parkOverrides.json'

const overrides = rawOverrides as Record<string, { dupOf?: number; notPark?: boolean; name?: string; city?: string; hood?: string }>

/** אותו יישוב בכתיבים שונים בין המקורות. בלי זה העיר מופיעה פעמיים בסינון ובספירה. */
const CITY_ALIASES: Record<string, string> = {
  'באר-שבע': 'באר שבע',
  'מודיעין-מכבים-רעות': 'מודיעין',
  'שהם': 'שוהם',
  'יהוד מונוסון': 'יהוד-מונוסון',
  'צורן': 'קדימה-צורן',
  'קדימה': 'קדימה-צורן',
  'קריית אונו': 'קרית אונו',
  'קריית ביאליק': 'קרית ביאליק',
  'קריית ים': 'קרית ים',
}

export function normalizeCity(p: DogPark): DogPark {
  const raw = overrides[String(p.id)]?.city ?? (p.city || '').trim()
  const city = CITY_ALIASES[raw] ?? raw
  return city && city !== p.city ? { ...p, city } : p
}

function fixed(p: DogPark): DogPark {
  const o = overrides[String(p.id)]
  const q = normalizeCity(p)
  return o?.name || o?.hood ? { ...q, name: o.name ?? q.name, hood: o.hood ?? q.hood } : q
}

const osmById = new Map(bakedParks.map((p) => [p.id, p]))
const usedShapes = new Set(manualParks.flatMap((p) => p.osm ?? []))

const municipal: DogPark[] = manualParks.map(({ osm, ...m }) => {
  const shapes = (osm ?? []).map((id) => {
    const s = osmById.get(id)
    if (!s) throw new Error(`dogParksManual.ts: גינה ${m.id} מצביעה על שטח ${id} שלא קיים ב-OSM`)
    return s
  })
  const first = shapes[0]
  if (!first) return m
  return {
    ...m,
    lat: first.lat,
    lng: first.lng,
    // עיריית ראשון לציון מפרסמת שעות לכל הגינות, ותגיות "24 שעות" במפה סותרות אותן. במחלוקת כותבים "לא ידוע"
    opening_hours: m.opening_hours ?? (m.src === 'ris' ? null : first.opening_hours),
    surface: m.surface ?? first.surface,
    website: m.website ?? first.website,
    ...(first.near ? { near: first.near } : {}),
    ...(first.hood ? { hood: first.hood } : {}),
    ...(shapes.some((s) => s.fenced) ? { fenced: true } : {}),
    ...(shapes.some((s) => s.lit) ? { lit: true } : {}),
    ...(shapes.some((s) => s.wheelchair) ? { wheelchair: true } : {}),
  }
})

/** המזהה שבו הגינה מופיעה היום. קישור ישן לכפילות ממשיך לעבוד. */
export const currentParkId = (id: number): number => overrides[String(id)]?.dupOf ?? id

/** המקור המלא לתצוגה ולספירה, בלי כפילויות. */
export const allDogParks: DogPark[] = [...bakedParks.filter((p) => !usedShapes.has(p.id)), ...municipal]
  .filter((p) => !overrides[String(p.id)]?.dupOf && !overrides[String(p.id)]?.notPark)
  .map(fixed)
