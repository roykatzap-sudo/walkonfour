/* ════════════════════════════════════════════════════════════
   מרפאות ושירותים וטרינריים עירוניים שנבדקו ידנית. לעדכן ביד.
   נכנס לכאן רק מקום שהאתר הרשמי שלו נפתח בפועל בתאריך checkedAt,
   ורק מה שכתוב באתר הזה. מקום שמופיע במדריכים בלבד לא מתפרסם.
   emergency: מה שהאתר אומר על חירום, תמיד בלשון "לפי האתר".
   אף פעם לא "פתוח עכשיו". שעות לא נשמרות כאן כי הן משתנות.
   הסדר בתצוגה הוא לפי א״ב. זה לא דירוג ולא המלצה.
   ════════════════════════════════════════════════════════════ */

export type VetKind = 'clinic' | 'municipal'

export type VerifiedVet = {
  id: string
  /** slug של העיר ב-lib/communities. */
  citySlug: string
  kind: VetKind
  name: string
  address: string
  /** כתובת לחיפוש ב-Waze. null כשאין באתר מספר בית. */
  navQuery: string | null
  /** בתבנית מקומית קריאה, בלי קידומת בינלאומית. */
  phone: string
  /** שלוחה או הסבר קצר ליד הטלפון. */
  phoneNote: string | null
  website: string
  /** מה המקור אומר על חירום. null כשלא נבדק או כשלא רלוונטי. */
  emergency: string | null
  sourceUrl: string
  checkedAt: string
}

const CHECKED = '2026-12-16'
const ASHKELON_MUNI =
  'https://ashkelon.muni.gov.il/he/%D7%94%D7%A2%D7%99%D7%A8%D7%99%D7%99%D7%94/%D7%99%D7%97%D7%99%D7%93%D7%95%D7%AA-%D7%94%D7%A8%D7%A9%D7%95%D7%AA/%D7%90%D7%92%D7%A3-%D7%A9%D7%99%D7%A4%D7%95%D7%A8-%D7%A4%D7%A0%D7%99-%D7%94%D7%A2%D7%99%D7%A8/%D7%95%D7%98%D7%A8%D7%99%D7%A0%D7%A8%D7%99%D7%94'
const HADERA_MUNI =
  'https://www.hadera.muni.il/%D7%90%D7%92%D7%A4%D7%99%D7%9D-%D7%95%D7%9E%D7%97%D7%9C%D7%A7%D7%95%D7%AA/%D7%90%D7%92%D7%A3-%D7%AA%D7%91%D7%95%D7%A8/%D7%9E%D7%97%D7%9C%D7%A7%D7%94-%D7%95%D7%95%D7%98%D7%A8%D7%99%D7%A0%D7%A8%D7%99%D7%AA/'
const BEST_FRIENDS = 'https://best-friends.co.il/%D7%9E%D7%A8%D7%A4%D7%90%D7%94-%D7%90%D7%A9%D7%A7%D7%9C%D7%95%D7%9F/'

