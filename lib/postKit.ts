/* ════════════════════════════════════════════════════════════
   ערכת פוסטים לפייסבוק: תמונה מוכנה + טקסט מוכן, מתוך הנתונים האמיתיים של האתר.
   ארבעה סוגים:
     city   - גינות הכלבים בעיר (לקבוצות מקומיות)
     quiz   - שאלה מחידון החוקים (מזמינה תגובות)
     food   - שאלה מחידון האוכל (מזמינה תגובות)
     price  - טבלת מחירים לפי נושא (פוסט ששומרים, ומזמין אנשים לספר כמה שילמו)
     check  - רשימה קצרה לשמירה (מה בודקים, מה שואלים), עם שאלה בסוף
     answer - תשובה קצרה למצב חירום (פוסט ששומרים)
     poll   - תוצאות של סקר. התמונה ותיאורה נבנים מההצבעות ברגע הפתיחה, ולכן אין מספרים בטקסט הפוסט.
   הטקסט והתמונה נבנים מאותו מקור, כדי שלא יהיה פער בין הפוסט לאתר.
   אין כאן שום נתון מומצא: ספירות מ-cityHubs, שאלות מ-lawQuiz, תשובות מ-quickAnswer.
   ════════════════════════════════════════════════════════════ */

import { allCityHubs, getCityHub } from '@/lib/cityHubs'
import { parkCountText } from '@/lib/cityCounts'
import { isNamedPark, parkTitle } from '@/components/city/CityParksList'
import { lawQuiz } from '@/lib/lawQuiz'
import { foodAsk, foodQuiz } from '@/lib/foodQuiz'
import { getGuide } from '@/lib/guides'
import { EMERGENCY_CASES } from '@/lib/emergencyCases'
import { polls } from '@/lib/polls'
import { CHECK_CARDS } from '@/lib/checkCards'
import { PRICE_GROUPS, type PriceRow } from '@/lib/priceList'

const SITE = 'https://walkonfour.org'
const LETTERS = ['א', 'ב', 'ג', 'ד']

export type KitPost = {
  id: string
  kind: 'city' | 'quiz' | 'food' | 'price' | 'check' | 'answer' | 'poll'
  /** כותרת קצרה לרשימה בעמוד הערכה. */
  label: string
  /** נתיב התמונה (1080x1350). */
  image: string
  /** תיאור התמונה, לשדה "טקסט חלופי" בפייסבוק. */
  alt: string
  /** הקישור עם תיוג, כדי שנדע איזה פוסט הביא כניסות. */
  link: string
  /** הטקסט בלי הקישור. */
  body: string
  /** השורה שמציגה את הקישור (מודבקת בסוף הפוסט או בתגובה הראשונה). */
  linkLine: string
}

export type CityCard = { slug: string; name: string; count: number; countText: string; parks: { title: string; where: string }[] }

/** עד חמש גינות להצגה בתמונה: קודם גינות עם שם, אחר כך גינות שיש להן רחוב קרוב. בלי כפילויות. */
export function cityCard(slug: string): CityCard | null {
  const hub = getCityHub(slug)
  if (!hub || hub.parks.length === 0) return null
  const seen = new Set<string>()
  const rows: { title: string; where: string }[] = []
  const ordered = [...hub.parks.filter(isNamedPark), ...hub.parks.filter((p) => !isNamedPark(p) && (p.near || p.hood))]
  for (const p of ordered) {
    const title = parkTitle(p)
    if (seen.has(title)) continue
    seen.add(title)
    const where = isNamedPark(p)
      ? (p.near ? `ליד ${p.near}` : p.address || p.hood || '')
      : (p.near && p.hood ? p.hood : '')
    rows.push({ title, where: where || '' })
    if (rows.length === 5) break
  }
  return { slug, name: hub.community.name, count: hub.parks.length, countText: parkCountText(hub), parks: rows }
}

function tagged(path: string, campaign: string): string {
  return `${SITE}${path}?utm_source=fb_post&utm_campaign=${campaign}`
}

