/* ════════════════════════════════════════════════════════════
   העמודים ברוסית (/ru). הקהל: דוברי רוסית בישראל.
   כלל: אין כאן עובדה חדשה בלי מקור. חוק, מחירים ובריאות נלקחים
   מהעמודים בעברית (lib/lawsContent.ts, lib/priceList.ts, המדריכים),
   והבאת כלב לישראל מהעמוד הרשמי של משרד החקלאות שנקרא ב-26.12.2026.
   כשמשנים סכום בעברית, מעדכנים גם כאן: scripts/check-ru.mjs בודק.
   בלי קו מפריד ארוך, גם ברוסית.
   ════════════════════════════════════════════════════════════ */

import { getGuide } from './guides'
import { LAW_SRC, ws } from './lawSpokes'

export const RU_UPDATED = '2026-12-26'
export const RU_UPDATED_TEXT = '26 декабря 2026 года'

export type RuNavItem = { href: string; label: string; text: string }

export const RU_NAV: RuNavItem[] = [
  { href: '/ru', label: 'Собака в Израиле', text: 'Лицензия, прививки, поводок, штрафы, цены и слова для ветеринара.' },
  { href: '/ru/shchenok', label: 'Купить щенка', text: 'Цены на 25 пород, чихуахуа и французский бульдог, признаки обмана.' },
  { href: '/ru/vvoz', label: 'Ввезти собаку', text: 'Чип, прививка, анализ на антитела и разрешение: что и в каком порядке.' },
  { href: '/ru/ploshchadki', label: 'Площадки для собак', text: 'Список по городам, карта, правила поводка и слова на табличках.' },
  { href: '/ru/eda', label: 'Что можно есть', text: '82 продукта: что можно, что лучше не давать и что опасно.' },
]

/** מספרים בכתיב רוסי: 12,000 הופך ל-12 000, עם רווח שלא נשבר. */
export const ruNum = (s: string) => s.replace(/(\d),(?=\d{3})/g, '$1\u00a0')

const BREEDS_RU: Record<string, string> = {
  'אקיטה': 'Акита', 'ביגל': 'Бигль', 'בולדוג צרפתי': 'Французский бульдог', 'בורדר קולי': 'Бордер-колли',
  'בישון פריזה': 'Бишон фризе', 'גולדן רטריבר': 'Золотистый ретривер', 'דוברמן': 'Доберман', 'האסקי סיבירי': 'Сибирский хаски',
  'ויסלה': 'Венгерская выжла', 'יורקשייר': 'Йоркширский терьер', 'לברדור': 'Лабрадор', 'מלטז': 'Мальтийская болонка (мальтезе)',
  'ניופאונדלנד': 'Ньюфаундленд', 'סמוייד': 'Самоед', 'פאג': 'Мопс', 'פודל': 'Пудель', 'פומרניאן': 'Померанский шпиц',
  "צ'או צ'או": 'Чау-чау', "צ'יוואווה": 'Чихуахуа', 'קאנה קורסו': 'Кане-корсо', 'קוקר ספניאל': 'Кокер-спаниель',
  'קורגי': 'Корги', 'רועה גרמני': 'Немецкая овчарка', 'שיצו': 'Ши-тцу', 'תחש': 'Такса',
}

const CELL: [RegExp, string][] = [
  [/מודעה אחת מ-(\d{4})/g, 'одно объявление, $1'],
  [/מודעה אחת/g, 'одно объявление'],
  [/מעט מדי מודעות/g, 'слишком мало объявлений'],
  [/לא מצאנו/g, 'не нашли'],
  [/בית גידול אחד/g, 'один питомник'],
  [/, ועד /g, ', до '],
]

/** טבלת המחירים מגיעה מהמדריך בעברית, כדי שיהיה מקור אחד. נשארה מילה בעברית? ה-build נעצר. */
export const RU_PUPPY_PRICES: string[][] = (getGuide('puppy-prices')?.table?.rows ?? [])
  .map((row) => {
    const name = BREEDS_RU[row[0]!]
    if (!name) throw new Error(`lib/ruPages.ts: אין תרגום לגזע ${row[0]}`)
    const cells = row.slice(1).map((c) => ruNum(CELL.reduce((s, [re, to]) => s.replace(re, to), c)))
    const left = cells.find((c) => /[\u0590-\u05ff]/.test(c))
    if (left) throw new Error(`lib/ruPages.ts: נשארה עברית בטבלת המחירים: ${left}`)
    return [name, ...cells]
  })
  .sort((a, b) => a[0]!.localeCompare(b[0]!, 'ru'))

