/* ════════════════════════════════════════════════════════════
   תוחלת חיים לפי גזע - נתון אחד לכל האתר.
   המקור: McMillan ואחרים, Scientific Reports, פברואר 2024, טבלה S3.
   המספר הוא חציון הישרדות בשנים (מחצית מהכלבים חיו יותר), מתוך
   584,734 כלבים בבריטניה. n הוא מספר הכלבים מהגזע במדגם.
   לא מערבבים כאן נתונים ממחקר אחר: Teng 2022 מודד ממוצע ולא חציון.
   ════════════════════════════════════════════════════════════ */

export const LIFESPAN_STUDY_URL = 'https://www.nature.com/articles/s41598-023-50458-w'
export const LIFESPAN_ALL_DOGS = 12.5

export type LifespanRow = { name: string; median: number; n: number }

/** המפתח הוא ה-slug של הגזע באתר. */
export const BREED_LIFESPAN: Record<string, LifespanRow> = {
  'cattle-dog': { name: `בוקר אוסטרלי`, median: 14.0, n: 117 },
  sheltie: { name: `שלטי`, median: 13.4, n: 1905 },
  westie: { name: `וסטי`, median: 13.4, n: 11932 },
  kurzhaar: { name: `קורצהאר`, median: 13.4, n: 3313 },
  collie: { name: `קולי`, median: 13.3, n: 2171 },
  weimaraner: { name: `ויימרנר`, median: 12.8, n: 2990 },
  staffy: { name: `סטאפורדשייר בול טרייר`, median: 12.0, n: 36216 },
  ridgeback: { name: `רודזיאן רידג'בק`, median: 12.0, n: 2108 },
  'boston-terrier': { name: `בוסטון טרייר`, median: 11.8, n: 1984 },
  'bull-terrier': { name: `בול טרייר`, median: 12.0, n: 4503 },
  basenji: { name: `בסנג'י`, median: 12.1, n: 92 },
  'old-english-sheepdog': { name: `רועה אנגלי עתיק`, median: 12.1, n: 1210 },
  pyrenees: { name: `כלב הרי הפירנאים`, median: 10.9, n: 260 },
  'shar-pei': { name: `שאר פיי`, median: 10.6, n: 4326 },
  bullmastiff: { name: `בולמסטיף`, median: 10.2, n: 2188 },
  minpin: { name: `פינצ'ר ננסי`, median: 13.7, n: 660 },
  vizsla: { name: `ויסלה הונגרי`, median: 13.5, n: 2965 },
  whippet: { name: `וויפט`, median: 13.4, n: 4971 },
  pekingese: { name: `פקינז`, median: 13.3, n: 695 },
  saluki: { name: `סלוקי`, median: 13.3, n: 428 },
  dalmatian: { name: `דלמטי`, median: 13.2, n: 3126 },
  samoyed: { name: `סמוייד`, median: 13.1, n: 723 },
  basset: { name: `באסט האונד`, median: 12.5, n: 2013 },
  'chow-chow': { name: `צ'או צ'או`, median: 12.1, n: 940 },
  greyhound: { name: `גרייהאונד`, median: 11.5, n: 3964 },
  akita: { name: `אקיטה`, median: 11.4, n: 3828 },
  malamute: { name: `מלמיוט אלסקי`, median: 11.3, n: 1980 },
  newfoundland: { name: `ניופאונדלנד`, median: 11.0, n: 1529 },
  'great-dane': { name: `דני ענק`, median: 10.6, n: 1986 },
  bernese: { name: `כלב הרים ברנזי`, median: 10.1, n: 1116 },
  shiba: { name: `שיבה אינו`, median: 14.6, n: 423 },
  papillon: { name: `פפיון`, median: 14.5, n: 1115 },
  poodle: { name: `פודל (כל הגדלים)`, median: 14.0, n: 6427 },
  'australian-shepherd': { name: `רועה אוסטרלי`, median: 13.7, n: 224 },
  yorkshire: { name: `יורקשייר טרייר`, median: 13.3, n: 14579 },
  cocker: { name: `קוקר ספניאל אנגלי`, median: 13.3, n: 26303 },
  'jack-russell': { name: `ג'ק ראסל טרייר`, median: 13.3, n: 19166 },
  'schnauzer-mini': { name: `שנאוצר ננסי`, median: 13.3, n: 7693 },
  golden: { name: `גולדן רטריבר`, median: 13.2, n: 11506 },
  dachshund: { name: `תחש (גודל רגיל)`, median: 13.2, n: 2305 },
  corgi: { name: `קורגי (פמברוק)`, median: 13.2, n: 643 },
  labrador: { name: `לברדור רטריבר`, median: 13.1, n: 43428 },
  'border-collie': { name: `בורדר קולי`, median: 13.1, n: 12917 },
  maltese: { name: `מלטז`, median: 13.1, n: 2021 },
  'shih-tzu': { name: `שיצו`, median: 12.8, n: 12007 },
  beagle: { name: `ביגל`, median: 12.5, n: 4678 },
  bichon: { name: `בישון פריזה`, median: 12.5, n: 5902 },
  amstaff: { name: `אמסטאף`, median: 12.5, n: 142 },
  pomeranian: { name: `פומרניאן`, median: 12.2, n: 2941 },
  malinois: { name: `מלינואה בלגי`, median: 12.0, n: 606 },
  mixed: { name: `כלב מעורב`, median: 12.0, n: 111053 },
  canaan: { name: `כלב כנעני`, median: 12.0, n: 45 },
  husky: { name: `האסקי סיבירי`, median: 11.9, n: 4453 },
  chihuahua: { name: `צ'יוואווה`, median: 11.8, n: 10788 },
  cavalier: { name: `קאבליר קינג צ'רלס`, median: 11.8, n: 13782 },
  pug: { name: `פאג`, median: 11.6, n: 10026 },
  'german-shepherd': { name: `רועה גרמני`, median: 11.3, n: 19908 },
  boxer: { name: `בוקסר`, median: 11.3, n: 11294 },
  doberman: { name: `דוברמן`, median: 11.2, n: 3531 },
  rottweiler: { name: `רוטוויילר`, median: 10.6, n: 6275 },
  'french-bulldog': { name: `בולדוג צרפתי`, median: 9.8, n: 11821 },
  bulldog: { name: `בולדוג אנגלי`, median: 9.8, n: 11065 },
  'saint-bernard': { name: `סנט ברנרד`, median: 9.3, n: 1129 },
  'cane-corso': { name: `קאנה קורסו`, median: 8.1, n: 202 },
}

