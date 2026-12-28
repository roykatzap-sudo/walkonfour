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

/** התאריך שבו נפתחו מקורות הגזע (תקנים, דפי גזע ומחקרים) ונבדק מולם הטקסט. */
export const BREED_CHECKED = '16.12.2026'

/* מקורות הגזע עצמו. כל קישור נפתח ונקרא בתאריך שלמעלה.
   rkc: מועדון הכלבים הבריטי (דף הגזע ותקן הגזע), fci: קובץ התקן הבין-לאומי,
   akc: מועדון הכלבים האמריקאי, studies: מחקרים ב-PubMed Central,
   heat: הדף מזכיר את מחקר מכות החום.
   גזע שאין לו כאן שורה (כלאיים, מעורב) הוא גזע בלי תקן. */
type BreedRef = { rkc?: string; fci?: string; akc?: string; ukc?: string; studies?: string[]; heat?: boolean }
const REF: Record<string, BreedRef> = {
  canaan: { rkc: 'utility/canaan-dog', fci: '273g05', akc: 'canaan-dog' },
  labrador: { rkc: 'gundog/retriever-labrador', fci: '122g08', akc: 'labrador-retriever', studies: ['PMC8280121'] },
  golden: { rkc: 'gundog/retriever-golden', fci: '111g08', akc: 'golden-retriever', studies: ['PMC5800597'], heat: true },
  'german-shepherd': { rkc: 'pastoral/german-shepherd-dog', fci: '166g01', akc: 'german-shepherd-dog', studies: ['PMC5532765'] },
  malinois: { rkc: 'pastoral/belgian-shepherd-dog-malinois', fci: '015g01', akc: 'belgian-malinois' },
  poodle: { rkc: 'utility/poodle-standard', fci: '172g09', akc: 'poodle-standard' },
  'border-collie': { rkc: 'pastoral/border-collie', fci: '297g01', akc: 'border-collie' },
  husky: { rkc: 'working/siberian-husky', fci: '270g05', akc: 'siberian-husky' },
  rottweiler: { rkc: 'working/rottweiler', fci: '147g02', akc: 'rottweiler', studies: ['PMC5698930'] },
  beagle: { rkc: 'hound/beagle', fci: '161g06', akc: 'beagle', studies: ['PMC11827713'] },
  vizsla: { rkc: 'gundog/hungarian-vizsla', fci: '057g07', akc: 'vizsla' },
  'french-bulldog': { rkc: 'utility/french-bulldog', fci: '101g09', akc: 'french-bulldog', studies: ['PMC8675495'], heat: true },
  bulldog: { rkc: 'utility/bulldog', fci: '149g02', akc: 'bulldog', studies: ['PMC9199211'], heat: true },
  chihuahua: { rkc: 'toy/chihuahua-smooth-coat', fci: '218g09', akc: 'chihuahua', studies: ['PMC7014602'] },
  pomeranian: { rkc: 'toy/pomeranian', fci: '097g05', akc: 'pomeranian' },
  yorkshire: { rkc: 'toy/yorkshire-terrier', akc: 'yorkshire-terrier', studies: ['PMC12344897'] },
  'shih-tzu': { rkc: 'utility/shih-tzu', fci: '208g09', akc: 'shih-tzu', studies: ['PMC10807147'] },
  maltese: { rkc: 'toy/maltese', fci: '065g09', akc: 'maltese' },
  cocker: { rkc: 'gundog/spaniel-cocker', fci: '005g08', akc: 'english-cocker-spaniel', studies: ['PMC10197368', 'PMC10795400'] },
  doberman: { rkc: 'working/dobermann', fci: '143g02', akc: 'doberman-pinscher' },
  boxer: { rkc: 'working/boxer', fci: '144g02', akc: 'boxer', studies: ['PMC10234096'] },
  amstaff: { fci: '286g03', akc: 'american-staffordshire-terrier' },
  dachshund: { rkc: 'hound/dachshund-smooth-haired', fci: '148g04', akc: 'dachshund' },
  'cane-corso': { fci: '343g02', akc: 'cane-corso' },
  'saint-bernard': { rkc: 'working/st-bernard', fci: '061g02', akc: 'st-bernard', heat: true },
  corgi: { rkc: 'pastoral/welsh-corgi-pembroke', fci: '039g01', akc: 'pembroke-welsh-corgi' },
  'australian-shepherd': { rkc: 'pastoral/australian-shepherd', fci: '342g01', akc: 'australian-shepherd' },
  'jack-russell': { rkc: 'terrier/jack-russell-terrier', fci: '345g03', akc: 'russell-terrier' },
  pug: { rkc: 'toy/pug', fci: '253g09', akc: 'pug', studies: ['PMC9115981'], heat: true },
  shiba: { rkc: 'utility/japanese-shiba-inu', fci: '257g05', akc: 'shiba-inu' },
  cavalier: { rkc: 'toy/cavalier-king-charles-spaniel', fci: '136g09', akc: 'cavalier-king-charles-spaniel', studies: ['PMC4579365'], heat: true },
  bichon: { rkc: 'toy/bichon-frise', fci: '215g09', akc: 'bichon-frise' },
  'schnauzer-mini': { rkc: 'utility/miniature-schnauzer', fci: '183g02', akc: 'miniature-schnauzer', studies: ['PMC6376765'] },
  minpin: { rkc: 'toy/miniature-pinscher', fci: '185g02', akc: 'miniature-pinscher' },
  'great-dane': { rkc: 'working/great-dane', fci: '235g02', akc: 'great-dane' },
  bernese: { rkc: 'working/bernese-mountain-dog', fci: '045g02', akc: 'bernese-mountain-dog' },
  newfoundland: { rkc: 'working/newfoundland', fci: '050g02', akc: 'newfoundland', heat: true },
  akita: { rkc: 'utility/japanese-akita-inu', fci: '255g05', akc: 'japanese-akitainu' },
  malamute: { rkc: 'working/alaskan-malamute', fci: '243g05', akc: 'alaskan-malamute' },
  samoyed: { rkc: 'pastoral/samoyed', fci: '212g05', akc: 'samoyed' },
  'chow-chow': { rkc: 'utility/chow-chow', fci: '205g05', akc: 'chow-chow', heat: true },
  dalmatian: { rkc: 'utility/dalmatian', fci: '153g06', akc: 'dalmatian' },
  basset: { rkc: 'hound/basset-hound', fci: '163g06', akc: 'basset-hound' },
  whippet: { rkc: 'hound/whippet', fci: '162g10', akc: 'whippet' },
  greyhound: { rkc: 'hound/greyhound', fci: '158g10', akc: 'greyhound', studies: ['PMC6547581'], heat: true },
  saluki: { rkc: 'hound/saluki', fci: '269g10', akc: 'saluki' },
  pekingese: { rkc: 'toy/pekingese', fci: '207g09', akc: 'pekingese' },
  papillon: { rkc: 'toy/papillon', fci: '077g09', akc: 'papillon' },
  'boston-terrier': { rkc: 'utility/boston-terrier', fci: '140g09', akc: 'boston-terrier' },
  staffy: { rkc: 'terrier/staffordshire-bull-terrier', fci: '076g03', akc: 'staffordshire-bull-terrier' },
  'bull-terrier': { rkc: 'terrier/bull-terrier', fci: '011g03', akc: 'bull-terrier' },
  kurzhaar: { rkc: 'gundog/german-shorthaired-pointer', fci: '119g07', akc: 'german-shorthaired-pointer' },
  weimaraner: { rkc: 'gundog/weimaraner', fci: '099g07', akc: 'weimaraner' },
  ridgeback: { rkc: 'hound/rhodesian-ridgeback', fci: '146g06', akc: 'rhodesian-ridgeback' },
  'shar-pei': { rkc: 'utility/shar-pei', fci: '309g02', akc: 'chinese-shar-pei', studies: ['PMC10720141'] },
  basenji: { rkc: 'hound/basenji', fci: '043g05', akc: 'basenji' },
  westie: { rkc: 'terrier/west-highland-white-terrier', fci: '085g03', akc: 'west-highland-white-terrier', studies: ['PMC6720841'] },
  'cattle-dog': { rkc: 'pastoral/australian-cattle-dog', fci: '287g01', akc: 'australian-cattle-dog' },
  sheltie: { rkc: 'pastoral/shetland-sheepdog', fci: '088g01', akc: 'shetland-sheepdog' },
  collie: { rkc: 'pastoral/collie-rough', fci: '156g01', akc: 'collie' },
  'old-english-sheepdog': { rkc: 'pastoral/old-english-sheepdog', akc: 'old-english-sheepdog' },
  bullmastiff: { rkc: 'working/bullmastiff', fci: '157g02', akc: 'bullmastiff' },
  pyrenees: { rkc: 'pastoral/pyrenean-mountain-dog', fci: '137g02', akc: 'great-pyrenees' },
  kangal: { rkc: 'pastoral/turkish-kangal-dog', fci: '331g02' },
  pitbull: { ukc: 'american-pit-bull-terrier' },
}

