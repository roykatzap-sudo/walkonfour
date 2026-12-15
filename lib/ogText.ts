/* כלים משותפים לתמונות שנוצרות עם satori (next/og).
   satori לא מיישם bidi ולא יודע לשבור שורות בעברית בלי לבלבל את סדר המילים,
   לכן כל טקסט עובר כאן לסדר ויזואלי, ושבירת השורות נעשית מראש. */

import { readFileSync } from 'fs'
import { join } from 'path'
import bidiFactory from 'bidi-js'

const FONT_DIR = join(process.cwd(), 'assets', 'og-fonts')

/** Heebo בשלושה משקלים, בפורמט ש-ImageResponse מצפה לו. */
export const heeboFonts = () => [
  { name: 'Heebo', data: readFileSync(join(FONT_DIR, 'Heebo-Regular.ttf')), weight: 400 as const, style: 'normal' as const },
  { name: 'Heebo', data: readFileSync(join(FONT_DIR, 'Heebo-Bold.ttf')), weight: 700 as const, style: 'normal' as const },
  { name: 'Heebo', data: readFileSync(join(FONT_DIR, 'Heebo-Black.ttf')), weight: 900 as const, style: 'normal' as const },
]

const bidi = bidiFactory()

/** מסדר טקסט לסדר ויזואלי, כולל היפוך סוגריים. */
export function vis(text: string): string {
  if (!text) return text
  const levels = bidi.getEmbeddingLevels(text, 'rtl')
  const flips = bidi.getReorderSegments(text, levels)
  const chars = text.split('')
  // סוגריים בתוך טקסט מימין לשמאל צריכים להתהפך, אחרת יוצא ")כך("
  bidi.getMirroredCharactersMap(text, levels.levels).forEach((ch, i) => { chars[i] = ch })
  for (const [start, end] of flips) {
    const slice = chars.slice(start, end + 1).reverse()
    chars.splice(start, slice.length, ...slice)
  }
  return chars.join('')
}

/** שבירת שורות ידנית לפי מספר תווים. לא חותכים טקסט: מי שקורא לפונקציה בוחר גודל גופן שמתאים לאורך. */
export function wrap(text: string, maxChars: number): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ')
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const candidate = cur ? `${cur} ${w}` : w
    if (candidate.length > maxChars && cur) {
      lines.push(cur)
      cur = w
    } else {
      cur = candidate
    }
  }
  if (cur) lines.push(cur)
  return lines.map(vis)
}

/** כמו wrap, אבל השורות באורך דומה, כדי שלא תישאר מילה בודדת בשורה האחרונה. */
export function wrapBalanced(text: string, maxChars: number): string[] {
  const rows = wrap(text, maxChars).length
  let chars = Math.ceil(text.length / rows)
  while (chars < maxChars && wrap(text, chars).length > rows) chars++
  return wrap(text, chars)
}
