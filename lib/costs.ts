/**
 * מחשבון עלות גידול כלב (₪ לחודש).
 *
 * הבסיס: הטווחים במדריך /guides/monthly-dog-cost ובמדריכי המחירים שהוא מפנה אליהם,
 * מחירי דצמבר 2026. כל סעיף כאן הוא אמצע של טווח כזה, או הנחה שמסומנת ככזו.
 * משנים מספר במדריך? לעדכן גם כאן, ולהריץ: npx --no-install tsc + scripts/check-calculators.ts
 */
import { calcFood } from './foodCalc'

export const COST_PRICES_DATE = 'דצמבר 2026'
/** הטווח המקובל לחודש לפי המדריך. מופיע גם בסקר ובקישורים ברחבי האתר. */
export const GUIDE_MONTHLY = { low: 330, high: 670 }

export type SizeId = 'small' | 'medium' | 'large' | 'giant'
export type FoodId = 'economy' | 'standard' | 'premium'
export type VetId = 'basic' | 'checkups' | 'insurance'
export type GroomId = 'home' | 'occasional' | 'regular'
export type GearId = 'minimal' | 'standard' | 'plus'

export type OptionId = string

export interface Option<T extends OptionId> {
  id: T
  /** תווית קצרה לכפתור */
  label: string
  /** הסבר משלים שמופיע מתחת לתווית */
  hint: string
}

export interface CostGroup<T extends OptionId> {
  /** מזהה הקטגוריה */
  key: 'size' | 'food' | 'vet' | 'groom' | 'gear'
  /** כותרת הקטגוריה */
  title: string
  /** שורת עזרה מתחת לכותרת */
  sub: string
  options: Option<T>[]
}

/** גודל הכלב. */
export const SIZES: CostGroup<SizeId> = {
  key: 'size',
  title: 'גודל הכלב',
  sub: 'הגודל משנה את כמות האוכל ואת מחיר המספרה.',
  options: [
    { id: 'small', label: 'קטן', hint: 'עד 10 ק״ג · צ׳יוואווה, שיצו, פומרניאן' },
    { id: 'medium', label: 'בינוני', hint: '10-25 ק״ג · בורדר קולי, קוקר, כלבי תערובת' },
    { id: 'large', label: 'גדול', hint: '25-40 ק״ג · לברדור, גולדן, רועה גרמני' },
    { id: 'giant', label: 'ענק', hint: 'מעל 40 ק״ג · סנט ברנרד, גרייט דיין, מאסטיף' },
  ],
}

/** משקל מייצג לכל גודל, לחישוב האוכל בלבד. הנחה שלנו, מוצגת בעמוד. */
export const TYPICAL_KG: Record<SizeId, number> = { small: 7, medium: 17, large: 32, giant: 55 }

/** מזון יבש, משק גדול. */
export const FOODS: CostGroup<FoodId> = {
  key: 'food',
  title: 'סוג המזון',
  sub: 'מזון יבש משק גדול. אצל כלב גדול זו בדרך כלל ההוצאה הגדולה ביותר.',
  options: [
    { id: 'economy', label: 'מזון בסיסי', hint: 'סביב 12 ₪ לקילו' },
    { id: 'standard', label: 'מזון במחיר ביניים', hint: 'סביב 20 ₪ לקילו' },
    { id: 'premium', label: 'מזון יקר', hint: 'סביב 27 ₪ לקילו. יקר לא אומר טוב יותר' },
  ],
}

/** מחיר לקילו מזון יבש (₪), לפי השקים שבעמוד מחירי המזון, דצמבר 2026. */
export const FOOD_PER_KG: Record<FoodId, number> = { economy: 12, standard: 20, premium: 27 }

/** גרם ליום לכלב בוגר מסורס במשקל המייצג, באותה נוסחה של מחשבון האוכל. */
export function foodGrams(size: SizeId): number {
  return calcFood(TYPICAL_KG[size], 1.6, 360, 2).gramsPerDay
}

/** וטרינר / ביטוח - הוצאה חודשית ממוצעת (פריסה שנתית). */
export const VET: CostGroup<VetId> = {
  key: 'vet',
  title: 'וטרינר וביטוח',
  sub: 'בלי מחלה או תאונה. אותו מחיר לכל גודל.',
  options: [
    { id: 'basic', label: 'הבסיס', hint: 'בדיקה שנתית, חיסונים, רישיון וטיפול נגד קרציות' },
    { id: 'checkups', label: 'בסיס ובדיקות דם', hint: 'הבסיס, ועוד בדיקות דם פעם בשנה' },
    { id: 'insurance', label: 'עם ביטוח', hint: 'הבסיס, בדיקות דם ופוליסה חודשית' },
  ],
}

