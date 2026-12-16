/* ════════════════════════════════════════════════════════════
   השוואת שקי מזון: מחיר לק"ג, ימים לשק ומחיר ליום.
   פונקציות טהורות. שום מחיר לא נשמר ולא נשלח.
   בדיקה: scripts/check-calculators.ts
   ════════════════════════════════════════════════════════════ */

export type BagInput = {
  name: string
  /** הסכום ששולם על כל השקים יחד, אחרי הנחה */
  price: string
  /** משלוח. ריק = לא ידוע */
  delivery: string
  /** משקל שק אחד בק"ג */
  weight: string
  /** מספר שקים */
  count: string
  /** גרם ליום, לא חובה */
  grams: string
}

export type BagField = 'price' | 'delivery' | 'weight' | 'count' | 'grams'

export type BagResult = {
  totalKg: number
  perKg: number
  /** null כשהמשלוח לא מולא */
  perKgDelivered: number | null
  /** ימים לשק אחד. null בלי גרם ליום */
  daysPerBag: number | null
  /** מחיר ליום, כולל משלוח אם מולא. null בלי גרם ליום */
  perDay: number | null
}

export type BagCheck = {
  errors: Partial<Record<BagField, string>>
  /** שדות חובה שעדיין ריקים */
  missing: string[]
  result: BagResult | null
}

export const EMPTY_BAG: BagInput = { name: '', price: '', delivery: '', weight: '', count: '1', grams: '' }

/**
 * מספר שהוקלד ביד. 1,299 = אלף, 12,5 = שתים-עשרה וחצי.
 * מחזיר null לשדה ריק ו-NaN לכל מה שאינו מספר פשוט.
 */
export function parseAmount(raw: string): number | null {
  const t = raw.replace(/[\s₪‎‏]/g, '')
  if (t === '') return null
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) return Number(t.replace(/,/g, ''))
  if (/^-?(\d+([.,]\d*)?|[.,]\d+)$/.test(t)) return Number(t.replace(',', '.'))
  return NaN
}

/** 1.299 יכול להיות אלף מאתיים תשעים ותשע, או שקל ושלושים. לא מנחשים, שואלים. */
const dotThousands = (raw: string) => /^\d{1,3}\.\d{3}$/.test(raw.replace(/[\s₪\u200e\u200f]/g, ''))
const ASK_DOT = (raw: string) => {
  const digits = raw.replace(/[^\d]/g, '')
  return `הנקודה לא ברורה. התכוונתם ל-${num(Number(digits), 0)}? כתבו ${Number(digits)} בלי נקודה. שקלים ואגורות? כתבו עד שתי ספרות אחרי הנקודה.`
}

const NOT_A_NUMBER = 'כתבו מספר בלבד, למשל 240 או 12.5.'

export function checkBag(b: BagInput): BagCheck {
  const errors: BagCheck['errors'] = {}
  const missing: string[] = []

  const price = parseAmount(b.price)
  if (price === null) missing.push('מחיר')
  else if (Number.isNaN(price)) errors.price = NOT_A_NUMBER
  else if (dotThousands(b.price)) errors.price = ASK_DOT(b.price)
  else if (price <= 0) errors.price = 'המחיר צריך להיות גדול מאפס.'
  else if (price > 20000) errors.price = 'המחיר גבוה מדי. בדקו שלא נוספה ספרה.'

  const delivery = parseAmount(b.delivery)
  if (delivery !== null) {
    if (Number.isNaN(delivery)) errors.delivery = NOT_A_NUMBER
    else if (dotThousands(b.delivery)) errors.delivery = ASK_DOT(b.delivery)
    else if (delivery < 0) errors.delivery = 'משלוח לא יכול להיות שלילי. אין תשלום? כתבו 0.'
    else if (delivery > 1000) errors.delivery = 'המשלוח גבוה מדי. בדקו שלא נוספה ספרה.'
  }

  // במשקל הפסיק הוא תמיד נקודה עשרונית: 11,400 הוא כמעט תמיד 11.4 ק"ג ולא אחד-עשר אלף
  const weight = parseAmount(/^\s*\d+,\d+\s*$/.test(b.weight) ? b.weight.replace(',', '.') : b.weight)
  if (weight === null) missing.push('משקל')
  else if (Number.isNaN(weight)) errors.weight = NOT_A_NUMBER
  else if (weight <= 0) errors.weight = 'המשקל צריך להיות גדול מאפס.'
  else if (weight >= 100) errors.weight = `המשקל הוא בקילו, לא בגרמים. ${weight} גרם הם ${num(weight / 1000, 3)} ק״ג.`
  else if (weight > 50) errors.weight = 'זה משקל של שק אחד? כתבו עד 50 ק״ג, ואת מספר השקים בשדה הנפרד.'

  const count = parseAmount(b.count)
  if (count === null) missing.push('מספר שקים')
  else if (!Number.isInteger(count) || count < 1 || count > 50) errors.count = 'כתבו מספר שלם בין 1 ל-50.'

  const grams = parseAmount(b.grams)
  if (grams !== null) {
    if (Number.isNaN(grams)) errors.grams = NOT_A_NUMBER
    else if (grams <= 0) errors.grams = 'כתבו כמות גדולה מאפס, או השאירו ריק.'
    else if (grams < 10) errors.grams = 'הכמות היא בגרמים ליום. 0.3 ק״ג הם 300 גרם.'
    else if (grams > 5000) errors.grams = 'הכמות גבוהה מדי. כתבו כמה גרם הכלב אוכל ביום אחד.'
  }

  if (missing.length || Object.keys(errors).length || price === null || weight === null || count === null) {
    return { errors, missing, result: null }
  }

  const totalKg = weight * count
  const paid = price + (delivery ?? 0)
  const perDay = grams === null ? null : (paid / (totalKg * 1000)) * grams
  return {
    errors,
    missing,
    result: {
      totalKg,
      perKg: price / totalKg,
      perKgDelivered: delivery === null ? null : paid / totalKg,
      daysPerBag: grams === null ? null : (weight * 1000) / grams,
      perDay,
    },
  }
}

