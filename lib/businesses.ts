import type { IconName } from '@/components/shared/Icon'
/* ════════════════════════════════════════════════════════════
   ספריית עסקים לבעלי כלבים - נתוני דמו.
   זהו הבסיס למודל ההכנסה: עסקים משלמים על נוכחות בספרייה,
   ותג "פרימיום" מסמן חבילה בתשלום. במצב אמיתי הנתונים יגיעו
   מ-Supabase; כאן מפה סטטית להמחשה.
   ════════════════════════════════════════════════════════════ */

/** קטגוריות העסקים בספרייה (source of truth לסינון). */
export const BIZ_CATEGORIES = [
  'וטרינר',
  'מספרת כלבים',
  'מאלף כלבים',
  'דוגווקר',
  'פנסיון',
  'חנות וציוד',
  'מקום ידידותי לכלבים',
] as const

export type BizCategory = (typeof BIZ_CATEGORIES)[number]

/** אייקון לכל קטגוריה מסט האייקונים של האתר. לקישוט בלבד (aria-hidden). */
export const BIZ_CATEGORY_ICON: Record<BizCategory, IconName> = {
  'וטרינר': 'health',
  'מספרת כלבים': 'brush',
  'מאלף כלבים': 'checklist',
  'דוגווקר': 'route',
  'פנסיון': 'home',
  'חנות וציוד': 'cart',
  'מקום ידידותי לכלבים': 'cup',
}

export type Business = {
  id: string
  name: string
  category: BizCategory
  city: string
  rating: number // 1-5
  reviews: number
  description: string
  tags: string[] // התמחויות/שירותים
  phone: string // לתצוגה בלבד (דמו)
  photo: string // unsplash id
  verified: boolean // "עסק מאומת"
  premium: boolean // חבילת פרימיום בתשלום
}

