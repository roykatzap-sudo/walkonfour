/* ════════════════════════════════════════════════════════════
   קישורים בין מדריכים, מחושבים מהתוכן עצמו בזמן ה-build.
   לפני כן כל מדריך שלא מופה ידנית הפנה לאותם ארבעה מדריכים
   ראשונים בקטגוריה. עכשיו הסדר הוא: מדריכים שהוא מקשר אליהם,
   מדריכים שמקשרים אליו, ואז מדריכים עם מילים משותפות.
   ════════════════════════════════════════════════════════════ */

import { guides, type Guide } from './guides'
import type { RelatedItem } from './relatedContent'

const LINK = /\]\(\/guides\/([a-z0-9-]+)/g
const STOP = new Set(['כלב', 'כלבים', 'הכלב', 'לכלב', 'שלכם', 'אתם', 'איך', 'מתי', 'למה', 'עושים', 'אצל', 'כמה', 'מדריך', 'בישראל', 'עולה', 'לפני', 'אחרי', 'צריך', 'אפשר', 'מותר'])

const textOf = (g: Guide) => JSON.stringify([g.quickAnswer, g.sections, g.faq, g.tips])

/** מילים מהכותרת ומהתקציר, בלי מילים כלליות ובלי אות שימוש בהתחלה. */
function words(g: Guide): Set<string> {
  const raw = `${g.title} ${g.excerpt}`.split(/[^א-ת]+/).filter((w) => w.length > 2 && !STOP.has(w))
  return new Set(raw.flatMap((w) => (w.length > 4 && 'בלמהוש'.includes(w[0]!) ? [w, w.slice(1)] : [w])))
}

const known = new Set(guides.map((g) => g.slug))
const out = new Map(guides.map((g) => [g.slug, Array.from(new Set(Array.from(textOf(g).matchAll(LINK), (m) => m[1]!))).filter((s) => s !== g.slug && known.has(s))]))
const bag = new Map(guides.map((g) => [g.slug, words(g)]))

const item = (g: Guide): RelatedItem => ({
  href: `/guides/${g.slug}`,
  label: g.title,
  reason: g.excerpt.length > 92 ? `${g.excerpt.slice(0, 90).replace(/\s+\S*$/, '')}...` : g.excerpt,
})

export function relatedByContent(slug: string, max = 6): RelatedItem[] {
  const me = guides.find((g) => g.slug === slug)
  if (!me) return []
  const mine = bag.get(slug)!
  const scored = guides
    .filter((g) => g.slug !== slug)
    .map((g, i) => {
      let score = 0
      if (out.get(slug)!.includes(g.slug)) score += 6
      if (out.get(g.slug)!.includes(slug)) score += 5
      if (g.category === me.category) score += 1.5
      bag.get(g.slug)!.forEach((w) => { if (mine.has(w)) score += 1 })
      return { g, score, i }
    })
    .sort((a, b) => b.score - a.score || a.i - b.i)
  return scored.slice(0, max).map((s) => item(s.g))
}