export const verifiedVets: VerifiedVet[] = [
  // ── אשקלון ──
  {
    id: 'v-ashkelon-medical-center', citySlug: 'ashkelon', kind: 'clinic',
    name: 'המרכז הרפואי לבעלי חיים אשקלון',
    address: 'הדרור 31, אפרידר', navQuery: 'הדרור 31 אשקלון',
    phone: '08-6714343', phoneNote: null,
    website: 'https://www.vet2pet.co.il/',
    emergency: 'לפי האתר, אין במרפאה שירות חירום מחוץ לשעות הפעילות, והיא מפנה לבית החולים הווטרינרי בבית דגן.',
    sourceUrl: 'https://www.vet2pet.co.il/', checkedAt: CHECKED,
  },
  {
    id: 'v-ashkelon-haverim', citySlug: 'ashkelon', kind: 'clinic',
    name: 'חברים אשקלון',
    address: 'אייר 7, שכונת נווה הדרים', navQuery: 'אייר 7 אשקלון',
    phone: '08-6750368', phoneNote: null,
    website: BEST_FRIENDS,
    emergency: 'לפי האתר, לרשת יש קו חירום טלפוני שפועל רק בחלק מהשעות: 1-700-722-200, שלוחה 0.',
    sourceUrl: BEST_FRIENDS, checkedAt: CHECKED,
  },
  {
    id: 'v-ashkelon-letlive', citySlug: 'ashkelon', kind: 'clinic',
    name: 'תנו לחיות לחיות, מרפאת אשקלון',
    address: 'רחוב העבודה פינת בורוכוב', navQuery: 'העבודה פינת בורוכוב אשקלון',
    phone: '03-6241776', phoneNote: 'שלוחה 7. מרפאה של עמותה, ולפי האתר מתאמים הגעה בטלפון.',
    website: 'https://www.letlive.org.il/?page_id=94',
    emergency: 'באתר לא מצאנו מידע על חירום בסניף הזה.',
    sourceUrl: 'https://www.letlive.org.il/?page_id=94', checkedAt: CHECKED,
  },
  {
    id: 'm-ashkelon', citySlug: 'ashkelon', kind: 'municipal',
    name: 'השירות הווטרינרי העירוני אשקלון',
    address: 'צה"ל 39', navQuery: 'צה"ל 39 אשקלון',
    phone: '08-6795333', phoneNote: null,
    website: ASHKELON_MUNI, emergency: null, sourceUrl: ASHKELON_MUNI, checkedAt: CHECKED,
  },

  // ── חדרה ──
  {
    id: 'v-hadera-stern', citySlug: 'hadera', kind: 'clinic',
    name: 'המרכז הווטרינרי לחיות מחמד בחדרה, ד"ר איתי שטרן',
    address: 'ירושלים 1', navQuery: 'ירושלים 1 חדרה',
    phone: '04-6226202', phoneNote: null,
    website: 'https://itai-vet.co.il/',
    emergency: 'לפי האתר, רפואת חירום ניתנת רק ללקוחות המרפאה.',
    sourceUrl: 'https://itai-vet.co.il/contact-us/', checkedAt: CHECKED,
  },
  {
    id: 'v-hadera-aharonson', citySlug: 'hadera', kind: 'clinic',
    name: 'וטרינרים מסביב לשעון',
    address: 'אהרון אהרונסון 33', navQuery: 'אהרונסון 33 חדרה',
    phone: '1-700-500-509', phoneNote: null,
    website: 'https://veterinar.org.il/',
    emergency: 'למרות השם, באתר לא מצאנו מידע על שירות בלילה או בשבת. מבררים בטלפון.',
    sourceUrl: 'https://veterinar.org.il/', checkedAt: CHECKED,
  },
  {
    id: 'v-hadera-ronen', citySlug: 'hadera', kind: 'clinic',
    name: 'ד"ר נעם רונן, מרכזים וטרינריים',
    address: 'רחוב יפה נוף. מספר הבית לא מופיע באתר, שואלים בטלפון', navQuery: null,
    phone: '04-6208716', phoneNote: null,
    website: 'https://www.dr-noamronen.co.il/',
    emergency: 'לפי האתר, במקרי חירום מתקשרים למספר הזה בכל שעות היממה. לא בדקנו מי עונה בלילה.',
    sourceUrl: 'https://www.dr-noamronen.co.il/', checkedAt: CHECKED,
  },
  {
    id: 'v-hadera-olga', citySlug: 'hadera', kind: 'clinic',
    name: 'וטרינר באולגה',
    address: 'החלוץ 16, גבעת אולגה', navQuery: 'החלוץ 16 חדרה',
    phone: '073-7313737', phoneNote: null,
    website: 'https://olgavet.com/',
    emergency: 'באתר יש עמוד בשם "טיפול 24 שעות", אבל שעות הפעילות שכתובות בו מוגבלות ואין בו מספר חירום נפרד. מבררים בטלפון.',
    sourceUrl: 'https://olgavet.com/faq/emergency', checkedAt: CHECKED,
  },
  {
    id: 'v-hadera-halevi', citySlug: 'hadera', kind: 'clinic',
    name: 'ד"ר משה הלוי, מרפאה לחיות בית וציפורים',
    address: 'משמר הים 34, גבעת אולגה', navQuery: 'משמר הים 34 חדרה',
    phone: '050-5288570', phoneNote: null,
    website: 'https://www.i-vet.info/',
    emergency: 'לפי האתר, יש זמינות גם מחוץ לשעות הפתיחה, 24 שעות, כולל ביקורי בית. לא בדקנו מי עונה בלילה.',
    sourceUrl: 'https://www.i-vet.info/', checkedAt: CHECKED,
  },
  {
    id: 'm-hadera', citySlug: 'hadera', kind: 'municipal',
    name: 'השירות הווטרינרי העירוני חדרה',
    address: 'פרידלנדר 16', navQuery: 'פרידלנדר 16 חדרה',
    phone: '04-6303826', phoneNote: null,
    website: HADERA_MUNI, emergency: null, sourceUrl: HADERA_MUNI, checkedAt: CHECKED,
  },
]
