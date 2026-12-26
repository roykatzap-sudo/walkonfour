import { communities } from './communities'

/* הערים שאפשר לבחור בסקרים: כל ערי הקהילה, ועוד יישובים שאין להם דף עיר באתר.
   הכתובות קבועות: הן נשמרות עם ההצבעה ומופיעות בפוסטים (walkonfour.org/p/<סקר>/<עיר>).
   יישוב שיש לו גינות באתר מקבל כאן את אותה כתובת כמו ב-lib/parkPaths.ts. */

export type PollCity = { slug: string; name: string }

const EXTRA: PollCity[] = [
  { slug: 'or-akiva', name: 'אור עקיבא' },
  { slug: 'beit-shean', name: 'בית שאן' },
  { slug: 'beit-shemesh', name: 'בית שמש' },
  { slug: 'binyamina-givat-ada', name: 'בנימינה-גבעת עדה' },
  { slug: 'gedera', name: 'גדרה' },
  { slug: 'dimona', name: 'דימונה' },
  { slug: 'zichron-yaakov', name: 'זכרון יעקב' },
  { slug: 'tiberias', name: 'טבריה' },
  { slug: 'tirat-carmel', name: 'טירת כרמל' },
  { slug: 'yokneam-illit', name: 'יקנעם עילית' },
  { slug: 'migdal-haemek', name: 'מגדל העמק' },
  { slug: 'nof-hagalil', name: 'נוף הגליל' },
  { slug: 'netivot', name: 'נתיבות' },
  { slug: 'arad', name: 'ערד' },
  { slug: 'kiryat-tivon', name: 'קריית טבעון' },
  { slug: 'kiryat-motzkin', name: 'קריית מוצקין' },
  { slug: 'kiryat-shmona', name: 'קריית שמונה' },
  { slug: 'rosh-pina', name: 'ראש פינה' },
]

export const pollCities: PollCity[] = [
  ...communities.map(({ slug, name }) => ({ slug, name })),
  ...EXTRA.filter((e) => !communities.some((c) => c.slug === e.slug)),
]

/** כתיב אחר באנגלית לאותה עיר. מתורגם רק בקישור הקצר, לא נשמר עם ההצבעה. */
const ALIASES: Record<string, string> = {
  acre: 'akko', acco: 'akko', 'rishon-letzion': 'rishon', 'rishon-lezion': 'rishon', 'petach-tikva': 'petah-tikva', 'beersheba': 'beer-sheva',
  'mevaseret-zion': 'mevaseret', yokneam: 'yokneam-illit', teveria: 'tiberias', tveria: 'tiberias', 'bet-shean': 'beit-shean',
  binyamina: 'binyamina-givat-ada', tivon: 'kiryat-tivon', 'tirat-hacarmel': 'tirat-carmel', 'nazareth-illit': 'nof-hagalil', 'zikhron-yaakov': 'zichron-yaakov',
}

const BY_SLUG = new Map(pollCities.map((c) => [c.slug, c]))

export const getPollCity = (slug: unknown): PollCity | undefined => (typeof slug === 'string' ? BY_SLUG.get(slug) : undefined)

export const pollCityName = (slug: string | null | undefined): string | null => getPollCity(slug)?.name ?? null

/** מה שנכתב בקישור, כולל אותיות גדולות וכתיב אחר. */
export function resolvePollCity(raw: string | null | undefined): PollCity | undefined {
  const s = raw?.trim().toLowerCase().replace(/[\s_]+/g, '-')
  return s ? getPollCity(ALIASES[s] ?? s) : undefined
}
