/**
 * מכין מראש את תמונות השיתוף (og:image) כקבצים ב-public/cards, כדי שהשרת לא יצייר אותן בכל בקשה.
 *
 * מתי: אחרי הוספת עמודים או שינוי כותרות. לא חובה: כרטיס שחסר מצויר ב-/og.
 *   npm run build && npx next start --port 3103      (בחלון אחד)
 *   node scripts/build-share-cards.mjs http://localhost:3103
 *   npm run build                                     (כדי שהעמודים יצביעו על הקבצים)
 * שינוי בעיצוב של /og: להעלות את v ב-lib/seo.ts, ואז הכול נבנה מחדש.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const BASE = process.argv[2] || 'http://localhost:3103'
const OUT = 'public/cards', LIST = 'lib/shareCards.json'

function cardId(s) { // זהה ל-cardId ב-lib/seo.ts
  let a = 0xdeadbeef, b = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761)
    b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
}

const APP = '.next/server/app'
const html = fs.readdirSync(APP, { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => fs.readFileSync(path.join(APP, f), 'utf8'))
// עמודים שהשרת בונה בכל בקשה (סקרים) אינם קבצים, ולכן מבקשים אותם מהשרת המקומי
const ready = new Set(Object.keys(JSON.parse(fs.readFileSync('.next/prerender-manifest.json', 'utf8')).routes))
const locs = [...(await (await fetch(`${BASE}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname)
for (const p of locs) if (!ready.has(decodeURI(p)) && !ready.has(p)) html.push(await (await fetch(BASE + p)).text())

const missing = new Map(), used = new Set()
for (const t of html) {
  for (const m of t.matchAll(/\/og\?([^"'\\<\s]+)/g)) {
    const q = m[1].replaceAll('&amp;', '&')
    // בנתונים של React הכתובת נחתכת לפני ה-&. כתובת שלמה תמיד נגמרת בגרסת העיצוב.
    if (/^title=.*&v=\d+$/.test(q)) missing.set(cardId(q), q)
  }
  for (const m of t.matchAll(/\/cards\/([a-z0-9]+)\.jpg/g)) used.add(m[1])
}
fs.mkdirSync(OUT, { recursive: true })
let bytes = 0
const jobs = [...missing]
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let j; (j = jobs.pop()); ) {
    const [id, q] = j
    const r = await fetch(`${BASE}/og?${q}`)
    if (!r.ok) throw new Error(`${r.status} /og?${q}`)
    const jpg = await sharp(Buffer.from(await r.arrayBuffer())).jpeg({ quality: 80, mozjpeg: true }).toBuffer()
    bytes += jpg.length
    fs.writeFileSync(`${OUT}/${id}.jpg`, jpg)
    used.add(id)
  }
}))
for (const f of fs.readdirSync(OUT)) if (!used.has(path.parse(f).name)) fs.unlinkSync(`${OUT}/${f}`)
const ids = [...used].filter((id) => fs.existsSync(`${OUT}/${id}.jpg`)).sort()
fs.writeFileSync(LIST, JSON.stringify(ids, null, 0) + '\n')
console.log(`${missing.size} new, ${ids.length} cards in all, new files ${(bytes / 1e6).toFixed(1)} MB`)
