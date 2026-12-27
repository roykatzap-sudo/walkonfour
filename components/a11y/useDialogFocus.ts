'use client'

import { useEffect, useRef, type RefObject } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * התנהגות מקלדת של חלון: הפוקוס נכנס לחלון כשהוא נפתח, Escape סוגר,
 * ובסגירה הפוקוס חוזר לכפתור שפתח אותו.
 * trap=true (חלון שחוסם את העמוד): Tab מסתובב בתוך החלון בלבד.
 */
export function useDialogFocus(
  open: boolean,
  ref: RefObject<HTMLElement | null>,
  onClose: () => void,
  { trap = true, initial }: { trap?: boolean; initial?: RefObject<HTMLElement | null> } = {},
) {
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    const items = () =>
      Array.from(ref.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter((el) => el.getClientRects().length > 0)
    const target = initial?.current ?? items()[0]
    target?.focus({ preventScroll: true })

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close.current()
        return
      }
      if (!trap || e.key !== 'Tab') return
      const list = items()
      if (!list.length) return
      const first = list[0]
      const last = list[list.length - 1]
      const at = document.activeElement
      const outside = !ref.current?.contains(at)
      if (e.shiftKey && (at === first || outside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (at === last || outside)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      // מחזירים רק אם הפוקוס עדיין בחלון או אבד. מי שלחץ במקום אחר נשאר שם.
      const at = document.activeElement
      if (!at || at === document.body || ref.current?.contains(at) || !at.isConnected) opener?.focus({ preventScroll: true })
    }
    // ref ו-initial יציבים לאורך חיי הרכיב
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, trap])
}
