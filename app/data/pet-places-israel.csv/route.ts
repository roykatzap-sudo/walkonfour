import { OSM_DATA_DATE, cityPlaces, type CityPlace } from '@/lib/cityPlaces'
import { EXCLUDED_PLACE_IDS, MUNICIPAL_PLACE_IDS, PLACE_FIXES, localPhone } from '@/lib/cityPlacesFixes'

export const dynamic = 'force-static'

const FIELD: Partial<Record<keyof CityPlace, string>> = { name: 'השם', phone: 'הטלפון', street: 'הרחוב' }

/** מה שינינו ברשומה. רישיון ODbL (סעיף 4.6) מבקש לפרסם גם את השינויים, לא רק את המקור. */
function change(p: CityPlace): string {
  if (EXCLUDED_PLACE_IDS.has(p.id)) return 'לא מוצג באתר: לא מרפאה לכלבים'
  const out: string[] = []
  const fix = PLACE_FIXES[p.id] ?? {}
  for (const key of ['name', 'phone', 'street'] as const) {
    if (!(key in fix)) continue
    out.push(fix[key] === null ? `${FIELD[key]} הוסר` : `${FIELD[key]} תוקן, במקור: ${p[key] ?? 'ריק'}`)
  }
  if (p.phone && !('phone' in fix)) {
    const shown = localPhone(p.phone)
    if (shown === null) out.push('הטלפון הוסר: אורך לא תקין')
    else if (shown !== p.phone) out.push('הטלפון נכתב בתבנית מקומית')
  }
  if (MUNICIPAL_PLACE_IDS.has(p.id)) out.push('סווג כשירות עירוני')
  return out.join('; ')
}

/**
 * קובץ פתוח של המרפאות והחנויות מ-OpenStreetMap, אחרי התיקונים שלנו, ברישיון ODbL.
 * בכוונה רק OSM: המרפאות שבדקנו בעצמנו (lib/cityVets.ts) לא נכללות.
 */
export function GET() {
  const cell = (v: unknown) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const head = ['מזהה במפה', 'סוג', 'שם', 'רחוב', 'יישוב', 'טלפון', 'שעות', 'אתר', 'קו רוחב', 'קו אורך', 'מה שינינו', 'תאריך המשיכה מהמפה', 'מקור', 'קישור לקרדיט', 'רישיון', 'קישור לרישיון']
  const rows = cityPlaces.map((raw) => {
    const p = { ...raw, ...PLACE_FIXES[raw.id] }
    return [raw.id, raw.kind === 'vet' ? 'מרפאה או שירות וטרינרי' : 'חנות לחיות מחמד', p.name, p.street, p.city, localPhone(p.phone), p.hours, p.website, p.lat, p.lng, change(raw), OSM_DATA_DATE, 'OpenStreetMap contributors', 'https://www.openstreetmap.org/copyright', 'ODbL 1.0', 'https://opendatacommons.org/licenses/odbl/1-0/'].map(cell).join(',')
  })
  // BOM בתחילת הקובץ: בלעדיו אקסל מציג עברית כג'יבריש
  return new Response(`\uFEFF${[head.join(','), ...rows].join('\r\n')}\r\n`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="pet-places-israel.csv"',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
