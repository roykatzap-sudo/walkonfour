/* ════════════════════════════════════════════════════════════
   ההזמנה הצפה לקבוצת הפייסבוק: איפה לא מציגים אותה, ומה כתוב בה.
   הקבוצה ציבורית. לכן לא מבקשים כתובת, שכונה, או באילו שעות יוצאים מהבית,
   ולא כותבים מספר חברים או דברים שלא ראינו שקורים בה.
   ════════════════════════════════════════════════════════════ */

import { EMERGENCY_CASES } from './emergencyCases'

/** מדריכים שקוראים בלחץ, בדאגה או באבל. כולל כל מצבי החירום, גם כאלה שייווספו לרשימה. */
const QUIET_GUIDES = new Set([
  ...EMERGENCY_CASES.map((c) => c.slug),
  'dog-died-what-to-do',
  'what-dogs-can-eat', 'dogs-eat-bananas', // בודקים אם מאכל רעיל
  'park-worm', 'dog-drinking-a-lot', 'dog-itching', 'dog-surgery-cost',
])

/** עמודים שלמים בלי הזמנה צפה: חירום ורפואה, כלים וטפסים, ומקומות שכבר יש בהם כפתור ברור לקבוצה. */
const QUIET_SECTIONS = [
  '/emergency', '/vet', '/health', '/health-tracker', '/rabies-map', '/laws/dog-bite',
  '/tools', '/calculator', '/food-calculator', '/dog-age', '/match', '/names', '/quiz', '/polls', '/checklists',
  '/search', '/near-me', '/map', '/waitlist', '/businesses', '/contact', '/how-we-check',
  '/facebook', '/welcome', '/soon', '/community', '/admin', '/post-kit', '/unsubscribe', '/privacy', '/terms', '/cookies', '/accessibility',
  '/ru', // ההזמנה הצפה בעברית. בעמודים ברוסית יש הזמנה ברוסית בתוך העמוד
]

export function isQuietPath(path: string): boolean {
  const p = path.replace(/\/+$/, '') || '/'
  if (QUIET_SECTIONS.some((s) => p === s || p.startsWith(s + '/'))) return true
  return p.startsWith('/guides/') && QUIET_GUIDES.has(p.slice('/guides/'.length))
}

type Invite = { title: string; sub: string }

const GUIDE_TOPICS: { match: RegExp; invite: Invite }[] = [
  { match: /cost|price|fee|insurance|vaccinations/, invite: { title: 'כמה זה עלה לכם?', sub: 'כתבו בקבוצת הפייסבוק את המחיר והעיר. זה עוזר למי שמשווה עכשיו.' } },
  { match: /beaches|parks|hike|travel|flying|transport/, invite: { title: 'הייתם שם עם הכלב?', sub: 'ספרו בקבוצת הפייסבוק איך היה ומה כדאי לדעת לפני שמגיעים.' } },
  { match: /puppy|training|leash|anxiety|alone|biting|barking|sleeping|thunder/, invite: { title: 'גם אצלכם זה ככה?', sub: 'שאלו בקבוצת הפייסבוק מה עבד לבעלי כלבים אחרים.' } },
  { match: /adoption/, invite: { title: 'מתלבטים אם לאמץ?', sub: 'שאלו בקבוצת הפייסבוק את מי שכבר אימצו.' } },
]

/** הנוסח לפי מה שקוראים עכשיו. בנייד מוצגת רק הכותרת, ולכן היא צריכה לעמוד לבד. */
export function groupInviteFor(path: string): Invite {
  if (path.startsWith('/guides/')) {
    const topic = GUIDE_TOPICS.find((t) => t.match.test(path))
    if (topic) return topic.invite
  }
  if (path.startsWith('/compare/')) return { title: 'מתלבטים בין השניים?', sub: 'שאלו בקבוצת הפייסבוק את מי שמגדל אחד מהם.' }
  if (path.startsWith('/breeds/') || path.startsWith('/articles/') || path === '/canaan-dog') {
    return { title: 'יש לכם שאלה על הגזע?', sub: 'שאלו בקבוצת הפייסבוק שלנו, גם על החלקים הפחות נוחים.' }
  }
  if (path.startsWith('/city/') || path.startsWith('/dog-parks')) {
    return { title: 'מכירים גינה טובה בעיר?', sub: 'ספרו בקבוצת הפייסבוק איפה יש צל, מים וגדר טובה.' }
  }
  if (path.startsWith('/laws')) return { title: 'קרה לכם משהו דומה?', sub: 'ספרו בקבוצת הפייסבוק מה קרה ואיך זה נגמר, בלי שמות וכתובות.' }
  if (path.startsWith('/walks') || path.startsWith('/dog-friendly')) return { title: 'הייתם שם עם הכלב?', sub: 'ספרו בקבוצת הפייסבוק איך היה ומה כדאי לדעת לפני שמגיעים.' }
  if (path === '/prices') return { title: 'שילמתם מחיר אחר?', sub: 'כתבו בקבוצת הפייסבוק מה עשיתם, באיזו עיר וכמה זה עלה.' }
  if (path.startsWith('/dog-food-prices')) return { title: 'מצאתם מחיר אחר?', sub: 'כתבו בקבוצת הפייסבוק איזה שק, באיזה משקל וכמה שילמתם.' }
  if (path === '/cities') return { title: 'מה חסר לכלבים בעיר שלכם?', sub: 'צל, ברזייה, גינה? כתבו בקבוצת הפייסבוק שלנו.' }
  if (path === '/') return { title: 'יש לכם שאלה על הכלב?', sub: 'בקבוצת הפייסבוק שלנו שואלים בעלי כלבים אחרים. לא צריך להירשם לאתר.' }
  return { title: 'נשארה לכם שאלה?', sub: 'בקבוצת הפייסבוק שלנו שואלים בעלי כלבים אחרים.' }
}
