/* רענון חסכוני של מספרים בדפי הסקרים. כל רענון הוא פנייה לשרת ולמסד הנתונים,
   ולכן: לכל היותר פעם בדקה, רק כשהלשונית גלויה, ועד 5 פעמים ברצף.
   מי שחוזר ללשונית אחרי דקה מקבל מספרים חדשים והספירה מתחילה מחדש. */
export const FRESH_MS = 60_000
const MAX_IN_A_ROW = 5
/** טעינה שנכשלה (קליטה חלשה): מנסים שוב מהר, אבל רק שלוש פעמים. */
const RETRY_MS = 6_000
const MAX_RETRIES = 3

/** טוען מיד, וממשיך לרענן. active אומר אם יש טעם לרענן עכשיו (למשל: הסקר על המסך). load שמחזיר false = נכשל. */
export function keepFresh(load: () => Promise<boolean>, active: () => boolean = () => true) {
  let last = 0
  let inARow = 0
  let failed = 0
  let stopped = false
  let retry: number | undefined
  const visible = () => document.visibilityState === 'visible' && active()
  const check = () => {
    if (!visible() || Date.now() - last < FRESH_MS) return
    last = Date.now()
    window.clearTimeout(retry)
    load().then((ok) => {
      failed = ok ? 0 : failed + 1
      if (ok || stopped) return
      last = 0
      if (failed <= MAX_RETRIES) retry = window.setTimeout(check, RETRY_MS)
    })
  }
  const tick = () => {
    if (inARow >= MAX_IN_A_ROW || !visible()) return
    inARow++
    check()
  }
  const back = () => {
    if (document.visibilityState !== 'visible') return
    inARow = 0
    failed = 0
    check()
  }
  check()
  const timer = window.setInterval(tick, FRESH_MS + 500)
  document.addEventListener('visibilitychange', back)
  return {
    check,
    stop() {
      stopped = true
      window.clearTimeout(retry)
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', back)
    },
  }
}
