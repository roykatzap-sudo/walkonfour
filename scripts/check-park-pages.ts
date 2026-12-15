/* בדיקת עמודי הגינות: כתובות, סף האיכות וכותרות, בלי build.
   הרצה: npx tsx scripts/check-park-pages.ts */
import assert from 'node:assert/strict'
import { allDogParks } from '../lib/dogParksAll'
import { indexGate, metaDescription, metaTitle, nearbyParks, parkPages, parkSitemap, resolvePark, type GateInput } from '../lib/parkPages'
import { mainId, ownParkPath } from '../lib/parkPaths'

const good: GateInput = { named: true, nameUniqueInCity: true, city: true, trustedLocation: true, onSiteFacts: 1, hold: false }
assert.equal(indexGate(good), 'ok')
assert.equal(indexGate({ ...good, hold: true }), 'hold')
assert.equal(indexGate({ ...good, named: false }), 'no-name')
assert.equal(indexGate({ ...good, city: false }), 'no-city')
assert.equal(indexGate({ ...good, nameUniqueInCity: false }), 'name-not-unique')
assert.equal(indexGate({ ...good, trustedLocation: false }), 'location-approximate')
assert.equal(indexGate({ ...good, onSiteFacts: 0 }), 'no-on-site-fact')

// כל גינה במאגר מגיעה לעמוד: שלה, או של הגינה הראשית
for (const p of allDogParks) {
  const r = resolvePark(ownParkPath(p).split('/')[2], ownParkPath(p).split('/')[3])
  assert.ok(r, `אין עמוד לגינה ${p.id}`)
  assert.equal('redirect' in r, mainId(p.id) !== p.id, `הפניה לא צפויה לגינה ${p.id}`)
}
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
console.log(`רשומות: ${allDogParks.length}, עמודים: ${parkPages.length}, הפניות מכפילויות: ${allDogParks.length - parkPages.length}`)
console.log('סף האיכות:', counts)
console.log('עמודים שיעברו את הסף אם כתובת או רחוב ייחשבו לעובדה מספיקה:', parkPages.filter((p) => p.gate === 'no-on-site-fact' && (p.address || p.near)).length)
console.log('הכול תקין')
