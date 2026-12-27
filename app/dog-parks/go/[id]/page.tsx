import { notFound, redirect } from 'next/navigation'
import { mainParkPath } from '@/lib/parkPages'

/* /dog-parks/go/<מזהה> מפנה לעמוד הגינה. המפה מקשרת לכאן לפי מזהה, וכך לא צריך
   לשלוח לדפדפן טבלת כתובות, ושינוי שם או איחוד כפילויות לא שובר קישור.
   עמוד ולא route: כך מזהה לא מוכר מקבל את עמוד ה-404 הרגיל של האתר.
   force-dynamic חובה: ב-Next 14 הפניה מתוך עמוד סטטי נשמרת במטמון בלי Location. */
export const dynamic = 'force-dynamic'
// נראה רק כשהמזהה לא מוכר. בלי זה ה-404 יורש את הכותרת והקנוניקל של דף הבית
export const metadata = { title: 'הגינה לא נמצאה · קהילה על ארבע', alternates: { canonical: null }, robots: { index: false } }

export default async function GoToPark(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const path = /^\d{1,15}$/.test(params.id) ? mainParkPath(Number(params.id)) : null
  if (!path) notFound()
  redirect(path)
}
