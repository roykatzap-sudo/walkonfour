/* בדיקת החישובים של המחשבונים, בלי build.
   הרצה: npx tsx scripts/check-calculators.ts */
import assert from 'node:assert/strict'
import { EMPTY_BAG, checkBag, parseAmount, shareText, verdict, type BagInput } from '../lib/pricePerKg'
import { FEED_MODES, calcFood, checkKcal } from '../lib/foodCalc'
import { ageLabel, dogToHuman, lifeStage } from '../lib/dogAge'
import { DEFAULT_INPUT, FOODS, GEAR, GROOM, GUIDE_MONTHLY, SIZES, VET, calcCosts, compareToGuide, projectCosts } from '../lib/costs'
import { foodPrices, isStale, perKg } from '../lib/foodPrices'

const bag = (x: Partial<BagInput>): BagInput => ({ ...EMPTY_BAG, ...x })

/* ---- מחיר לק"ג ---- */
// 1.299 לא ברור: לא מחשבים, שואלים. 1,299 ו-12.50 ברורים, ובמשקל 11.400 הוא 11.4 ק"ג
assert.equal(checkBag(bag({ price: '1.299', weight: '12' })).result, null)
assert.match(checkBag(bag({ price: '1.299 ₪', weight: '12' })).errors.price!, /1,299/)
assert.ok(checkBag(bag({ price: '240', delivery: '1.000', weight: '12' })).errors.delivery)
assert.equal(checkBag(bag({ price: '1,299', weight: '12' })).result!.perKg, 108.25)
assert.equal(checkBag(bag({ price: '12.50', weight: '11.400' })).result!.totalKg, 11.4)
const a = checkBag(bag({ price: '240', delivery: '24', weight: '12' })).result!
assert.deepEqual([a.perKg, a.perKgDelivered], [20, 22])
const two = checkBag(bag({ price: '240', delivery: '24', weight: '6', count: '2', grams: '200' })).result!
assert.deepEqual([two.perKg, two.perKgDelivered, two.daysPerBag, two.totalKg], [20, 22, 30, 12])
assert.ok(Math.abs(two.perDay! - 4.4) < 1e-9)
assert.equal(checkBag(bag({ price: '240', weight: '12' })).result!.perKgDelivered, null)
assert.equal(checkBag(bag({ price: '240', delivery: '0', weight: '12' })).result!.perKgDelivered, 20)

assert.equal(parseAmount(''), null)
assert.equal(parseAmount('1,299.90'), 1299.9)
assert.equal(parseAmount('12,5'), 12.5)
assert.equal(parseAmount(' 240 ₪'), 240)
for (const bad of ['abc', '1e5', '12.5.3', '--3', '5 ק"ג']) assert.ok(Number.isNaN(parseAmount(bad)), bad)

assert.deepEqual(checkBag(EMPTY_BAG).missing, ['מחיר', 'משקל'])
const bad = (x: Partial<BagInput>, field: keyof ReturnType<typeof checkBag>['errors']) => {
  const c = checkBag(bag({ price: '240', weight: '12', ...x }))
  assert.ok(c.errors[field], `${field} צריך להיכשל: ${JSON.stringify(x)}`)
  assert.equal(c.result, null)
}
bad({ price: '0' }, 'price'); bad({ price: '-5' }, 'price'); bad({ price: '999999' }, 'price'); bad({ price: 'x' }, 'price')
bad({ delivery: '-1' }, 'delivery'); bad({ delivery: '5000' }, 'delivery')
bad({ weight: '0' }, 'weight'); bad({ weight: '-2' }, 'weight'); bad({ weight: '60' }, 'weight'); bad({ weight: '12000' }, 'weight')
assert.match(checkBag(bag({ price: '1', weight: '12000' })).errors.weight!, /12 ק״ג/)
assert.equal(checkBag(bag({ price: '114', weight: '11,400' })).result!.totalKg, 11.4)
bad({ count: '0' }, 'count'); bad({ count: '1.5' }, 'count'); bad({ count: '51' }, 'count')
bad({ grams: '0' }, 'grams'); bad({ grams: '0.3' }, 'grams'); bad({ grams: '9000' }, 'grams')

// זול לק"ג אבל יקר ליום
const bags = [bag({ name: 'א', price: '200', delivery: '0', weight: '10', grams: '400' }), bag({ name: 'ב', price: '250', delivery: '0', weight: '10', grams: '250' })]
const res = bags.map((b) => checkBag(b).result)
const v = verdict(bags, res)!
assert.equal(v.best, 0)
assert.match(v.text, /אבל ליום הזול הוא ב/)
assert.match(shareText(bags, res), /א, 10 ק״ג ב-200 ₪: 20 ₪ לק״ג/)
assert.equal(verdict([bags[0], EMPTY_BAG], [res[0], null]), null)
const tie = [bag({ price: '100', weight: '10' }), bag({ price: '200', weight: '20' })]
assert.equal(verdict(tie, tie.map((b) => checkBag(b).result))!.best, null)
// משלוח ידוע רק באחד: ההשוואה בלי משלוח, ובלי מסקנה ליום
const mixed = [bag({ price: '100', delivery: '50', weight: '10', grams: '100' }), bag({ price: '110', weight: '10', grams: '100' })]
const mv = verdict(mixed, mixed.map((b) => checkBag(b).result))!
assert.equal(mv.best, 0)
assert.match(mv.text, /בלי משלוח/)
assert.doesNotMatch(mv.text, /ליום/)

