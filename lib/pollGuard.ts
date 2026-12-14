import { NextResponse } from 'next/server'
import { looksLikeBot } from './groupClicks'
import { pollsConfigured } from './pollDb'
import { optionCount } from './pollVotes'
import { clientIp, rateLimited } from './rateLimit'

const NO_STORE = { 'Cache-Control': 'no-store' }

export const pollFail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status, headers: NO_STORE })
export const pollOk = (data: object, cache?: string) => NextResponse.json({ ok: true, ...data }, { headers: cache ? { 'Cache-Control': cache } : NO_STORE })

/**
 * בדיקות משותפות לכל כתיבה בסקרים. limits: [שם, מקסימום, חלון]. כתובת ה-IP משמשת
 * רק לספירה בזיכרון של השרת, ולא נשמרת בשום מקום.
 */
export function guardWrite(req: Request, slug: string, maxBytes: number, limits: [name: string, max: number, windowMs: number][]): NextResponse | null {
  if (!optionCount(slug)) return pollFail('poll', 404)
  const ip = clientIp(req)
  if (limits.some(([name, max, ms]) => rateLimited(`${ip}:${name}`, max, ms))) return pollFail('rate', 429)
  if (looksLikeBot(req.headers.get('user-agent')) || req.headers.get('sec-fetch-site') === 'cross-site') return pollFail('forbidden', 403)
  if (Number(req.headers.get('content-length') || 0) > maxBytes) return pollFail('too_large', 413)
  if (!pollsConfigured()) return pollFail('unavailable', 503)
  return null
}
