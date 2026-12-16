import localFont from 'next/font/local'

/**
 * גופני האתר מוגשים מהקבצים שבתיקייה הזו, ולא דרך next/font/google.
 * הגרסה של גוגל מפצלת את Heebo לשישה קבצים, ושניים מהם ("math" ו-"symbols", 39 ק"ב)
 * ירדו בכל עמוד רק בגלל חץ, וי או אימוג'י בטקסט, אף שאין בהם את הסימנים האלה.
 * הטווחים כאן הם בדיוק הטווחים שגוגל מצהירה עליהם לעברית וללטינית.
 */
const heeboHe = localFont({
  src: './heebo-hebrew.woff2',
  weight: '100 900',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0307-0308, U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F' }],
})

const heeboLa = localFont({
  src: './heebo-latin.woff2',
  weight: '100 900',
  display: 'swap',
  // אתר בעברית: הקובץ הלטיני לא צריך לעכב את הציור הראשון
  preload: false,
  adjustFontFallback: 'Arial',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})

/** כותרות: Fredoka, עגול וחם. */
const fredokaHe = localFont({
  src: './fredoka-hebrew.woff2',
  weight: '300 700',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0307-0308, U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F' }],
})

const fredokaLa = localFont({
  src: './fredoka-latin.woff2',
  weight: '300 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Arial',
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }],
})

export const HEEBO = `${heeboHe.style.fontFamily}, ${heeboLa.style.fontFamily}`
export const FREDOKA = `${fredokaHe.style.fontFamily}, ${fredokaLa.style.fontFamily}`
