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
  /** אותו מקום ב-OpenStreetMap: לא מוצג פעמיים, והניווט הוא לנקודה שם. */
  osmId?: string
  /** שם היישוב, רק כשהמרפאה לא בעיר עצמה אלא באזור שלה. */
  outside?: string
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

  // ── באר שבע ──
  {
    id: 'v-beer-sheva-sherman', citySlug: 'beer-sheva', kind: 'clinic',
    name: 'המרכז הווטרינרי בנגב, ד"ר שרמן',
    address: 'שומרון 62, מרכז מסחרי נאות לון', navQuery: 'שומרון 62 באר שבע',
    phone: '08-6417025', phoneNote: null,
    website: 'https://www.sherman-vet.co.il/',
    emergency: 'לפי האתר, יש שירות חירום בכל שעות היממה, גם בשבת ובחג, בתיאום בטלפון 050-7545907. לא בדקנו מי עונה בלילה.',
    sourceUrl: 'https://www.sherman-vet.co.il/sherman/%D7%A9%D7%99%D7%A8%D7%95%D7%AA%D7%99-%D7%95%D7%98%D7%A8%D7%99%D7%A0%D7%A8-%D7%97%D7%99%D7%A8%D7%95%D7%9D/', checkedAt: CHECKED,
  },
  {
    id: 'v-beer-sheva-ahavat', citySlug: 'beer-sheva', kind: 'clinic',
    name: 'אהבת החי',
    address: 'גויטיין 21', navQuery: 'גויטיין 21 באר שבע',
    phone: '08-6100696', phoneNote: null,
    website: 'https://www.ahavathachai.com/',
    emergency: 'לפי האתר, המרפאה מאוישת בכל שעות היממה ומקבלת מקרי חירום בתיאום טלפוני. לא בדקנו מי עונה בלילה.',
    sourceUrl: 'https://www.ahavathachai.com/services-4', checkedAt: CHECKED,
  },
  {
    id: 'v-beer-sheva-barnea', citySlug: 'beer-sheva', kind: 'clinic',
    name: 'מרפאה וטרינרית ברנע',
    address: 'משעול גירית 2, פינת רחוב הגמל', navQuery: 'משעול גירית 2 באר שבע',
    phone: '08-6421848', phoneNote: null,
    website: 'https://www.barnea4pets.co.il/',
    emergency: 'בדפים שבדקנו באתר לא מצאנו מידע על חירום.',
    sourceUrl: 'https://www.barnea4pets.co.il/site/contact', checkedAt: CHECKED,
  },
  {
    id: 'v-beer-sheva-ortopet-sara', citySlug: 'beer-sheva', kind: 'clinic',
    name: 'אורטו פט, סניף עמק שרה',
    address: 'הכשרת היישוב 3', navQuery: 'הכשרת היישוב 3 באר שבע',
    phone: '08-6435030', phoneNote: 'משותף לשני הסניפים.',
    website: 'https://vetvet.co.il/',
    emergency: 'בדפים שבדקנו באתר לא מצאנו מידע על חירום.',
    sourceUrl: 'https://vetvet.co.il/%D7%A6%D7%95%D7%A8-%D7%A7%D7%A9%D7%A8/', checkedAt: CHECKED,
  },
  {
    id: 'v-beer-sheva-ortopet-ashan', citySlug: 'beer-sheva', kind: 'clinic',
    name: 'אורטו פט, סניף נחל עשן',
    address: 'רפאל קלצ\'קין 4', navQuery: 'רפאל קלצ\'קין 4 באר שבע',
    phone: '08-6435030', phoneNote: 'משותף לשני הסניפים.',
    website: 'https://vetvet.co.il/',
    emergency: 'בדפים שבדקנו באתר לא מצאנו מידע על חירום.',
    sourceUrl: 'https://vetvet.co.il/%D7%A6%D7%95%D7%A8-%D7%A7%D7%A9%D7%A8/', checkedAt: CHECKED,
  },
  {
    id: 'm-beer-sheva', citySlug: 'beer-sheva', kind: 'municipal',
    name: 'המחלקה הווטרינרית העירונית באר שבע',
    address: 'המכונאי 7, עמק שרה', navQuery: 'המכונאי 7 באר שבע',
    phone: '08-6270099', phoneNote: null,
    website: 'https://www.beer-sheva.muni.il/Residents/Environment/pages/vetrinaria.aspx',
    emergency: 'לפי אתר העירייה, למחלקה יש כוננות חירום בכל שעות היממה, והפנייה היא דרך המוקד העירוני.',
    sourceUrl: 'https://www.beer-sheva.muni.il/Residents/Environment/pages/vetrinaria.aspx', checkedAt: CHECKED,
  },

  // ── עומר ──
  {
    id: 'v-omer-hospital', citySlug: 'omer', kind: 'clinic',
    name: 'בית החולים הווטרינרי בדרום',
    address: 'הכניסה הדרומית לעומר', navQuery: null,
    phone: '08-6460514', phoneNote: null,
    website: 'https://www.vethosp.co.il/',
    emergency: 'לפי האתר, סניפים אחרים של הרשת מפנים לכאן מקרי חירום. באתר מתפרסמות גם שעות מצומצמות בגלל המצב הביטחוני, בלי תאריך, ולכן מבררים בטלפון.',
    sourceUrl: 'https://www.vethosp.co.il/contact', checkedAt: CHECKED, osmId: 'node-1748700343',
  },

  // ── נהריה ──
  {
    id: 'v-nahariya-manor', citySlug: 'nahariya', kind: 'clinic',
    name: 'המרכז הווטרינרי של ד"ר יעל מנור מאירוביץ',
    address: 'ארלוזורוב 2א', navQuery: 'ארלוזורוב 2 נהריה',
    phone: '04-9923239', phoneNote: null,
    website: 'https://www.kitsy.co.il/',
    emergency: 'לפי האתר, הצוות זמין בכל שעות היממה, וטלפון החירום הוא 052-5564838. לא בדקנו מי עונה בלילה.',
    sourceUrl: 'https://www.kitsy.co.il/vetsservices/clinic/', checkedAt: CHECKED,
  },
  {
    id: 'v-nahariya-beethoven', citySlug: 'nahariya', kind: 'clinic',
    name: 'מרכז וטרינרי בטהובן, נהריה',
    address: 'פורצי כלא עכו 6', navQuery: 'פורצי כלא עכו 6 נהריה',
    phone: '04-6965636', phoneNote: 'משותף לסניפים בנהריה ובעכו.',
    website: 'https://beethoven.vet/',
    emergency: 'לפי האתר, ניתנים במרפאה גם טיפולי חירום, אבל לא מצאנו בו באילו שעות. מבררים בטלפון.',
    sourceUrl: 'https://beethoven.vet/', checkedAt: CHECKED,
  },
  {
    id: 'm-nahariya', citySlug: 'nahariya', kind: 'municipal',
    name: 'השירות הווטרינרי העירוני נהריה',
    address: 'מרפאת החיסונים: בלפור 71', navQuery: 'בלפור 71 נהריה',
    phone: '04-6267053', phoneNote: null,
    website: 'https://www.nahariya.muni.il/%D7%A9%D7%99%D7%A8%D7%95%D7%AA%D7%99%D7%9D-%D7%95%D7%98%D7%A8%D7%99%D7%A0%D7%A8%D7%99%D7%99%D7%9D-%D7%A9%D7%99%D7%A8%D7%95%D7%AA%D7%99%D7%9D-%D7%9C%D7%A4%D7%99-%D7%AA%D7%97%D7%95%D7%9D/',
    emergency: null,
    sourceUrl: 'https://www.nahariya.muni.il/%D7%A9%D7%99%D7%A8%D7%95%D7%AA%D7%99%D7%9D-%D7%95%D7%98%D7%A8%D7%99%D7%A0%D7%A8%D7%99%D7%99%D7%9D-%D7%A9%D7%99%D7%A8%D7%95%D7%AA%D7%99%D7%9D-%D7%9C%D7%A4%D7%99-%D7%AA%D7%97%D7%95%D7%9D/', checkedAt: CHECKED,
  },

  // ── עכו ──
  {
    id: 'v-akko-beethoven', citySlug: 'akko', kind: 'clinic',
    name: 'מרכז וטרינרי בטהובן, עכו',
    address: 'גדוד 22', navQuery: 'גדוד 22 עכו',
    phone: '04-6965636', phoneNote: 'משותף לסניפים בנהריה ובעכו.',
    website: 'https://beethoven.vet/',
    emergency: 'לפי האתר, ניתנים במרפאה גם טיפולי חירום, אבל לא מצאנו בו באילו שעות. מבררים בטלפון.',
    sourceUrl: 'https://beethoven.vet/%D7%9E%D7%A8%D7%A4%D7%90%D7%94-%D7%95%D7%98%D7%A8%D7%99%D7%A0%D7%A8%D7%99%D7%AA-%D7%A2%D7%9B%D7%95/', checkedAt: CHECKED,
  },

  // ── שירות עירוני בלבד: לוד, קרית גת, עפולה ──
  {
    id: 'm-lod', citySlug: 'lod', kind: 'municipal',
    name: 'השירות הווטרינרי העירוני לוד',
    address: 'שדרות יוספטל, כביש רמלה לוד, ליד בסיס מג"ב איתן', navQuery: 'השירות הווטרינרי העירוני לוד',
    phone: '08-9279934', phoneNote: null,
    website: 'https://www.lod.muni.il/he/156/',
    emergency: null,
    sourceUrl: 'https://www.lod.muni.il/he/156/', checkedAt: CHECKED,
  },
  {
    id: 'm-kiryat-gat', citySlug: 'kiryat-gat', kind: 'municipal',
    name: 'הווטרינריה העירונית קרית גת',
    address: 'חיסוני כלבת: חשוון 2', navQuery: 'חשוון 2 קרית גת',
    phone: '08-6874756', phoneNote: null,
    website: 'https://www.qiryat-gat.muni.il/%D7%95%D7%98%D7%A8%D7%99%D7%A0%D7%A8%D7%99%D7%94-%D7%A2%D7%99%D7%A8%D7%95%D7%A0%D7%99%D7%AA/',
    emergency: null,
    sourceUrl: 'https://www.qiryat-gat.muni.il/%D7%95%D7%98%D7%A8%D7%99%D7%A0%D7%A8%D7%99%D7%94-%D7%A2%D7%99%D7%A8%D7%95%D7%A0%D7%99%D7%AA/', checkedAt: CHECKED,
  },
  {
    id: 'v-afula-trumper', citySlug: 'afula', kind: 'clinic',
    name: 'המרפאה של ד"ר פביאן טרומפר',
    address: 'שרת 14', navQuery: 'שרת 14 עפולה',
    phone: '04-6528424', phoneNote: 'בתיאום מראש',
    website: 'https://petvet.org.il/',
    emergency: 'לפי האתר, המרפאה מקבלת מקרי חירום אבל לא פתוחה 24/7. מתקשרים לפני שיוצאים.',
    sourceUrl: 'https://petvet.org.il/', checkedAt: '2026-12-28',
  },
  // ── עמק יזרעאל: ליישובים האלה אין עמוד עיר, ולכן הם מופיעים בעמוד של עפולה ──
  {
    id: 'v-tivon-center', citySlug: 'afula', kind: 'clinic', outside: 'קריית טבעון',
    name: 'מרכז וטרינרי טבעון, ד"ר יואב קורן',
    address: 'כלניות 7', navQuery: 'כלניות 7 קריית טבעון',
    phone: '04-6737844', phoneNote: null,
    website: 'https://www.tivonvet.co.il/',
    emergency: 'לפי האתר, המרפאה משמשת מרכז חירום 24 שעות ביממה גם לתושבי עפולה, ונמצאת כ-25 דקות נסיעה משם.',
    sourceUrl: 'https://www.tivonvet.co.il/blank-7', checkedAt: '2026-12-29',
  },
  {
    id: 'v-ramat-yishay-leon', citySlug: 'afula', kind: 'clinic', outside: 'רמת ישי',
    name: 'המרפאה של ד"ר דוד לאון',
    address: 'החרוב 2', navQuery: 'החרוב 2 רמת ישי',
    phone: '050-8383129', phoneNote: null,
    website: 'https://www.dr-davidleon.info/',
    emergency: 'לפי האתר, יש מענה 24/7, כולל שבתות וחגים. ייעוץ בטלפון החל מ-20:30 עולה 150 ש"ח.',
    sourceUrl: 'https://www.dr-davidleon.info/', checkedAt: '2026-12-29',
  },
  {
    id: 'v-ramat-yishay-ezra', citySlug: 'afula', kind: 'clinic', outside: 'רמת ישי',
    name: 'המרפאה של ד"ר אבירם עזרא',
    address: 'מעלה הרדוף 32', navQuery: 'מעלה הרדוף 32 רמת ישי',
    phone: '04-3850044', phoneNote: null,
    website: 'https://aviram-vet.co.il/',
    emergency: null,
    sourceUrl: 'https://aviram-vet.co.il/', checkedAt: '2026-12-29',
  },
  {
    id: 'm-afula', citySlug: 'afula', kind: 'municipal',
    name: 'השירות הווטרינרי העירוני עפולה',
    address: 'הכתובת לא מופיעה בדף העירייה, שואלים בטלפון', navQuery: null,
    phone: '04-6484213', phoneNote: null,
    website: 'https://afula.muni.il/en/142/',
    emergency: null,
    sourceUrl: 'https://afula.muni.il/en/142/', checkedAt: CHECKED,
  },
]
