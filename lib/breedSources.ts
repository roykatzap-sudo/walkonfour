/* ════════════════════════════════════════════════════════════
   מקורות לדפי הגזעים: רק עמודים שנפתחו ונקראו בבדיקה מדצמבר 2026.
   מקורות השוק (מודעות, בית גידול) רשומים לכל גזע ביד.
   המקורות המשותפים (אימוץ, הוצאה חודשית, ביטוח, מספרה, שיניים,
   אילוף, תוחלת חיים, חוק) נוספים רק כשהנתון שלהם מופיע בדף,
   לפי הטקסט עצמו, כדי שהרשימה לא תצביע על מקור שהדף לא משתמש בו.
   ════════════════════════════════════════════════════════════ */
import type { BreedSeo } from '@/lib/breedSeo'
import { LAW_SRC } from '@/lib/lawSpokes'
import { BREED_LIFESPAN, LIFESPAN_STUDY_URL } from '@/lib/lifespan'

export type BreedSource = { label: string; url: string }

const PF = (name: string, path: string, note = ''): BreedSource => ({
  label: `פטפיינדר: מודעות ${name} עם תעודות יוחסין${note}`,
  url: `https://www.petfinder.co.il/breed/${path}/`,
})
const AD = (name: string, code: number, note = ''): BreedSource => ({
  label: `לוח אד: ${name} למכירה, דצמבר 2026${note}`,
  url: `https://www.ad.co.il/pets?sp301=18756&sp302=${code}&sp303=18763`,
})
const GURLI = (name: string, path: string, when: string): BreedSource => ({
  label: `גור לי, בית גידול: ${name} בלי תעודות יוחסין, ${when}`,
  url: `https://gurli.co.il/${path}/`,
})
const NONE = ' (לא נמצא מחיר)'

const MARKET: Record<string, BreedSource[]> = {
  labrador: [PF('לברדור', 'לברדור-רטריבר'), AD('לברדור', 19013), GURLI('לברדור', 'labrador-retriever', 'דצמבר 2026')],
  golden: [PF('גולדן רטריבר', 'גולדן-רטריבר'), AD('גולדן רטריבר', 19180)],
  'german-shepherd': [PF('רועה גרמני', 'רועה-גרמני-קצר-שיער'), AD('רועה גרמני', 19037)],
  husky: [PF('האסקי', 'האסקי-סיבירי'), AD('האסקי', 18949)],
  pomeranian: [PF('פומרניאן', 'פומרניאן'), AD('פומרניאן', 18935)],
  canaan: [PF('כלב כנעני', 'כלב-כנעני', NONE), AD('כלב כנעני', 19098, NONE)],
  'french-bulldog': [PF('בולדוג צרפתי', 'בולדוג-צרפתי'), AD('בולדוג צרפתי', 19033)],
  poodle: [
    PF('פודל', 'פודל-בינוני-שחור-חום-לבן'),
    AD('פודל', 19001),
    GURLI('פודל ננסי', 'toy-poodle', 'עודכן בנובמבר 2026'),
    GURLI('פודל גדול', 'פודל-רויאל', 'עודכן בנובמבר 2026'),
  ],
  'border-collie': [PF('בורדר קולי', 'בורדר-קולי'), AD('בורדר קולי', 19094)],
  chihuahua: [AD("צ'יוואווה", 19015), PF("צ'יוואווה", 'ציוואווה-קצר-שיער')],
  bulldog: [PF('בולדוג', 'בולדוג', NONE)],
  beagle: [PF('ביגל', 'ביגל')],
  yorkshire: [PF('יורקשייר', 'יורקשייר-טרייר'), AD('יורקשייר', 19112), GURLI('יורקשייר', 'יורקשייר-טרייר', 'אוקטובר 2026')],
  dachshund: [AD('תחש', 19132), PF('תחש', 'דקל')],
  boxer: [PF('בוקסר', 'בוקסר'), AD('בוקסר', 19011)],
  cocker: [PF('קוקר אמריקאי', 'קוקר-ספניאל-אמריקאי'), PF('קוקר אנגלי', 'קוקר-ספניאל-אנגלי'), AD('קוקר', 19115)],
  'shih-tzu': [PF('שיצו', 'שי-טסו'), AD('שיצו', 18854), GURLI('שיצו', 'שיצו', 'דצמבר 2026')],
  maltese: [AD('מלטז', 18858), GURLI('מלטז', 'מלטז', 'נובמבר 2026'), PF('מלטז', 'מלטז')],
  doberman: [PF('דוברמן', 'דוברמן-חום')],
  'saint-bernard': [PF('סן ברנרד', 'סאן-ברנרד')],
  goldendoodle: [GURLI('גולדנדודל', 'גולדן-דודל', 'נובמבר 2026')],
  malinois: [PF('מלינואה', 'מלינואה', ', ובהן מודעות אימוץ'), AD('מלינואה', 18850)],
  vizsla: [PF('ויסלה', 'ויסלה-הונגרי-קצר-שיער')],
  'cane-corso': [PF('קאנה קורסו', 'קאנה-קורסו'), AD('קאנה קורסו', 18939)],
  corgi: [PF('קורגי פמברוק', 'וולש-קורגי-פמברוק'), PF('קורגי קרדיגן', 'וולש-קורגי-קרדיגן'), GURLI('קורגי', 'walsh-corgi', 'אוקטובר 2026')],
  'australian-shepherd': [PF('רועה אוסטרלי', 'כלב-רועים-אוסטרלי', NONE)],
}

