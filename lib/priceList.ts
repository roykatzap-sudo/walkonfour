/* ════════════════════════════════════════════════════════════
   מחירון אחד לכל ההוצאות על כלב (/prices).

   המספרים כאן הם סיכום של המדריכים, ולא מקור בפני עצמם: כל מחיר חייב
   להופיע גם במדריך שמקושר אליו, ושם נמצאים המקורות. כשמעדכנים מדריך
   מעדכנים גם כאן, ומריצים  node scripts/check-prices.mjs <כתובת האתר>
   ════════════════════════════════════════════════════════════ */

export const PRICES_UPDATED = '2026-12-26'
export const PRICES_UPDATED_HE = '26 בדצמבר 2026'

export type PriceRow = { label: string; price: string; note?: string; href: string }
export type PriceGroup = { id: string; title: string; lead: string; rows: PriceRow[] }

export const PRICE_GROUPS: PriceGroup[] = [
  {
    id: 'must',
    title: 'מה שחובה לפי החוק',
    lead: 'את אלה משלמים בכל עיר. שלוש האגרות של הרשות המקומית אחידות בכל הארץ.',
    rows: [
      { label: 'רישיון שנתי, כלב מעוקר או מסורס', price: '44 ש"ח', note: 'מתעדכן ב-1 בינואר', href: '/guides/dog-license-fee' },
      { label: 'רישיון שנתי, כלב לא מעוקר', price: '404 ש"ח', note: 'מתעדכן ב-1 בינואר', href: '/guides/dog-license-fee' },
      { label: 'חיסון כלבת, וטרינר עירוני', price: '35.50 ש"ח', note: '17.50 ש"ח לכלב מעוקר', href: '/guides/vaccinations-2026' },
      { label: 'חיסון כלבת, וטרינר פרטי', price: '140-200 ש"ח', href: '/guides/vaccinations-2026' },
      { label: 'שבב, וטרינר עירוני', price: '88 ש"ח', note: 'פעם אחת', href: '/guides/dog-microchip-cost' },
      { label: 'שבב, וטרינר פרטי', price: '130-165 ש"ח', note: 'פעם אחת', href: '/guides/dog-microchip-cost' },
    ],
  },
  {
    id: 'vet',
    title: 'וטרינר, בדיקות וניתוחים',
    lead: 'דמי הביקור לא כוללים בדיקות ותרופות. לפני שמאשרים מבקשים מחיר כולל.',
    rows: [
      { label: 'ביקור רגיל במרפאה', price: '200-300 ש"ח', href: '/guides/vet-visit-cost' },
      { label: 'ביקור בית ביום חול', price: '350-450 ש"ח', href: '/guides/vet-visit-cost' },
      { label: 'ביקור בשבת, בחג או בחירום', price: '480-850 ש"ח', href: '/guides/vet-visit-cost' },
      { label: 'חיסון משושה', price: '180-220 ש"ח', note: 'למנה', href: '/guides/vaccinations-2026' },
      { label: 'בדיקת דם מלאה', price: '440-500 ש"ח', note: 'ספירה בלבד כ-200', href: '/guides/dog-tests-cost' },
      { label: 'צילום רנטגן', price: '330-460 ש"ח', href: '/guides/dog-tests-cost' },
      { label: 'אולטרסאונד', price: '220-370 ש"ח', note: 'אצל מומחה 850', href: '/guides/dog-tests-cost' },
      { label: 'עיקור כלבה', price: '750-2,500 ש"ח', note: 'לפי משקל. ברשויות מסוימות מסובסד', href: '/guides/spay-neuter-cost' },
      { label: 'סירוס כלב', price: '700-1,500 ש"ח', note: 'לפי משקל. ברשויות מסוימות מסובסד', href: '/guides/spay-neuter-cost' },
      { label: 'ניקוי אבנית', price: '700-1,200 ש"ח', note: 'בהרדמה מלאה', href: '/guides/dog-dental-cost' },
      { label: 'הוצאת גוף זר שנבלע', price: '4,000-8,000 ש"ח', href: '/guides/dog-surgery-cost' },
      { label: 'ביטוח בריאות לכלב', price: '60-150 ש"ח לחודש', href: '/guides/dog-insurance' },
    ],
  },
  {
    id: 'away',
    title: 'כשאתם לא בבית',
    lead: 'המחירים לכלב אחד, מחוץ לחגים. בחג יש מקומות עם תוספת.',
    rows: [
      { label: 'פנסיון, כלבייה', price: '95-150 ש"ח ללילה', href: '/guides/dog-boarding-cost' },
      { label: 'פנסיון ביתי אצל מארח', price: '75-280 ש"ח ללילה', note: 'בממוצע כ-142', href: '/guides/dog-boarding-cost' },
      { label: 'דוגיסיטר שישן אצלכם', price: '60-280 ש"ח ללילה', note: 'בממוצע 139-166, לפי עיר', href: '/guides/dog-sitter-cost' },
      { label: 'פנסיון לחודש', price: '2,400-4,350 ש"ח', href: '/guides/long-term-dog-boarding' },
      { label: 'מעון יום בפנסיון', price: '80-90 ש"ח ליום', href: '/guides/dog-daycare-cost' },
      { label: 'דוגווקר, חצי שעה', price: '35-75 ש"ח', href: '/guides/dog-walker-cost' },
      { label: 'דוגווקר, 45-60 דקות', price: '50-125 ש"ח', href: '/guides/dog-walker-cost' },
    ],
  },
  {
    id: 'daily',
    title: 'אוכל, טיפוח ואילוף',
    lead: 'באוכל משווים מחיר ליום, ולא מחיר לשק.',
    rows: [
      { label: 'אוכל יבש, כלב של 5 קילו', price: '40-75 ש"ח לחודש', href: '/guides/dog-food-prices' },
      { label: 'אוכל יבש, כלב של 20 קילו', price: '110-245 ש"ח לחודש', href: '/guides/dog-food-prices' },
      { label: 'אוכל יבש, כלב של 30 קילו', price: '150-340 ש"ח לחודש', href: '/guides/dog-food-prices' },
      { label: 'מספרה, חבילה לכלב קטן', price: '280-400 ש"ח', href: '/guides/dog-grooming-cost' },
      { label: 'מספרה, חבילה לכלב גדול', price: '350-500 ש"ח', href: '/guides/dog-grooming-cost' },
      { label: 'מפגש אילוף פרטי', price: '300-500 ש"ח', href: '/guides/dog-training-cost' },
      { label: 'סדרה של עד 6 מפגשי אילוף', price: '1,800-2,500 ש"ח', href: '/guides/dog-training-cost' },
      { label: 'קורס אילוף קבוצתי', price: '1,500-3,900 ש"ח', note: '6-10 מפגשים', href: '/guides/dog-training-cost' },
      { label: 'אילוף בפנסיון', price: '4,000-6,500 ש"ח', note: 'שלושה עד שישה שבועות', href: '/guides/board-and-train-cost' },
    ],
  },
  {
    id: 'new-dog',
    title: 'להביא כלב הביתה',
    lead: 'מחירי הגורים הם מה שמבקשים במודעות, לגור עם תעודות יוחסין.',
    rows: [
      { label: 'אימוץ מעמותה', price: '700-1,200 ש"ח', href: '/guides/labrador-price' },
      { label: 'גור עם תעודות, רוב הגזעים', price: '6,000-12,000 ש"ח', note: 'הטבלה המלאה: 25 גזעים', href: '/guides/puppy-prices' },
      { label: 'גור לברדור, עם תעודות', price: '9,000-12,000 ש"ח', href: '/guides/labrador-price' },
      { label: 'גור גולדן רטריבר, עם תעודות', price: '11,000-12,000 ש"ח', href: '/guides/golden-price' },
      { label: 'גור רועה גרמני, עם תעודות', price: '4,500-7,500 ש"ח', href: '/guides/german-shepherd-price' },
      { label: 'גור פומרניאן, עם תעודות', price: '8,000-12,000 ש"ח', note: 'בלי תעודות רוב המודעות ב-4,500-5,500', href: '/guides/pomeranian-price' },
      { label: 'גור האסקי, עם תעודות', price: '7,000-12,000 ש"ח', note: 'בלי תעודות רוב המודעות ב-1,000-2,000', href: '/guides/husky-price' },
      { label: 'גור שיצו, עם תעודות', price: '6,000-8,000 ש"ח', note: 'בלוח מודעות כללי רוב המודעות ב-1,500-4,000', href: '/guides/shih-tzu-price' },
      { label: 'גור בורדר קולי, עם תעודות', price: '5,800-8,500 ש"ח', href: '/guides/border-collie-price' },
      { label: `גור צ'יוואווה, מלוח מודעות`, price: '1,500-3,500 ש"ח', href: '/guides/chihuahua-price' },
      { label: `גור צ'או צ'או, מלוח מודעות`, price: '5,600-6,100 ש"ח', href: '/guides/chow-chow-price' },
      { label: 'גור בולדוג צרפתי, עם תעודות', price: '12,000-13,000 ש"ח', note: 'לפי מודעות מ-2025', href: '/guides/puppy-prices' },
    ],
  },
]

