import { bakedParks } from '@/lib/dogParksBaked'
import { normalizeCity } from '@/lib/dogParksAll'

export const dynamic = 'force-static'

/**
 * קובץ פתוח של גינות הכלבים מ-OpenStreetMap, ברישיון ODbL.
 * בכוונה רק OSM: הרשימה הידנית (lib/dogParksManual.ts) כוללת נתונים שנאספו מאתרים
 * אחרים, ואין לנו רישיון להפיץ אותם כקובץ.
 */
export function GET() {
  const cell = (v: unknown) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const yes = (v?: boolean) => (v ? 'כן' : '')
  const head = ['מזהה', 'שם', 'יישוב', 'רחוב קרוב', 'שכונה', 'מסומנת כמגודרת', 'מסומנת כמוארת', 'מסומנת כנגישה', 'קו רוחב', 'קו אורך', 'מקור']
  const rows = bakedParks.map(normalizeCity).map((p) =>
    [p.id, p.name, p.city, p.near, p.hood, yes(p.fenced), yes(p.lit), yes(p.wheelchair), p.lat, p.lng, 'OpenStreetMap contributors (ODbL)'].map(cell).join(','),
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