const ADOPT: BreedSource[] = [
  { label: 'SOS חיות: סל אימוץ', url: 'https://www.sospets.co.il/adoption' },
  { label: 'אגודת צער בעלי חיים ירושלים', url: 'https://jspca.org.il/' },
]
const MONTHLY: BreedSource[] = [
  { label: 'מרפאט, סוכנות ביטוח: כמה עולה לגדל כלב, דצמבר 2026', url: 'https://marpet.co.il/magazine/cost-to-raise-dog/' },
  { label: 'אניפט: מחירי מזון יבש, דצמבר 2026', url: 'https://www.anipet.co.il/collections/מזון-יבש-כלב' },
  { label: 'אניפט: טיפול נגד פרעושים וקרציות', url: 'https://www.anipet.co.il/products/ברבקטו-כלב' },
  { label: 'דפי זהב: מחירון וטרינרים', url: 'https://www.d.co.il/priceList-14670/' },
]
const INSURANCE: BreedSource[] = [
  { label: 'כמה זה: השוואת ביטוחי חיות מחמד (בלי תאריך)', url: 'https://www.kamaze.co.il/health/compare/68/pet-insurance' },
  { label: 'פיננקה: השוואת ביטוחים, פברואר 2025', url: 'https://financa.co.il/ביטוח-חיות-מחמד/' },
]
const GROOMING: BreedSource[] = [
  { label: 'דפי זהב: מחירון מספרות כלבים', url: 'https://www.d.co.il/priceList-30490/' },
  { label: 'מספרת כלבים ברחובות: מחירון לפי גזע', url: 'https://pawgrooming.co.il/' },
]
const DENTAL: BreedSource[] = [
  { label: 'מידרג: ניקוי שיניים לכלב (בלי תאריך)', url: 'https://www.midrag.co.il/Content/Price/11035' },
]
const TRAINING: BreedSource[] = [
  { label: 'דפי זהב: מחירון אילוף כלבים', url: 'https://www.d.co.il/priceList-3520/' },
  { label: 'מידרג: מחירי אילוף כלבים (בלי תאריך)', url: 'https://www.midrag.co.il/Content/Price/6895' },
]
const STUDIES: { has: string; src: BreedSource }[] = [
  { has: '412 דוברמנים', src: { label: 'מחלת לב אצל דוברמנים באירופה, 2010 (תקציר)', url: 'https://pubmed.ncbi.nlm.nih.gov/20202106/' } },
  { has: '19-24%', src: { label: 'מחלת הדיסק אצל דאקסהונדים, 2016', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5097381/' } },
  { has: 'לפחות אבחנה אחת', src: { label: 'מחלות אצל בולדוג אנגלי: מחקר בריטי, 2022', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9199211/' } },
  { has: 'לבד עם כלב, מכל גזע', src: { label: 'שירות הבריאות של אירלנד: ילדים וכלבים', url: 'https://www2.hse.ie/babies-children/child-safety/pets/dogs/' } },
]
const LIFESPAN: BreedSource = { label: 'מחקר על תוחלת חיים של כלבים לפי גזע, 2024', url: LIFESPAN_STUDY_URL }

export function getBreedSources(slug: string, seo?: BreedSeo): BreedSource[] {
  if (!seo) return []
  const ii = seo.inIsrael
  const text = [seo.quickAnswer, ...seo.faq.map((f) => f.a), ii?.pricing, ii?.vetCost, ii?.legal, ii?.popularity]
    .filter(Boolean)
    .join(' ')
  const out: BreedSource[] = [...(MARKET[slug] ?? [])]
  if (text.includes('700-1,200') || text.includes('1,190')) out.push(...ADOPT)
  if (text.includes('הוצאות בסיס')) out.push(...MONTHLY)
  if (text.includes('60-150')) out.push(...INSURANCE)
  if (text.includes('150-310')) out.push(...GROOMING)
  if (text.includes('430-1,200')) out.push(...DENTAL)
  if (text.includes('1,200-2,500')) out.push(...TRAINING)
  if (BREED_LIFESPAN[slug] && text.includes('לפי מחקר בריטי מ-2024')) out.push(LIFESPAN)
  for (const st of STUDIES) if (text.includes(st.has)) out.push(st.src)
  if (ii?.legal) out.push(LAW_SRC.dogLaw)
  if (text.includes('אסור לייבא')) out.push(LAW_SRC.dangerRegs)
  const seen = new Set<string>()
  return out.filter((s) => (seen.has(s.url) ? false : (seen.add(s.url), true)))
}
