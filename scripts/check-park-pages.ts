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
import { hasProperName, ownParkPath, parkLabel, parkOverrides } from '../lib/parkPaths'
import { manualParks } from '../lib/dogParksManual'
import { DOG_PARK_COUNT } from '../lib/siteStats'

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
for (const [id, o] of Object.entries(parkOverrides)) {
  for (const path of o.from ?? []) assert.equal(redirects.get(path), mainParkPath(Number(id)), `כתובת קודמת בלי הפניה: ${path}`)
}
assert.equal(resolvePark('modiin', 'no-such-park'), null)

/* כפילויות: אותה גינה פעם מהמפה ופעם מרשימה של עירייה. נמצאו כאלה ב-16.12.2026, והן ניפחו את המספר.
   זוג חשוד עוצר את הבדיקה. אם זו אותה גינה: מקשרים ב-osm או ב-dupOf. אם לא: מוסיפים כאן, עם הסיבה. */
const NOT_SAME: Record<string, string> = {
  '971382647-971382648': 'שני מתחמים עם 10 מטר ביניהם במפה',
  '1475273489-1475273490': 'שני מתחמים עם 35 מטר ביניהם במפה',
  '950278-960004': 'שתי רשומות שונות בשכבה של תל אביב-יפו: גן העצמאות וחוף הילטון',
}
const NEAR = 60 // מטרים בין שתי נקודות כלשהן
const NEAR_LISTED = 250 // כשאחת הנקודות היא מכתובת או מרשימה של עירייה, ולא מהשטח במפה
const NEAR_NAMESAKE = 1000 // שתי גינות באותה עיר ובאותו שם
const listedPoint = new Set(manualParks.filter((p) => !p.osm?.length).map((p) => p.id))
const meters = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) =>
  Math.hypot((a.lat - b.lat) * 111000, (a.lng - b.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180))
const suspects: string[] = []
allDogParks.forEach((a, i) => {
  for (const b of allDogParks.slice(i + 1)) {
    const m = meters(a, b)
    if (m > NEAR_NAMESAKE) continue
    const namesake = a.city === b.city && hasProperName(a.name) && hasProperName(b.name) && parkLabel(a) === parkLabel(b)
    const limit = namesake ? NEAR_NAMESAKE : listedPoint.has(a.id) || listedPoint.has(b.id) ? NEAR_LISTED : NEAR
    const key = [a.id, b.id].sort((x, y) => x - y).join('-')
    if (m <= limit && !NOT_SAME[key]) suspects.push(`${key}: ${parkLabel(a)} / ${parkLabel(b)} (${a.city}), ${Math.round(m)} מטר`)
  }
})
assert.deepEqual(suspects, [], 'חשד לכפילות')
const shapes = manualParks.flatMap((p) => p.osm ?? [])
assert.equal(new Set(shapes).size, shapes.length, 'שטח אחד במפה מקושר לשתי גינות')
assert.equal(DOG_PARK_COUNT, allDogParks.length, 'DOG_PARK_COUNT ב-lib/siteStats.ts לא מעודכן')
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
