import { NextResponse } from 'next/server'
import { mainParkPath } from '@/lib/parkPages'

/* /dog-parks/go/<מזהה> מפנה לעמוד הגינה. המפה מקשרת לכאן לפי מזהה, וכך לא צריך
   לשלוח לדפדפן טבלת כתובות, ושינוי שם או איחוד כפילויות לא שובר קישור. */
export const dynamic = 'force-dynamic'

export function GET(_req: Request, { params }: { params: { id: string } }) {
  const path = /^\d{1,15}$/.test(params.id) ? mainParkPath(Number(params.id)) : null
  if (!path) return new NextResponse('הגינה לא נמצאה', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' } })
  // Location יחסי, כדי שההפניה תישאר באותו דומיין גם מאחורי פרוקסי
  return new NextResponse(null, { status: 307, headers: { Location: path, 'Cache-Control': 'public, s-maxage=3600' } })
}
