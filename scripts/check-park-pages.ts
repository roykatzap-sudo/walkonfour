/* בדיקת עמודי הגינות: כתובות, סף האיכות וכותרות, בלי build.
   הרצה: npx tsx scripts/check-park-pages.ts
   אחרי שינוי ב-parkOverrides.json או בערים: להוסיף --write, כדי לעדכן את lib/parkRedirects.json. */
// חייב לרוץ לפני טעינת parkPages, שעוצר כשקובץ ההפניות לא מעודכן
import './allow-stale-redirects'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { allDogParks } from '../lib/dogParksAll'
import { expectedRedirects, indexGate, mainParkPath, metaDescription, metaTitle, nearbyParks, parkPages, parkSitemap, resolvePark, type GateInput } from '../lib/parkPages'
import { ownParkPath, parkOverrides } from '../lib/parkPaths'

if (process.argv.includes('--write')) writeFileSync(join(__dirname, '../lib/parkRedirects.json'), `${JSON.stringify(expectedRedirects(), null, 1)}\n`)

const good: GateInput = { named: true, nameUniqueInCity: true, city: true, trustedLocation: true, facts: ['fence', 'hours'], hold: false }
assert.equal(indexGate(good), 'ok')
assert.equal(indexGate({ ...good, hold: true }), 'hold')
assert.equal(indexGate({ ...good, named: false }), 'no-name')
assert.equal(indexGate({ ...good, city: false }), 'no-city')
assert.equal(indexGate({ ...good, nameUniqueInCity: false }), 'name-not-unique')
assert.equal(indexGate({ ...good, trustedLocation: false }), 'location-approximate')
assert.equal(indexGate({ ...good, facts: [] }), 'too-few-facts')
assert.equal(indexGate({ ...good, facts: ['hours'] }), 'too-few-facts')
assert.equal(indexGate({ ...good, facts: ['light'] }), 'ok')
// מדידה שלנו רק משלימה: לבדה, או שתיים כאלה, לא מספיקות
assert.equal(indexGate({ ...good, facts: ['lamps', 'shade'] }), 'too-few-facts')
assert.equal(indexGate({ ...good, facts: ['shade'] }), 'too-few-facts')
assert.equal(indexGate({ ...good, facts: ['hours', 'shade'] }), 'ok')

// כל גינה במאגר מגיעה לעמוד שלה, וכל כפילות לגינה הראשית
const redirects = new Map(expectedRedirects().map((r) => [r.source, r.destination]))
for (const p of allDogParks) {
  const [, , city, slug] = ownParkPath(p).split('/')
  assert.equal(resolvePark(city, slug)?.id, p.id, `אין עמוד לגינה ${p.id}`)
  assert.ok(!redirects.has(ownParkPath(p)), `הפניה לא צפויה לגינה ${p.id}`)
}
const dupIds = Object.keys(parkOverrides).filter((id) => parkOverrides[id].dupOf).map(Number)
for (const id of dupIds) {
  assert.ok(!allDogParks.some((p) => p.id === id), `כפילות שעדיין נספרת: ${id}`)
  assert.equal(redirects.get(`/dog-parks/${resolvePark('x', `park-${id}`)!.citySlug}/park-${id}`), mainParkPath(id))
}
assert.equal(new Set(allDogParks.map((p) => p.id)).size, allDogParks.length, 'מזהה כפול')
redirects.forEach((to, from) => assert.ok(!redirects.has(to), `שרשרת הפניות: ${from}`))
assert.equal(resolvePark('modiin', 'no-such-park'), null)
assert.equal(resolvePark('modiin', 'park-99999999999'), null)

const indexed = parkPages.filter((p) => p.gate === 'ok')
assert.equal(new Set(indexed.map(metaTitle)).size, indexed.length, 'כותרת כפולה בעמודים שנכנסים לגוגל')
assert.equal(new Set(indexed.map((p) => metaDescription(p, nearbyParks(p)))).size, indexed.length, 'תיאור כפול')
assert.equal(parkSitemap.length, indexed.length)
for (const p of parkPages) {
  const text = metaTitle(p) + metaDescription(p, nearbyParks(p))
  assert.ok(!/undefined|null|—|202\d/.test(text), `${p.id}: ${text}`)
}

const counts: Record<string, number> = {}
for (const p of parkPages) counts[p.gate] = (counts[p.gate] ?? 0) + 1
console.log(`רשומות: ${allDogParks.length}, עמודים: ${parkPages.length}, הפניות מכפילויות: ${dupIds.length}`)
console.log('סף האיכות:', counts)
console.log('הכול תקין')
