/**
 * בודק את כל הקישורים הפנימיים באתר: עמוד שלא קיים, עמוד סגור שמפנה ל-/soon, וקפיצה לחלק שלא קיים בעמוד.
 *   npm run build && npx next start -p 3202
 *   node scripts/check-links.mjs http://localhost:3202
 * מיועד לשרת מקומי: באתר החי מאות פניות ברצף מפעילות את ההגנה של Vercel.
 */
const base = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '')
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(base)) {
  console.error('מריצים רק מול שרת מקומי.')
  process.exit(2)
}

const pool = async (items, n, fn) => {
  const q = [...items]
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()) }))
}
const get = async (path) => {
  try {
    const r = await fetch(base + path, { redirect: 'manual' })
    return { status: r.status, to: r.headers.get('location') || '', html: r.status === 200 ? await r.text() : (await r.arrayBuffer(), '') }
  } catch (e) {
    return { status: 0, to: String(e), html: '' }
  }
}
const idsOf = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))
const unescape = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"')

const pages = [...new Set([...(await get('/sitemap.xml')).html.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname))]
const seen = new Map()
const from = new Map()
const jumps = []
await pool(pages, 8, async (p) => { seen.set(p, await get(p)) })
for (const p of pages) {
  const body = seen.get(p).html.replace(/<script\b.*?<\/script>/gs, '')
  for (const [, raw] of body.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const href = unescape(raw)
    if (!href.startsWith('/') && !href.startsWith('#')) continue
    const [path, hash] = href.startsWith('#') ? [p, href.slice(1)] : href.split('#')
    if (!from.has(path)) from.set(path, p)
    // place= הוא בחירת יישוב במפת הכלבת, ולא קפיצה
    if (hash && !hash.includes('=')) jumps.push([path, decodeURIComponent(hash), p])
  }
}
await pool([...from.keys()].filter((p) => !seen.has(p)), 8, async (p) => { seen.set(p, await get(p)) })

const problems = []
for (const [p, r] of seen) {
  const where = from.get(p) ? ` (קישור מ-${from.get(p)})` : ''
  if (r.status >= 300 && r.status < 400) { if (/\/soon/.test(r.to)) problems.push(`עמוד סגור: ${p}${where}`) }
  else if (r.status !== 200) problems.push(`${r.status}: ${p}${where}`)
}
const ids = new Map()
for (const [p, hash, src] of jumps) {
  if (seen.get(p)?.status !== 200) continue
  if (!ids.has(p)) ids.set(p, idsOf(seen.get(p).html))
  if (!ids.get(p).has(hash)) problems.push(`אין חלק #${hash} בעמוד ${p} (קישור מ-${src})`)
}
console.log(`${pages.length} עמודים, ${seen.size} כתובות, ${jumps.length} קפיצות, ${problems.length} בעיות`)
for (const x of new Set(problems)) console.log(' -', x)
process.exit(problems.length ? 1 : 0)