/* ---- אוכל: הדוגמה שבהנחיות, כלב מעוקר של 4.5 ק"ג במקדם 1.4 ---- */
const ex = calcFood(4.5, 1.4, 360, 2)
assert.equal(ex.rer, 216)
assert.ok(Math.abs(ex.dailyKcal - 302) <= 1)
for (const m of FEED_MODES) assert.ok(m.factor >= m.low && m.factor <= m.high, m.id)
for (const w of [NaN, -5, 0, 1, 2.5, 90, 1e6]) assert.ok(Number.isFinite(calcFood(w, 1.6, 360, 2).gramsPerDay))
for (const k of ['', '0', '-3', '1', '3600', '9999', 'abc']) assert.equal(checkKcal(k).value, 360, k)
assert.match(checkKcal('3600').message, /360/)
assert.equal(checkKcal('412.5').value, 412.5)

/* ---- גיל ---- */
for (const s of ['small', 'medium', 'large', 'giant'] as const) {
  assert.deepEqual([dogToHuman(0, s), dogToHuman(-1, s), dogToHuman(1, s), dogToHuman(2, s)], [0, 0, 15, 24])
  for (let m = 1; m <= 240; m++) assert.ok(dogToHuman(m / 12, s) >= dogToHuman((m - 1) / 12, s))
}
assert.deepEqual([dogToHuman(10, 'small'), dogToHuman(10, 'medium'), dogToHuman(10, 'large'), dogToHuman(10, 'giant')], [56, 60, 68, 80])
assert.equal(lifeStage(7, 'small').label, 'מבוגר')
assert.equal(lifeStage(6.75, 'small').label, 'בוגר')
assert.equal(lifeStage(5, 'giant').label, 'מבוגר')
assert.deepEqual([ageLabel(1, 0), ageLabel(2, 3), ageLabel(0, 6)], ['שנה', 'שנתיים ו-3 חודשים', '6 חודשים'])

/* ---- עלויות ---- */
// ברירת המחדל בתוך הטווח שבמדריך, לכל גודל חוץ מענק
for (const size of ['small', 'medium', 'large'] as const) {
  const m = calcCosts({ ...DEFAULT_INPUT, size }).monthly
  assert.ok(m >= GUIDE_MONTHLY.low && m <= GUIDE_MONTHLY.high, `${size} ${m}`)
}
// מזון בתוך הטווח שבטבלת המדריך
const FOOD_GUIDE = { small: [40, 160], medium: [65, 250], large: [130, 340] } as const
for (const [size, [lo, hi]] of Object.entries(FOOD_GUIDE)) {
  for (const f of FOODS.options) {
    const food = calcCosts({ ...DEFAULT_INPUT, size: size as 'small', food: f.id }).lines[0].monthly
    assert.ok(food >= lo && food <= hi, `${size} ${f.id} ${food}`)
  }
}
let n = 0
for (const size of SIZES.options) for (const food of FOODS.options) for (const vet of VET.options) for (const groom of GROOM.options) for (const gear of GEAR.options) {
  const input = { size: size.id, food: food.id, vet: vet.id, groom: groom.id, gear: gear.id }
  const c = calcCosts(input)
  assert.equal(c.lines.reduce((s, l) => s + l.monthly, 0), c.monthly)
  const text = compareToGuide(input, c.monthly)
  if (c.monthly > GUIDE_MONTHLY.high) assert.match(text, /, כי /, JSON.stringify(input) + c.monthly)
  n++
}
for (const y of [NaN, -3, 0, 1, 13, 500]) {
  const p = projectCosts(DEFAULT_INPUT, y, 'puppy')
  assert.equal(p.total, p.oneTime + p.yearly * p.years)
  assert.equal(p.perYear.length, p.years)
}
assert.equal(projectCosts(DEFAULT_INPUT, 1, 'have').oneTime, 0)

/* ---- טבלת המחירים ---- */
for (const p of foodPrices) {
  assert.ok(perKg(p) > 5 && perKg(p) < 60, p.product)
  assert.ok(!p.before || p.before > p.price)
  assert.match(p.url, /^https:\/\//)
}
assert.equal(isStale('2026-12-16', new Date('2027-01-20')), false)
assert.equal(isStale('2026-12-16', new Date('2027-03-01')), true)

console.log(`תקין. ${n} צירופי עלות, ${foodPrices.length} מחירים.`)
for (const s of SIZES.options) {
  const c = calcCosts({ ...DEFAULT_INPUT, size: s.id })
  console.log(s.label, c.lines.map((l) => l.monthly).join('+'), '=', c.monthly)
}
