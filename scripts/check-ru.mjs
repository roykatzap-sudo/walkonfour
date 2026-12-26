/* בודק שהסכומים בעמודים ברוסית תואמים לעמודים בעברית.
   שימוש: node scripts/check-ru.mjs http://localhost:3055 */
const base = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '')
const text = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ')
const get = async (p) => text(await (await fetch(base + p)).text())
const he = (await Promise.all(['/prices', '/laws', '/laws/dangerous-breeds', '/laws/dog-license', '/guides/puppy-prices', '/guides/puppy-scams-israel', '/guides/chihuahua-price', '/breeds/french-bulldog', '/guides/monthly-dog-cost', '/guides/vaccinations-2026', '/laws/leash-fine', '/laws/poop-fine'].map(get))).join(' ').replace(/(\d),(?=\d{3})/g, '$1')
let bad = 0, n = 0
for (const p of ['/ru', '/ru/shchenok', '/ru/vvoz', '/ru/eda', '/ru/ploshchadki']) {
  const t = (await get(p)).replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/(\d),(\d{2}) ₪/g, '$1.$2 ₪')
  for (const m of new Set([...t.matchAll(/(\d[\d.]*(?:-\d[\d.]*)?) ₪/g)].map((x) => x[1]))) {
    n++
    if (!new RegExp(`(^|[^\\d.])${m.replace('.', '\\.')}([^\\d]|$)`).test(he)) { bad++; console.log('  לא נמצא בעברית:', p, m) }
  }
  if (/—/.test(t)) { bad++; console.log('  קו ארוך:', p) }
}
console.log(`${n} סכומים נבדקו, ${bad} בעיות`)
process.exit(bad ? 1 : 0)
