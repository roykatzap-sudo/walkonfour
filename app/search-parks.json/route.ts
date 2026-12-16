import { parkPages } from '@/lib/parkPages'

export const dynamic = 'force-static'

/** גינות לחיפוש באתר: [שם, עיר, כתובת, שכונה]. נטען רק כשמתחילים להקליד, כדי שעמוד החיפוש יישאר קל. */
export function GET() {
  const rows = parkPages.map((p) => [p.label, p.city, p.path, p.hood ?? ''])
  return new Response(JSON.stringify(rows), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}
