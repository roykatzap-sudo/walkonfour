/* ════════════════════════════════════════════════════════════
   רשויות שמפרסמות סבסוד לעיקור וסירוס של כלבים בבעלות תושבים.
   מקור אחד לשני מקומות: הטבלה ב-/guides/spay-neuter-cost והשורה בעמוד של כל עיר.
   כל שורה נקראה באתר הרשות או באתר חדשות מקומי. מוסיפים שורה רק אחרי שקוראים את המקור.
   בתחילת כל שנה בודקים מחדש: המבצעים תלויים בתקציב שנתי.
   ════════════════════════════════════════════════════════════ */

export const SPAY_CHECKED = '26 בדצמבר 2026'

export type SpaySubsidy = {
  /** עמוד העיר באתר, אם יש. */
  city: string | null
  name: string
  offer: string
  note: string
  source: string
  url: string
  /** המבצע הסתיים, ולכן בעמוד העיר מנסחים אחרת. */
  ended?: boolean
}

export const SPAY_SUBSIDIES: SpaySubsidy[] = [
  { city: 'tel-aviv', name: 'תל אביב-יפו', offer: 'ללא תשלום', note: 'עם משרד החקלאות. העמוד בלי תאריך', source: 'עיריית תל אביב-יפו', url: 'https://www.tel-aviv.gov.il/Pages/MainItemPage.aspx?webId=3af57d92-807c-43c5-8d5f-6fd455eb2776&listId=5a9823a9-22cf-40a3-8a59-e9f3305db983&itemId=10183' },
  { city: 'petah-tikva', name: 'פתח תקווה', offer: 'הנחה של 500 ש"ח', note: 'פורסם בינואר 2026. רק במרפאות מאושרות, אחרי אישור הבקשה', source: 'חדשות פתח תקווה', url: 'https://www.be106.net/207/126181' },
  { city: 'beer-sheva', name: 'באר שבע', offer: 'פרויקט מסובסד, המחיר לא פורסם', note: 'פורסם במאי 2026', source: 'חדשות באר שבע והנגב', url: 'https://br7news.co.il/he/news/news-1777826043' },
  { city: 'yehud', name: 'יהוד-מונוסון', offer: 'הנחה של 650 ש"ח לעיקור ו-500 ש"ח לסירוס', note: 'את היתרה משלמים למרפאה. מתחשבים גם במצב הכלכלי ובאימוץ', source: 'עיריית יהוד-מונוסון', url: 'https://yehud-monosson.muni.il/%D7%90%D7%92%D7%A4%D7%99-%D7%94%D7%A2%D7%99%D7%A8%D7%99%D7%99%D7%94/%D7%90%D7%92%D7%A3-%D7%90%D7%99%D7%9B%D7%95%D7%AA-%D7%94%D7%A1%D7%91%D7%99%D7%91%D7%94-%D7%95%D7%97%D7%96%D7%95%D7%AA-%D7%94%D7%A2%D7%99%D7%A8/%D7%95%D7%98%D7%A8%D7%99%D7%A0%D7%A8-%D7%A2%D7%99%D7%A8%D7%95%D7%A0%D7%99/%D7%95%D7%98%D7%A8%D7%99%D7%A0%D7%A8-%D7%A1%D7%91%D7%A1%D7%95%D7%93-%D7%A0%D7%99%D7%AA%D7%95%D7%97%D7%99-%D7%A2%D7%99%D7%A7%D7%95%D7%A8-%D7%A1%D7%99%D7%A8%D7%95%D7%A1-%D7%9C%D7%9B%D7%9C%D7%91%D7%99/' },
  { city: 'kiryat-ono', name: 'קריית אונו', offer: 'ללא תשלום', note: 'ממלאים בקשה דרך השירותים הווטרינריים. העמוד בלי תאריך', source: 'עיריית קריית אונו', url: 'https://www.kiryatono.muni.il/%D7%94%D7%A9%D7%99%D7%A8%D7%95%D7%AA-%D7%94%D7%95%D7%98%D7%A8%D7%99%D7%A0%D7%A8%D7%99/' },
  { city: 'nahariya', name: 'נהריה', offer: '50 ש"ח', note: 'מבצע לשנת 2026, אחרי בדיקת זכאות', source: 'עיריית נהריה', url: 'https://www.nahariya.muni.il/1249/' },
  { city: 'afula', name: 'עפולה', offer: 'ללא תשלום', note: 'רישום באתר העירייה. העמוד בלי תאריך', source: 'עיריית עפולה', url: 'https://www.afula.muni.il/he/427/' },
  { city: 'ashkelon', name: 'אשקלון', offer: 'מבצע מסובסד, המחיר לא פורסם', note: 'לכלבים מעל גיל חצי שנה. העמוד בלי תאריך', source: 'עיריית אשקלון', url: 'https://forms.ashkelon.muni.il/he/%D7%A2%D7%99%D7%A7%D7%95%D7%A8-%D7%95%D7%A1%D7%99%D7%A8%D7%95%D7%A1-%D7%9B%D7%9C%D7%91%D7%99%D7%9D-%D7%91%D7%91%D7%A2%D7%9C%D7%95%D7%AA/' },
  { city: null, name: 'מועצה אזורית הגלבוע', offer: 'ללא תשלום', note: 'מבצע לשנת 2026, עד שנגמרים המקומות', source: 'מועצה אזורית הגלבוע', url: 'https://www.hagilboa.org.il/%D7%9E%D7%91%D7%A6%D7%A2-%D7%A1%D7%99%D7%A8%D7%95%D7%A1-%D7%9B%D7%9C%D7%91%D7%99%D7%9D-%D7%91%D7%91%D7%A2%D7%9C%D7%95%D7%AA-2026/' },
  { city: null, name: 'מועצה אזורית מטה יהודה', offer: 'ללא תשלום', note: 'ממלאים טופס באתר המועצה. העמוד בלי תאריך', source: 'מועצה אזורית מטה יהודה', url: 'https://m-yehuda.org.il/%D7%AA%D7%9B%D7%A0%D7%99%D7%AA-%D7%9C%D7%A2%D7%99%D7%93%D7%95%D7%93-%D7%A2%D7%99%D7%A7%D7%95%D7%A8-%D7%95%D7%A1%D7%99%D7%A8%D7%95%D7%A1-%D7%9B%D7%9C%D7%91%D7%99%D7%9D/' },
  { city: 'holon', name: 'חולון', offer: 'סירוס 50-150 ש"ח, עיקור 200-300 ש"ח', note: 'הסתיים ב-30 בנובמבר 2026. כדאי לשאול אם יחזור', source: 'חדשות חולון', url: 'https://www.be106.net/87/128710', ended: true },
]

export function spaySubsidyFor(citySlug: string): SpaySubsidy | null {
  return SPAY_SUBSIDIES.find((s) => s.city === citySlug) ?? null
}