export function cityPosts(): KitPost[] {
  return allCityHubs()
    .map((h) => cityCard(h.community.slug))
    .filter((c): c is CityCard => !!c && c.parks.length >= 3)
    .map((c) => {
      const link = tagged(`/city/${c.slug}`, `city-${c.slug}`)
      return {
        id: `city-${c.slug}`,
        kind: 'city' as const,
        label: `${c.name} (${c.countText})`,
        image: `/og/post?k=city&s=${c.slug}`,
        alt: `רשימה: ${c.parks.length} מתוך ${c.count} גינות הכלבים ב${c.name} ובסביבה. ${c.parks.map((p) => p.title).join(', ')}.`,
        link,
        body: [
          `ריכזתי במקום אחד את גינות הכלבים ב${c.name}: ${c.countText}, ולכל אחת כפתור ניווט.`,
          '',
          `בתמונה ${c.parks.length} מהן.`,
          '',
          'מכירים גינה שחסרה, או אחת שכבר לא קיימת? כתבו לי ואתקן.',
        ].join('\n'),
        linkLine: `הרשימה המלאה, עם ניווט לכל גינה:\n${link}`,
      }
    })
}

export function quizPosts(): KitPost[] {
  return lawQuiz.map((q, i) => {
    const link = tagged('/quiz', `quiz-${i + 1}`)
    return {
      id: `quiz-${i + 1}`,
      kind: 'quiz' as const,
      label: q.q,
      image: `/og/post?k=quiz&n=${i + 1}`,
      alt: `שאלה מחידון חוקי הכלבים: ${q.q} האפשרויות: ${q.options.map((o, j) => `${LETTERS[j]}. ${o}`).join('; ')}.`,
      link,
      body: [
        'שאלה לבעלי כלבים, בלי לבדוק קודם:',
        '',
        q.q,
        '',
        ...q.options.map((o, j) => `${LETTERS[j]}. ${o}`),
        '',
        'מה לדעתכם התשובה? כתבו בתגובות.',
      ].join('\n'),
      linkLine: `התשובה, עם הסעיף בחוק, נמצאת בחידון (עשר שאלות, שתי דקות):\n${link}`,
    }
  })
}

export function foodPosts(): KitPost[] {
  const all: { q: string; options: string[]; slug?: string }[] = [...foodQuiz, ...foodAsk]
  return all.map((q, i) => {
    const link = tagged(q.slug ? `/food/${q.slug}` : '/quiz/food', `food-${i + 1}`)
    return {
      id: `food-${i + 1}`,
      kind: 'food' as const,
      label: q.q,
      image: `/og/post?k=food&n=${i + 1}`,
      alt: `שאלה מחידון האוכל לכלבים: ${q.q} האפשרויות: ${q.options.map((o, j) => `${LETTERS[j]}. ${o}`).join('; ')}.`,
      link,
      body: [
        q.q,
        '',
        ...q.options.map((o, j) => `${LETTERS[j]}. ${o}`),
        '',
        'מה הייתם עונים? ומה הדבר הכי מוזר שהכלב שלכם אכל?',
      ].join('\n'),
      linkLine: q.slug ? `התשובה, עם הסבר ומקור:\n${link}` : `התשובה, עם הסבר ומקור, נמצאת בחידון (עשר שאלות, שתי דקות):\n${link}`,
    }
  })
}

/** שאלת הפתיחה של כל פוסט מחירים. הטקסט פונה לניסיון של הקוראים, כי זה מה שמביא תגובות. */
const PRICE_ASK: Record<string, { title: string; open: string; ask: string }> = {
  must: { title: 'מה חובה לשלם לפי החוק?', open: 'רישיון, חיסון כלבת ושבב. אלה המחירים:', ask: 'איפה חיסנתם השנה, אצל הווטרינר העירוני או אצל וטרינר פרטי?' },
  vet: { title: 'כמה עולה וטרינר?', open: 'לפני שמאשרים בדיקה, טוב לדעת מה המחיר הסביר:', ask: 'כמה שילמתם בפעם האחרונה, ובאיזו עיר?' },
  away: { title: 'כמה עולה שמירה על כלב?', open: 'פנסיון, דוגיסיטר או דוגווקר. המחירים לכלב אחד, מחוץ לחגים:', ask: 'מי שומר על הכלב שלכם כשאתם נוסעים, וכמה זה עולה לכם?' },
  daily: { title: 'כמה עולים אוכל, מספרה ואילוף?', open: 'כמה עולה הכלב ביום יום, עוד לפני הווטרינר:', ask: 'על מה אתם מוציאים הכי הרבה, ועל מה ויתרתם?' },
  'new-dog': { title: 'כמה עולה להביא כלב?', open: 'אימוץ, ומחירי גורים עם תעודות יוחסין:', ask: 'איך הגיע אליכם הכלב, אימוץ או קנייה? ומה ההוצאה שהכי הפתיעה אתכם אחר כך?' },
}

