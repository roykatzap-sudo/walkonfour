export type Community = {
  slug: string
  name: string
  district: string
  blurb: string
  accent: string
  photo: string // unsplash id
  lat: number
  lng: number
}

/* תמונות כלבים כלליות, לא של העיר. לא לשים כאן נוף של עיר (היה כאן לוס אנג'לס) ולא מותג גלוי. */
const P = {
  tlv: 'photo-1503256207526-0d5d80fa2f47',
  park: 'photo-1450778869180-41d0601e046e',
  run: 'photo-1517849845537-4d257902454a',
  city: 'photo-1612774412771-005ed8e861d2',
  golden: 'photo-1552053831-71594a27632d',
  pup: 'photo-1525253013412-55c1a69a5738',
  beach: 'photo-1530281700549-e82e7bf110d6',
  field: 'photo-1568572933382-74d440642117',
}

/**
 * ערים מרכזיות בישראל - לכל אחת קהילה משלה.
 * צבעי ה-accent מוגבלים לפלטת קרם-לברדור בלבד (זהב ראשי #c99a5b / זהב בהיר #e8c887),
 * לשמירה על אחידות מותגית וקונטרסט נגיש מעל התמונות הכהות.
 */
export const communities: Community[] = [
  { slug: 'tel-aviv',    name: 'תל אביב-יפו', district: 'גוש דן',   blurb: 'גינות הכלבים בתל אביב-יפו ובסביבה, עם ניווט לכל אחת.', accent: '#e8c887', photo: P.tlv,    lat: 32.0853, lng: 34.7818 },
  { slug: 'jerusalem',   name: 'ירושלים',      district: 'ירושלים',  blurb: 'גינות הכלבים בירושלים ובסביבה, עם ניווט לכל אחת.', accent: '#c99a5b', photo: P.park,   lat: 31.7683, lng: 35.2137 },
  { slug: 'haifa',       name: 'חיפה',         district: 'צפון',     blurb: 'גינות הכלבים בחיפה ובסביבה, עם ניווט לכל אחת.', accent: '#e8c887', photo: P.beach,  lat: 32.7940, lng: 34.9896 },
  { slug: 'rishon',      name: 'ראשון לציון',  district: 'מרכז',     blurb: 'גינות הכלבים בראשון לציון ובסביבה, עם ניווט לכל אחת.', accent: '#c99a5b', photo: P.run,    lat: 31.9730, lng: 34.7925 },
  { slug: 'petah-tikva', name: 'פתח תקווה',    district: 'מרכז',     blurb: 'גינות הכלבים בפתח תקווה ובסביבה, עם ניווט לכל אחת.', accent: '#e8c887', photo: P.field,  lat: 32.0840, lng: 34.8878 },
  { slug: 'ashdod',      name: 'אשדוד',        district: 'דרום',     blurb: 'גינות הכלבים באשדוד ובסביבה, עם ניווט לכל אחת.', accent: '#c99a5b', photo: P.beach,  lat: 31.8044, lng: 34.6553 },
  { slug: 'netanya',     name: 'נתניה',        district: 'שרון',     blurb: 'גינות הכלבים בנתניה ובסביבה, עם ניווט לכל אחת.', accent: '#e8c887', photo: P.run,    lat: 32.3215, lng: 34.8532 },
  { slug: 'beer-sheva',  name: 'באר שבע',      district: 'דרום',     blurb: 'גינות הכלבים בבאר שבע ובסביבה, עם ניווט לכל אחת.', accent: '#c99a5b', photo: P.field,  lat: 31.2520, lng: 34.7915 },
  { slug: 'holon',       name: 'חולון',        district: 'גוש דן',   blurb: 'גינות הכלבים בחולון ובסביבה, עם ניווט לכל אחת.', accent: '#e8c887', photo: P.city,   lat: 32.0167, lng: 34.7792 },
  { slug: 'ramat-gan',   name: 'רמת גן',       district: 'גוש דן',   blurb: 'גינות הכלבים ברמת גן ובסביבה, עם ניווט לכל אחת.', accent: '#c99a5b', photo: P.park,   lat: 32.0680, lng: 34.8248 },
  { slug: 'rehovot',     name: 'רחובות',       district: 'מרכז',     blurb: 'גינות הכלבים ברחובות ובסביבה, עם ניווט לכל אחת.', accent: '#e8c887', photo: P.golden, lat: 31.8928, lng: 34.8113 },
  { slug: 'herzliya',    name: 'הרצליה',       district: 'שרון',     blurb: 'גינות הכלבים בהרצליה ובסביבה, עם ניווט לכל אחת.', accent: '#c99a5b', photo: P.beach,  lat: 32.1663, lng: 34.8436 },
  { slug: 'kfar-saba',   name: 'כפר סבא',      district: 'שרון',     blurb: 'גינות הכלבים בכפר סבא ובסביבה, עם ניווט לכל אחת.', accent: '#e8c887', photo: P.field,  lat: 32.1750, lng: 34.9070 },
  { slug: 'raanana',     name: 'רעננה',        district: 'שרון',     blurb: 'גינות הכלבים ברעננה ובסביבה, עם ניווט לכל אחת.', accent: '#c99a5b', photo: P.run,    lat: 32.1848, lng: 34.8713 },
  { slug: 'modiin',      name: 'מודיעין',      district: 'מרכז',     blurb: 'גינות הכלבים במודיעין ובסביבה, עם ניווט לכל אחת.', accent: '#e8c887', photo: P.park,   lat: 31.8980, lng: 35.0104 },
  { slug: 'bat-yam',     name: 'בת ים',        district: 'גוש דן',   blurb: 'גינות הכלבים בבת ים ובסביבה, עם ניווט לכל אחת.', accent: '#c99a5b', photo: P.beach,  lat: 32.0231, lng: 34.7503 },
  { slug: 'givatayim',   name: 'גבעתיים',      district: 'גוש דן',   blurb: 'גינות הכלבים בגבעתיים ובסביבה, עם ניווט לכל אחת.', accent: '#e8c887', photo: P.city,   lat: 32.0726, lng: 34.8125 },
  { slug: 'eilat',       name: 'אילת',         district: 'דרום',     blurb: 'גינות הכלבים באילת ובסביבה, עם ניווט לכל אחת.', accent: '#c99a5b', photo: P.beach,  lat: 29.5577, lng: 34.9519 },
  { slug: 'even-yehuda', name: "אבן יהודה", district: "שרון", blurb: "מושבה ירוקה בשרון עם גינות שכונתיות ושבילים פתוחים - קצב נינוח לבוקר עם הכלב.", accent: '#c99a5b', photo: P.park, lat: 32.2671, lng: 34.8815 },
  { slug: 'ofakim', name: "אופקים", district: "דרום", blurb: "עיר נגבית עם מרחבים פתוחים וגינות כלבים שכונתיות - יוצאים מוקדם, לפני שהחום נכנס.", accent: '#e8c887', photo: P.run, lat: 31.3082, lng: 34.6131 },
  { slug: 'givat-shmuel', name: "גבעת שמואל", district: "גוש דן", blurb: "עיר קטנה וצפופה בגוש דן, אבל עם פינות כלבים חיות וקהילה שמכירה אחד את השני.", accent: '#c99a5b', photo: P.city, lat: 32.0764, lng: 34.8493 },
  { slug: 'ganot-hadar', name: "גנות הדר", district: "שרון", blurb: "יישוב קטן ושקט בשרון, עם שטחים פתוחים ופינת כלבים לבוקר רגוע.", accent: '#e8c887', photo: P.field, lat: 32.3212, lng: 34.9025 },
  { slug: 'hod-hasharon', name: "הוד השרון", district: "שרון", blurb: "עיר ירוקה בלב השרון, עם שפע פארקים וגינות שכונתיות לכל פינה.", accent: '#c99a5b', photo: P.golden, lat: 32.1558, lng: 34.8988 },
  { slug: 'hadera', name: "חדרה", district: "שרון", blurb: "בין החורשה לים - חדרה מציעה שבילים מוצלים, פארקים וגינות כלבים פזורות בשכונות.", accent: '#e8c887', photo: P.beach, lat: 32.4288, lng: 34.9277 },
  { slug: 'yehud', name: "יהוד-מונוסון", district: "מרכז", blurb: "עיר במרכז עם גינות שכונתיות נוחות ושבילים שקטים לטיול ערב עם הכלב.", accent: '#c99a5b', photo: P.pup, lat: 32.0329, lng: 34.8837 },
  { slug: 'nahariya', name: "נהריה", district: "צפון", blurb: "עיר חוף צפונית עם השדרה הירוקה והים בקצה - נעים לטייל שם עם הכלב כל השנה.", accent: '#e8c887', photo: P.park, lat: 32.9888, lng: 35.0831 },
  { slug: 'nordiya', name: "נורדיה", district: "שרון", blurb: "מושב שקט בשרון עם מרחבים פתוחים ופינת כלבים נינוחה.", accent: '#c99a5b', photo: P.run, lat: 32.3168, lng: 34.8974 },
  { slug: 'nes-tziona', name: "נס ציונה", district: "מרכז", blurb: "עיר ירוקה בשפלה עם פארקים ושפע גינות כלבים בשכונות - מרחב לבוקר רגוע ולערב חברתי.", accent: '#e8c887', photo: P.city, lat: 31.9283, lng: 34.7971 },
  { slug: 'nesher', name: "נשר", district: "צפון", blurb: "בין מורדות הכרמל לנחל, נשר מציעה שבילים מוצלים וגינות כלבים בלב הטבע.", accent: '#c99a5b', photo: P.field, lat: 32.7663, lng: 35.0471 },
  { slug: 'akko', name: "עכו", district: "צפון", blurb: "עיר חוף היסטורית בצפון, עם הטיילת לאורך הים ופינות כלבים לבוקר נעים.", accent: '#e8c887', photo: P.golden, lat: 32.9221, lng: 35.0959 },
  { slug: 'afula', name: "עפולה", district: "צפון", blurb: "בירת העמק, עם הפארק הגדול ושטחים פתוחים סביב - מרחב נדיב לטיול עם הכלב.", accent: '#c99a5b', photo: P.beach, lat: 32.6204, lng: 35.3063 },
  { slug: 'kiryat-ono', name: "קרית אונו", district: "גוש דן", blurb: "עיר ירוקה ונעימה בגוש דן, עם פארקים וגינות שכונתיות בכל רובע.", accent: '#e8c887', photo: P.pup, lat: 32.0584, lng: 34.8602 },
  { slug: 'kiryat-gat', name: "קרית גת", district: "דרום", blurb: "עיר בלב השפלה הדרומית, עם פארקים פתוחים וגינות כלבים שכונתיות.", accent: '#c99a5b', photo: P.park, lat: 31.6027, lng: 34.7613 },
  { slug: 'kiryat-yam', name: "קרית ים", district: "צפון", blurb: "עיר חוף בקריות, עם הטיילת לאורך הים ופינות כלבים נוחות לבוקר.", accent: '#e8c887', photo: P.run, lat: 32.8488, lng: 35.0735 },
  { slug: 'ramla', name: "רמלה", district: "מרכז", blurb: "עיר במרכז עם פארקים ושטחים פתוחים וגינות כלבים פזורות בשכונות.", accent: '#c99a5b', photo: P.city, lat: 31.9314, lng: 34.8651 },
  { slug: 'ramat-hasharon', name: "רמת השרון", district: "גוש דן", blurb: "עיר ירוקה ומרווחת בגוש דן, עם פארקים גדולים ושפע פינות כלבים.", accent: '#e8c887', photo: P.field, lat: 32.1392, lng: 34.8443 },
  { slug: 'shoham', name: "שוהם", district: "מרכז", blurb: "יישוב ירוק ומתוכנן במרכז, עם פארקים ושבילים נוחים וגינות בכל שכונה.", accent: '#c99a5b', photo: P.golden, lat: 31.9999, lng: 34.9467 },
  { slug: 'tel-mond', name: "תל מונד", district: "שרון", blurb: "מושבה ירוקה בשרון עם פרדסים, שבילים שקטים ופינת כלבים נינוחה.", accent: '#e8c887', photo: P.beach, lat: 32.2537, lng: 34.9174 },
  { slug: 'omer', name: "עומר", district: "דרום", blurb: "יישוב ירוק ושקט ליד באר שבע, עם מרחבים פתוחים לטיול עם הכלב.", accent: '#c99a5b', photo: P.pup, lat: 31.2654, lng: 34.8482 },
  { slug: 'katzrin', name: "קצרין", district: "צפון", blurb: "בירת הגולן, מוקפת טבע פתוח. בהרבה שמורות באזור אסור להיכנס עם כלב.", accent: '#e8c887', photo: P.park, lat: 32.9932, lng: 35.6830 },
  { slug: 'kadima-tzoran', name: "קדימה-צורן", district: "שרון", blurb: "יישוב ירוק בשרון עם שטחים חקלאיים פתוחים ופינות כלבים שקטות.", accent: '#c99a5b', photo: P.run, lat: 32.2795, lng: 34.9307 },
  { slug: 'mevaseret', name: "מבשרת ציון", district: "ירושלים", blurb: "יישוב הררי בפאתי ירושלים, ליד עין חמד והקסטל, ששם מותר עם רצועה ומחסום פה.", accent: '#e8c887', photo: P.city, lat: 31.8023, lng: 35.1464 },
  { slug: 'or-yehuda', name: "אור יהודה", district: "גוש דן", blurb: "עיר בגוש דן עם פארקים שכונתיים וגינות כלבים נוחות לבוקר ולערב.", accent: '#c99a5b', photo: P.field, lat: 32.0279, lng: 34.8570 },
  { slug: 'kfar-yona', name: "כפר יונה", district: "שרון", blurb: "עיר צומחת בשרון עם שכונות ירוקות חדשות ושפע גינות כלבים.", accent: '#e8c887', photo: P.golden, lat: 32.3172, lng: 34.9332 },
  // נוספו 2026-12-14: ערים עם 4 גינות ממופות ומעלה שלא היה להן דף. הקואורדינטה = חציון מיקומי הגינות בעיר.
  { slug: 'ashkelon', name: "אשקלון", district: "דרום", blurb: "גינות הכלבים באשקלון ובסביבה, עם ניווט לכל אחת.", accent: '#e8c887', photo: P.beach, lat: 31.6715, lng: 34.5764 },
  { slug: 'beer-yaakov', name: "באר יעקב", district: "מרכז", blurb: "גינות הכלבים בבאר יעקב ובסביבה, עם ניווט לכל אחת.", accent: '#c99a5b', photo: P.city, lat: 31.9404, lng: 34.8319 },
  { slug: 'yavne', name: "יבנה", district: "מרכז", blurb: "גינות הכלבים ביבנה ובסביבה, עם ניווט לכל אחת.", accent: '#e8c887', photo: P.field, lat: 31.8735, lng: 34.7343 },
  { slug: 'rosh-haayin', name: "ראש העין", district: "מרכז", blurb: "גינות הכלבים בראש העין ובסביבה, עם ניווט לכל אחת.", accent: '#c99a5b', photo: P.park, lat: 32.0934, lng: 34.9693 },
  { slug: 'kiryat-ata', name: "קרית אתא", district: "צפון", blurb: "גינות הכלבים בקרית אתא ובסביבה, עם ניווט לכל אחת.", accent: '#e8c887', photo: P.run, lat: 32.8077, lng: 35.1304 },
  { slug: 'gan-yavne', name: "גן יבנה", district: "דרום", blurb: "גינות הכלבים בגן יבנה ובסביבה, עם ניווט לכל אחת.", accent: '#c99a5b', photo: P.golden, lat: 31.7906, lng: 34.7035 },
  { slug: 'pardes-hanna', name: "פרדס חנה-כרכור", district: "שרון", blurb: "גינות הכלבים בפרדס חנה-כרכור ובסביבה, עם ניווט לכל אחת.", accent: '#e8c887', photo: P.pup, lat: 32.4734, lng: 34.9854 },
  { slug: 'karmiel', name: "כרמיאל", district: "צפון", blurb: "גינות הכלבים בכרמיאל ובסביבה, עם ניווט לכל אחת.", accent: '#c99a5b', photo: P.park, lat: 32.9138, lng: 35.2892 },
  { slug: 'lod', name: "לוד", district: "מרכז", blurb: "גינות הכלבים בלוד ובסביבה, עם ניווט לכל אחת.", accent: '#e8c887', photo: P.city, lat: 31.9496, lng: 34.8806 },
  { slug: 'kiryat-bialik', name: "קרית ביאליק", district: "צפון", blurb: "גינות הכלבים בקרית ביאליק ובסביבה, עם ניווט לכל אחת.", accent: '#c99a5b', photo: P.field, lat: 32.8394, lng: 35.0957 },
  { slug: 'sderot', name: "שדרות", district: "דרום", blurb: "גינות הכלבים בשדרות ובסביבה, עם ניווט לכל אחת.", accent: '#e8c887', photo: P.run, lat: 31.5319, lng: 34.5970 },
  { slug: 'harish', name: "חריש", district: "צפון", blurb: "גינות הכלבים בחריש ובסביבה, עם ניווט לכל אחת.", accent: '#c99a5b', photo: P.golden, lat: 32.4622, lng: 35.0470 },
  { slug: 'mazkeret-batya', name: "מזכרת בתיה", district: "מרכז", blurb: "גינות הכלבים במזכרת בתיה ובסביבה, עם ניווט לכל אחת.", accent: '#e8c887', photo: P.pup, lat: 31.8521, lng: 34.8469 },
]

export const img = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?w=${w}&auto=format&fit=crop&q=55`

export const getCommunity = (slug: string) =>
  communities.find((c) => c.slug === slug) ?? null
