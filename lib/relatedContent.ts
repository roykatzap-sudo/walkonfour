/* ════════════════════════════════════════════════════════════
   מיפוי קישורים פנימיים בין אשכולות התוכן באתר.

   למה ידני ולא אוטומטי: קישור שנבחר לפי משמעות (מדריך מחירון
   שמפנה לגזע שהוא באמת יקר להחזקה) שווה הרבה יותר מקישור
   שנבחר לפי סדר במערך. עד היום שלושה מדריכים קיבלו את כל
   הקישורים הפנימיים רק כי הם ראשונים ברשימה, בעוד שדפי
   המחירונים שמדורגים הכי טוב קיבלו קישור אחד בלבד.

   הליבה כאן היא אשכול "עלויות". הוא הדף החזק ביותר באתר
   מבחינת דירוג, ולכן הוא גם מקבל קישורים מהמדריכים המקושרים
   ביותר וגם מזרים סמכות הלאה לדפי הגזעים החלשים.

   כללי כתיבה למי שמוסיף כאן ערכים:
   1. label הוא טקסט העוגן. הוא צריך להיראות כמו שאילתת חיפוש
      ("כמה עולה אוכל לכלבים"), לא כמו כותרת של דף.
   2. reason מופיע מתחת לעוגן ומסביר למה שווה ללחוץ.
   3. כל מספר ב-reason חייב להופיע כבר בעמוד היעד עצמו.
      אם אין ודאות לגבי מספר, כותבים reason בלי מספר.
   4. אין תלות בקבצי תוכן אחרים בקובץ הזה, כדי שלא ייווצרו
      מעגלי import ושאפשר יהיה לערוך אותו במקביל למדריכים.
      החריג היחיד: מאגר הגזעים ומנוע ההתאמה, שהם נתונים ולא
      תוכן, ואינם מייבאים חזרה את הקובץ הזה. הם מיובאים כדי
      שהמספרים בערכי המתאם ייגזרו ולא ייכתבו כספרה קבועה
      שתתיישן ברגע שיתווסף גזע.
   ════════════════════════════════════════════════════════════ */

import { breeds } from '@/lib/breeds'
import {
  DEMANDING_FOR_BEGINNERS,
  EASY_FOR_BEGINNERS,
  HEAT_SENSITIVE_LIST,
  HEAT_TOLERANT_LIST,
  QUESTIONS,
} from '@/lib/matcher'

export type RelatedItem = { href: string; label: string; reason: string }

/* ─────────────────────────────────────────────
   מדריך ← מדריכים. חיבור האשכול הפנימי.
   ───────────────────────────────────────────── */