/** ספריית העסקים - נתוני דמו. */
export const demoBusinesses: Business[] = [
  {
    id: 'vet-mirpaa-tlv',
    name: 'מרפאת וטרינר ליבת העיר',
    category: 'וטרינר',
    city: 'תל אביב-יפו',
    rating: 4.9,
    reviews: 214,
    description:
      'הגענו לכאן ב-2 בלילה כשהכלב בלע גרב, ולא חיכינו דקה. מרפאה מלאה עם מעבדה במקום, אז תוצאות דם חוזרות תוך שעה במקום למחרת. ד"ר כהן זוכר את השם של הכלב, לא רק את התיק שלו.',
    tags: ['חירום 24/7', 'חיסונים', 'ניתוחים', 'מעבדה'],
    phone: '03-555-0101',
    photo: '/wof/still/01-park-pals.svg',
    verified: true,
    premium: true,
  },
  {
    id: 'vet-carmel-haifa',
    name: 'הכרמל וטרינרים',
    category: 'וטרינר',
    city: 'חיפה',
    rating: 4.8,
    reviews: 137,
    description:
      'אם יש לכם כלב מבוגר, זו הכתובת. הם לא ממהרים, מסבירים כל בדיקת דם בגובה העיניים, ולא דוחפים טיפולים שלא צריך. ליוו את הלברדור שלנו מגיל 9 עד 14 בלי לזרוק כסף על מה שלא עזר.',
    tags: ['רפואת זקנה', 'תזונה', 'רנטגן'],
    phone: '04-555-0102',
    photo: 'photo-1597633425046-08f5110420b5',
    verified: true,
    premium: false,
  },
  {
    id: 'vet-emek-beersheva',
    name: 'מרפאת חיות הנגב',
    category: 'וטרינר',
    city: 'באר שבע',
    rating: 4.7,
    reviews: 89,
    description:
      'פתוחים עד 8 בערב, מה שמציל כשחוזרים מהעבודה ואין כוח לרוץ. עשו פה עיקור ושבב בלי שנשבר לי הארנק, וההסבר אחרי הניתוח היה ברור ואנושי. קרוב לרמות ולנווה זאב.',
    tags: ['שבב', 'עיקור וסירוס', 'חיסונים'],
    phone: '08-555-0103',
    photo: '/wof/still/01-park-pals.svg',
    verified: true,
    premium: false,
  },
  {
    id: 'groom-pelech-tlv',
    name: 'פלאפי - מספרת כלבים',
    category: 'מספרת כלבים',
    city: 'תל אביב-יפו',
    rating: 4.9,
    reviews: 176,
    description:
      'הכלבה שלי מפחדת ממספרות, וכאן בפעם הראשונה היא לא רעדה. תור אחד בכל שעה, בלי כלובים ובלי תור של חמישה כלבים שנובחים. תספורת פודל מדויקת, והם יודעים להתיר פרווה מסובכת בלי לגזור הכול.',
    tags: ['תספורת גזעית', 'אמבטיית ספא', 'ללא כלובים'],
    phone: '03-555-0104',
    photo: '/wof/still/01-park-pals.svg',
    verified: true,
    premium: true,
  },
  {
    id: 'groom-sharon-raanana',
    name: 'מברשת זהב טיפוח',
    category: 'מספרת כלבים',
    city: 'רעננה',
    rating: 4.6,
    reviews: 64,
    description:
      'מספרה משפחתית, אבא ובת, ולא משנה אם מביאים צ׳יוואווה או סנט ברנרד. מחיר הוגן, בלי הפתעות בקופה, וגוזרים ציפורניים בלי דרמה. לא הכי מפונפן בשרון, אבל יסודי וישר.',
    tags: ['כל הגדלים', 'גזיזת ציפורניים', 'הברשה'],
    phone: '09-555-0105',
    photo: 'photo-1518717758536-85ae29035b6d',
    verified: false,
    premium: false,
  },
  {
    id: 'groom-mobile-jlm',
    name: 'ספא נייד עד הבית',
    category: 'מספרת כלבים',
    city: 'ירושלים',
    rating: 4.8,
    reviews: 92,
    description:
      'משאית טיפוח שחונה לך מתחת לבית, והכלב לא צריך לנסוע לשום מקום. שדרוג רציני לכלב הזקן שלנו שכבר לא אוהב מכוניות. עולה קצת יותר ממספרה רגילה, אבל בשביל כלב חרד זה שווה כל שקל.',
    tags: ['שירות עד הבית', 'מתאים לחרדתיים', 'גמיש בשעות'],
    phone: '02-555-0106',
    photo: 'photo-1535930891776-0c2dfb7fda1a',
    verified: true,
    premium: false,
  },
  {
    id: 'train-canine-tlv',
    name: 'אקדמיית K9 לאילוף',
    category: 'מאלף כלבים',
    city: 'תל אביב-יפו',
    rating: 5.0,
    reviews: 148,
    description:
      'חיזוק חיובי בלבד, בלי קולר חנק ובלי צעקות - וזה עובד. הגור שלנו הפסיק לנשוך רהיטים אחרי שלושה מפגשים. יקרים יותר מהממוצע, אבל המאלפת באמת מבינה התנהגות ולא רק "שב-בוא".',
    tags: ['חיזוק חיובי', 'קורס גורים', 'בעיות התנהגות'],
    phone: '03-555-0107',
    photo: 'photo-1558788353-f76d92427f16',
    verified: true,
    premium: true,
  },
  {
    id: 'train-north-haifa',
    name: 'צפון אילוף והתנהגות',
    category: 'מאלף כלבים',
    city: 'חיפה',
    rating: 4.7,
    reviews: 71,
    description:
      'בא אליך הביתה, רואה את הכלב בסביבה שלו, ומתאים תוכנית במקום נוסחה מוכנה. מתמחה בכלבים אנרגטיים - מלינואה, בורדר - שמשגעים בעלים מתחילים. עונה בוואטסאפ גם באמצע השבוע כשנתקעים.',
    tags: ['אילוף בבית', 'כלבי עבודה', 'ליווי אישי'],
    phone: '04-555-0108',
    photo: 'photo-1503256207526-0d5d80fa2f47',
    verified: true,
    premium: false,
  },
  {
    id: 'train-group-netanya',
    name: 'מגרש האילוף של נתניה',
    category: 'מאלף כלבים',
    city: 'נתניה',
    rating: 4.6,
    reviews: 58,
    description:
      'שיעור קבוצתי כל יום שלישי בערב, וזה בדיוק מה שגור צריך - ללמוד ציות כשיש עוד עשרה כלבים מסביב שמסיחים את הדעת. הכלב מתרגל חברה אחרת, ואתם פוגשים בעלים מהאזור. כיפי ויעיל, לא רק תיאוריה.',
    tags: ['שיעורים קבוצתיים', 'סוציאליזציה', 'מגרש מגודר'],
    phone: '09-555-0109',
    photo: 'photo-1591946614720-90a587da4a36',
    verified: false,
    premium: false,
  },
  {
    id: 'board-country-modiin',
    name: 'פנסיון כפר הכלבים',
    category: 'פנסיון',
    city: 'מודיעין',
    rating: 4.9,
    reviews: 203,
    description:
      'נסענו לשבוע בחו"ל וצפינו בכלב מהמצלמה כל ערב - שווה זהב לשקט הנפשי. דונם מגודר, בריכה אמיתית, וחדרים ממוזגים שזה לא מובן מאליו בקיץ. החבורה קטנה, אז הכלב לא הולך לאיבוד בעדר.',
    tags: ['מצלמות שידור', 'בריכה', 'מיזוג', 'שטח פתוח'],
    phone: '08-555-0110',
    photo: 'photo-1450778869180-41d0601e046e',
    verified: true,
    premium: true,
  },
  {
    id: 'board-seaside-netanya',
    name: 'פנסיון חוף הכלבים',
    category: 'פנסיון',
    city: 'נתניה',
    rating: 4.7,
    reviews: 96,
    description:
      'הכלב חזר מפה עייף ומאושר אחרי שבוע, עם חול בין כריות הרגליים מטיולי החוף. בלי כלובים - הם ישנים בבית ממש, וזה מורגש בכלב שרגיל לספה. קבוצות קטנות בלבד, אז לא דוחסים פנימה מי שמשלם.',
    tags: ['טיולי חוף', 'קבוצות קטנות', 'ביתי'],
    phone: '09-555-0111',
    photo: 'photo-1548199973-03cce0bbc87b',
    verified: true,
    premium: false,
  },
  {
    id: 'board-hills-jlm',
    name: 'אכסניית הרי ירושלים',
    category: 'פנסיון',
    city: 'ירושלים',
    rating: 4.5,
    reviews: 47,
    description:
      'הכלב שלנו על תרופת לב יומית, ורוב הפנסיונים פחדו לקחת. כאן נתנו לו את הכדור בזמן, כל יום, בלי בעיה. שקט הררי עם שבילי טיול אמיתיים. לא הכי גדול או מהודר, אבל אכפת להם באמת.',
    tags: ['טיולי טבע', 'ניהול תרופות', 'צרכים מיוחדים'],
    phone: '02-555-0112',
    photo: 'photo-1477884213360-7e9d7dcc1e48',
    verified: false,
    premium: false,
  },
  {
    id: 'shop-petworld-rishon',
    name: 'עולם החיות - חנות וציוד',
    category: 'חנות וציוד',
    city: 'ראשון לציון',
    rating: 4.8,
    reviews: 311,
    description:
      'מחזיקים את כל מותגי המזון הטובים, וגם את השק הגדול שאף אחד אחר לא מחזיק במלאי. המוכר באמת מבין בתזונה ולא סתם דוחף את היקר ביותר. משלוח עד הבית למחרת, וזה מציל כשנגמר האוכל בשבת.',
    tags: ['מזון פרימיום', 'משלוחים', 'ייעוץ תזונה'],
    phone: '03-555-0113',
    photo: '/wof/still/01-park-pals.svg',
    verified: true,
    premium: true,
  },
  {
    id: 'shop-boutique-tlv',
    name: 'בוטיק זנב מבושם',
    category: 'חנות וציוד',
    city: 'תל אביב-יפו',
    rating: 4.6,
    reviews: 78,
    description:
      'חנות קטנה ויקרה, אבל אם בא לכם קולר עבודת יד שלא ייקרע אחרי חודש - זה המקום. החטיפים בלי צבעי מאכל וזה מורגש. קניתי פה רתמה ליום ההולדת של הכלב והבעלים זכרה אותנו בביקור הבא.',
    tags: ['עבודת יד', 'חטיפים טבעיים', 'מתנות'],
    phone: '03-555-0114',
    photo: 'photo-1503256207526-0d5d80fa2f47',
    verified: false,
    premium: false,
  },
  {
    id: 'shop-feed-haifa',
    name: 'מחסני מזון לחיות חיפה',
    category: 'חנות וציוד',
    city: 'חיפה',
    rating: 4.7,
    reviews: 124,
    description:
      'פה קונים את שק ה-15 קילו במחיר שחנות שכונתית לא מתקרבת אליו. בלי עיצוב ובלי קפה - מחסן עם מחירים, וזה כל הרעיון. אם יש לכם כלב גדול שאוכל הרבה, החיסכון בחודש מורגש. איסוף נוח מהקריות.',
    tags: ['מחירי סיטונאות', 'מועדון לקוחות', 'שקים גדולים'],
    phone: '04-555-0115',
    photo: 'photo-1568640347023-a616a30bc3bd',
    verified: true,
    premium: false,
  },
]

/** רשימת הערים הייחודיות מתוך הדאטה - לסינון לפי עיר. */
export const BIZ_CITIES = Array.from(
  new Set(demoBusinesses.map((b) => b.city))
).sort((a, b) => a.localeCompare(b, 'he'))

/** בונה כתובת תמונת Unsplash תקנית (auto-format, q=55). */
export const bizImg = (id: string, w = 600) =>
  id.startsWith('/') ? id : `https://images.unsplash.com/${id}?w=${w}&auto=format&fit=crop&q=55`
