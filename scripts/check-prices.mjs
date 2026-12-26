/* בודק שכל מחיר ב-/prices מופיע גם במדריך שהוא מקשר אליו.
   שימוש: node scripts/check-prices.mjs http://localhost:3000 */
const base = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '')
const text = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/\s+/g, ' ')
const html = await (await fetch(base + '/prices')).text()
const rows = [...html.matchAll(/<li><a[^>]*href="(\/guides\/[^"]+)"[^>]*>([\s\S]*?)<\/a><\/li>/g)].map((m) => {
  const price = text((m[2].match(/pl-price">([\s\S]*?)<\/span>/) || [])[1] || '')
  return { href: m[1], label: text(m[2]).trim(), price: (price.match(/[\d.,]+(?:-[\d.,]+)?/) || [''])[0] }
}).filter((r) => r.price)
const pages = new Map()
await Promise.all([...new Set(rows.map((r) => r.href))].map(async (h) => pages.set(h, text(await (await fetch(base + h)).text()))))
const bad = rows.filter((r) => !pages.get(r.href).includes(r.price))
console.log(`${rows.length} מחירים, ${pages.size} מדריכים, ${bad.length} לא תואמים`)
for (const b of bad) console.log(' ', b.href, b.price, '|', b.label)
process.exit(rows.length && !bad.length ? 0 : 1)
