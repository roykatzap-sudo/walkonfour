import { cityPath, parkCitySlugs, parksInTown, type ParkPage } from './parkPages'

/** הרשימה להטמעה באתרים אחרים. רק יישוב עם שלוש גינות ומעלה: רשימה של אחת לא שווה מסגרת. */
export type EmbedCity = { slug: string; name: string; count: number; page: string }

export const embedCities: EmbedCity[] = parkCitySlugs()
  .flatMap((slug) => {
    const parks = parksInTown(slug)
    const page = cityPath(slug)
    return page && parks.length >= 3 && parks[0].city ? [{ slug, name: parks[0].city, count: parks.length, page }] : []
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'he'))

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const row = (p: ParkPage) => {
  const name = esc(p.label)
  const where = [p.hood, p.address].filter((x): x is string => !!x && !p.label.includes(x))[0]
  return `<li><div><b>${name}</b>${where ? `<span>${esc(where)}</span>` : ''}</div><a href="https://waze.com/ul?ll=${p.lat},${p.lng}&amp;navigate=yes" target="_blank" rel="noopener" aria-label="ניווט ב-Waze אל ${name} (נפתח בחלון חדש)">Waze</a><a href="https://www.google.com/maps/search/?api=1&amp;query=${p.lat},${p.lng}" target="_blank" rel="noopener" aria-label="${name} ב-Google Maps (נפתח בחלון חדש)">מפה</a></li>`
}

/** עמוד עצמאי וקל: בלי סקריפטים, בלי עוגיות ובלי מדידה. האתר המארח לא מעביר אלינו מידע על הגולשים. */
export function embedHtml(c: EmbedCity, site: string): string {
  const more = `${site}${c.page}?utm_source=embed`
  return `<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>גינות כלבים ב${esc(c.name)}</title><meta name="robots" content="noindex"><link rel="canonical" href="${site}${c.page}">
<style>
*{box-sizing:border-box}html,body{margin:0;height:100%}
body{display:flex;flex-direction:column;font:16px/1.5 Heebo,Arial,sans-serif;color:#2a2018;background:#fffdf9;border:1px solid #e6d9c3;border-radius:16px;overflow:hidden}
h1{margin:0;padding:14px 16px;font-size:19px;line-height:1.3;border-bottom:1px solid #eee3d0}
h1 small{white-space:nowrap;font-size:15px;font-weight:400;color:#6b5a47}
ul{flex:1;margin:0;padding:0 16px;overflow-y:auto;list-style:none}
li{display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid #f1e8d9}
li div{flex:1;min-width:0}li b{display:block;overflow-wrap:anywhere}li span{display:block;font-size:14.5px;color:#6b5a47}
a{color:#7a5522}
li a{display:inline-flex;align-items:center;min-height:44px;padding:0 13px;border:1.5px solid #cdb58d;border-radius:999px;font-weight:700;font-size:15px;text-decoration:none;color:#2a2018;background:#fff}
a:focus-visible,ul:focus-visible{outline:3px solid #0f5fcc;outline-offset:2px}
footer{padding:10px 16px;font-size:14.5px;background:#fbf4e7;color:#5a4a39}
footer a{display:inline-block;padding:4px 0;font-weight:700}
</style></head><body>
<h1>גינות כלבים ב${esc(c.name)} <small>${c.count} גינות</small></h1>
<ul tabindex="0" aria-label="רשימת הגינות">${parksInTown(c.slug).map(row).join('')}</ul>
<footer><a href="${more}" target="_blank" rel="noopener">פרטים על כל גינה בקהילה על ארבע</a><br>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">התורמים ל-OpenStreetMap</a>${parksInTown(c.slug).some((p) => p.listSource) ? ' ועיריות' : ''}</footer>
</body></html>`
}