export const PRICES_FAQ = [
  {
    q: 'כמה עולה להחזיק כלב בחודש?',
    a: 'כ-330-670 ש"ח בחודש, שהם 4,000-8,000 ש"ח בשנה. ביטוח, מספרה, דוגווקר ופנסיון באים מעל זה.',
  },
  {
    q: 'מה הכי יקר בשנה הראשונה?',
    a: 'הקנייה עצמה, אם קונים גור עם תעודות. אחריה העיקור או הסירוס, 700-2,500 ש"ח. מי שמאמץ מעמותה מקבל בדרך כלל כלב שכבר יש לו שבב ושכבר עבר עיקור או סירוס.',
  },
  {
    q: 'איפה אפשר לחסוך בלי לפגוע בכלב?',
    a: 'בחיסון כלבת אצל הווטרינר העירוני, 35.50 ש"ח במקום 140-200 אצל וטרינר פרטי. וגם בעיקור, כי יש רשויות שמסבסדות אותו לתושבים.',
  },
  {
    q: 'מאיפה המחירים?',
    a: 'ממחירונים שבתי העסק עצמם מפרסמים, ומתקנות ואגרות רשמיות. חלק מהשורות מבוססות על שניים או שלושה מחירונים בלבד, והמקורות של כל שורה נמצאים במדריך שלה.',
  },
]
