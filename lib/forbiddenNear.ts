/* שמורות וגנים ליד עיר שאסור להיכנס אליהם עם כלב. השמות, האיסור והמקור מגיעים מ-lib/walks.ts.
   אם מקום כבר לא מסומן שם כאסור, ה-build נעצר כאן ולא מציג מידע ישן. */
import { allWalks, walkAnchor } from './walks'

const NEAR: Record<string, string[]> = {
  netanya: ['poleg-reserve'],
  nahariya: ['place-טיילת-אכזיב-גליל מערבי', 'place-נחל-כזיב-גליל מערבי'],
}

export function forbiddenNear(citySlug: string): { name: string; href: string }[] {
  return (NEAR[citySlug] ?? []).map((id) => {
    const w = allWalks.find((x) => x.id === id)
    if (!w || w.policy.entry !== 'forbidden') throw new Error(`lib/forbiddenNear.ts: "${id}" לא נמצא או כבר לא מסומן כאסור ב-lib/walks.ts`)
    return { name: w.name, href: `/walks#${walkAnchor(w.id)}` }
  })
}