export const RU_SRC = {
  dogLaw: { label: 'Закон о надзоре за собаками, 2002 (Викитека, иврит)', url: LAW_SRC.dogLaw.url },
  dogRegs: { label: 'Правила надзора за собаками, 2005 (Викитека, иврит)', url: LAW_SRC.dogRegs.url },
  dangerRegs: { label: 'Правила о ввозе и содержании опасных собак, 2004 (Викитека, иврит)', url: LAW_SRC.dangerRegs.url },
  fines: { label: 'Правила об административных штрафах: бешенство и собаки, 2007 (Викитека, иврит)', url: LAW_SRC.dogFines.url },
  vaccine: { label: 'Правила о прививке от бешенства, 2005 (Викитека, иврит)', url: LAW_SRC.vaccine.url },
  rabies: { label: 'Указ о бешенстве, 1934 (Викитека, иврит)', url: LAW_SRC.rabies.url },
  poopTlv: { label: 'Time Out: штраф за неубранное за собакой в Тель-Авиве, 2017 (иврит)', url: LAW_SRC.timeout.url },
  osm: { label: 'OpenStreetMap: открытая карта, один из источников списка (другой источник: сайты муниципалитетов)', url: 'https://www.openstreetmap.org/copyright' },
  torts: { label: 'Указ о гражданских правонарушениях, статьи 41а-41в (Викитека, иврит)', url: LAW_SRC.torts.url },
  welfare: { label: 'Правила защиты животных: содержание, 2009, пункты 1, 14 и 15 (Викитека, иврит)', url: LAW_SRC.welfareRegs.url },
  traffic: { label: 'Правила дорожного движения, пункт 462 (Викитека, иврит)', url: ws('תקנות התעבורה') },
  bite: { label: 'Минздрав Израиля: консультация и прививка от бешенства после укуса (по-русски)', url: 'https://www.gov.il/ru/service/treatment_after_animal_bite' },
  import: { label: 'Министерство сельского хозяйства Израиля: ввоз собак и кошек (по-английски)', url: 'https://www.gov.il/en/service/import_pets_cats_dogs' },
  memo2022: { label: 'Памятка о послаблениях для Украины и России, март 2022, срок действия истёк (по-русски, PDF)', url: 'https://old.fsvps.gov.ru/fsvps-docs/ru/importExport/israel/files/Pet_Entry_Mitigation.pdf' },
  euReturn: { label: 'Еврокомиссия: возвращение с домашним животным из страны вне ЕС (по-английски)', url: 'https://food.ec.europa.eu/animals/movement-pets/eu-legislation/non-commercial-movement-non-eu-countries_en' },
  euList: { label: 'Еврокомиссия: страны, для которых анализ на антитела не нужен (по-английски)', url: 'https://food.ec.europa.eu/animals/movement-pets/eu-legislation/listing-territories-and-non-eu-countries_en' },
  importForms: { label: 'Министерство сельского хозяйства Израиля: бланки для ввоза (иврит)', url: 'https://www.gov.il/he/pages/moag-pro-061' },
  heat: { label: 'PDSA: тепловой удар у собак (по-английски)', url: 'https://www.pdsa.org.uk/pet-help-and-advice/pet-health-hub/conditions/heatstroke-in-dogs' },
  heatIl: { label: 'Bruchim и др., 2006: 54 собаки с тепловым ударом в Израиле (по-английски)', url: 'https://pubmed.ncbi.nlm.nih.gov/16496921/' },
  snake: { label: 'Еврейский университет: 327 собак, укушенных палестинской гадюкой, 2004 (по-английски)', url: 'https://cris.huji.ac.il/en/publications/vipera-palaestinae-envenomation-in-327-dogs-a-retrospective-cohor/' },
  snakeAkc: { label: 'AKC: что делать, если собаку укусила змея (по-английски)', url: 'https://www.akc.org/expert-advice/health/what-to-do-dog-bitten-by-snake/' },
  caterpillar: { label: 'Ветеринарная больница Рош-ха-Аин: сосновый походный шелкопряд (иврит)', url: 'https://www.vetcenter.co.il/tavay/' },
  bloat: { label: 'PDSA: заворот желудка (по-английски)', url: 'https://www.pdsa.org.uk/pet-help-and-advice/pet-health-hub/conditions/gdv-gastric-dilatation-volvulus-in-dogs' },
  xylitol: { label: 'FDA: ксилит опасен для собак (по-английски)', url: 'https://www.fda.gov/consumers/consumer-updates/paws-xylitol-its-dangerous-dogs' },
  chocolate: { label: 'Merck Veterinary Manual: отравление шоколадом (по-английски)', url: 'https://www.merckvetmanual.com/toxicology/food-hazards/chocolate-toxicosis-in-animals' },
  ratPoison: { label: 'PDSA: отравление крысиным ядом (по-английски)', url: 'https://www.pdsa.org.uk/pet-help-and-advice/pet-health-hub/conditions/rat-poisoning-in-dogs' },
  petfinder: { label: 'Petfinder.co.il: объявления о щенках с родословной (иврит)', url: 'https://www.petfinder.co.il/breed/' },
  ad: { label: 'Доска объявлений ad.co.il: собаки, декабрь 2026 (иврит)', url: 'https://www.ad.co.il/pets?sp301=18756' },
  scamEset: { label: 'ESET Израиль: мошенничество с отдачей щенков (иврит)', url: 'https://www.eset.com/il/blog/home/scams/dog-adoption-scam/' },
  scamAkc: { label: 'AKC: как распознать мошенника (по-английски)', url: 'https://www.akc.org/expert-advice/puppy-information/spot-puppy-scam/' },
  raid: { label: 'ynet: около 300 собак вывезли из питомника у Раананы, сентябрь 2026 (иврит)', url: 'https://www.ynet.co.il/environment-science/article/bkxkzglkme' },
  lifespan: { label: 'McMillan и др., 2024: сколько живут собаки разных пород (по-английски)', url: 'https://www.nature.com/articles/s41598-023-50458-w' },
  heatRisk: { label: 'Британское исследование о тепловом ударе у собак, 2020 (по-английски)', url: 'https://www.nature.com/articles/s41598-020-66015-8' },
  frenchie: { label: 'Британское исследование о здоровье французских бульдогов (по-английски)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8675495/' },
  frenchieStd: { label: 'Британский кеннел-клуб: стандарт французского бульдога (по-английски)', url: 'https://www.royalkennelclub.com/breed-standards/utility/french-bulldog/' },
  chi: { label: 'Британское исследование о здоровье чихуахуа (по-английски)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7014602/' },
  chiStd: { label: 'FCI: стандарт чихуахуа (по-английски)', url: 'https://www.fci.be/Nomenclature/Standards/218g09-en.pdf' },
} satisfies Record<string, { label: string; url: string }>