/** מספר קצר: 20 ולא 20.00. */
export function num(n: number, digits = 2): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: digits })
}

export function bagName(b: BagInput, i: number): string {
  return b.name.trim().slice(0, 40) || `שק ${i + 1}`
}

/** האינדקסים הזולים ביותר. שוויון עד האגורה נחשב תיקו. */
function cheapest(values: number[]): number[] {
  const r = values.map((v) => Math.round(v * 100))
  const min = Math.min(...r)
  return r.flatMap((v, i) => (v === min ? [i] : []))
}

export type Verdict = {
  text: string
  /** האינדקס הזול לק"ג, או null בתיקו */
  best: number | null
}

/** משפט סיכום. null כשאין לפחות שני שקים שחושבו. */
export function verdict(bags: BagInput[], results: (BagResult | null)[]): Verdict | null {
  const ready = results.flatMap((r, i) => (r ? [{ r, i, name: bagName(bags[i], i) }] : []))
  if (ready.length < 2) return null

  const allDelivery = ready.every((x) => x.r.perKgDelivered !== null)
  const perKg = ready.map((x) => (allDelivery ? (x.r.perKgDelivered as number) : x.r.perKg))
  const kgWin = cheapest(perKg)
  const basis = allDelivery ? 'כולל משלוח' : 'בלי משלוח, כי לא בכל השקים מילאתם משלוח'
  let text =
    kgWin.length > 1
      ? `המחיר לק״ג זהה: ${kgWin.map((k) => ready[k].name).join(', ')} (${basis}).`
      : `הזול לק״ג: ${ready[kgWin[0]].name}, ${num(perKg[kgWin[0]])} ₪ (${basis}).`

  // מחיר ליום משווים רק כשכל השקים על אותו בסיס משלוח
  const comparableDay = ready.every((x) => x.r.perDay !== null) && (allDelivery || ready.every((x) => x.r.perKgDelivered === null))
  if (comparableDay) {
    const perDay = ready.map((x) => x.r.perDay as number)
    const dayWin = cheapest(perDay)
    if (dayWin.length === 1) {
      const same = kgWin.length === 1 && kgWin[0] === dayWin[0]
      text += same
        ? ` הוא גם הזול ליום: ${num(perDay[dayWin[0]])} ₪.`
        : ` אבל ליום הזול הוא ${ready[dayWin[0]].name}: ${num(perDay[dayWin[0]])} ₪, כי הכלב אוכל ממנו פחות.`
    }
  }
  return { text, best: kgWin.length === 1 ? ready[kgWin[0]].i : null }
}

/** טקסט פשוט להעתקה או לשיתוף. הקישור מתווסף בנפרד ואינו כולל מחירים. */
export function shareText(bags: BagInput[], results: (BagResult | null)[]): string {
  const lines = ['השוואת מחירי מזון לכלב:']
  results.forEach((r, i) => {
    if (!r) return
    const b = bags[i]
    const parts = [
      `${num(r.perKg)} ₪ לק״ג בלי משלוח`,
      r.perKgDelivered === null ? 'משלוח לא ידוע' : `${num(r.perKgDelivered)} ₪ לק״ג כולל משלוח`,
    ]
    if (r.daysPerBag !== null) parts.push(`שק מספיק לכ-${num(Math.floor(r.daysPerBag), 0)} ימים`)
    if (r.perDay !== null) parts.push(`${num(r.perDay)} ₪ ליום`)
    lines.push(`${bagName(b, i)}, ${num(r.totalKg)} ק״ג ב-${num(parseAmount(b.price) ?? 0)} ₪: ${parts.join(', ')}`)
  })
  const v = verdict(bags, results)
  if (v) lines.push(v.text)
  return lines.join('\n')
}