/**
 * basic: אמצע של 115-160 (קרציות 80-105, בדיקה+חיסונים+רישיון לכלב מעוקר 35-55), מעוגל.
 * הבדיקה והחיסונים: מחירונים ששלושה וטרינרים מפרסמים באתר שלהם, סוכנות ביטוח אחת ואגרות עירוניות. לא מאתרי השוואת מחירים.
 * checkups: ועוד בדיקות דם 200-500 לשנה. insurance: ועוד ביטוח 60-150 לחודש.
 */
const VET_BASE: Record<VetId, number> = {
  basic: 140,
  checkups: 170,
  insurance: 270,
}

/** טיפוח - תספורת, רחצה, גזיזת ציפורניים. */
export const GROOM: CostGroup<GroomId> = {
  key: 'groom',
  title: 'טיפוח',
  sub: 'גזעים עם פרווה ארוכה זקוקים לטיפוח תכוף יותר.',
  options: [
    { id: 'home', label: 'בבית בלבד', hint: 'רחצה וסירוק עצמאיים' },
    { id: 'occasional', label: 'מדי פעם', hint: 'מספרה שלוש פעמים בשנה' },
    { id: 'regular', label: 'קבוע', hint: 'מספרה כל 6-8 שבועות' },
  ],
}

/** ביקור אחד במספרה, חבילה מלאה (₪). קטן 280-400, גדול 350-500 (שלוש מספרות שמפרסמות מחירון); בינוני וענק הם השלמה שלנו. */
const GROOM_VISIT: Record<SizeId, number> = { small: 340, medium: 380, large: 425, giant: 480 }
/** ביקורים בשנה: שלושה, או פעם ב-7 שבועות. */
const GROOM_VISITS: Record<GroomId, number> = { home: 0, occasional: 3, regular: 52 / 7 }
/** שמפו, מברשת וקוצץ ציפורניים בבית (₪ לחודש). הנחה שלנו. */
const GROOM_HOME = 20

/** אבזור - רצועות, צעצועים, מצעים, חטיפים ומתכלים. */
export const GEAR: CostGroup<GearId> = {
  key: 'gear',
  title: 'חטיפים וציוד מתכלה',
  sub: 'חטיפים, שקיות, צעצועים והחלפת ציוד שנשחק.',
  options: [
    { id: 'minimal', label: 'בסיסי', hint: 'שקיות והחלפת ציוד בלבד' },
    { id: 'standard', label: 'רגיל', hint: 'צעצועים וחטיפים מדי פעם' },
    { id: 'plus', label: 'מפנק', hint: 'חטיפים, צעצועים ואביזרים בקביעות' },
  ],
}

/** standard: בתוך 50-100 לחטיפים ופינוקים במדריך. minimal ו-plus הם הנחה שלנו. */
const GEAR_BASE: Record<GearId, number> = {
  minimal: 20,
  standard: 80,
  plus: 150,
}

export interface CalcInput {
  size: SizeId
  food: FoodId
  vet: VetId
  groom: GroomId
  gear: GearId
}

export interface CostLine {
  key: string
  label: string
  monthly: number
}

export interface CostResult {
  lines: CostLine[]
  monthly: number
  yearly: number
}

/** ברירת המחדל למחשבון - כלב בינוני, בחירות אמצע סבירות. */
export const DEFAULT_INPUT: CalcInput = {
  size: 'medium',
  food: 'standard',
  vet: 'checkups',
  groom: 'occasional',
  gear: 'standard',
}

/** עיגול לעשירייה הקרובה - מספרים נקיים ומשוערים. */
function round10(n: number): number {
  return Math.round(n / 10) * 10
}

/** מחשב פירוק עלויות חודשי ושנתי לפי הבחירות. */
export function calcCosts(input: CalcInput): CostResult {
  const food = round10(((foodGrams(input.size) * 365) / 12 / 1000) * FOOD_PER_KG[input.food])
  const vet = VET_BASE[input.vet]
  const groom = round10(GROOM_HOME + (GROOM_VISIT[input.size] * GROOM_VISITS[input.groom]) / 12)
  const gear = GEAR_BASE[input.gear]

  const lines: CostLine[] = [
    { key: 'food', label: 'מזון', monthly: food },
    { key: 'vet', label: input.vet === 'insurance' ? 'וטרינר וביטוח' : 'וטרינר ורישיון', monthly: vet },
    { key: 'groom', label: 'טיפוח', monthly: groom },
    { key: 'gear', label: 'חטיפים וציוד מתכלה', monthly: gear },
  ]
  const monthly = lines.reduce((s, l) => s + l.monthly, 0)
  return { lines, monthly, yearly: monthly * 12 }
}

