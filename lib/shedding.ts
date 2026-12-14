/* ════════════════════════════════════════════════════════════
   גזעים שכמעט לא משירים שיער - מקור אחד לכל האתר.
   המקור: עמודי הגזעים של The Royal Kennel Club (בריטניה), שדה "Sheds".
   נקראו כל 230 העמודים ב-14.12.2026: ב-190 כתוב Yes וב-40 כתוב No.
   "גדלים" של פודל ושולו רשומים שם כגזעים נפרדים, וכך הם נספרים כאן.
   slug: רק לגזע שיש לו עמוד אצלנו.
   ════════════════════════════════════════════════════════════ */

export const SHEDDING_SOURCE_URL = 'https://www.royalkennelclub.com/search/breeds-a-to-z/'
export const SHEDDING_TOTAL = 230

export type SheddingSize = 'small' | 'medium' | 'large'
type Groom = 'daily' | 'often' | 'weekly'

export type LowSheddingBreed = { name: string; en: string; size: SheddingSize; groom: Groom; coat: 'קצרה' | 'בינונית' | 'ארוכה'; slug?: string }

const GROOM_LABEL: Record<Groom, string> = { daily: 'כל יום', often: 'יותר מפעם בשבוע', weekly: 'פעם בשבוע' }

/** small = Small ו-Small-Medium במקור; large = Large ו-Medium-Large. */
export const LOW_SHEDDING_BREEDS: LowSheddingBreed[] = [
  { name: 'פודל טוי', en: 'Poodle (Toy)', size: 'small', groom: 'daily', coat: 'בינונית', slug: 'poodle' },
  { name: 'פודל ננסי (מיניאטורי)', en: 'Poodle (Miniature)', size: 'small', groom: 'daily', coat: 'בינונית', slug: 'poodle' },
  { name: 'מלטז', en: 'Maltese', size: 'small', groom: 'daily', coat: 'ארוכה', slug: 'maltese' },
  { name: 'שיצו', en: 'Shih Tzu', size: 'small', groom: 'daily', coat: 'ארוכה', slug: 'shih-tzu' },
  { name: 'יורקשייר טרייר', en: 'Yorkshire Terrier', size: 'small', groom: 'daily', coat: 'ארוכה', slug: 'yorkshire' },
  { name: 'בישון פריזה', en: 'Bichon Frise', size: 'small', groom: 'daily', coat: 'בינונית', slug: 'bichon' },
  { name: 'שנאוצר ננסי', en: 'Miniature Schnauzer', size: 'small', groom: 'often', coat: 'בינונית', slug: 'schnauzer-mini' },
  { name: 'האוואנז', en: 'Havanese', size: 'small', groom: 'daily', coat: 'ארוכה' },
  { name: 'לאסה אפסו', en: 'Lhasa Apso', size: 'small', groom: 'daily', coat: 'ארוכה' },
  { name: 'קוטון דה טולאר', en: 'Coton De Tulear', size: 'small', groom: 'daily', coat: 'ארוכה' },
  { name: 'בולונז', en: 'Bolognese', size: 'small', groom: 'daily', coat: 'ארוכה' },
  { name: 'לגוטו רומניולו', en: 'Lagotto Romagnolo', size: 'small', groom: 'often', coat: 'בינונית' },
  { name: 'גרייהאונד איטלקי', en: 'Italian Greyhound', size: 'small', groom: 'weekly', coat: 'קצרה' },
  { name: 'בדלינגטון טרייר', en: 'Bedlington Terrier', size: 'small', groom: 'weekly', coat: 'בינונית' },
  { name: 'לייקלנד טרייר', en: 'Lakeland Terrier', size: 'small', groom: 'often', coat: 'קצרה' },
  { name: 'סיליהאם טרייר', en: 'Sealyham Terrier', size: 'small', groom: 'daily', coat: 'ארוכה' },
  { name: 'דנדי דינמונט טרייר', en: 'Dandie Dinmont Terrier', size: 'small', groom: 'often', coat: 'בינונית' },
  { name: 'גלן אוף אימאל טרייר', en: 'Glen Of Imaal Terrier', size: 'small', groom: 'often', coat: 'בינונית' },
  { name: 'פומי', en: 'Hungarian Pumi', size: 'small', groom: 'weekly', coat: 'בינונית' },
  { name: 'שולו (קירח מקסיקני), קטן', en: 'Xoloitzcuintle (Miniature)', size: 'small', groom: 'weekly', coat: 'קצרה' },
  { name: 'שולו (קירח מקסיקני), בינוני', en: 'Xoloitzcuintle (Intermediate)', size: 'small', groom: 'weekly', coat: 'קצרה' },

  { name: 'פודל סטנדרטי', en: 'Poodle (Standard)', size: 'medium', groom: 'daily', coat: 'בינונית', slug: 'poodle' },
  { name: 'כלב מים פורטוגזי', en: 'Portuguese Water Dog', size: 'medium', groom: 'daily', coat: 'בינונית' },
  { name: 'כלב מים ספרדי', en: 'Spanish Water Dog', size: 'medium', groom: 'often', coat: 'בינונית' },
  { name: 'ספנייל מים אירי', en: 'Irish Water Spaniel', size: 'medium', groom: 'often', coat: 'בינונית' },
  { name: 'ספנייל מים אמריקאי', en: 'American Water Spaniel', size: 'medium', groom: 'weekly', coat: 'בינונית' },
  { name: 'וויטן טרייר', en: 'Soft Coated Wheaten Terrier', size: 'medium', groom: 'daily', coat: 'בינונית' },
  { name: 'קרי בלו טרייר', en: 'Kerry Blue Terrier', size: 'medium', groom: 'weekly', coat: 'בינונית' },
  { name: 'טיבטן טרייר', en: 'Tibetan Terrier', size: 'medium', groom: 'daily', coat: 'ארוכה' },
  { name: 'פולי', en: 'Hungarian Puli', size: 'medium', groom: 'often', coat: 'ארוכה' },
  { name: 'כלב רועים קטלוני', en: 'Catalan Sheepdog', size: 'medium', groom: 'weekly', coat: 'בינונית' },

  { name: 'איירדייל טרייר', en: 'Airedale Terrier', size: 'large', groom: 'daily', coat: 'בינונית' },
  { name: 'שנאוצר ענק', en: 'Giant Schnauzer', size: 'large', groom: 'daily', coat: 'בינונית' },
  { name: 'טרייר רוסי שחור', en: 'Russian Black Terrier', size: 'large', groom: 'daily', coat: 'בינונית' },
  { name: 'בובייה דה פלנדר', en: 'Bouvier Des Flandres', size: 'large', groom: 'daily', coat: 'בינונית' },
  { name: 'קומונדור', en: 'Komondor', size: 'large', groom: 'often', coat: 'ארוכה' },
  { name: 'ברבה', en: 'Barbet', size: 'large', groom: 'often', coat: 'בינונית' },
  { name: 'אזוואק', en: 'Azawakh', size: 'large', groom: 'weekly', coat: 'קצרה' },
  { name: 'מצביע סלובקי מחוספס', en: 'Slovakian Rough Haired Pointer', size: 'large', groom: 'weekly', coat: 'בינונית' },
  { name: 'שולו (קירח מקסיקני), גדול', en: 'Xoloitzcuintle (Standard)', size: 'large', groom: 'weekly', coat: 'קצרה' },
]

/** ה-slug-ים של הגזעים באתר שרשומים במקור כלא משירים. */
export const LOW_SHEDDING_SLUGS: readonly string[] = Array.from(new Set(LOW_SHEDDING_BREEDS.map((b) => b.slug).filter((s): s is string => !!s)))

export const lowSheddingRows = (size: SheddingSize): string[][] =>
  LOW_SHEDDING_BREEDS.filter((b) => b.size === size).map((b) => [b.name, b.coat, GROOM_LABEL[b.groom]])
