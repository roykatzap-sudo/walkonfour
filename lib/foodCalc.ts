/* ════════════════════════════════════════════════════════════
   מחשבון מנת מזון יומית לכלב.
     אנרגיה במנוחה = 70 × (משקל בק"ג)^0.75
     אנרגיה יומית  = אנרגיה במנוחה × מקדם לפי שלב חיים
     גרם ליום      = אנרגיה יומית ÷ קק"ל לגרם מזון
   הנוסחה והטווחים: הנחיות התזונה של איגוד בתי החולים לחיות בארה"ב (2021), תיבה 1.
   נפתח ונבדק 16.12.2026. אומדן בלבד: הדרישה של כלב מסוים יכולה לסטות עד 50%.
   ════════════════════════════════════════════════════════════ */

export type FeedMode = {
  id: string
  label: string
  /** המקדם שבו משתמשים לתוצאה */
  factor: number
  /** הטווח שבהנחיות. כשאין טווח, שני המספרים זהים. */
  low: number
  high: number
  note: string
}

export const FEED_MODES: FeedMode[] = [
  { id: 'puppy-young', label: 'גור עד 4 חודשים', factor: 3.0, low: 3.0, high: 3.0, note: 'גור גדל מהר, ולכן שוקלים אותו ומחשבים מחדש לעיתים קרובות. את הכמות כדאי לקבוע עם הווטרינר.' },
  { id: 'puppy', label: 'גור מגיל 4 חודשים', factor: 2.0, low: 2.0, high: 2.0, note: 'גור עדיין גדל, ולכן שוקלים אותו ומחשבים מחדש לעיתים קרובות. את הכמות כדאי לקבוע עם הווטרינר.' },
  { id: 'adult', label: 'בוגר, אחרי עיקור או סירוס', factor: 1.6, low: 1.4, high: 1.6, note: 'זה המצב הנפוץ. אחרי עיקור או סירוס כלב צריך פחות אנרגיה. אם הוא עולה במשקל, יורדים לקצה הנמוך של הטווח.' },
  { id: 'intact', label: 'בוגר, בלי עיקור או סירוס', factor: 1.8, low: 1.6, high: 1.8, note: 'צריך מעט יותר אנרגיה מכלב אחרי עיקור או סירוס באותו משקל.' },
  { id: 'active', label: 'כלב עבודה או ספורט', factor: 2.2, low: 2.0, high: 5.0, note: 'הטווח כאן רחב מאוד ותלוי בשעות העבודה. זה לא מתאים לכלב שיוצא לטיולים רגילים.' },
  { id: 'senior', label: 'מבוגר', factor: 1.4, low: 1.4, high: 1.6, note: 'בהנחיות אין מקדם נפרד לכלב מבוגר. לקחנו את הקצה הנמוך של כלב בוגר.' },
  { id: 'inactive', label: 'לא פעיל או נוטה להשמין', factor: 1.2, low: 1.0, high: 1.2, note: 'זה חישוב לשמירה על המשקל ולא דיאטה. ירידה במשקל מתכננים עם הווטרינר, לפי המשקל הרצוי.' },
]

export const FOOD_WEIGHT = { min: 1, max: 90, step: 0.5 }
/** קק"ל ל-100 גרם: ממזון רטוב ועד מזון יבש עשיר. */
export const KCAL_RANGE = { min: 50, max: 600, fallback: 360 }

export type FoodResult = {
  rer: number
  dailyKcal: number
  gramsPerDay: number
  meals: number
  gramsPerMeal: number
}

/** מחשב מנה יומית. weightKg = משקל, factor = מקדם, kcalPer100g = צפיפות אנרגיה. */
export function calcFood(weightKg: number, factor: number, kcalPer100g: number, meals: number): FoodResult {
  const safeW = Number.isFinite(weightKg) ? Math.max(0.5, weightKg) : 0.5
  const rer = 70 * Math.pow(safeW, 0.75)
  const dailyKcal = rer * factor
  const density = Math.max(KCAL_RANGE.min, kcalPer100g || KCAL_RANGE.fallback) / 100 // קק״ל לגרם
  const gramsPerDay = dailyKcal / density
  const m = Math.max(1, Math.round(meals) || 1)
  return {
    rer: Math.round(rer),
    dailyKcal: Math.round(dailyKcal),
    gramsPerDay: Math.round(gramsPerDay),
    meals: m,
    gramsPerMeal: Math.round(gramsPerDay / m),
  }
}

export type KcalCheck = { ok: boolean; value: number; message: string }

/** בודק את האנרגיה שהוקלדה. כשהיא לא תקינה מחשבים לפי ברירת המחדל ואומרים את זה. */
export function checkKcal(raw: string): KcalCheck {
  const { min, max, fallback } = KCAL_RANGE
  const t = raw.trim()
  const n = Number(t)
  if (t !== '' && n >= min && n <= max) {
    return { ok: true, value: n, message: `מופיע על השק או באתר היצרן. אם לא מצאתם, השאירו ${fallback}. זו הנחה שלנו למזון יבש.` }
  }
  if (t === '') return { ok: false, value: fallback, message: `השדה ריק. בינתיים חישבנו לפי ${fallback}.` }
  if (n >= 800 && n <= 6000) {
    return { ok: false, value: fallback, message: `נראה שזה המספר לק״ג. ל-100 גרם כתבו ${Math.round(n / 10)}. בינתיים חישבנו לפי ${fallback}.` }
  }
  return { ok: false, value: fallback, message: `כתבו מספר בין ${min} ל-${max}. בינתיים חישבנו לפי ${fallback}.` }
}

export const FOOD_CALC_SOURCES: { label: string; url: string }[] = [
  { label: 'איגוד בתי החולים לחיות בארה״ב: הנוסחה והמקדמים, 2021', url: 'https://www.aaha.org/wp-content/uploads/globalassets/02-guidelines/2021-nutrition-and-weight-management/resourcepdfs/nutritiongl_box1.pdf' },
  { label: 'אוניברסיטת אוהיו: למה זה רק אומדן', url: 'https://vmc.vet.osu.edu/companion/our-services/nutrition-support-service/basic-calorie-calculator' },
  { label: 'מדריך מרק לווטרינרים: דרישות אנרגיה', url: 'https://www.merckvetmanual.com/management-and-nutrition/nutrition-small-animals/nutritional-requirements-of-small-animals' },
]