export function priceCard(id: string): { title: string; rows: PriceRow[] } | null {
  const g = PRICE_GROUPS.find((x) => x.id === id)
  const a = PRICE_ASK[id]
  return g && a ? { title: a.title, rows: g.rows.slice(0, 7) } : null
}

export function pricePosts(): KitPost[] {
  return PRICE_GROUPS.filter((g) => PRICE_ASK[g.id]).map((g) => {
    const a = PRICE_ASK[g.id]!
    const rows = priceCard(g.id)!.rows
    const link = tagged('/prices', `price-${g.id}`)
    return {
      id: `price-${g.id}`,
      kind: 'price' as const,
      label: a.title,
      image: `/og/post?k=price&s=${g.id}`,
      alt: `טבלת מחירים: ${rows.map((r) => `${r.label} ${r.price}`).join('; ')}.`,
      link,
      body: [a.open, '', ...rows.map((r) => `${r.label}: ${r.price}`), '', a.ask].join('\n'),
      linkLine: `כל המחירים בעמוד אחד, עם המקורות:\n${link}`,
    }
  })
}

export function checkPosts(): KitPost[] {
  return CHECK_CARDS.map((c) => {
    const link = tagged(c.href, `check-${c.id}`)
    return {
      id: `check-${c.id}`,
      kind: 'check' as const,
      label: c.title,
      image: `/og/post?k=check&s=${c.id}`,
      alt: `${c.title} ${c.rows.map((r, i) => `${i + 1}. ${r}`).join('; ')}.`,
      link,
      body: [c.open, '', ...c.rows.map((r) => `• ${r}`), '', c.ask].join('\n'),
      linkLine: `המדריך המלא, עם המקורות:\n${link}`,
    }
  })
}

export function answerPosts(): KitPost[] {
  const out: KitPost[] = []
  for (const c of EMERGENCY_CASES) {
    const g = getGuide(c.slug)
    if (!g?.quickAnswer) continue
    const link = tagged(`/guides/${c.slug}`, `answer-${c.slug}`)
    out.push({
      id: `answer-${c.slug}`,
      kind: 'answer',
      label: c.q,
      image: `/og/post?k=answer&s=${c.slug}`,
      alt: `${c.q} ${g.quickAnswer}`,
      link,
      body: [c.q, '', g.quickAnswer, '', 'שמרו את הפוסט, שיהיה בהישג יד כשצריך.'].join('\n'),
      linkLine: `המדריך המלא, עם המקורות:\n${link}`,
    })
  }
  return out
}

export function pollPosts(): KitPost[] {
  return polls.map((p) => {
    const link = `${SITE}/p/${p.slug}`
    return {
      id: `poll-${p.slug}`,
      kind: 'poll' as const,
      label: p.q,
      image: `/og/post?k=poll&s=${p.slug}`,
      alt: '',
      link,
      body: [p.q, '', 'התוצאות עד עכשיו בתמונה.', '', p.prompt].join('\n'),
      linkLine: `עוד לא הצבעתם? לחיצה אחת, בלי הרשמה:\n${link}`,
    }
  })
}

export function answerCard(slug: string): { q: string; a: string } | null {
  const c = EMERGENCY_CASES.find((x) => x.slug === slug)
  const g = c ? getGuide(c.slug) : null
  return c && g?.quickAnswer ? { q: c.q, a: g.quickAnswer } : null
}

export function quizCard(n: number, kind: 'law' | 'food' = 'law'): { q: string; options: string[]; slug?: string } | null {
  const list: { q: string; options: string[]; slug?: string }[] = kind === 'food' ? [...foodQuiz, ...foodAsk] : lawQuiz
  const q = list[n - 1]
  return q ? { q: q.q, options: q.options, slug: q.slug } : null
}