const DOODLE: BreedSource = { label: 'מחקר בריטי על בריאות של כלאיים עם פודל, 2024', url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0306350' }
const ALLERGY: BreedSource = { label: 'מחקר הולנדי על אלרגנים בפרווה של פודל ולברדודל, 2012 (תקציר)', url: 'https://pubmed.ncbi.nlm.nih.gov/22728082/' }
const REF_EXTRA: Record<string, BreedSource[]> = {
  goldendoodle: [DOODLE, ALLERGY],
  labradoodle: [DOODLE, ALLERGY, { label: 'פט-אם-די: לברדודל, גודל, תנועה וטיפוח', url: 'https://www.petmd.com/dog/breeds/labradoodle' }],
  maltipoo: [DOODLE, { label: 'פט-אם-די: מלטיפו, גודל, נביחות וחרדת נטישה', url: 'https://www.petmd.com/dog/breeds/maltipoo' }],
  poodle: [ALLERGY],
  shiba: [{ label: 'פט-אם-די: שיבה אינו, קול, חרדה ותנועה', url: 'https://www.petmd.com/dog/breeds/shiba-inu' }],
  dalmatian: [
    { label: 'חירשות אצל דלמטיים, מחקר בריטי מ-1997 (תקציר)', url: 'https://pubmed.ncbi.nlm.nih.gov/9308399/' },
    { label: 'חירשות אצל דלמטיים, מחקר שווייצרי מ-2002 (תקציר)', url: 'https://pubmed.ncbi.nlm.nih.gov/12090774/' },
    { label: 'חירשות אצל דלמטיים, מחקר אמריקאי מ-1992 (תקציר)', url: 'https://pubmed.ncbi.nlm.nih.gov/1619594/' },
    { label: 'המדריך הווטרינרי של מרק: גידולי עור ונזקי שמש', url: 'https://www.merckvetmanual.com/integumentary-system/tumors-of-the-skin-and-soft-tissues/epidermal-and-hair-follicle-tumors-in-animals' },
  ],
  bernese: [{ label: 'סיבות מוות אצל הגזע, סקר דני מ-2010 (תקציר)', url: 'https://pubmed.ncbi.nlm.nih.gov/20154310/' }, { label: 'סרקומה היסטיוציטית בגזע, מחקר מ-2009 (תקציר)', url: 'https://pubmed.ncbi.nlm.nih.gov/19531730/' }, { label: 'פט-אם-די: כלב הרים ברנזי, אופי, בריאות וטיפוח', url: 'https://www.petmd.com/dog/breeds/bernese-mountain-dog' }],
  pyrenees: [{ label: 'ויקיפדיה באנגלית: כלב הרי הפירנאים, אצבעות כפולות ופרווה', url: 'https://en.wikipedia.org/wiki/Pyrenean_Mountain_Dog' }, { label: 'פט-אם-די: כלב הרי הפירנאים, אופי, בריאות וטיפוח', url: 'https://www.petmd.com/dog/breeds/great-pyrenees' }],
  basset: [{ label: 'ויקיפדיה באנגלית: באסט האונד, חוש ריח', url: 'https://en.wikipedia.org/wiki/Basset_Hound' }, { label: 'פט-אם-די: באסט האונד, אופי, בריאות וטיפוח', url: 'https://www.petmd.com/dog/breeds/basset-hound' }],
  greyhound: [{ label: 'ויקיפדיה באנגלית: גרייהאונד, מהירות ושינה', url: 'https://en.wikipedia.org/wiki/Greyhound' }, { label: 'פט-אם-די: גרייהאונד, אופי, בריאות וטיפוח', url: 'https://www.petmd.com/dog/breeds/greyhound' }],
  pug: [{ label: 'פט-אם-די: פאג, חום, עיניים וקפלי עור', url: 'https://www.petmd.com/dog/breeds/pug' }],
  bichon: [{ label: 'פט-אם-די: בישון פריזה, טיפוח, שיניים וחברה', url: 'https://www.petmd.com/dog/breeds/bichon-frise' }],
  'schnauzer-mini': [{ label: 'פט-אם-די: שנאוצר ננסי, תזונה, מספרה ונביחות', url: 'https://www.petmd.com/dog/breeds/miniature-schnauzer' }],
  cavalier: [{ label: 'פט-אם-די: קאבליר, לב, תנועה וחברה', url: 'https://www.petmd.com/dog/breeds/cavalier-king-charles-spaniel' }],
  staffy: [{ label: 'פט-אם-די: סטאפי, חום ובדיקות גנטיות', url: 'https://www.petmd.com/dog/breeds/staffordshire-bull-terrier' }],
  malamute: [{ label: 'פט-אם-די: מלמיוט אלסקי, חום, סירוק ויצר מרדף', url: 'https://www.petmd.com/dog/breeds/alaskan-malamute' }],
  minpin: [{ label: "פט-אם-די: פינצ'ר ננסי, אופי, בריחות ובריאות", url: 'https://www.petmd.com/dog/breeds/miniature-pinscher' }],
  papillon: [{ label: 'פט-אם-די: פפיון, נביחות, טיפוח וחברה', url: 'https://www.petmd.com/dog/breeds/papillon' }],
  samoyed: [{ label: 'פט-אם-די: סמוייד, חום, פעילות וטיפוח', url: 'https://www.petmd.com/dog/breeds/samoyed' }],
  akita: [{ label: 'פט-אם-די: אקיטה, אופי, ילדים וחום', url: 'https://www.petmd.com/dog/breeds/akita' }],
  'great-dane': [{ label: 'פט-אם-די: דני ענק, היפוך קיבה ותזונה לגור', url: 'https://www.petmd.com/dog/breeds/great-dane' }],
  westie: [{ label: 'פט-אם-די: וסטי, טיפוח, נביחות וילדים', url: 'https://www.petmd.com/dog/breeds/west-highland-white-terrier' }],
  newfoundland: [{ label: 'מחקר נורווגי על גורים גדולים, מדרגות ודיספלזיה, 2012 (תקציר)', url: 'https://pubmed.ncbi.nlm.nih.gov/22620698/' }],
  whippet: [{ label: 'ויקיפדיה באנגלית: וויפט, מהירות וקור', url: 'https://en.wikipedia.org/wiki/Whippet' }],
  'chow-chow': [{ label: 'מועדון הכלבים האמריקאי: עובדות על צ\'או צ\'או', url: 'https://www.akc.org/expert-advice/lifestyle/chow-chow-facts/' }],
}

/** מקורות למידות, לאופי, לתנועה, לטיפוח ולבריאות של הגזע. */
export function getBreedRefs(slug: string): BreedSource[] {
  const r = REF[slug]
  const out: BreedSource[] = []
  if (r?.rkc) {
    out.push({ label: 'מועדון הכלבים הבריטי: דף הגזע', url: `https://www.royalkennelclub.com/search/breeds-a-to-z/breeds/${r.rkc}/` })
    out.push({ label: 'מועדון הכלבים הבריטי: תקן הגזע', url: `https://www.royalkennelclub.com/breed-standards/${r.rkc}/` })
  }
  if (r?.fci) out.push({ label: 'האיגוד הקינולוגי הבין-לאומי: תקן הגזע (קובץ)', url: `https://www.fci.be/Nomenclature/Standards/${r.fci}-en.pdf` })
  if (r?.akc) out.push({ label: 'מועדון הכלבים האמריקאי: דף הגזע', url: `https://www.akc.org/dog-breeds/${r.akc}/` })
  if (r?.ukc) out.push({ label: 'מועדון הכלבים המאוחד בארצות הברית: תקן הגזע', url: `https://www.ukcdogs.com/${r.ukc}` })
  for (const id of r?.studies ?? [])
    out.push({ label: slug === 'golden' ? 'מחקר על סיבות מוות אצל גולדן רטריבר' : `מחקר בריטי על בריאות הגזע${(r?.studies?.length ?? 0) > 1 ? ` (${id === r?.studies?.[0] ? 'כללי' : 'אוזניים ועיניים'})` : ''}`, url: `https://pmc.ncbi.nlm.nih.gov/articles/${id}/` })
  if (r?.heat) out.push({ label: 'מחקר בריטי על מכות חום אצל כלבים, 2020', url: 'https://www.nature.com/articles/s41598-020-66015-8' })
  out.push(...(REF_EXTRA[slug] ?? []))
  if (BREED_LIFESPAN[slug]) out.push(LIFESPAN)
  return out
}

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

export const MARKET: Record<string, BreedSource[]> = {
  maltipoo: [GURLI('מלטיפו', 'מלטיפו', 'דצמבר 2026')],
  samoyed: [PF('סמוייד', 'סמויד')],
  akita: [PF('אקיטה', 'אקיטה')],
  pug: [PF('פאג', 'פאג')],
  bichon: [PF('בישון פריזה', 'בישון-פריזה')],
  minpin: [PF("פינצ'ר ננסי", 'פינצר-ננסי')],
  'jack-russell': [PF("ג'ק ראסל", 'גק-ראסל-טרייר')],
  'chow-chow': [PF("צ'או צ'או", 'צאו-צאו'), AD("צ'או צ'או", 23972)],
  newfoundland: [PF('ניופאונדלנד', 'ניופאונדלנד')],
  whippet: [PF('וויפט', 'וויפט')],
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
  { label: 'אניפט: טיפול נגד פרעושים וקרציות', url: 'https://www.anipet.co.il/collections/תכשירי-הדברה-לכלב' },
  { label: 'ד"ר גלעד פקטור, וטרינר בהרצליה: מחירון המרפאה', url: 'https://faktorvet.co.il/services/%D7%9E%D7%97%D7%99%D7%A8%D7%95%D7%9F/' },
  { label: 'ד"ר אבישי גרינגרד, ביקורי בית בשרון: מחירון', url: 'https://www.lifepoints.co.il/post/veterinary-acupuncture-prices-home-visits-herzliya' },
]
const INSURANCE: BreedSource[] = [
  { label: 'כמה זה: השוואת ביטוחי חיות מחמד (בלי תאריך)', url: 'https://www.kamaze.co.il/health/compare/68/pet-insurance' },
  { label: 'פיננקה: השוואת ביטוחים, פברואר 2025', url: 'https://financa.co.il/ביטוח-חיות-מחמד/' },
]
const GROOMING: BreedSource[] = [
  { label: 'כלבטוש, תל אביב: מחירון', url: 'https://klavtush.com/מחירון-תספורות/' },
  { label: 'מספרת כלבים ברחובות: מחירון לפי גזע', url: 'https://pawgrooming.co.il/' },
]
const DENTAL: BreedSource[] = [
  { label: 'ד"ר גלעד פקטור, וטרינר בהרצליה: מחירון המרפאה', url: 'https://faktorvet.co.il/services/%D7%9E%D7%97%D7%99%D7%A8%D7%95%D7%9F/' },
  { label: 'מרפאט, סוכנות ביטוח: כמה עולה לגדל כלב, דצמבר 2026', url: 'https://marpet.co.il/magazine/cost-to-raise-dog/' },
]
const TRAINING: BreedSource[] = [
  { label: 'כל כלב: מחירון, ספטמבר 2026', url: 'https://all-dog.co.il/services/pricing' },
  { label: 'דוג האוס: מחירון', url: 'https://www.doghouse.co.il/pricing/' },
]
const STUDIES: { has: string; src: BreedSource }[] = [
  { has: '412 דוברמנים', src: { label: 'מחלת לב אצל דוברמנים באירופה, 2010 (תקציר)', url: 'https://pubmed.ncbi.nlm.nih.gov/20202106/' } },
  { has: '19-24%', src: { label: 'מחלת הדיסק אצל דאקסהונדים, 2016', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5097381/' } },
  { has: 'לפחות אבחנה אחת', src: { label: 'מחלות אצל בולדוג אנגלי: מחקר בריטי, 2022', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9199211/' } },
  { has: 'לבד עם כלב, מכל גזע', src: { label: 'שירות הבריאות של אירלנד: ילדים וכלבים', url: 'https://www2.hse.ie/babies-children/child-safety/pets/dogs/' } },
]
const LIFESPAN: BreedSource = { label: 'מחקר על תוחלת חיים של כלבים לפי גזע, 2024', url: LIFESPAN_STUDY_URL }

/** הגזעים שברשימת החוק: דף הגזע מסביר את החובות, ולכן גם החוק והתקנות מופיעים במקורות. */
export const RESTRICTED_BREEDS = new Set(['amstaff', 'rottweiler', 'staffy', 'bull-terrier', 'pitbull'])

export function getBreedSources(slug: string, seo?: BreedSeo): BreedSource[] {
  if (!seo) return RESTRICTED_BREEDS.has(slug) ? [LAW_SRC.dogLaw, LAW_SRC.dangerRegs] : []
  const ii = seo.inIsrael
  const text = [seo.quickAnswer, ...seo.faq.map((f) => f.a), ii?.pricing, ii?.vetCost, ii?.legal, ii?.popularity]
    .filter(Boolean)
    .join(' ')
  const out: BreedSource[] = [...(MARKET[slug] ?? [])]
  if (text.includes('700-1,200') || text.includes('1,190')) out.push(...ADOPT)
  if (text.includes('הוצאות בסיס')) out.push(...MONTHLY)
  if (text.includes('60-150')) out.push(...INSURANCE)
  if (text.includes('280-400')) out.push(...GROOMING)
  if (text.includes('ניקוי אבנית')) out.push(...DENTAL)
  if (text.includes('1,800-2,500')) out.push(...TRAINING)
  for (const st of STUDIES) if (text.includes(st.has)) out.push(st.src)
  if (ii?.legal) out.push(LAW_SRC.dogLaw)
  if (text.includes('אסור לייבא')) out.push(LAW_SRC.dangerRegs)
  if (RESTRICTED_BREEDS.has(slug)) out.push(LAW_SRC.dogLaw, LAW_SRC.dangerRegs)
  const seen = new Set<string>()
  return out.filter((s) => (seen.has(s.url) ? false : (seen.add(s.url), true)))
}