export const fmtYears = (y: number) => y.toFixed(1).replace(/\.0$/, '')

/** מדגם קטן: פחות מ-700 כלבים מהגזע. */
export const isSmallSample = (r: LifespanRow) => r.n < 700

export const lifespanRows = () => Object.values(BREED_LIFESPAN).slice().sort((a, b) => b.median - a.median)

/** התשובה ל"מה תוחלת החיים של X" בעמודי הגזעים. range: ההערכה המקובלת, רק לגזע שאין עליו נתון. */
export function lifespanAnswer(slug: string, name: string, range = '', extra = ''): string {
  const r = BREED_LIFESPAN[slug]
  const tail = extra ? ` ${extra}` : ''
  if (!r) return `לא מצאנו מחקר עם נתון על ${name}. ההערכה המקובלת היא ${range} שנים, בלי מקור מדיד.${tail}`
  const sample = isSmallSample(r)
    ? `היו במחקר רק ${r.n.toLocaleString('en-US')} כלבים כאלה, ולכן המספר פחות מדויק.`
    : `הנתון מבוסס על ${r.n.toLocaleString('en-US')} כלבים.`
  return `חציון תוחלת החיים של ${name} הוא ${fmtYears(r.median)} שנים: מחצית מהכלבים חיו יותר ומחצית פחות, לפי מחקר בריטי מ-2024. ${sample} לשם השוואה, החציון של כל הכלבים במחקר היה ${fmtYears(LIFESPAN_ALL_DOGS)}.${tail}`
}
