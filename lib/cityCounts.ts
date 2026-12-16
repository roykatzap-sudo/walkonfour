/* כמה גינות יש בעיר, באותו ניסוח בכל האתר. המספר הראשון הוא תמיד של העיר עצמה,
   כמו ב-/dog-parks ובסינון במפה. גינות סמוכות מחוץ לעיר נאמרות בנפרד. */
type Counts = { parks: { length: number }; inCityCount: number }

const ginot = (n: number) => (n === 1 ? 'גינה אחת' : `${n} גינות`)

export function parkCountText({ parks, inCityCount }: Counts): string {
  const near = parks.length - inCityCount
  if (!near) return ginot(inCityCount)
  if (!inCityCount) return `${ginot(near)} בסביבה`
  return `${ginot(inCityCount)} בעיר ועוד ${near === 1 ? 'אחת' : near} בסביבה`
}
