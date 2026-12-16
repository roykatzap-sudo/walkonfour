import { notFound, redirect } from 'next/navigation'
import { mainParkPath } from '@/lib/parkPages'

/* /dog-parks/go/<מזהה> מפנה לעמוד הגינה. המפה מקשרת לכאן לפי מזהה, וכך לא צריך
   לשלוח לדפדפן טבלת כתובות, ושינוי שם או איחוד כפילויות לא שובר קישור.
   עמוד ולא route: כך מזהה לא מוכר מקבל את עמוד ה-404 הרגיל של האתר.
   force-dynamic חובה: ב-Next 14 הפניה מתוך עמוד סטטי נשמרת במטמון בלי Location. */
export const dynamic = 'force-dynamic'
export const metadata = { robots: { index: false } }

export default function GoToPark({ params }: { params: { id: string } }) {
  const path = /^\d{1,15}$/.test(params.id) ? mainParkPath(Number(params.id)) : null
  if (!path) notFound()
  redirect(path)
}
