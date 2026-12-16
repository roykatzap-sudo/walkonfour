/* טקסט על תמונה שנוצרת בדפדפן (תעודת זהות, מודעת כלב אבד).
   הכלל: שום מילה לא נעלמת. טקסט ארוך יורד שורה, מוקטן, או מאריך את התמונה. */

/** מחלק לשורות ברוחב נתון. מילה ארוכה מהשורה נשברת באמצע ולא גולשת החוצה. מחזיר תמיד את כל הטקסט. */
export function wrapAll(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width <= maxWidth) { line = test; continue }
    if (line) lines.push(line)
    line = ''
    for (const ch of Array.from(word)) {
      if (line && ctx.measureText(line + ch).width > maxWidth) { lines.push(line); line = ch } else line += ch
    }
  }
  if (line) lines.push(line)
  return lines
}

/** מקטין את הגופן עד שהטקסט נכנס ב-maxLines שורות, או עד הגודל הקטן ביותר. מה שלא נכנס גם אז, מקבל עוד שורות. */
export function fitText(
  ctx: CanvasRenderingContext2D, text: string, maxWidth: number,
  font: { weight: number; family: string; size: number; min: number }, maxLines: number,
): { font: string; size: number; lines: string[] } {
  let size = font.size
  for (;;) {
    const css = `${font.weight} ${size}px ${font.family}`
    ctx.font = css
    const lines = wrapAll(ctx, text, maxWidth)
    const broken = text.trim().split(/\s+/).some((w) => ctx.measureText(w).width > maxWidth)
    if ((lines.length <= maxLines && !broken) || size <= font.min) return { font: css, size, lines }
    size = Math.max(font.min, size - 4)
  }
}

/** מספר טלפון בתוך שורה בעברית נשאר בסדר הנכון, גם כשיש בו רווחים או פלוס. */
export const ltr = (s: string) => `\u2066${s}\u2069`
