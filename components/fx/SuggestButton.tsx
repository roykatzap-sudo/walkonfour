'use client'

/** האירוע שפותח את חלון ההצעות (GlobalSuggest). */
export const SUGGEST_EVENT = 'kv-suggest-open'

/** "יש לכם הצעה?" בפוטר. בטלפון זו הדרך היחידה לחלון ההצעות: הכפתור הצף הסתיר תוכן. */
export function SuggestButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => window.dispatchEvent(new Event(SUGGEST_EVENT))}>
      יש לכם הצעה לאתר?
    </button>
  )
}
