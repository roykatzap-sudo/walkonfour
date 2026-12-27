/**
 * הגבלת זמן לבקשה מהדפדפן: fetch(url, { signal: timeLimit() }).
 * בלי זה, ברשת חלשה טופס נשאר על "שולח..." דקות ארוכות והכפתור חסום. אחרי הזמן הזה הבקשה
 * נכשלת, הטופס מציג "נסו שוב", ומה שנכתב נשאר.
 * לא AbortSignal.timeout: הוא חסר באייפון שלא עודכן ל-iOS 16.
 * הזמן כולל את קריאת התשובה. ביטול אחרי שהתשובה נקראה לא עושה כלום.
 */
export function timeLimit(ms = 20_000): AbortSignal {
  const c = new AbortController()
  setTimeout(() => c.abort(), ms)
  return c.signal
}
