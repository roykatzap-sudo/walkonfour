/* ════════════════════════════════════════════════════════════
   מחשבון גיל הכלב בשנות אדם, לפי גודל.
   שנה ראשונה 15, שנייה עוד 9, ומשם תוספת שנתית לפי גודל.
   הטווחים לתוספת (PetMD): קטן 4, בינוני 4-5, גדול 5-6, ענק 7-8.
   בתוך הטווחים נבחרו הערכים שקרובים ביותר לטבלה של מועדון הכלבנות האמריקאי
   (גילים 6 עד 16, סטייה של עד 3 שנות אדם). נפתחו ונבדקו 16.12.2026.
   המדריך /guides/dog-lifespan משתמש באותה פונקציה.
   ════════════════════════════════════════════════════════════ */

export const DOG_SIZES = ['small', 'medium', 'large', 'giant'] as const
export type DogSize = (typeof DOG_SIZES)[number]

export const SIZE_LABEL: Record<DogSize, string> = {
  small: 'קטן · עד 10 ק״ג',
  medium: 'בינוני · 10-25 ק״ג',
  large: 'גדול · 25-40 ק״ג',
  giant: 'ענק · מעל 40 ק״ג',
}

const PER_YEAR: Record<DogSize, number> = { small: 4, medium: 4.5, large: 5.5, giant: 7 }

/** הטבלאות שהשווינו אליהן נגמרות בגיל הזה. */
export const AGE_TABLE_MAX = 16

/** ממיר גיל כלב (בשנים, יכול להיות עשרוני) לשנות אדם, לפי גודל. */
export function dogToHuman(dogYears: number, size: DogSize): number {
  if (!(dogYears > 0)) return 0
  if (dogYears <= 1) return Math.round(dogYears * 15)
  if (dogYears <= 2) return Math.round(15 + (dogYears - 1) * 9)
  return Math.round(24 + (dogYears - 2) * PER_YEAR[size])
}

export type LifeStage = { label: string; note: string }

/** מאיזה גיל הכלב נחשב מבוגר: קטנים בערך 7, גדולים 5-6 (AVMA). לבינוני לקחנו 7. */
const SENIOR_FROM: Record<DogSize, number> = { small: 7, medium: 7, large: 6, giant: 5 }

/** שלב חיים לפי גיל הכלב והגודל שלו, ולא לפי גיל האדם. */
export function lifeStage(dogYears: number, size: DogSize): LifeStage {
  if (dogYears < 1) return { label: 'גור', note: 'זה הזמן לחיסונים, להיכרות עם אנשים וכלבים ולאילוף בסיסי.' }
  if (dogYears < 3) return { label: 'צעיר', note: 'מלא אנרגיה. עוזרים לו טיול קבוע, משחק וכללים ברורים בבית.' }
  if (dogYears < SENIOR_FROM[size]) return { label: 'בוגר', note: 'בדיקה אצל הווטרינר פעם בשנה ומעקב אחרי המשקל שומרים עליו.' }
  return { label: 'מבוגר', note: 'זה לא אומר שהוא חולה. כדאי לבקר אצל הווטרינר בקביעות, ולשים לב למשקל, לשיניים ולצליעה.' }
}

/** "שנה ו-3 חודשים" */
export function ageLabel(years: number, months: number): string {
  const y = years === 0 ? '' : years === 1 ? 'שנה' : years === 2 ? 'שנתיים' : `${years} שנים`
  const m = months === 0 ? '' : `${months} חודשים`
  if (y && m) return `${y} ו-${m}`
  return y || m || 'עוד לא נבחר'
}

export const DOG_AGE_SOURCES: { label: string; url: string }[] = [
  { label: 'PetMD: כמה שנות אדם מוסיפה כל שנה, לפי גודל', url: 'https://www.petmd.com/dog/general-health/how-old-is-my-dog-in-human-years' },
  { label: 'מועדון הכלבנות האמריקאי: הכלל של האיגוד הווטרינרי, וגיל זקנה', url: 'https://www.akc.org/expert-advice/health/how-to-calculate-dog-years-to-human-years/' },
]
