import { allWalks, type Walk } from './walks'

/* עמודי אזור למסלולי טיול: סינון של lib/walks.ts, בלי נתונים משלהם. */
export type WalkArea = {
  slug: string
  /** בשם העמוד: "מסלולי טיול עם כלבים בצפון". */
  inName: string
  short: string
  regions: string[]
  cities: { href: string; label: string }[]
  /** משפט אחד על עונה או על תנאים, בלי טענה שאין לה עמוד באתר. */
  tip: { text: string; href: string; link: string }
}

export const walkAreas: WalkArea[] = [
  {
    slug: 'north',
    inName: 'בצפון ובכרמל',
    short: 'צפון וכרמל',
    regions: ['צפון', 'כרמל'],
    cities: [
      { href: '/city/haifa', label: 'חיפה' },
      { href: '/city/nahariya', label: 'נהריה' },
      { href: '/city/karmiel', label: 'כרמיאל' },
      { href: '/city/afula', label: 'עפולה' },
    ],
    tip: { text: 'לפני טיול בצפון בודקים שחיסון הכלבת בתוקף, ומסתכלים איפה נמצאו לאחרונה מקרים.', href: '/rabies-map', link: 'מפת הכלבת' },
  },
  {
    slug: 'center',
    inName: 'במרכז, בשרון ובשפלה',
    short: 'מרכז, שרון ושפלה',
    regions: ['מרכז', 'שרון', 'שפלה'],
    cities: [
      { href: '/city/tel-aviv', label: 'תל אביב' },
      { href: '/city/herzliya', label: 'הרצליה' },
      { href: '/city/hadera', label: 'חדרה' },
      { href: '/city/rehovot', label: 'רחובות' },
    ],
    tip: { text: 'רוצים ים? לכל עירייה יש כלל אחר, ובחלק מהחופים אסור.', href: '/guides/dog-beaches-israel', link: 'חופי כלבים בישראל' },
  },
  {
    slug: 'jerusalem-south',
    inName: 'בירושלים ובדרום',
    short: 'ירושלים ודרום',
    regions: ['ירושלים', 'דרום'],
    cities: [
      { href: '/city/jerusalem', label: 'ירושלים' },
      { href: '/city/beer-sheva', label: 'באר שבע' },
      { href: '/city/ashkelon', label: 'אשקלון' },
      { href: '/city/ashdod', label: 'אשדוד' },
    ],
    tip: { text: 'בדרום חם גם מחוץ לקיץ. יוצאים מוקדם, ולוקחים מים גם לכלב.', href: '/guides/summer-heat', link: 'סימני מכת חום ומה עושים' },
  },
]

export const getWalkArea = (slug: string) => walkAreas.find((a) => a.slug === slug) ?? null

export const walksInArea = (a: WalkArea): Walk[] => allWalks.filter((w) => a.regions.includes(w.region))