/** משפט שמסביר איך התוצאה מסתדרת עם הטווח שבמדריך, כדי ששני מספרים באתר לא ייראו כסתירה. */
export function compareToGuide(input: CalcInput, monthly: number): string {
  const range = `${GUIDE_MONTHLY.low}-${GUIDE_MONTHLY.high} ₪`
  if (monthly < GUIDE_MONTHLY.low) {
    return `זה מתחת לטווח הרגיל, ${range} לחודש, כי בחרתם כמעט רק את ההוצאות שאי אפשר לוותר עליהן.`
  }
  if (monthly <= GUIDE_MONTHLY.high) return `זה בתוך הטווח הרגיל לרוב הכלבים, ${range} לחודש.`
  const why = [
    input.size === 'giant' ? 'כלב ענק אוכל יותר' : '',
    input.food === 'premium' ? 'בחרתם מזון יקר' : '',
    input.vet === 'insurance' ? 'הוספתם ביטוח' : '',
    input.groom === 'regular' ? 'הוספתם מספרה קבועה' : '',
    input.gear === 'plus' ? 'הוספתם הרבה חטיפים וציוד' : '',
  ].filter(Boolean)
  return `זה מעל הטווח הרגיל, ${range} לחודש${why.length ? `, כי ${why.join(', ')}` : ''}.`
}

/** איך הכלב מגיע הביתה. קובע את ההוצאות החד-פעמיות. */
export type StartId = 'adult' | 'puppy' | 'have'
export const START: { id: StartId; label: string; hint: string }[] = [
  { id: 'adult', label: 'כלב בוגר מאימוץ', hint: 'מגיע עם שבב וחיסונים, ואחרי עיקור או סירוס' },
  { id: 'puppy', label: 'גור', hint: 'עם סדרת חיסונים, שבב ועיקור או סירוס. בלי מחיר הקנייה' },
  { id: 'have', label: 'הכלב כבר אצלי', hint: 'בלי הוצאות התחלה' },
]

export interface OneTimeItem {
  label: string
  low: number
  high: number
  /** הסכום שנכנס לחישוב. */
  used: number
}

const FIRST_GEAR: OneTimeItem = { label: 'ציוד ראשון', low: 800, high: 2000, used: 1400 }

/** הוצאות התחלה, לפי הטווחים במדריך (דצמבר 2026). */
export const ONE_TIME: Record<StartId, OneTimeItem[]> = {
  adult: [{ label: 'סל אימוץ', low: 700, high: 1200, used: 950 }, FIRST_GEAR],
  puppy: [
    FIRST_GEAR,
    { label: 'סדרת חיסונים לגור', low: 610, high: 1060, used: 835 },
    { label: 'שבב', low: 88, high: 88, used: 88 },
    { label: 'עיקור או סירוס', low: 700, high: 2500, used: 1360 },
  ],
  have: [],
}

export interface ProjectionYear {
  year: number
  /** הוצאה שנתית (שנה 1 כוללת את העלויות החד-פעמיות). */
  annual: number
  /** הוצאה מצטברת עד וכולל השנה הזו. */
  cumulative: number
}

export interface Projection {
  /** סך ההוצאות החד-פעמיות, מעוגל. */
  oneTime: number
  oneTimeItems: OneTimeItem[]
  monthly: number
  /** הוצאה שוטפת לשנה (בלי החד-פעמי). */
  yearly: number
  years: number
  /** סך הכל לכל התקופה. */
  total: number
  perYear: ProjectionYear[]
}

/** משליך את העלות לאורך השנים, במחירי היום. ההוצאות החד-פעמיות נכנסות לשנה הראשונה. */
export function projectCosts(input: CalcInput, years: number, start: StartId = 'adult'): Projection {
  const yrs = Number.isFinite(years) ? Math.max(1, Math.min(20, Math.round(years))) : 1
  const { monthly, yearly } = calcCosts(input)
  const oneTimeItems = ONE_TIME[start]
  const oneTime = round10(oneTimeItems.reduce((sum, i) => sum + i.used, 0))

  const perYear: ProjectionYear[] = []
  let cumulative = 0
  for (let y = 1; y <= yrs; y++) {
    const annual = yearly + (y === 1 ? oneTime : 0)
    cumulative += annual
    perYear.push({ year: y, annual, cumulative })
  }
  return { oneTime, oneTimeItems, monthly, yearly, years: yrs, total: cumulative, perYear }
}

/** מקורות שמוצגים מתחת למחשבון. */
export const COST_SOURCES: { label: string; href: string }[] = [
  { label: 'כמה עולה כלב בחודש', href: '/guides/monthly-dog-cost' },
  { label: 'מחירי מזון', href: '/dog-food-prices' },
  { label: 'מחירי ביקור ובדיקות', href: '/guides/vet-visit-cost' },
  { label: 'מחירי מספרה', href: '/guides/dog-grooming-cost' },
  { label: 'מחירי ביטוח', href: '/guides/dog-insurance' },
  { label: 'מחירי חיסונים', href: '/guides/vaccinations-2026' },
  { label: 'מחירי עיקור וסירוס', href: '/guides/spay-neuter-cost' },
]

/** עיצוב מספר כשקלים עם מפריד אלפים עברי. */
export function shekel(n: number): string {
  return '₪' + Math.round(n).toLocaleString('he-IL')
}