const guideToGuides: Record<string, RelatedItem[]> = {
  'tu-bishvat-dogs': [
    { href: '/guides/dog-ate-grapes', label: 'הכלב אכל ענבים או צימוקים', reason: 'מה עושים עכשיו, לפי שעות' },
    { href: '/guides/what-dogs-can-eat', label: 'מה מותר לכלב לאכול', reason: 'טבלה עם חיפוש ומקור לכל מאכל' },
    { href: '/quiz/food', label: 'חידון: מה מותר לכלב לאכול?', reason: 'משחק קצר לכל המשפחה' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
  ],
  /* ── ליבת אשכול העלויות ── */
  'monthly-dog-cost': [
    { href: '/guides/dog-food-prices', label: 'כמה עולה אוכל לכלבים', reason: 'ההוצאה החודשית הגדולה, 135-475 ש"ח לשק' },
    { href: '/guides/dog-insurance', label: 'כמה עולה ביטוח לכלב', reason: 'הסעיף שהכי קל לשכוח, 60-150 ש"ח לחודש' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'ההוצאה השוטפת הכי בלתי צפויה, כ-200-300 ש"ח' },
    { href: '/guides/spay-neuter-cost', label: 'כמה עולה עיקור וסירוס', reason: 'הוצאה חד-פעמית בשנה הראשונה, כ-700-2,500 ש"ח' },
    { href: '/guides/dog-license-fee', label: 'כמה עולה רישיון לכלב', reason: 'אגרה שנתית חובה, כ-44 ש"ח לכלב מעוקר' },
    { href: '/guides/dog-lifespan', label: 'כמה זמן כלבים חיים', reason: 'טבלה לפי גזע, וכמה שנים נשארו' },
  ],
  'dog-food-prices': [
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'התמונה המלאה, 330-670 ש"ח לחודש' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'מה משלמים על בדיקה, כ-200-300 ש"ח' },
    { href: '/guides/dog-dental-cost', label: 'כמה עולה ניקוי אבנית לכלב', reason: 'למה צחצוח חשוב יותר מסוג האוכל, כ-700-1,200 ש"ח' },
    { href: '/guides/dog-insurance', label: 'כמה עולה ביטוח לכלב', reason: 'מה מכוסה ומה לא, 60-150 ש"ח לחודש' },
  ],
  'spay-neuter-cost': [
    { href: '/guides/neutering-adult-dog-behavior', label: 'סירוס כלב בוגר: מה משתנה בהתנהגות', reason: 'במה זה עוזר, במה לא, ומתי זה מחמיר' },
    { href: '/guides/dog-license-fee', label: 'כמה עולה רישיון לכלב', reason: '44 ש"ח לכלב מעוקר, 404 לכלב שלא' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'נדרש לפני הניתוח, 140-200 ש"ח אצל וטרינר פרטי' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'בדיקה לפני ניתוח וביקורת אחריו, כ-200-300 ש"ח' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'איפה הניתוח נכנס בתקציב השנה הראשונה' },
    { href: '/guides/dog-microchip-cost', label: 'כמה עולה שבב לכלב', reason: 'חובה בחוק, 88-165 ש"ח' },
    { href: '/guides/dog-in-heat', label: 'כלבה מיוחמת: כמה זמן זה נמשך', reason: 'הימים הפוריים, הריון ומתי מעקרים' },
    { href: '/guides/dog-drinking-a-lot', label: 'כלב שותה הרבה מים', reason: 'כמה זה יותר מדי לפי משקל, ואיך מודדים' },
  ],
  'dog-insurance': [
    { href: '/guides/dog-surgery-cost', label: 'כמה עולה ניתוח לכלב', reason: 'התרחיש שבגללו קונים פוליסה, 1,000-15,000 ש"ח' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'מה משלמים גם עם ביטוח, כ-200-300 ש"ח' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'הפרמיה בתוך התקציב החודשי הכולל' },
    { href: '/guides/dog-dental-cost', label: 'כמה עולה ניקוי אבנית לכלב', reason: 'אחד הסעיפים שכמעט תמיד לא מכוסים' },
    { href: '/guides/dog-lifespan', label: 'כמה זמן כלבים חיים', reason: 'טבלה לפי גזע, וכמה שנים נשארו' },
  ],
  'dog-training-cost': [
    { href: '/guides/puppy-biting', label: 'גור נושך', reason: 'מה עושים ברגע עצמו, ומתי זה עובר' },
    { href: '/guides/dog-boarding-cost', label: 'כמה עולה פנסיון לכלבים', reason: 'לינה בלי אילוף, 95-150 ש"ח ללילה בכלבייה' },
    { href: '/guides/board-and-train-cost', label: 'כמה עולה אילוף בפנסיון', reason: 'שלושה מחירונים, ומה שואלים לפני' },
    { href: '/guides/dog-walker-cost', label: 'כמה עולה דוגווקר', reason: 'חלופה יומיומית זולה יותר, 35-75 ש"ח לחצי שעה' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'איך סדרת אילוף נראית בתקציב השנתי' },
    { href: '/guides/german-shepherd-price', label: 'כמה עולה רועה גרמני', reason: 'גזע שהאילוף בו הוא חלק מהעלות האמיתית' },
  ],
  'dog-boarding-cost': [
    { href: '/guides/long-term-dog-boarding', label: 'פנסיון לטווח ארוך', reason: 'חודש 2,400-4,350 ש"ח, ומה כותבים בהסכם' },
    { href: '/guides/dog-coughing', label: 'כלב משתעל', reason: 'טבלה לפי סוג השיעול, ומתי נוסעים' },
    { href: '/guides/dog-walker-cost', label: 'כמה עולה דוגווקר', reason: 'החלופה כשלא נוסעים, 50-125 ש"ח להליכה ארוכה' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'פנסיון דורש חיסונים בתוקף לפני הקבלה' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'כמה חופשה אחת מזיזה את התקציב השנתי' },
    { href: '/guides/dog-sitter-cost', label: 'כמה עולה דוגיסיטר', reason: 'הכלב נשאר בבית, 139-166 ש"ח בממוצע ללילה' },
    { href: '/guides/dog-daycare-cost', label: 'מעון יום לכלבים', reason: 'בלי לינה, 80-90 ש"ח ליום' },
    { href: '/guides/board-and-train-cost', label: 'כמה עולה אילוף בפנסיון', reason: 'לינה יחד עם אילוף, 4,000-6,500 ש"ח' },
  ],
  'dog-walker-cost': [
    { href: '/guides/dog-sitter-cost', label: 'כמה עולה דוגיסיטר', reason: 'כשנוסעים והכלב נשאר בבית' },
    { href: '/guides/dog-daycare-cost', label: 'מעון יום לכלבים', reason: 'יום שלם במקום טיול, 80-90 ש"ח' },
    { href: '/guides/dog-boarding-cost', label: 'כמה עולה פנסיון לכלבים', reason: 'מה עושים כשנוסעים, 95-150 ש"ח ללילה בכלבייה' },
    { href: '/guides/dog-training-cost', label: 'כמה עולה אילוף כלבים', reason: 'משיכה ברצועה מייקרת כל הליכה מלווה' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'איפה ההליכות נכנסות בתקציב החודשי' },
    { href: '/guides/dog-insurance', label: 'כמה עולה ביטוח לכלב', reason: 'מה קורה אם הכלב נפגע בהליכה מלווה' },
  ],
  'dog-license-fee': [
    { href: '/laws/dog-license', label: 'רישיון לכלב: מי חייב ומה צריך', reason: 'התנאים, הפטורים ומה עושים במעבר דירה' },
    { href: '/laws/dog-fines', label: 'קנסות על כלבים: כל הסכומים', reason: 'מה משלמים בלי רישיון, רצועה או חיסון' },
    { href: '/guides/spay-neuter-cost', label: 'כמה עולה עיקור וסירוס', reason: 'הצעד שמוריד את האגרה השנתית משמעותית' },
    { href: '/guides/dog-microchip-cost', label: 'כמה עולה שבב לכלב', reason: 'תנאי מוקדם לרישוי, 88-165 ש"ח' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'חיסון כלבת בתוקף נדרש לרישיון' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'האגרה בתוך התמונה התקציבית המלאה' },
    { href: '/guides/dog-adoption-israel', label: 'אימוץ כלב בישראל', reason: 'איפה מאמצים ומה החוק מחייב' },
    { href: '/guides/dog-in-heat', label: 'כלבה מיוחמת: כמה זמן זה נמשך', reason: 'הימים הפוריים, הריון ומתי מעקרים' },
    { href: '/guides/dog-died-what-to-do', label: 'הכלב מת: מה עושים', reason: 'למי מדווחים, איפה מותר לקבור וכמה זה עולה' },
  ],
  'vaccinations-2026': [
    { href: '/guides/dog-coughing', label: 'כלב משתעל', reason: 'טבלה לפי סוג השיעול, ומתי נוסעים' },
    { href: '/guides/park-worm', label: 'תולעת הפארק: חיסון, אמפולה או כדור', reason: 'מה ההבדל, כמה זה עולה ולמי זה מסוכן' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'הביקור עצמו מתומחר בנפרד, כ-200-300 ש"ח' },
    { href: '/guides/dog-microchip-cost', label: 'כמה עולה שבב לכלב', reason: 'לרוב נעשה באותו ביקור, 88-165 ש"ח' },
    { href: '/guides/dog-license-fee', label: 'כמה עולה רישיון לכלב', reason: 'חיסון כלבת הוא תנאי לרישיון תקף' },
    { href: '/guides/spay-neuter-cost', label: 'כמה עולה עיקור וסירוס', reason: 'שתי ההוצאות הגדולות של השנה הראשונה' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'איך פורסים את עלות השנה הראשונה' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
  ],
  'puppy-scams-israel': [
    { href: '/guides/puppy-prices', label: 'כמה עולה גור, לפי גזע', reason: 'כדי לזהות מחיר נמוך מדי' },
    { href: '/guides/dog-adoption-israel', label: 'אימוץ כלב בישראל', reason: 'איפה מאמצים, ומה הכלב מקבל לפני המסירה' },
    { href: '/guides/puppy-first-week', label: 'השבוע הראשון עם גור', reason: 'מה מכינים, ומה עושים בלילה הראשון' },
    { href: '/guides/parvo-puppy', label: 'פרוו אצל גורים', reason: 'למה גור לא מחוסן נמצא בסכנה' },
    { href: '/guides/report-animal-abuse', label: 'איך מדווחים על התעללות', reason: 'למי מתקשרים, ומה מצרפים' },
    { href: '/match', label: 'איזה כלב מתאים לכם', reason: 'שאלון קצר לפני שמחפשים מודעות' },
  ],
  'puppy-prices': [
    { href: '/guides/puppy-scams-israel', label: 'איך מזהים הונאה במודעה', reason: 'חמש שאלות בטלפון, ומה התקנות מחייבות' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'מה קורה אחרי הקנייה, 330-670 ש"ח לחודש' },
    { href: '/guides/dog-adoption-israel', label: 'אימוץ כלב בישראל', reason: 'איפה מאמצים, ומה הכלב מקבל לפני המסירה' },
    { href: '/guides/puppy-first-week', label: 'השבוע הראשון עם גור', reason: 'מה מכינים, ומה עושים בלילה הראשון' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'מה גור צריך בחודשים הראשונים' },
    { href: '/guides/dog-lifespan', label: 'כמה זמן כלבים חיים', reason: 'טבלה לפי גזע, לפני שבוחרים' },
  ],
  'labrador-price': [
    { href: '/guides/puppy-prices', label: 'כמה עולה גור, לפי גזע', reason: 'טבלה של 25 גזעים, עם תעודות ובלי' },
    { href: '/guides/golden-price', label: 'כמה עולה גולדן רטריבר', reason: 'ההשוואה הכי נפוצה, 5,000-12,000 ש"ח לגור' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'מה קורה אחרי הקנייה, 330-670 ש"ח לחודש' },
    { href: '/guides/dog-food-prices', label: 'כמה עולה אוכל לכלבים', reason: 'כלב גדול אוכל ב-130-340 ש"ח לחודש' },
    { href: '/guides/dog-training-cost', label: 'כמה עולה אילוף כלבים', reason: 'סדרה פרטית, 1,800-2,500 ש"ח' },
    { href: '/guides/dog-insurance', label: 'כמה עולה ביטוח לכלב', reason: 'רלוונטי לגזע עם נטייה לבעיות מפרקים' },
  ],
  'golden-price': [
    { href: '/guides/puppy-prices', label: 'כמה עולה גור, לפי גזע', reason: 'טבלה של 25 גזעים, עם תעודות ובלי' },
    { href: '/guides/labrador-price', label: 'כמה עולה גור לברדור', reason: 'הגזע המתחרה, 4,000-12,000 ש"ח לגור' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'ההוצאה השוטפת אחרי הקנייה' },
    { href: '/guides/dog-grooming-cost', label: 'כמה עולה מספרה לכלב', reason: 'פרווה ארוכה מייקרת את הטיפוח, 280-500 ש"ח' },
    { href: '/guides/dog-food-prices', label: 'כמה עולה אוכל לכלבים', reason: 'מחירון שקים מלא, 135-475 ש"ח לשק' },
    { href: '/guides/dog-insurance', label: 'כמה עולה ביטוח לכלב', reason: 'שווה בדיקה בגזע עם נטייה לגידולים' },
  ],

  /* ── שמונת מדריכי העלויות החדשים ── */
  'vet-visit-cost': [
    { href: '/guides/dog-tests-cost', label: 'בדיקת דם, צילום ואולטרסאונד', reason: 'כמה עולה כל בדיקה, ומה היא מראה' },
    { href: '/guides/dog-itching', label: 'כלב מתגרד בלי הפסקה', reason: 'הסיבות לפי המקום שמגרד' },
    { href: '/guides/park-worm', label: 'תולעת הפארק: חיסון, אמפולה או כדור', reason: 'מה ההבדל, כמה זה עולה ולמי זה מסוכן' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'החיסונים שנעשים בביקור השגרתי' },
    { href: '/guides/spay-neuter-cost', label: 'כמה עולה עיקור וסירוס', reason: 'ניתוח חד-פעמי, כ-700-2,500 ש"ח' },
    { href: '/guides/dog-dental-cost', label: 'כמה עולה ניקוי אבנית לכלב', reason: 'נעשה בהרדמה, כ-700-1,200 ש"ח' },
    { href: '/guides/dog-surgery-cost', label: 'כמה עולה ניתוח לכלב', reason: 'התרחיש היקר, 1,000-15,000 ש"ח' },
    { href: '/guides/dog-insurance', label: 'כמה עולה ביטוח לכלב', reason: 'מה מכוסה ומה לא, 60-150 ש"ח לחודש' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
    { href: '/guides/dog-died-what-to-do', label: 'הכלב מת: מה עושים', reason: 'למי מדווחים, איפה מותר לקבור וכמה זה עולה' },
    { href: '/guides/dog-limping', label: 'כלב צולע', reason: 'מה בודקים בכף, ומתי נוסעים מיד' },
  ],
  'dog-microchip-cost': [
    { href: '/guides/dog-license-fee', label: 'כמה עולה רישיון לכלב', reason: 'השבב הוא תנאי לרישוי, כ-44 ש"ח למעוקר' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'לרוב נעשה יחד עם השבב באותו ביקור' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'מחירון הביקור עצמו, כ-200-300 ש"ח' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'הוצאות הפתיחה של כלב חדש' },
  ],
  'dog-grooming-cost': [
    { href: '/guides/dogs-that-dont-shed', label: 'כלבים שלא משירים שיער', reason: '40 גזעים לפי גודל, וכמה סירוק כל אחד דורש' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'טיפוח קבוע בתוך התקציב החודשי' },
    { href: '/guides/pomeranian-price', label: 'כמה עולה פומרניאן', reason: 'פרווה כפולה שמסרקים ולא מגלחים' },
    { href: '/guides/golden-price', label: 'כמה עולה גולדן רטריבר', reason: 'גזע ארוך פרווה עם עלות טיפוח גבוהה' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'בעיות עור וכפות מגיעות לקליניקה' },
    { href: '/guides/dog-itching', label: 'כלב מתגרד בלי הפסקה', reason: 'הסיבות לפי המקום שמגרד' },
    { href: '/guides/anal-glands', label: 'הכלב גורר את הישבן', reason: 'לפעמים אלה בלוטות פי הטבעת' },
  ],
  'dog-dental-cost': [
    { href: '/guides/why-dogs-do-that', label: 'למה כלבים עושים את זה', reason: '13 שאלות, ומה המדע באמת יודע' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'הבדיקה שמזהה אבנית, כ-200-300 ש"ח' },
    { href: '/guides/dog-insurance', label: 'כמה עולה ביטוח לכלב', reason: 'סעיף שנחשב טיפול מונע ולרוב לא מכוסה' },
    { href: '/guides/dog-food-prices', label: 'כמה עולה אוכל לכלבים', reason: 'מחירי שקים, וכמה אוכל צריך לפי משקל' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'איך פורסים הוצאה שחוזרת כל שנה-שנתיים' },
    { href: '/guides/dog-lifespan', label: 'כמה זמן כלבים חיים', reason: 'טבלה לפי גזע, וכמה שנים נשארו' },
  ],
  'dog-surgery-cost': [
    { href: '/guides/dog-tests-cost', label: 'בדיקת דם, צילום ואולטרסאונד', reason: 'הבדיקות שעושים לפני שמחליטים על ניתוח' },
    { href: '/guides/dog-insurance', label: 'כמה עולה ביטוח לכלב', reason: 'ההבדל בין 60-150 ש"ח לחודש לחשבון של אלפים' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'ביקור החירום שלפני הניתוח' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'למה כדאי קרן חירום בתוך התקציב' },
    { href: '/guides/dog-dental-cost', label: 'כמה עולה ניקוי אבנית לכלב', reason: 'הרדמה מלאה גם כאן, כ-700-1,200 ש"ח' },
    { href: '/guides/dog-died-what-to-do', label: 'הכלב מת: מה עושים', reason: 'למי מדווחים, איפה מותר לקבור וכמה זה עולה' },
  ],
  'german-shepherd-price': [
    { href: '/guides/puppy-prices', label: 'כמה עולה גור, לפי גזע', reason: 'טבלה של 25 גזעים, עם תעודות ובלי' },
    { href: '/guides/dog-training-cost', label: 'כמה עולה אילוף כלבים', reason: 'בגזע עבודה זו לא הוצאה אופציונלית' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'ההחזקה השוטפת של כלב גדול' },
    { href: '/guides/dog-food-prices', label: 'כמה עולה אוכל לכלבים', reason: 'כלב גדול אוכל ב-130-340 ש"ח לחודש' },
    { href: '/guides/dog-insurance', label: 'כמה עולה ביטוח לכלב', reason: 'רלוונטי לגזע עם נטייה לדיספלזיה' },
    { href: '/guides/dog-license-fee', label: 'כמה עולה רישיון לכלב', reason: 'האגרה השנתית וחובות הרישוי' },
  ],
  'pomeranian-price': [
    { href: '/guides/puppy-prices', label: 'כמה עולה גור, לפי גזע', reason: 'טבלה של 25 גזעים, עם תעודות ובלי' },
    { href: '/guides/dog-grooming-cost', label: 'כמה עולה מספרה לכלב', reason: 'הוצאה קבועה בגזע פרווה כפולה, 280-500 ש"ח' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'ההוצאות הבסיסיות לכלב קטן, 155-320 ש"ח לחודש' },
    { href: '/guides/dog-dental-cost', label: 'כמה עולה ניקוי אבנית לכלב', reason: 'גזעים קטנים סובלים יותר מאבנית' },
    { href: '/guides/dog-food-prices', label: 'כמה עולה אוכל לכלבים', reason: 'שק אחד מחזיק הרבה זמן בגזע קטן' },
  ],
  'best-dogs-for-apartment': [
    { href: '/guides/small-dog-breeds', label: 'כלבים קטנים, לפי משקל', reason: '21 גזעים, ומי פחות מתאים לילדים קטנים' },
    { href: '/guides/how-often-pee', label: 'כמה פעמים ביום מוציאים כלב', reason: 'לפי גיל, ומה עושים ביום עבודה ארוך' },
    { href: '/guides/dog-walker-cost', label: 'כמה עולה דוגווקר', reason: 'למי שמחוץ לבית רוב היום' },
    { href: '/guides/separation-anxiety', label: 'חרדת נטישה', reason: 'כלב שמיילל כשהדירה ריקה' },
  ],
  'best-dogs-for-kids': [
    { href: '/guides/kids-and-unfamiliar-dogs', label: 'איך ילד ניגש לכלב שהוא לא מכיר', reason: 'ארבעה צעדים שמלמדים בבית' },
    { href: '/guides/baby-and-dog', label: 'תינוק בדרך ויש כלב בבית', reason: 'איך מכינים את הכלב' },
    { href: '/guides/small-dog-breeds', label: 'כלבים קטנים, לפי משקל', reason: 'מי שביר ומי פחות' },
    { href: '/guides/best-dogs-for-apartment', label: 'איזה כלב מתאים לדירה', reason: 'לפי תנועה, רעש וחום' },
  ],
  'small-dog-breeds': [
    { href: '/guides/dogs-that-dont-shed', label: 'כלבים שלא משירים שיער', reason: 'הקטנים מהם, וכמה סירוק כל אחד צריך' },
    { href: '/guides/puppy-prices', label: 'כמה עולה גור, לפי גזע', reason: 'טבלה של 25 גזעים, עם תעודות ובלי' },
    { href: '/guides/puppy-scams-israel', label: 'איך מזהים הונאה במודעה על גור', reason: 'הסימנים, ומה שואלים לפני שמשלמים' },
  ],
  'border-collie-price': [
    { href: '/guides/puppy-prices', label: 'כמה עולה גור, לפי גזע', reason: 'טבלה של 25 גזעים, עם תעודות ובלי' },
    { href: '/guides/puppy-scams-israel', label: 'איך מזהים הונאה במודעה על גור', reason: 'הסימנים, ומה שואלים לפני שמשלמים' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'כל ההוצאות הקבועות, אחרי הקנייה' },
    { href: '/guides/dog-training-cost', label: 'כמה עולה אילוף כלבים', reason: 'גזע שלומד מהר וצריך עבודה לראש' },
    { href: '/guides/dog-walker-cost', label: 'כמה עולה דוגווקר', reason: 'למי שמחוץ לבית רוב היום' },
  ],
  'shih-tzu-price': [
    { href: '/guides/puppy-prices', label: 'כמה עולה גור, לפי גזע', reason: 'טבלה של 25 גזעים, עם תעודות ובלי' },
    { href: '/guides/puppy-scams-israel', label: 'איך מזהים הונאה במודעה על גור', reason: 'הסימנים, ומה שואלים לפני שמשלמים' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'כל ההוצאות הקבועות, אחרי הקנייה' },
    { href: '/guides/dog-grooming-cost', label: 'כמה עולה מספרה לכלב', reason: 'הוצאה קבועה בגזע הזה, כל 6-8 שבועות' },
  ],
  'chihuahua-price': [
    { href: '/guides/puppy-prices', label: 'כמה עולה גור, לפי גזע', reason: 'טבלה של 25 גזעים, עם תעודות ובלי' },
    { href: '/guides/puppy-scams-israel', label: 'איך מזהים הונאה במודעה על גור', reason: 'הסימנים, ומה שואלים לפני שמשלמים' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'כל ההוצאות הקבועות, אחרי הקנייה' },
    { href: '/guides/dog-dental-cost', label: 'כמה עולה ניקוי אבנית לכלב', reason: 'מחלת חניכיים נפוצה מאוד בגזע' },
  ],
  'chow-chow-price': [
    { href: '/guides/puppy-prices', label: 'כמה עולה גור, לפי גזע', reason: 'טבלה של 25 גזעים, עם תעודות ובלי' },
    { href: '/guides/puppy-scams-israel', label: 'איך מזהים הונאה במודעה על גור', reason: 'הסימנים, ומה שואלים לפני שמשלמים' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'כל ההוצאות הקבועות, אחרי הקנייה' },
    { href: '/guides/summer-heat', label: 'כלב בקיץ הישראלי', reason: 'הנושא החשוב ביותר בגזע הזה' },
  ],
  'husky-price': [
    { href: '/guides/puppy-prices', label: 'כמה עולה גור, לפי גזע', reason: 'טבלה של 25 גזעים, עם תעודות ובלי' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'ההחזקה השוטפת של כלב גדול ואנרגטי' },
    { href: '/guides/dog-training-cost', label: 'כמה עולה אילוף כלבים', reason: 'גזע בורח שדורש עבודה מסודרת' },
    { href: '/guides/dog-grooming-cost', label: 'כמה עולה מספרה לכלב', reason: 'נשירה עונתית שדורשת טיפוח מקצועי' },
    { href: '/guides/dog-walker-cost', label: 'כמה עולה דוגווקר', reason: 'צורך יומי בפריקת אנרגיה, 35-75 ש"ח לחצי שעה' },
  ],

  /* ── מדריכים מקושרים היטב שמזרימים סמכות אל אשכול העלויות ── */
  'puppy-first-week': [
    { href: '/guides/puppy-crying-at-night', label: 'הגור בוכה בלילה', reason: 'כמה לילות זה נמשך, ומה עושים' },
    { href: '/guides/puppy-biting', label: 'גור נושך', reason: 'מה עושים ברגע עצמו, ומתי זה עובר' },
    { href: '/guides/what-dogs-can-eat', label: 'מה מותר לכלב לאכול', reason: 'טבלה עם חיפוש ומקור לכל מאכל' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'התקציב שכדאי לבנות עוד לפני שהגור מגיע' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'לוח החיסונים של השבועות הראשונים' },
    { href: '/guides/dog-microchip-cost', label: 'כמה עולה שבב לכלב', reason: 'חובה בחוק, 88-165 ש"ח' },
    { href: '/guides/dog-license-fee', label: 'כמה עולה רישיון לכלב', reason: 'האגרה השנתית וההנחה לכלב מעוקר' },
    { href: '/guides/spay-neuter-cost', label: 'כמה עולה עיקור וסירוס', reason: 'ההוצאה הגדולה של השנה הראשונה' },
    { href: '/guides/dog-adoption-israel', label: 'אימוץ כלב בישראל', reason: 'איפה מאמצים ומה החוק מחייב' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
    { href: '/guides/dog-eats-poop', label: 'כלב אוכל קקי', reason: 'למה זה קורה, ומה באמת עוזר' },
  ],
  'puppy-crying-at-night': [
    { href: '/guides/puppy-first-week', label: 'השבוע הראשון עם גור', reason: 'וטרינר, צרכים והיכרות עם העולם' },
    { href: '/guides/house-training', label: 'חינוך גור לצרכים', reason: 'כל כמה זמן יוצאים, גם בלילה' },
    { href: '/guides/dog-alone-time', label: 'כמה זמן כלב יכול להישאר לבד', reason: 'טבלה לפי גיל' },
    { href: '/guides/separation-anxiety', label: 'חרדת נטישה', reason: 'הסימנים, ובמה מתחילים' },
    { href: '/guides/co-sleeping', label: 'לישון עם הכלב במיטה', reason: 'מה נמצא במחקרים, ומי צריך לוותר' },
    { href: '/guides/puppy-biting', label: 'גור נושך', reason: 'מה עושים ברגע עצמו, ומתי זה עובר' },
    { href: '/guides/dog-barking-neighbors-law', label: 'כלב נובח והשכנים מתלוננים', reason: 'מה התקנה דורשת' },
  ],
  'house-training': [
    { href: '/guides/puppy-crying-at-night', label: 'הגור בוכה בלילה', reason: 'איך יודעים אם הוא צריך לצאת' },
    { href: '/guides/dog-eats-poop', label: 'כלב אוכל קקי', reason: 'למה זה קורה, ומה באמת עוזר' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'מה עוד מחכה לכם בתקציב השנה הראשונה' },
    { href: '/guides/dog-training-cost', label: 'כמה עולה אילוף כלבים', reason: 'מתי שווה מאלף, 300-500 ש"ח לשיעור' },
    { href: '/guides/dog-walker-cost', label: 'כמה עולה דוגווקר', reason: 'יציאות באמצע היום, 35-75 ש"ח לחצי שעה' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'מתי בעיית ניקיון היא בעצם רפואית' },
    { href: '/guides/puppy-biting', label: 'גור נושך', reason: 'מה עושים ברגע עצמו, ומתי זה עובר' },
  ],
  'leash-pulling': [
    { href: '/guides/dog-training-cost', label: 'כמה עולה אילוף כלבים', reason: 'מחירון שיעורים פרטיים וקורסים קבוצתיים' },
    { href: '/guides/dog-walker-cost', label: 'כמה עולה דוגווקר', reason: 'מי שמוליך את הכלב כשאתם בעבודה' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'ציוד ואילוף בתוך התקציב החודשי' },
    { href: '/guides/dog-license-fee', label: 'כמה עולה רישיון לכלב', reason: 'חובות הרצועה והרישוי שחלות בטיול' },
  ],
  'choosing-food': [
    { href: '/guides/what-dogs-can-eat', label: 'מה מותר לכלב לאכול', reason: 'טבלה עם חיפוש ומקור לכל מאכל' },
    { href: '/guides/dog-food-prices', label: 'כמה עולה אוכל לכלבים', reason: 'מחירון מלא, 135-475 ש"ח לשק' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'איפה האוכל יושב בתקציב הכולל' },
    { href: '/guides/dog-dental-cost', label: 'כמה עולה ניקוי אבנית לכלב', reason: 'מה עולה ניקוי, ואיך דוחים אותו' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'בדיקה לפני מעבר למזון רפואי' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
    { href: '/guides/dog-lifespan', label: 'כמה זמן כלבים חיים', reason: 'טבלה לפי גזע, וכמה שנים נשארו' },
  ],
  'dog-barking-neighbors-law': [
    { href: '/guides/puppy-crying-at-night', label: 'הגור בוכה בלילה', reason: 'כשהבכי של גור חדש מעיר את הבניין' },
    { href: '/laws/dog-in-building', label: 'כלב בבית משותף', reason: 'מה ועד הבית יכול לאסור ומה לא' },
    { href: '/laws/dog-in-rental', label: 'כלב בדירה שכורה', reason: 'מה החוזה קובע' },
    { href: '/guides/separation-anxiety', label: 'חרדת נטישה', reason: 'הסיבה הנפוצה לנביחות כשאין אף אחד בבית' },
    { href: '/guides/dog-alone-time', label: 'כמה זמן כלב יכול להישאר לבד', reason: 'איך מקצרים את היום הארוך שלו' },
    { href: '/guides/dog-walker-cost', label: 'כמה עולה דוגווקר', reason: 'הפסקה באמצע היום, פחות שעמום' },
    { href: '/guides/dog-training-cost', label: 'כמה עולה אילוף כלבים', reason: 'כשצריך ליווי מקצועי' },
  ],
  'what-dogs-can-eat': [
    { href: '/guides/tu-bishvat-dogs', label: 'ט"ו בשבט עם כלב', reason: 'אילו פירות יבשים ואגוזים מסוכנים' },
    { href: '/food/eggs', label: 'מותר לכלב לאכול ביצה?', reason: 'כמה ביצים בשבוע, לפי משקל' },
    { href: '/food/cheese', label: 'מותר לכלב לאכול גבינה?', reason: "קוטג', צהובה ובולגרית" },
    { href: '/guides/dog-ate-grapes', label: 'הכלב אכל ענבים', reason: 'למה גם ענב אחד הוא סיבה להתקשר' },
    { href: '/guides/dog-ate-chocolate', label: 'הכלב אכל שוקולד', reason: 'מה עושים ומתי זה מסוכן' },
    { href: '/guides/dog-diarrhea', label: 'כלב משלשל', reason: 'מה עושים ביממה הראשונה ומתי נוסעים' },
    { href: '/guides/choosing-food', label: 'איך בוחרים אוכל לכלב', reason: 'מה לבדוק על השק' },
    { href: '/guides/dogs-eat-bananas', label: 'מותר לכלב לאכול בננה?', reason: 'כמה ומתי לא' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
  ],
  'dog-ate-grapes': [
    { href: '/guides/tu-bishvat-dogs', label: 'ט"ו בשבט עם כלב', reason: 'אילו פירות יבשים ואגוזים מסוכנים' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/what-dogs-can-eat', label: 'מה מותר לכלב לאכול', reason: 'טבלה עם חיפוש ומקור לכל מאכל' },
    { href: '/guides/dog-ate-chocolate', label: 'הכלב אכל שוקולד', reason: 'מה עושים ומתי זה מסוכן' },
    { href: '/guides/dog-vomit-what-to-do', label: 'כלב מקיא', reason: 'מתי זה עובר לבד ומתי נוסעים' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'לדעת מראש מה המחיר' },
  ],
  'park-worm': [
    { href: '/guides/dog-eats-poop', label: 'כלב אוכל קקי', reason: 'למה זה קורה, ומה באמת עוזר' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'לדעת מראש מה המחיר' },
    { href: '/guides/dog-ticks-ehrlichiosis', label: 'קרציות ומחלות שהן מעבירות', reason: 'איך מזהים ואיך מונעים' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'אילו חיסונים צריך ומתי' },
    { href: '/guides/dog-vomit-what-to-do', label: 'כלב מקיא', reason: 'מתי זה עובר לבד ומתי נוסעים' },
    { href: '/dog-parks', label: 'גינות כלבים לפי עיר', reason: 'איפה יש גינה ליד הבית' },
    { href: '/guides/dog-coughing', label: 'כלב משתעל', reason: 'טבלה לפי סוג השיעול, ומתי נוסעים' },
  ],
  'dog-diarrhea': [
    { href: '/guides/dog-eats-poop', label: 'כלב אוכל קקי', reason: 'למה זה קורה, ומה באמת עוזר' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-vomit-what-to-do', label: 'כלב מקיא', reason: 'מתי זה עובר לבד ומתי נוסעים' },
    { href: '/guides/what-dogs-can-eat', label: 'מה מותר לכלב לאכול', reason: 'טבלה עם חיפוש ומקור לכל מאכל' },
    { href: '/guides/park-worm', label: 'תולעת הפארק: חיסון, אמפולה או כדור', reason: 'מה ההבדל, כמה זה עולה ולמי זה מסוכן' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'אילו חיסונים צריך ומתי' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'לדעת מראש מה המחיר' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
    { href: '/guides/anal-glands', label: 'הכלב גורר את הישבן', reason: 'צואה רכה לאורך זמן קשורה לזה' },
  ],
  'dog-in-heat': [
    { href: '/guides/spay-neuter-cost', label: 'כמה עולה עיקור וסירוס', reason: 'מחירים לפי גודל, ומה לשאול את העירייה' },
    { href: '/guides/dog-license-fee', label: 'כמה עולה רישיון לכלב', reason: '44 ש"ח לכלב מעוקר, 404 לכלב שלא' },
    { href: '/guides/puppy-first-week', label: 'השבוע הראשון עם כלב חדש', reason: 'איך מתחילים נכון' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'לדעת מראש מה המחיר' },
    { href: '/guides/dog-drinking-a-lot', label: 'כלב שותה הרבה מים', reason: 'כמה זה יותר מדי לפי משקל, ואיך מודדים' },
  ],
  'dog-not-eating': [
    { href: '/guides/dog-coughing', label: 'כלב משתעל', reason: 'טבלה לפי סוג השיעול, ומתי נוסעים' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-vomit-what-to-do', label: 'כלב מקיא', reason: 'מתי זה עובר לבד ומתי נוסעים' },
    { href: '/guides/dog-diarrhea', label: 'כלב משלשל', reason: 'מה עושים ביממה הראשונה ומתי נוסעים' },
    { href: '/guides/what-dogs-can-eat', label: 'מה מותר לכלב לאכול', reason: 'טבלה עם חיפוש ומקור לכל מאכל' },
    { href: '/guides/dog-ticks-ehrlichiosis', label: 'קרציות ומחלות שהן מעבירות', reason: 'איך מזהים ואיך מונעים' },
    { href: '/guides/dog-in-heat', label: 'כלבה מיוחמת: כמה זמן זה נמשך', reason: 'הימים הפוריים, הריון ומתי מעקרים' },
    { href: '/guides/dog-drinking-a-lot', label: 'כלב שותה הרבה מים', reason: 'כמה זה יותר מדי לפי משקל, ואיך מודדים' },
  ],
  'dog-lifespan': [
    { href: '/guides/dog-fast-breathing', label: 'כלב נושם מהר במנוחה', reason: 'כמה נשימות בדקה זה תקין, ואיך סופרים' },
    { href: '/dog-age', label: 'מחשבון גיל כלב', reason: 'גיל הכלב בשנות אדם, לפי גודל' },
    { href: '/breeds', label: 'כל הגזעים', reason: 'אופי, בריאות והתאמה, גזע אחרי גזע' },
    { href: '/food-calculator', label: 'כמה אוכל הכלב צריך', reason: 'כמות יומית לפי משקל וגיל' },
    { href: '/guides/dog-dental-cost', label: 'כמה עולה ניקוי אבנית לכלב', reason: 'מחירים, ומתי צריך' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
    { href: '/guides/dog-died-what-to-do', label: 'הכלב מת: מה עושים', reason: 'למי מדווחים, איפה מותר לקבור וכמה זה עולה' },
    { href: '/guides/dog-limping', label: 'כלב צולע', reason: 'מה בודקים בכף, ומתי נוסעים מיד' },
  ],
  'dog-died-what-to-do': [
    { href: '/laws/dog-license', label: 'רישיון לכלב', reason: 'מה מדווחים לווטרינר העירוני ומתי' },
    { href: '/guides/dog-lifespan', label: 'כמה זמן כלבים חיים', reason: 'טבלה לפי גזע, וכמה שנים נשארו' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'לדעת מראש מה המחיר' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
  ],
  'dog-winter-israel': [
    { href: '/laws/tied-dog', label: 'כלב קשור בחצר', reason: 'מחסה, צל ו-16 מ"ר: מה התקנות דורשות' },
    { href: '/guides/why-dog-shakes', label: 'למה כלב רועד', reason: 'איך מבדילים בין קור לבעיה רפואית' },
    { href: '/guides/thunder-fear', label: 'פחד מרעמים', reason: 'מה עושים כשהסערה מתחילה' },
    { href: '/guides/dog-first-aid', label: 'עזרה ראשונה לכלב', reason: 'מה עושים עד שמגיעים לווטרינר' },
    { href: '/guides/lost-dog-first-24-hours', label: 'כלב אבד', reason: 'אם הכלב ברח בסערה' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
  ],
  'summer-heat': [
    { href: '/guides/dog-fast-breathing', label: 'כלב נושם מהר במנוחה', reason: 'כמה נשימות בדקה זה תקין, ואיך סופרים' },
    { href: '/laws/tied-dog', label: 'כלב קשור בחצר', reason: 'צל ומחסה: מה התקנות דורשות' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/perfect-hike', label: 'טיול טוב עם הכלב', reason: 'מה לוקחים ואיך מתכננים' },
    { href: '/guides/dog-beaches-israel', label: 'חופים לכלבים', reason: 'איפה מותר ומה הכללים' },
    { href: '/guides/dog-first-aid', label: 'עזרה ראשונה לכלב', reason: 'מה עושים עד שמגיעים לווטרינר' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
    { href: '/guides/dog-drinking-a-lot', label: 'כלב שותה הרבה מים', reason: 'כמה זה יותר מדי לפי משקל, ואיך מודדים' },
  ],
  'fireworks-and-thunder': [
    { href: '/guides/thunder-fear', label: 'פחד מרעמים', reason: 'מה עוזר לכלב בסערה' },
    { href: '/guides/dog-sirens-safe-room', label: 'כלב באזעקה ובממ"ד', reason: 'איך מתרגלים כניסה רגועה' },
    { href: '/guides/lost-dog-first-24-hours', label: 'כלב אבד', reason: 'מה עושים ב-24 השעות הראשונות' },
    { href: '/guides/why-dog-shakes', label: 'למה כלב רועד', reason: 'קור, פחד או בעיה רפואית' },
  ],
  'co-sleeping': [
    { href: '/guides/puppy-crying-at-night', label: 'הגור בוכה בלילה', reason: 'איפה הגור ישן בשבועות הראשונים' },
    { href: '/guides/dogs-that-dont-shed', label: 'כלבים שלא משירים שיער', reason: '40 גזעים לפי גודל, וכמה סירוק כל אחד דורש' },
    { href: '/guides/puppy-first-week', label: 'השבוע הראשון עם כלב חדש', reason: 'איך מתחילים נכון' },
    { href: '/guides/separation-anxiety', label: 'חרדת נטישה', reason: 'כשהכלב נלחץ לבד' },
    { href: '/guides/dog-ticks-ehrlichiosis', label: 'קרציות ומחלות שהן מעבירות', reason: 'איך מזהים ואיך מונעים' },
    { href: '/guides/why-dog-licks', label: 'למה כלבים מלקקים', reason: 'חיבה, הרגל או סימן' },
  ],
  'perfect-hike': [
    { href: '/guides/dog-national-parks-israel', label: 'כלבים בשמורות ובגנים לאומיים', reason: 'איפה מותר להיכנס עם כלב' },
    { href: '/guides/dog-snake-bite-viper', label: 'כלב הוכש על ידי צפע', reason: 'מה עושים ומה אסור לעשות' },
    { href: '/guides/summer-heat', label: 'כלב בחום של הקיץ', reason: 'איך מונעים מכת חום' },
    { href: '/guides/dog-ticks-ehrlichiosis', label: 'קרציות ומחלות שהן מעבירות', reason: 'איך מזהים ואיך מונעים' },
    { href: '/guides/dog-limping', label: 'כלב צולע', reason: 'מה בודקים בכף, ומתי נוסעים מיד' },
  ],
  'why-dog-licks': [
    { href: '/guides/why-dogs-do-that', label: 'למה כלבים עושים את זה', reason: '13 שאלות, ומה המדע באמת יודע' },
    { href: '/guides/why-dog-shakes', label: 'למה כלב רועד', reason: 'קור, פחד או בעיה רפואית' },
    { href: '/guides/why-dog-eats-grass', label: 'למה כלבים אוכלים דשא', reason: 'מתי זה רגיל ומתי לבדוק' },
    { href: '/guides/separation-anxiety', label: 'חרדת נטישה', reason: 'כשהכלב נלחץ לבד' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'לדעת מראש מה המחיר' },
    { href: '/guides/dog-itching', label: 'כלב מתגרד בלי הפסקה', reason: 'הסיבות לפי המקום שמגרד' },
    { href: '/guides/dog-limping', label: 'כלב צולע', reason: 'מה בודקים בכף, ומתי נוסעים מיד' },
  ],
  'dog-vomit-what-to-do': [
    { href: '/guides/dog-coughing', label: 'כלב משתעל', reason: 'טבלה לפי סוג השיעול, ומתי נוסעים' },
    { href: '/guides/dog-diarrhea', label: 'כלב משלשל', reason: 'מה עושים ביממה הראשונה ומתי נוסעים' },
    { href: '/guides/dog-ate-grapes', label: 'הכלב אכל ענבים', reason: 'למה גם ענב אחד הוא סיבה להתקשר' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-ate-chocolate', label: 'הכלב אכל שוקולד', reason: 'מה עושים ומתי זה מסוכן' },
    { href: '/guides/why-dog-eats-grass', label: 'למה כלבים אוכלים דשא', reason: 'מתי זה רגיל ומתי לבדוק' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'לדעת מראש מה המחיר' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
    { href: '/guides/dog-drinking-a-lot', label: 'כלב שותה הרבה מים', reason: 'כמה זה יותר מדי לפי משקל, ואיך מודדים' },
  ],
  'dog-ate-chocolate': [
    { href: '/guides/dog-ate-grapes', label: 'הכלב אכל ענבים', reason: 'למה גם ענב אחד הוא סיבה להתקשר' },
    { href: '/guides/what-dogs-can-eat', label: 'מה מותר לכלב לאכול', reason: 'טבלה עם חיפוש ומקור לכל מאכל' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-vomit-what-to-do', label: 'כלב מקיא', reason: 'מתי זה עובר לבד ומתי נוסעים' },
    { href: '/guides/dog-first-aid', label: 'עזרה ראשונה לכלב', reason: 'מה עושים עד שמגיעים לווטרינר' },
    { href: '/guides/dogs-eat-bananas', label: 'מותר לכלב לאכול בננה?', reason: 'כמה ומתי לא' },
  ],
  'dogs-eat-bananas': [
    { href: '/food/apple', label: 'האם מותר לכלב לאכול תפוח?', reason: 'כמה חתיכות, לפי משקל' },
    { href: '/food/carrot', label: 'האם מותר לכלב לאכול גזר?', reason: 'חי או מבושל, וגם לגורים' },
    { href: '/food/watermelon', label: 'מותר לכלב לאכול אבטיח?', reason: 'כמה חתיכות, ומה עם הגרעינים' },
    { href: '/food/strawberries', label: 'מותר לכלב לאכול תותים?', reason: 'כמה פרוסות לפי משקל' },
    { href: '/food/cucumber', label: 'מותר לכלב לאכול מלפפון?', reason: 'כמה פרוסות, ולמה לא חמוץ' },
    { href: '/guides/what-dogs-can-eat', label: 'מה מותר לכלב לאכול', reason: 'טבלה עם חיפוש ומקור לכל מאכל' },
    { href: '/guides/dog-ate-grapes', label: 'הכלב אכל ענבים', reason: 'למה גם ענב אחד הוא סיבה להתקשר' },
    { href: '/guides/dog-ate-chocolate', label: 'הכלב אכל שוקולד', reason: 'מה עושים ומתי זה מסוכן' },
    { href: '/guides/choosing-food', label: 'איך בוחרים אוכל לכלב', reason: 'מה לבדוק על השק' },
    { href: '/guides/dog-vomit-what-to-do', label: 'כלב מקיא', reason: 'מתי זה עובר לבד ומתי נוסעים' },
    { href: '/guides/why-dog-eats-grass', label: 'למה כלבים אוכלים דשא', reason: 'מתי זה רגיל ומתי לבדוק' },
  ],
  'how-often-pee': [
    { href: '/guides/house-training', label: 'חינוך לצרכים', reason: 'שגרה שעובדת' },
    { href: '/guides/dog-alone-time', label: 'כמה זמן כלב יכול להישאר לבד', reason: 'ואיך מקצרים את היום' },
    { href: '/guides/dog-walker-cost', label: 'כמה עולה דוגווקר', reason: 'כשאין מי שיוציא באמצע היום' },
    { href: '/guides/puppy-first-week', label: 'השבוע הראשון עם כלב חדש', reason: 'איך מתחילים נכון' },
    { href: '/guides/dog-drinking-a-lot', label: 'כלב שותה הרבה מים', reason: 'כמה זה יותר מדי לפי משקל, ואיך מודדים' },
  ],
  'why-dog-eats-grass': [
    { href: '/guides/why-dogs-do-that', label: 'למה כלבים עושים את זה', reason: '13 שאלות, ומה המדע באמת יודע' },
    { href: '/guides/dog-diarrhea', label: 'כלב משלשל', reason: 'מה עושים ביממה הראשונה ומתי נוסעים' },
    { href: '/guides/what-dogs-can-eat', label: 'מה מותר לכלב לאכול', reason: 'טבלה עם חיפוש ומקור לכל מאכל' },
    { href: '/guides/dog-vomit-what-to-do', label: 'כלב מקיא', reason: 'מתי זה עובר לבד ומתי נוסעים' },
    { href: '/guides/choosing-food', label: 'איך בוחרים אוכל לכלב', reason: 'מה לבדוק על השק' },
    { href: '/guides/dog-ticks-ehrlichiosis', label: 'קרציות ומחלות שהן מעבירות', reason: 'איך מזהים ואיך מונעים' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'לדעת מראש מה המחיר' },
    { href: '/guides/dog-eats-poop', label: 'כלב אוכל קקי', reason: 'למה זה קורה, ומה באמת עוזר' },
  ],
  'found-dog-what-to-do': [
    { href: '/tools/lost-dog-poster?mode=found', label: 'מודעה "מצאתי כלב"', reason: 'להדפסה ולשיתוף, מוכנה בדקה' },
    { href: '/guides/rabies-israel-2026', label: 'כלבת בישראל', reason: 'מה עושים אחרי נשיכה או שריטה' },
    { href: '/rabies-map', label: 'מפת הכלבת', reason: 'איפה התגלו מקרים לאחרונה' },
    { href: '/guides/lost-dog-first-24-hours', label: 'כלב אבד', reason: 'הצד השני: מה הבעלים עושה עכשיו' },
    { href: '/guides/dog-microchip-cost', label: 'כמה עולה שבב לכלב', reason: 'אם החלטתם לאמץ אותו' },
  ],
  'lost-dog-first-24-hours': [
    { href: '/guides/found-dog-what-to-do', label: 'מצאתי כלב ברחוב', reason: 'למי מתקשרים ואיפה סורקים שבב' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-microchip-cost', label: 'כמה עולה שבב לכלב', reason: 'הדרך לזהות כלב שנמצא' },
    { href: '/guides/thunder-fear', label: 'פחד מרעמים', reason: 'מה עוזר לכלב בסערה' },
    { href: '/guides/dog-license-fee', label: 'אגרת רישיון לכלב', reason: 'מה צריך כדי לחדש' },
  ],
  'dog-sirens-safe-room': [
    { href: '/guides/fireworks-and-thunder', label: 'כלב שמפחד מזיקוקים ורעמים', reason: 'איך מכינים את הבית' },
    { href: '/guides/thunder-fear', label: 'פחד מרעמים', reason: 'מה עוזר לכלב בסערה' },
    { href: '/guides/why-dog-shakes', label: 'למה כלב רועד', reason: 'קור, פחד או בעיה רפואית' },
    { href: '/guides/lost-dog-first-24-hours', label: 'כלב אבד', reason: 'מה עושים ב-24 השעות הראשונות' },
  ],
  'dog-snake-bite-viper': [
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-first-aid', label: 'עזרה ראשונה לכלב', reason: 'מה עושים עד שמגיעים לווטרינר' },
    { href: '/guides/perfect-hike', label: 'טיול טוב עם הכלב', reason: 'מה לוקחים ואיך מתכננים' },
    { href: '/guides/dog-national-parks-israel', label: 'כלבים בשמורות ובגנים לאומיים', reason: 'איפה מותר להיכנס עם כלב' },
  ],
  'dog-ticks-ehrlichiosis': [
    { href: '/guides/dog-itching', label: 'כלב מתגרד בלי הפסקה', reason: 'הסיבות לפי המקום שמגרד' },
    { href: '/guides/park-worm', label: 'תולעת הפארק: חיסון, אמפולה או כדור', reason: 'מה ההבדל, כמה זה עולה ולמי זה מסוכן' },
    { href: '/guides/perfect-hike', label: 'טיול טוב עם הכלב', reason: 'מה לוקחים ואיך מתכננים' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'לדעת מראש מה המחיר' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'אילו חיסונים צריך ומתי' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
  ],
  'rabies-israel-2026': [
    { href: '/guides/rabies-puppy-hod-hasharon', label: 'גור עם כלבת בהוד השרון', reason: 'מי צריך לפנות ללשכת הבריאות עכשיו' },
    { href: '/guides/found-dog-what-to-do', label: 'מצאתי כלב ברחוב', reason: 'למי מתקשרים ואיפה סורקים שבב' },
    { href: '/guides/puppy-biting', label: 'גור נושך', reason: 'מה עושים ברגע עצמו, ומתי זה עובר' },
    { href: '/rabies-map', label: 'מפת הכלבת לפי יישוב', reason: 'אילו אירועים נרשמו עד 20 ק"מ מהבית' },
    { href: '/laws/dog-bite', label: 'כלב נשך: מה עושים', reason: 'לנפגע ולבעל הכלב, שלב אחר שלב' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'אילו חיסונים צריך ומתי' },
    { href: '/guides/dog-license-fee', label: 'אגרת רישיון לכלב', reason: 'מה צריך כדי לחדש' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-ticks-ehrlichiosis', label: 'קרציות ומחלות שהן מעבירות', reason: 'איך מזהים ואיך מונעים' },
  ],
  'dog-public-transport-israel': [
    { href: '/guides/travel-prep', label: 'הכנה לנסיעה עם כלב', reason: 'מה בודקים לפני שיוצאים' },
    { href: '/guides/flying-abroad', label: 'טסים עם כלב לחו"ל', reason: 'מסמכים וכללים' },
    { href: '/guides/dog-national-parks-israel', label: 'כלבים בשמורות ובגנים לאומיים', reason: 'איפה מותר להיכנס עם כלב' },
    { href: '/guides/dog-beaches-israel', label: 'חופים לכלבים', reason: 'איפה מותר ומה הכללים' },
  ],
  'why-dog-shakes': [
    { href: '/guides/why-dogs-do-that', label: 'למה כלבים עושים את זה', reason: '13 שאלות, ומה המדע באמת יודע' },
    { href: '/guides/dog-winter-israel', label: 'כלב בחורף', reason: 'קור, גשם ומה חייב להיות לכלב בחצר' },
    { href: '/guides/thunder-fear', label: 'פחד מרעמים', reason: 'מה עוזר לכלב בסערה' },
    { href: '/guides/dog-vomit-what-to-do', label: 'כלב מקיא', reason: 'מתי זה עובר לבד ומתי נוסעים' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-fast-breathing', label: 'כלב נושם מהר במנוחה', reason: 'כמה נשימות בדקה זה תקין, ואיך סופרים' },
  ],
  'thunder-fear': [
    { href: '/guides/dog-fast-breathing', label: 'כלב נושם מהר במנוחה', reason: 'כמה נשימות בדקה זה תקין, ואיך סופרים' },
    { href: '/guides/dog-winter-israel', label: 'כלב בחורף', reason: 'קור, גשם ומה חייב להיות לכלב בחצר' },
    { href: '/guides/fireworks-and-thunder', label: 'כלב שמפחד מזיקוקים ורעמים', reason: 'איך מכינים את הבית' },
    { href: '/guides/dog-sirens-safe-room', label: 'כלב באזעקה ובממ"ד', reason: 'איך מתרגלים כניסה רגועה' },
    { href: '/guides/lost-dog-first-24-hours', label: 'כלב אבד', reason: 'מה עושים ב-24 השעות הראשונות' },
  ],
  'dog-first-aid': [
    { href: '/guides/dog-fast-breathing', label: 'כלב נושם מהר במנוחה', reason: 'כמה נשימות בדקה זה תקין, ואיך סופרים' },
    { href: '/guides/dog-ate-grapes', label: 'הכלב אכל ענבים', reason: 'למה גם ענב אחד הוא סיבה להתקשר' },
    { href: '/guides/dog-diarrhea', label: 'כלב משלשל', reason: 'מה עושים ביממה הראשונה ומתי נוסעים' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-vomit-what-to-do', label: 'כלב מקיא', reason: 'מתי זה עובר לבד ומתי נוסעים' },
    { href: '/guides/dog-snake-bite-viper', label: 'כלב הוכש על ידי צפע', reason: 'מה עושים ומה אסור לעשות' },
    { href: '/guides/dog-winter-israel', label: 'כלב בחורף', reason: 'קור, גשם ומה חייב להיות לכלב בחצר' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים לפי גיל וסימנים' },
    { href: '/guides/dog-limping', label: 'כלב צולע', reason: 'מה בודקים בכף, ומתי נוסעים מיד' },
  ],
  'dog-adoption-israel': [
    { href: '/guides/puppy-scams-israel', label: 'איך מזהים הונאה במודעה', reason: 'כשמבקשים "רק דמי משלוח" על כלב למסירה' },
    { href: '/guides/dogs-that-dont-shed', label: 'כלבים שלא משירים שיער', reason: '40 גזעים לפי גודל, וכמה סירוק כל אחד דורש' },
    { href: '/laws/dangerous-breeds', label: 'גזעים מסוכנים: הרשימה בחוק', reason: 'לבדוק לפני שמאמצים כלב מהגזעים האלה' },
    { href: '/laws/dog-in-rental', label: 'כלב בדירה שכורה', reason: 'מה לסגור עם בעל הדירה לפני האימוץ' },
    { href: '/guides/puppy-first-week', label: 'השבוע הראשון עם כלב חדש', reason: 'מה עושים כשהכלב מגיע הביתה' },
    { href: '/guides/dog-license-fee', label: 'אגרת רישיון לכלב', reason: 'הרישיון שצריך להוציא אחרי האימוץ' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'ההוצאות שמגיעות אחרי האימוץ' },
    { href: '/guides/separation-anxiety', label: 'חרדת נטישה', reason: 'כשהכלב החדש נלחץ כשאתם יוצאים' },
  ],
  'separation-anxiety': [
    { href: '/guides/puppy-crying-at-night', label: 'הגור בוכה בלילה', reason: 'מה רגיל אצל גור, ומתי לא מחכים' },
    { href: '/guides/why-dogs-do-that', label: 'למה כלבים עושים את זה', reason: '13 שאלות, ומה המדע באמת יודע' },
    { href: '/guides/dog-walker-cost', label: 'כמה עולה דוגווקר', reason: 'שובר את היום הארוך לבד, 35-75 ש"ח' },
    { href: '/guides/dog-training-cost', label: 'כמה עולה אילוף כלבים', reason: 'ליווי מקצועי לחרדת נטישה' },
    { href: '/guides/dog-boarding-cost', label: 'כמה עולה פנסיון לכלבים', reason: 'החלופה כשנוסעים, 95-150 ש"ח ללילה בכלבייה' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'מתי חרדה מצריכה בדיקה מקצועית' },
    { href: '/guides/dog-barking-neighbors-law', label: 'כלב נובח והשכנים מתלוננים', reason: 'מה החוק אומר ומי מטפל בתלונה' },
  ],
  'dog-alone-time': [
    { href: '/guides/puppy-crying-at-night', label: 'הגור בוכה בלילה', reason: 'איך מתרגלים זמן לבד, מתחילים משניות' },
    { href: '/laws/tied-dog', label: 'כלב קשור בחצר', reason: 'מתי זה מותר ומה חייב להיות לכלב' },
    { href: '/guides/dog-walker-cost', label: 'כמה עולה דוגווקר', reason: 'הפתרון הכי נפוץ לשעות העבודה' },
    { href: '/guides/dog-boarding-cost', label: 'כמה עולה פנסיון לכלבים', reason: 'מעון יומי ופנסיון, מחירון מלא' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'כמה מוסיפים שירותי טיפול לתקציב' },
    { href: '/guides/dog-training-cost', label: 'כמה עולה אילוף כלבים', reason: 'עבודה על הישארות לבד עם מאלף' },
    { href: '/guides/dog-barking-neighbors-law', label: 'כלב נובח והשכנים מתלוננים', reason: 'מה החוק אומר ומי מטפל בתלונה' },
  ],
  'travel-prep': [
    { href: '/guides/dog-boarding-cost', label: 'כמה עולה פנסיון לכלבים', reason: 'החלופה לנסיעה, 95-150 ש"ח ללילה בכלבייה' },
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'מה חייב להיות בתוקף לפני נסיעה' },
    { href: '/guides/dog-microchip-cost', label: 'כמה עולה שבב לכלב', reason: 'זיהוי הכרחי בכל נסיעה' },
    { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'איך חופשה אחת מזיזה את התקציב' },
    { href: '/guides/dog-beaches-israel', label: 'חופי כלבים בישראל', reason: 'איפה מותר להיכנס עם כלב לחוף, לפי העירייה' },
  ],
  'dog-beaches-israel': [
    { href: '/guides/dog-public-transport-israel', label: 'כלב באוטובוס וברכבת', reason: 'איך מגיעים לחוף בתחבורה ציבורית עם כלב' },
    { href: '/guides/summer-heat', label: 'כלב בחום הקיץ', reason: 'מה לבדוק לפני יום חם בחוף' },
    { href: '/guides/perfect-hike', label: 'טיול עם כלב', reason: 'מה לארוז ליציאה ארוכה מהבית' },
    { href: '/guides/dog-national-parks-israel', label: 'כלב בגן לאומי', reason: 'איפה מותר עם כלב לפי רשות הטבע והגנים' },
  ],
  'dog-national-parks-israel': [
    { href: '/guides/dog-beaches-israel', label: 'חופי כלבים בישראל', reason: 'איפה מותר להיכנס עם כלב לחוף, לפי העירייה' },
    { href: '/guides/perfect-hike', label: 'טיול עם כלב', reason: 'מה לארוז ליציאה ארוכה מהבית' },
    { href: '/guides/dog-ticks-ehrlichiosis', label: 'קרציות בכלבים', reason: 'מה בודקים אחרי טיול בשטח' },
    { href: '/guides/dog-snake-bite-viper', label: 'הכשת נחש בכלב', reason: 'מה עושים אם זה קורה בטיול' },
  ],
  'flying-abroad': [
    { href: '/guides/vaccinations-2026', label: 'כמה עולה חיסון לכלב', reason: 'חיסון כלבת בתוקף הוא תנאי סף לטיסה' },
    { href: '/guides/dog-microchip-cost', label: 'כמה עולה שבב לכלב', reason: 'שבב תקני נדרש לתעודה הווטרינרית' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'הבדיקה שלפני הנפקת התעודה' },
    { href: '/guides/dog-boarding-cost', label: 'כמה עולה פנסיון לכלבים', reason: 'החלופה אם מחליטים לא להטיס' },
  ],

  /* ── מדריכי יום-יום, דצמבר 2026 ── */
  'dogs-that-dont-shed': [
    { href: '/match', label: 'איזה כלב מתאים לי', reason: 'שאלון קצר, כולל שיער בבית' },
    { href: '/guides/dog-grooming-cost', label: 'כמה עולה מספרה לכלב', reason: 'מחירים לפי גודל ופרווה' },
    { href: '/guides/dog-itching', label: 'כלב מתגרד בלי הפסקה', reason: 'הסיבות לפי המקום שמגרד' },
    { href: '/guides/dog-adoption-israel', label: 'אימוץ כלב בישראל', reason: 'איך בוחרים, ומה שואלים' },
    { href: '/breeds', label: 'כל הגזעים', reason: 'אופי, בריאות והתאמה, גזע אחרי גזע' },
  ],
  'safe-chews-for-dogs': [
    { href: '/guides/puppy-biting', label: 'גור נושך', reason: 'ארבעה צעדים שעובדים' },
    { href: '/guides/brushing-teeth', label: 'צחצוח שיניים לכלב', reason: 'איך מתחילים, צעד אחר צעד' },
    { href: '/food/bones', label: 'מותר לכלב עצמות?', reason: 'ומה עושים אם הוא בלע' },
    { href: '/guides/digging-and-destroying', label: 'כלב שחופר והורס', reason: 'למה זה קורה, ומה עושים' },
    { href: '/guides/puppy-first-week', label: 'השבוע הראשון עם גור', reason: 'מה עושים מהיום הראשון' },
    { href: '/guides/what-dogs-can-eat', label: 'מה מותר לכלב לאכול', reason: 'הרשימה המלאה' },
    { href: '/emergency', label: 'מצבי חירום', reason: 'מה עושים עכשיו' },
  ],
  'puppy-biting': [
    { href: '/guides/safe-chews-for-dogs', label: 'מה מותר לגור ללעוס', reason: 'טבלה, ובדיקת הציפורן' },
    { href: '/guides/puppy-crying-at-night', label: 'הגור בוכה בלילה', reason: 'מה עושים בלילות הראשונים' },
    { href: '/guides/puppy-first-week', label: 'השבוע הראשון עם גור', reason: 'מה עושים מהיום הראשון' },
    { href: '/guides/house-training', label: 'חינוך גור לצרכים', reason: 'צעד אחר צעד' },
    { href: '/guides/dog-training-cost', label: 'כמה עולה אילוף כלבים', reason: 'קורס, שיעור פרטי ומה כדאי' },
    { href: '/guides/rabies-israel-2026', label: 'נשיכה וחשש לכלבת', reason: 'מה עושים, ולמי מתקשרים' },
    { href: '/guides/why-dogs-do-that', label: 'למה כלבים עושים את זה', reason: '13 שאלות, ומה המדע באמת יודע' },
  ],
  'dog-coughing': [
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-fast-breathing', label: 'כלב נושם מהר במנוחה', reason: 'כמה נשימות בדקה זה תקין, ואיך סופרים' },
    { href: '/guides/dog-vomit-what-to-do', label: 'כלב מקיא', reason: 'מתי זה עובר לבד ומתי נוסעים' },
    { href: '/guides/park-worm', label: 'תולעת הפארק', reason: 'סימנים, מניעה ומה המחקרים מצאו' },
    { href: '/guides/vaccinations-2026', label: 'חיסונים לכלבים', reason: 'לוח לפי גיל' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'ביקור שגרתי, חירום ומה מייקר' },
  ],
  'dog-itching': [
    { href: '/guides/dog-ticks-ehrlichiosis', label: 'קרציות ומחלות שהן מעבירות', reason: 'איך מזהים ואיך מונעים' },
    { href: '/guides/dog-grooming-cost', label: 'כמה עולה מספרה לכלב', reason: 'מחירים לפי גודל ופרווה' },
    { href: '/guides/why-dog-licks', label: 'למה כלבים מלקקים', reason: 'מתי זה הרגל ומתי זה סימן' },
    { href: '/guides/dogs-that-dont-shed', label: 'כלבים שלא משירים שיער', reason: '40 גזעים לפי גודל, וכמה סירוק כל אחד דורש' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'ביקור שגרתי, חירום ומה מייקר' },
    { href: '/guides/anal-glands', label: 'הכלב גורר את הישבן', reason: 'גירוד מתחת לזנב, ומתי הולכים לווטרינר' },
  ],
  'dog-fast-breathing': [
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/summer-heat', label: 'מכת חום בכלבים', reason: 'איך מזהים, ואיך מקררים נכון' },
    { href: '/guides/dog-coughing', label: 'כלב משתעל', reason: 'טבלה לפי סוג השיעול, ומתי נוסעים' },
    { href: '/guides/why-dog-shakes', label: 'למה כלב רועד', reason: 'קור, פחד, כאב או מחלה' },
    { href: '/guides/thunder-fear', label: 'כלב שמפחד מרעמים', reason: 'איך מרגיעים, ומתי צריך עזרה' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'ביקור שגרתי, חירום ומה מייקר' },
    { href: '/guides/dog-limping', label: 'כלב צולע', reason: 'מה בודקים בכף, ומתי נוסעים מיד' },
  ],
  'dog-drinking-a-lot': [
    { href: '/guides/dog-in-heat', label: 'כלבה מיוחמת', reason: 'ולמה שתייה מרובה אחרי הייחום היא סימן אזהרה' },
    { href: '/guides/how-often-pee', label: 'כל כמה זמן כלב צריך לצאת', reason: 'לפי גיל, ומה לא תקין' },
    { href: '/guides/dog-not-eating', label: 'הכלב לא אוכל', reason: 'כמה שעות מחכים, ומתי נוסעים' },
    { href: '/guides/dog-vomit-what-to-do', label: 'כלב מקיא', reason: 'מה עושים, ומתי זה חירום' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'ביקור שגרתי, חירום ומה מייקר' },
  ],
  'dog-limping': [
    { href: '/guides/dog-first-aid', label: 'עזרה ראשונה לכלב', reason: 'דימום, שבר ומה עושים בדרך למרפאה' },
    { href: '/emergency', label: 'כלב במצב חירום', reason: 'מה עושים עכשיו, בכמה שורות' },
    { href: '/guides/dog-itching', label: 'כלב מתגרד', reason: 'גם כשהוא מלקק ונושך את הכפות' },
    { href: '/guides/summer-heat', label: 'כלבים בחום הישראלי', reason: 'מדרכה לוהטת ומכת חום' },
    { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'ביקור שגרתי, חירום ומה מייקר' },
  ],
  'dog-eats-poop': [
    { href: '/guides/park-worm', label: 'תולעת הפארק', reason: 'סימנים, מניעה ומה המחקרים מצאו' },
    { href: '/guides/why-dog-eats-grass', label: 'למה כלבים אוכלים דשא', reason: 'מה נבדק, ומתי לדאוג' },
    { href: '/guides/house-training', label: 'חינוך גור לצרכים', reason: 'צעד אחר צעד' },
    { href: '/guides/dog-diarrhea', label: 'כלב משלשל', reason: 'מה עושים ביממה הראשונה ומתי נוסעים' },
    { href: '/guides/why-dogs-do-that', label: 'למה כלבים עושים את זה', reason: '13 שאלות, ומה המדע באמת יודע' },
  ],
  'why-dogs-do-that': [
    { href: '/guides/why-dog-licks', label: 'למה כלבים מלקקים', reason: 'מתי זה הרגל ומתי זה סימן' },
    { href: '/guides/why-dog-shakes', label: 'למה כלב רועד', reason: 'קור, פחד, כאב או מחלה' },
    { href: '/guides/why-dog-eats-grass', label: 'למה כלבים אוכלים דשא', reason: 'מה נבדק, ומתי לדאוג' },
    { href: '/guides/separation-anxiety', label: 'חרדת נטישה', reason: 'איך מזהים, ומה עושים' },
    { href: '/guides/puppy-biting', label: 'גור נושך', reason: 'מה עושים ברגע עצמו, ומתי זה עובר' },
    { href: '/guides/dog-eats-poop', label: 'כלב אוכל קקי', reason: 'למה זה קורה, ומה באמת עוזר' },
  ],
}

/* ─────────────────────────────────────────────
   מדריך עלויות ← דפי גזע.
   הזרמת סמכות מהדפים החזקים לדפים החלשים.
   ───────────────────────────────────────────── */
const guideToBreeds: Record<string, RelatedItem[]> = {
  'monthly-dog-cost': [
    { href: '/breeds/saint-bernard', label: 'סנט ברנרד: מחירים והוצאות בישראל', reason: 'ענק שאוכל, נוסע ומתאשפז ביוקר' },
    { href: '/breeds/cane-corso', label: 'קאנה קורסו: מחירים והוצאות בישראל', reason: 'גזע ענק שמזיז את התקציב החודשי כלפי מעלה' },
    { href: '/breeds/chihuahua', label: "צ'יוואווה: מחירים והוצאות בישראל", reason: 'כלב קטן, הוצאות בסיס של כ-155-320 ש"ח לחודש' },
    { href: '/breeds/corgi', label: 'קורגי: מחירים והוצאות בישראל', reason: 'גזע קטן עם צרכי פעילות של רועה' },
    { href: '/breeds/mixed', label: 'כלב מעורב: מחירים והוצאות בישראל', reason: 'אימוץ מעמותה, כ-700-1,200 ש"ח' },
    { href: '/breeds/canaan', label: 'כלב כנעני: מחירים והוצאות בישראל', reason: 'הגזע המקומי, מותאם לאקלים ולכן חסכוני' },
  ],
  'dog-food-prices': [
    { href: '/breeds/saint-bernard', label: 'סנט ברנרד: מחירים והוצאות בישראל', reason: 'צריכת המזון הגבוהה ביותר מכל הגזעים באתר' },
    { href: '/breeds/rottweiler', label: 'רוטוויילר: מחירים והוצאות בישראל', reason: 'כלב גדול וכבד עם צריכה יומית משמעותית' },
    { href: '/breeds/boxer', label: 'בוקסר: מחירים והוצאות בישראל', reason: 'אתלטי ואנרגטי, אוכל בהתאם' },
    { href: '/breeds/labrador', label: 'לברדור רטריבר: מחירים והוצאות בישראל', reason: 'נוטה להשמנה, ולכן כמות המזון קריטית' },
    { href: '/breeds/cane-corso', label: 'קאנה קורסו: מחירים והוצאות בישראל', reason: 'גזע ענק, שאוכל יותר מכלב גדול' },
  ],
  'spay-neuter-cost': [
    { href: '/breeds/mixed', label: 'כלב מעורב: מחירים והוצאות בישראל', reason: 'אימוץ מעמותה כולל לרוב גם עיקור' },
    { href: '/breeds/canaan', label: 'כלב כנעני: מחירים והוצאות בישראל', reason: 'גזע בינוני, בטווח האמצע של המחירון' },
    { href: '/breeds/beagle', label: 'ביגל: מחירים והוצאות בישראל', reason: 'גזע בינוני עם נטייה להשמנה אחרי הניתוח' },
    { href: '/breeds/cocker', label: 'קוקר ספניאל: מחירים והוצאות בישראל', reason: 'גזע בינוני, והמספרה כל 6-8 שבועות' },
  ],
  'dog-insurance': [
    { href: '/breeds/french-bulldog', label: 'בולדוג צרפתי: מחירים והוצאות בישראל', reason: 'גזע שטוח פנים עם סיכון נשימתי גבוה' },
    { href: '/breeds/bulldog', label: 'בולדוג אנגלי: מחירים והוצאות בישראל', reason: 'גזע שטוח פנים, עם סיכון לבעיות נשימה' },
    { href: '/breeds/dachshund', label: 'תחש (דקל): מחירים והוצאות בישראל', reason: 'גב ארוך עם נטייה לפריצת דיסק' },
    { href: '/breeds/shih-tzu', label: 'שיצו: מחירים והוצאות בישראל', reason: 'פרצוף שטוח ורגישות לחום הישראלי' },
    { href: '/breeds/boxer', label: 'בוקסר: מחירים והוצאות בישראל', reason: 'גזע עם נטייה מוכרת לגידולים' },
  ],
  'dog-surgery-cost': [
    { href: '/breeds/dachshund', label: 'תחש (דקל): מחירים והוצאות בישראל', reason: 'ניתוחי דיסק הם התרחיש היקר בגזע' },
    { href: '/breeds/french-bulldog', label: 'בולדוג צרפתי: מחירים והוצאות בישראל', reason: 'ניתוחי נתיב אוויר נפוצים בגזע' },
    { href: '/breeds/bulldog', label: 'בולדוג אנגלי: מחירים והוצאות בישראל', reason: 'לידות וניתוחי נשימה מייקרים את החשבון' },
    { href: '/breeds/cane-corso', label: 'קאנה קורסו: מחירים והוצאות בישראל', reason: 'ניתוח בכלב ענק יקר יותר בכל פרמטר' },
  ],
  'dog-grooming-cost': [
    { href: '/breeds/poodle', label: 'פודל: מחירים והוצאות בישראל', reason: 'הגזע שהמספרה היא חלק בלתי נפרד מהחזקתו' },
    { href: '/breeds/maltese', label: 'מלטז: מחירים והוצאות בישראל', reason: 'פרווה שמסתבכת תוך יומיים בלי סירוק' },
    { href: '/breeds/yorkshire', label: 'יורקשייר טרייר: מחירים והוצאות בישראל', reason: 'פרווה משיית שדורשת טיפוח קבוע' },
    { href: '/breeds/pomeranian', label: 'פומרניאן: מחירים והוצאות בישראל', reason: 'פרווה כפולה מפוארת ותובענית' },
    { href: '/breeds/goldendoodle', label: 'גולדנדודל: מחירים והוצאות בישראל', reason: 'פרווה גלית שמחייבת מספרה כל כמה שבועות' },
    { href: '/breeds/shih-tzu', label: 'שיצו: מחירים והוצאות בישראל', reason: 'פרווה ארוכה או תספורת קצרה לקיץ' },
  ],
  'dog-training-cost': [
    { href: '/breeds/border-collie', label: 'בורדר קולי: מחירים והוצאות בישראל', reason: 'הגזע החכם ביותר, וגם התובעני ביותר' },
    { href: '/breeds/malinois', label: 'מלינואה בלגי: מחירים והוצאות בישראל', reason: 'כלב עבודה שאילוף אצלו הוא חובה' },
    { href: '/breeds/australian-shepherd', label: 'רועה אוסטרלי: מחירים והוצאות בישראל', reason: 'אנרגיה וראש שצריכים תעסוקה יומית' },
    { href: '/breeds/german-shepherd', label: 'רועה גרמני: מחירים והוצאות בישראל', reason: 'גזע שדורש הכוונה עקבית מגיל גור' },
    { href: '/breeds/husky', label: 'האסקי סיבירי: מחירים והוצאות בישראל', reason: 'עצמאי ובורח, ולכן מאתגר באילוף' },
  ],
  'dog-walker-cost': [
    { href: '/breeds/vizsla', label: 'ויסלה הונגרי: מחירים והוצאות בישראל', reason: 'דבוק לבעלים וסובל מהישארות לבד' },
    { href: '/breeds/beagle', label: 'ביגל: מחירים והוצאות בישראל', reason: 'שונא להישאר לבד, והשכנים שומעים' },
    { href: '/breeds/maltese', label: 'מלטז: מחירים והוצאות בישראל', reason: 'רוצה חברה לאורך כל היום' },
    { href: '/breeds/boxer', label: 'בוקסר: מחירים והוצאות בישראל', reason: 'מרץ יומי שחייב פורקן מסודר' },
    { href: '/breeds/border-collie', label: 'בורדר קולי: מחירים והוצאות בישראל', reason: 'בלי פעילות יומית הוא ממציא לעצמו עבודה' },
  ],
  'dog-boarding-cost': [
    { href: '/breeds/husky', label: 'האסקי סיבירי: מחירים והוצאות בישראל', reason: 'דורש פנסיון עם גידור אמיתי' },
    { href: '/breeds/beagle', label: 'ביגל: מחירים והוצאות בישראל', reason: 'חברותי, ומסתדר טוב בפנסיון קבוצתי' },
    { href: '/breeds/labrador', label: 'לברדור רטריבר: מחירים והוצאות בישראל', reason: 'אחד הגזעים הנפוצים ביותר בפנסיונים' },
    { href: '/breeds/golden', label: 'גולדן רטריבר: מחירים והוצאות בישראל', reason: 'רגיש למצב רוח, ולכן בחירת פנסיון חשובה' },
  ],
  'dog-license-fee': [
    { href: '/breeds/amstaff', label: 'אמסטאף: מחירים והוצאות בישראל', reason: 'ברשימת הגזעים המסוכנים, זמם ורצועה קצרה' },
    { href: '/breeds/rottweiler', label: 'רוטוויילר: מחירים והוצאות בישראל', reason: 'ברשימת הגזעים המסוכנים, חובות נוספות' },
    { href: '/breeds/doberman', label: 'דוברמן: מחירים והוצאות בישראל', reason: 'לא ברשימה, אבל חלות כל חובות הרישוי' },
    { href: '/breeds/canaan', label: 'כלב כנעני: מחירים והוצאות בישראל', reason: 'רישוי רגיל, כמו כל גזע שאינו ברשימה' },
  ],
  'vaccinations-2026': [
    { href: '/breeds/mixed', label: 'כלב מעורב: מחירים והוצאות בישראל', reason: 'הכי נפוץ בשירות הווטרינרי העירוני' },
    { href: '/breeds/canaan', label: 'כלב כנעני: מחירים והוצאות בישראל', reason: 'גזע מקומי עם עמידות טובה' },
    { href: '/breeds/labrador', label: 'לברדור רטריבר: מחירים והוצאות בישראל', reason: 'לוח חיסונים סטנדרטי לגזע גדול' },
    { href: '/breeds/beagle', label: 'ביגל: מחירים והוצאות בישראל', reason: 'גזע בינוני, סדרת חיסונים רגילה לגור' },
  ],
  'dog-microchip-cost': [
    { href: '/breeds/mixed', label: 'כלב מעורב: מחירים והוצאות בישראל', reason: 'שבב הוא הזיהוי היחיד כשאין תעודות' },
    { href: '/breeds/canaan', label: 'כלב כנעני: מחירים והוצאות בישראל', reason: 'עצמאי ונוטה להתרחק, שבב קריטי' },
    { href: '/breeds/husky', label: 'האסקי סיבירי: מחירים והוצאות בישראל', reason: 'אלוף הבריחות, ולכן שבב מעודכן חובה' },
    { href: '/breeds/amstaff', label: 'אמסטאף: מחירים והוצאות בישראל', reason: 'שבב הוא תנאי לרישוי בגזע הזה' },
  ],
  'dog-dental-cost': [
    { href: '/breeds/yorkshire', label: 'יורקשייר טרייר: מחירים והוצאות בישראל', reason: 'גזע זעיר עם צפיפות שיניים ואבנית' },
    { href: '/breeds/maltese', label: 'מלטז: מחירים והוצאות בישראל', reason: 'נוטה לאבנית מוקדמת יחסית' },
    { href: '/breeds/chihuahua', label: "צ'יוואווה: מחירים והוצאות בישראל", reason: 'לסת קטנה, בעיות שיניים נפוצות' },
    { href: '/breeds/poodle', label: 'פודל: מחירים והוצאות בישראל', reason: 'טיפוח כולל גם את הפה, לא רק את הפרווה' },
    { href: '/breeds/shih-tzu', label: 'שיצו: מחירים והוצאות בישראל', reason: 'לסת שטוחה עם סידור שיניים בעייתי' },
  ],
  'vet-visit-cost': [
    { href: '/breeds/saint-bernard', label: 'סנט ברנרד: מחירים והוצאות בישראל', reason: 'כל טיפול בכלב ענק עולה יותר' },
    { href: '/breeds/french-bulldog', label: 'בולדוג צרפתי: מחירים והוצאות בישראל', reason: 'גזע עם ביקורי וטרינר תכופים מהממוצע' },
    { href: '/breeds/cane-corso', label: 'קאנה קורסו: מחירים והוצאות בישראל', reason: 'משקל גבוה שמייקר תרופות והרדמה' },
    { href: '/breeds/mixed', label: 'כלב מעורב: מחירים והוצאות בישראל', reason: 'לרוב עמיד יותר ופחות ביקורים' },
  ],
  'labrador-price': [
    { href: '/breeds/labrador', label: 'לברדור רטריבר: כל מה שצריך לדעת', reason: 'אופי, בריאות והתאמה לאקלים הישראלי' },
    { href: '/breeds/golden', label: 'גולדן רטריבר: כל מה שצריך לדעת', reason: 'ההשוואה הכי נפוצה מול הלברדור' },
    { href: '/breeds/goldendoodle', label: 'גולדנדודל: כל מה שצריך לדעת', reason: 'חלופה משפחתית עם נשירה מופחתת' },
  ],
  'golden-price': [
    { href: '/breeds/golden', label: 'גולדן רטריבר: כל מה שצריך לדעת', reason: 'אופי, בריאות וטיפוח הפרווה' },
    { href: '/breeds/goldendoodle', label: 'גולדנדודל: כל מה שצריך לדעת', reason: 'ההכלאה עם פודל, נשירה מופחתת' },
    { href: '/breeds/labrador', label: 'לברדור רטריבר: כל מה שצריך לדעת', reason: 'הגזע המתחרה, פחות סירוק' },
  ],
  'german-shepherd-price': [
    { href: '/breeds/german-shepherd', label: 'רועה גרמני: כל מה שצריך לדעת', reason: 'אופי, בריאות וצרכי אילוף' },
    { href: '/breeds/malinois', label: 'מלינואה בלגי: כל מה שצריך לדעת', reason: 'דומה, אתלטי ותובעני יותר' },
    { href: '/breeds/doberman', label: 'דוברמן: כל מה שצריך לדעת', reason: 'כלב מגן וחכם באותה קטגוריה' },
    { href: '/breeds/rottweiler', label: 'רוטוויילר: כל מה שצריך לדעת', reason: 'כלב שמירה גדול, רישוי מחמיר יותר' },
  ],
  'pomeranian-price': [
    { href: '/breeds/pomeranian', label: 'פומרניאן: כל מה שצריך לדעת', reason: 'אופי, טיפוח והתאמה לדירה' },
    { href: '/breeds/yorkshire', label: 'יורקשייר טרייר: כל מה שצריך לדעת', reason: 'גזע זעיר נוסף עם פרווה תובענית' },
    { href: '/breeds/maltese', label: 'מלטז: כל מה שצריך לדעת', reason: 'חלופה עדינה בגודל דומה' },
    { href: '/breeds/chihuahua', label: "צ'יוואווה: כל מה שצריך לדעת", reason: 'הקטן ביותר, אופי גדול בהרבה' },
  ],
  'best-dogs-for-apartment': [
    { href: '/breeds/bichon', label: 'בישון פריזה: כל מה שצריך לדעת', reason: 'מהמתאימים ביותר לדירה' },
    { href: '/breeds/cavalier', label: 'קאבליר: כל מה שצריך לדעת', reason: 'שני טיולים קצרים ביום מספיקים' },
    { href: '/breeds/whippet', label: 'וויפט: כל מה שצריך לדעת', reason: 'לא נובח הרבה ונח רוב היום' },
    { href: '/breeds/greyhound', label: 'גרייהאונד: כל מה שצריך לדעת', reason: 'גדול, רגוע ושקט בבית' },
  ],
  'best-dogs-for-kids': [
    { href: '/breeds/labrador', label: 'לברדור: כל מה שצריך לדעת', reason: 'חברותי, ודורש הרבה תנועה' },
    { href: '/breeds/golden', label: 'גולדן רטריבר: כל מה שצריך לדעת', reason: 'רגוע וסבלני לרוב, ומשיר הרבה' },
    { href: '/breeds/cavalier', label: 'קאבליר: כל מה שצריך לדעת', reason: 'קטן, סבלני ומתאים גם לדירה' },
    { href: '/breeds/beagle', label: 'ביגל: כל מה שצריך לדעת', reason: 'חברותי, נמרץ ורועש' },
  ],
  'small-dog-breeds': [
    { href: '/breeds/chihuahua', label: "צ'יוואווה: כל מה שצריך לדעת", reason: 'הגזע הקטן בעולם' },
    { href: '/breeds/maltese', label: 'מלטז: כל מה שצריך לדעת', reason: 'קטן, לבן וכמעט לא משיר' },
    { href: '/breeds/shih-tzu', label: 'שיצו: כל מה שצריך לדעת', reason: 'קטן אבל פחות שביר' },
    { href: '/breeds/cavalier', label: "קאבליר: כל מה שצריך לדעת", reason: 'רגוע וידידותי' },
    { href: '/breeds/jack-russell', label: "ג'ק ראסל: כל מה שצריך לדעת", reason: 'קטן עם הרבה אנרגיה' },
  ],
  'border-collie-price': [
    { href: '/breeds/border-collie', label: `בורדר קולי: כל מה שצריך לדעת`, reason: 'אופי, בריאות והתאמה לבית' },
    { href: '/breeds/australian-shepherd', label: 'רועה אוסטרלי: כל מה שצריך לדעת', reason: 'כלב רועים נוסף עם הרבה אנרגיה' },
  ],
  'shih-tzu-price': [
    { href: '/breeds/shih-tzu', label: `שיצו: כל מה שצריך לדעת`, reason: 'אופי, בריאות והתאמה לבית' },
    { href: '/breeds/maltese', label: 'מלטז: כל מה שצריך לדעת', reason: 'כלב קטן נוסף עם שיער ארוך' },
    { href: '/breeds/bichon', label: 'בישון פריזה: כל מה שצריך לדעת', reason: 'קטן, מתולתל וזקוק למספרה' },
  ],
  'chihuahua-price': [
    { href: '/breeds/chihuahua', label: `צ'יוואווה: כל מה שצריך לדעת`, reason: 'אופי, בריאות והתאמה לבית' },
    { href: '/breeds/yorkshire', label: 'יורקשייר טרייר: כל מה שצריך לדעת', reason: 'קטן ואמיץ, עם שיער ארוך' },
    { href: '/breeds/pomeranian', label: 'פומרניאן: כל מה שצריך לדעת', reason: 'קטן ופרוותי' },
  ],
  'chow-chow-price': [
    { href: '/breeds/chow-chow', label: `צ'או צ'או: כל מה שצריך לדעת`, reason: 'אופי, בריאות והתאמה לבית' },
    { href: '/breeds/shiba', label: 'שיבה אינו: כל מה שצריך לדעת', reason: 'עצמאי, מאסיה, וקטן יותר' },
  ],
  'husky-price': [
    { href: '/breeds/husky', label: 'האסקי סיבירי: כל מה שצריך לדעת', reason: 'למה החום הישראלי מאתגר אותו' },
    { href: '/breeds/malinois', label: 'מלינואה בלגי: כל מה שצריך לדעת', reason: 'כלב עבודה אנרגטי בגודל דומה' },
    { href: '/breeds/australian-shepherd', label: 'רועה אוסטרלי: כל מה שצריך לדעת', reason: 'אנרגיה גבוהה עם פרווה שנושרת' },
  ],
}

/* ─────────────────────────────────────────────
   גזע ← מדריכי עלויות.
   ברירת מחדל לכל גזע שאין לו מיפוי ייעודי.
   ───────────────────────────────────────────── */
/* לגזעים שיש להם שורה בטבלת המחירים אבל אין להם מדריך מחיר משלהם. */
const puppyPricesGuide: RelatedItem = {
  href: '/guides/puppy-prices',
  label: 'כמה עולה גור, לפי גזע',
  reason: 'טבלה של 25 גזעים, עם תעודות ובלי',
}
/* גזעים עם מדריך מחיר משלהם, ב-lib/guidesPrices.ts. */
const ownPriceGuides: Record<string, RelatedItem> = {
  'border-collie': { href: '/guides/border-collie-price', label: `כמה עולה גור בורדר קולי`, reason: 'גור עם תעודות 5,800-8,500 ש"ח, ומה בודקים אצל ההורים' },
  'shih-tzu': { href: '/guides/shih-tzu-price', label: `כמה עולה גור שיצו`, reason: 'עם תעודות 6,000-8,000 ש"ח, בלוח מודעות 1,500-4,000' },
  'chihuahua': { href: '/guides/chihuahua-price', label: `כמה עולה גור צ'יוואווה`, reason: 'רוב המודעות ב-1,500-3,500 ש"ח, ולמה לא משלמים יותר על "ננסי"' },
  'chow-chow': { href: '/guides/chow-chow-price', label: `כמה עולה גור צ'או צ'או`, reason: 'סביב 6,000 ש"ח, ומה הקיץ מוסיף לחשבון' },
}
const PRICED_BREEDS = new Set([
  'beagle', 'french-bulldog', 'border-collie', 'doberman', 'vizsla', 'yorkshire', 'maltese', 'poodle',
  'chihuahua', 'cane-corso', 'cocker', 'corgi', 'shih-tzu', 'dachshund',
])

const breedDefaultGuides: RelatedItem[] = [
  { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'ההוצאה החודשית האמיתית, 330-670 ש"ח' },
  { href: '/guides/dog-food-prices', label: 'כמה עולה אוכל לכלבים', reason: 'מחירון מעודכן, 135-475 ש"ח לשק' },
  { href: '/guides/spay-neuter-cost', label: 'כמה עולה עיקור וסירוס', reason: 'עיקור כלבה כ-750-2,500, סירוס זכר כ-700-1,500 ש"ח' },
  { href: '/guides/dog-license-fee', label: 'כמה עולה רישיון לכלב', reason: 'אגרה שנתית, כ-44 ש"ח לכלב מעוקר' },
]

const trainingGuide: RelatedItem = {
  href: '/guides/dog-training-cost',
  label: 'כמה עולה אילוף כלבים',
  reason: 'שיעור פרטי 300-500 ש"ח, ומה לבדוק לפני שבוחרים מאלף',
}
const groomingGuide: RelatedItem = {
  href: '/guides/dog-grooming-cost',
  label: 'כמה עולה מספרה לכלב',
  reason: 'תספורת ותחזוקת פרווה, 280-500 ש"ח',
}
const insuranceGuide: RelatedItem = {
  href: '/guides/dog-insurance',
  label: 'כמה עולה ביטוח לכלב',
  reason: 'פוליסה לגזע רגיש, 60-150 ש"ח לחודש',
}
const surgeryGuide: RelatedItem = {
  href: '/guides/dog-surgery-cost',
  label: 'כמה עולה ניתוח לכלב',
  reason: 'התרחיש היקר שכדאי להכיר מראש, 1,000-15,000 ש"ח',
}
const vetVisitGuide: RelatedItem = {
  href: '/guides/vet-visit-cost',
  label: 'כמה עולה ביקור אצל וטרינר',
  reason: 'ביקור שגרתי כ-200-300 ש"ח, וביקור חירום יקר יותר',
}
const dentalGuide: RelatedItem = {
  href: '/guides/dog-dental-cost',
  label: 'כמה עולה ניקוי אבנית לכלב',
  reason: 'נעשה בהרדמה מלאה, כ-700-1,200 ש"ח',
}
const walkerGuide: RelatedItem = {
  href: '/guides/dog-walker-cost',
  label: 'כמה עולה דוגווקר',
  reason: 'הליכה קצרה 35-75 ש"ח, ארוכה 50-125 ש"ח',
}

const labradorPriceGuide: RelatedItem = {
  href: '/guides/labrador-price',
  label: 'כמה עולה גור לברדור',
  reason: 'גור עם תעודות 9,000-12,000 ש"ח, ובלי תעודות כ-4,000-6,500',
}
const goldenPriceGuide: RelatedItem = {
  href: '/guides/golden-price',
  label: 'כמה עולה גולדן רטריבר',
  reason: 'גור עם תעודות 11,000-12,000 ש"ח, ומה לבדוק לפני',
}
const germanShepherdPriceGuide: RelatedItem = {
  href: '/guides/german-shepherd-price',
  label: 'כמה עולה רועה גרמני',
  reason: 'גור עם תעודות 4,500-7,500 ש"ח, ומה לבדוק לפני',
}
const pomeranianPriceGuide: RelatedItem = {
  href: '/guides/pomeranian-price',
  label: 'כמה עולה פומרניאן',
  reason: 'רוב המודעות 4,500-5,500 ש"ח, ועלות הטיפוח השנתית',
}
const huskyPriceGuide: RelatedItem = {
  href: '/guides/husky-price',
  label: 'כמה עולה גור האסקי',
  reason: 'בלי תעודות 1,000-5,000 ש"ח, עם תעודות 7,000-12,000',
}

/* ─────────────────────────────────────────────
   כל אשכול ← מתאם הגזע (/match).
   עד היום שום עמוד תוכן לא קישר ל-/match מגוף העמוד,
   רק ניווט וכפתורי CTA. העוגן חייב להיראות כמו שאילתה,
   וה-reason חייב לגשר על כותרת הבלוק שמדברת על עלויות.
   כל מספר כאן נגזר מהנתונים ומופיע גם כטקסט גלוי ב-/match.
   ───────────────────────────────────────────── */
const BREEDS_N = breeds.length
const QUESTIONS_N = QUESTIONS.length
const SMALL_N = breeds.filter((b) => b.size === 'קטן').length
const NO_KIDS_N = breeds.filter((b) => !b.goodWithKids).length
const KIDS_N = BREEDS_N - NO_KIDS_N
/* נגזר מאותן קבוצות שהמנוע מנקד לפיהן, ומסונן מול המאגר כדי לא
   לספור slug שאין לו גזע באתר. אותם מספרים בדיוק מוצגים ב-/match. */
const inCatalog = (slug: string): boolean => breeds.some((b) => b.slug === slug)
const HEAT_SENSITIVE_N = HEAT_SENSITIVE_LIST.filter(inCatalog).length
const HEAT_TOLERANT_N = HEAT_TOLERANT_LIST.filter(inCatalog).length
const EASY_N = EASY_FOR_BEGINNERS.filter(inCatalog).length
const DEMANDING_N = DEMANDING_FOR_BEGINNERS.filter(inCatalog).length

const matchGeneric: RelatedItem = {
  href: '/match',
  label: 'איזה כלב מתאים לי',
  reason: `לפני שמסתכלים על מחירים: ${QUESTIONS_N} שאלות, ו-3 גזעים מתוך ${BREEDS_N} עם הסבר למה דווקא הם`,
}
const matchFirstDog: RelatedItem = {
  href: '/match',
  label: 'כלב ראשון: איזה גזע מתאים לי',
  reason: `${EASY_N} גזעים מסומנים כידידותיים למתחילים, ו-${DEMANDING_N} כתובעניים`,
}
const matchApartment: RelatedItem = {
  href: '/match',
  label: 'איזה כלב מתאים לדירה',
  reason: `${SMALL_N} מתוך ${BREEDS_N} הגזעים מסומנים כקטנים, והחידון משקלל גם אנרגיה וחום`,
}
/* גרסת עמודי הערים: הבלוק שם כותרתו על עלויות, ולכן ה-reason
   חייב לגשר לעלות ולא לפתוח בנתון על גודל גזע. */
const matchApartmentCity: RelatedItem = {
  href: '/match',
  label: 'איזה כלב מתאים לדירה',
  reason: `גודל הכלב מזיז את ההוצאה החודשית יותר מכל סעיף אחר, ו-${SMALL_N} מתוך ${BREEDS_N} הגזעים מסומנים כקטנים`,
}
const matchFamily: RelatedItem = {
  href: '/match',
  label: 'איזה כלב מתאים למשפחה עם ילדים',
  reason: `${KIDS_N} מתוך ${BREEDS_N} הגזעים מסומנים כמתאימים לילדים, ו-${NO_KIDS_N} לא`,
}
const matchHeat: RelatedItem = {
  href: '/match',
  label: 'איזה כלב מתאים לקיץ הישראלי',
  reason: `${HEAT_SENSITIVE_N} גזעים מסומנים כרגישים לחום ו-${HEAT_TOLERANT_N} כעמידים בו`,
}

/* מיפוי כוונה: איזה ניסוח של המתאם מתאים לכל מדריך עלויות. */
const guideToMatch: Record<string, RelatedItem> = {
  'labrador-price': matchFamily,
  'golden-price': matchFamily,
  'pomeranian-price': matchApartment,
  'husky-price': matchHeat,
  'german-shepherd-price': matchGeneric,
  'dog-training-cost': matchFirstDog,
  'dog-walker-cost': matchFirstDog,
  'dog-boarding-cost': matchFirstDog,
  /* כל השאר נופלים ל-matchGeneric */
}

const breedToGuides: Record<string, RelatedItem[]> = {
  labrador: [labradorPriceGuide, ...breedDefaultGuides.slice(0, 3), trainingGuide],
  golden: [goldenPriceGuide, ...breedDefaultGuides.slice(0, 3), groomingGuide],
  goldendoodle: [goldenPriceGuide, groomingGuide, ...breedDefaultGuides.slice(0, 3)],
  'german-shepherd': [germanShepherdPriceGuide, ...breedDefaultGuides.slice(0, 3), trainingGuide],
  pomeranian: [pomeranianPriceGuide, groomingGuide, ...breedDefaultGuides.slice(0, 3)],
  husky: [huskyPriceGuide, ...breedDefaultGuides.slice(0, 3), trainingGuide],

  'border-collie': [...breedDefaultGuides, trainingGuide, walkerGuide],
  malinois: [...breedDefaultGuides, trainingGuide],
  'australian-shepherd': [...breedDefaultGuides, trainingGuide, walkerGuide],
  vizsla: [...breedDefaultGuides, walkerGuide],
  boxer: [...breedDefaultGuides, walkerGuide, insuranceGuide],
  beagle: [...breedDefaultGuides, walkerGuide],

  'french-bulldog': [...breedDefaultGuides, insuranceGuide, surgeryGuide],
  bulldog: [...breedDefaultGuides, insuranceGuide, surgeryGuide],
  'shih-tzu': [...breedDefaultGuides, insuranceGuide, groomingGuide],
  dachshund: [...breedDefaultGuides, insuranceGuide, surgeryGuide],

  poodle: [...breedDefaultGuides, groomingGuide, dentalGuide],
  maltese: [...breedDefaultGuides, groomingGuide, dentalGuide],
  yorkshire: [...breedDefaultGuides, groomingGuide, dentalGuide],
  cocker: [...breedDefaultGuides, groomingGuide, vetVisitGuide],
  chihuahua: [...breedDefaultGuides, dentalGuide],

  'saint-bernard': [...breedDefaultGuides, vetVisitGuide, surgeryGuide],
  'cane-corso': [...breedDefaultGuides, vetVisitGuide, trainingGuide],
  rottweiler: [...breedDefaultGuides, trainingGuide, vetVisitGuide],
  doberman: [...breedDefaultGuides, trainingGuide],
  amstaff: [...breedDefaultGuides, trainingGuide],
  corgi: [...breedDefaultGuides, trainingGuide],
  canaan: [...breedDefaultGuides, vetVisitGuide],
  mixed: [...breedDefaultGuides, vetVisitGuide],
}

/* ─────────────────────────────────────────────
   עיר ← מדריכי עלויות.
   זהה לכל הערים בכוונה: המחירים דומים ברוב הארץ,
   והפער האמיתי הוא בין רשות לרשות ובין קליניקה לקליניקה.
   מיפוי שונה לכל עיר היה יוצר בידול שאין לו כיסוי בנתונים.
   ───────────────────────────────────────────── */
const cityDefaultGuides: RelatedItem[] = [
  { href: '/guides/monthly-dog-cost', label: 'כמה עולה כלב בחודש', reason: 'התקציב החודשי המלא, 330-670 ש"ח' },
  { href: '/guides/dog-license-fee', label: 'כמה עולה רישיון לכלב', reason: 'אגרה שנתית, כ-44 ש"ח לכלב מעוקר' },
  { href: '/guides/spay-neuter-cost', label: 'כמה עולה עיקור וסירוס', reason: 'ומה לשאול את הווטרינר העירוני' },
  { href: '/guides/vet-visit-cost', label: 'כמה עולה ביקור אצל וטרינר', reason: 'ביקור שגרתי כ-200-300 ש"ח, ומה מייקר אותו' },
]

/* ─────────────────────────────────────────────
   API ציבורי
   ───────────────────────────────────────────── */
export const getRelatedForGuide = (slug: string): RelatedItem[] => guideToGuides[slug] ?? []

export const getBreedsForGuide = (slug: string): RelatedItem[] => {
  const mapped = guideToBreeds[slug]
  /* מוסיפים את המתאם רק כשכבר יש בלוק גזעים. אחרת ייווצר בלוק
     שכותרתו מדברת על גזעים ובתוכו פריט יחיד שאינו גזע. */
  if (!mapped || mapped.length === 0) return []
  return [...mapped, guideToMatch[slug] ?? matchGeneric]
}

/** כמה עולה גור מהגזע הזה: מדריך משלו אם יש, אחרת הטבלה לפי גזע. null כשאין לנו מחיר. */
export const priceGuideForBreed = (slug: string): { href: string; own: boolean } | null => {
  if (['labrador', 'golden', 'german-shepherd', 'pomeranian', 'husky'].includes(slug) || slug in ownPriceGuides) return { href: `/guides/${slug}-price`, own: true }
  return PRICED_BREEDS.has(slug) ? { href: '/guides/puppy-prices', own: false } : null
}

export const getGuidesForBreed = (slug: string): RelatedItem[] => [
  ...(slug in ownPriceGuides ? [ownPriceGuides[slug]] : PRICED_BREEDS.has(slug) ? [puppyPricesGuide] : []),
  ...(breedToGuides[slug] ?? breedDefaultGuides),
  { href: '/guides/dog-lifespan', label: 'כמה זמן כלבים חיים', reason: 'טבלה של יותר מ-60 גזעים ממחקר אחד' },
  matchGeneric,
]

export const getGuidesForCity = (_citySlug: string): RelatedItem[] => [
  ...cityDefaultGuides,
  matchApartmentCity,
]
