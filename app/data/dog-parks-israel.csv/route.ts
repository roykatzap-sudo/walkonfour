import { bakedParks } from '@/lib/dogParksBaked'
import { normalizeCity } from '@/lib/dogParksAll'
import { manualParks } from '@/lib/dogParksManual'
import { PARK_SOURCES } from '@/lib/parkSources'
import rawOverrides from '@/lib/parkOverrides.json'

const overrides = rawOverrides as Record<string, { dupOf?: number; notPark?: boolean }>
const municipalOf = new Map(manualParks.flatMap((m) => (m.osm ?? []).map((id) => [id, m] as const)))

/** מה עשינו עם הסימון הזה באתר. רישיון ODbL (סעיף 4.6) מבקש לפרסם גם את השינויים, לא רק את המקור. */
function siteStatus(id: number): string {
  const o = overrides[String(id)]
  if (o?.notPark) return 'לא מוצג באתר'
  if (o?.dupOf) return `אוחד באתר עם גינה ${o.dupOf}`
  const m = municipalOf.get(id)
  if (m) return `מוצג באתר כגינה ${m.id}, עם פרטים מפרסום של העירייה (${PARK_SOURCES[m.src].name}): ${PARK_SOURCES[m.src].url}`
  return 'מוצג באתר'
}

export const dynamic = 'force-static'

/**
 * קובץ פתוח של גינות הכלבים מ-OpenStreetMap, ברישיון ODbL.
 * בכוונה רק OSM: השמות והכתובות מרשימות העיריות (lib/dogParksManual.ts) לא נכללים,
 * כי לא קיבלנו רישיון להפיץ אותם כקובץ.
 */
export function GET() {
  const cell = (v: unknown) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const yes = (v?: boolean) => (v ? 'כן' : '')
  const head = ['מזהה', 'שם', 'יישוב', 'רחוב קרוב', 'שכונה', 'מסומנת כמגודרת', 'מסומנת כמוארת', 'מסומנת כנגישה', 'קו רוחב', 'קו אורך', 'מצב באתר', 'מקור', 'קישור לקרדיט', 'רישיון', 'קישור לרישיון']
  const rows = bakedParks.map(normalizeCity).map((p) =>
    [p.id, p.name, p.city, p.near, p.hood, yes(p.fenced), yes(p.lit), yes(p.wheelchair), p.lat, p.lng, siteStatus(p.id), 'OpenStreetMap contributors', 'https://www.openstreetmap.org/copyright', 'ODbL 1.0', 'https://opendatacommons.org/licenses/odbl/1-0/'].map(cell).join(','),
  )
  // BOM בתחילת הקובץ: בלעדיו אקסל מציג עברית כג'יבריש
  return new Response(`﻿${[head.join(','), ...rows].join('\r\n')}\r\n`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="dog-parks-israel.csv"',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
