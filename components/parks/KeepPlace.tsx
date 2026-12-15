'use client'

import { useEffect } from 'react'
import { rememberPlace, takePlace } from '@/lib/backPlace'

/* ברשימת הגינות של עיר: חזרה מעמוד גינה מחזירה לאותו כרטיס,
   גם אם הוא היה בתוך "עוד גינות" שנסגר בינתיים. */
export function KeepPlace() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const card = (e.target as HTMLElement | null)?.closest('a[data-park-page]')?.closest<HTMLElement>('[data-park-id]')
      if (card) rememberPlace(Number(card.dataset.parkId))
    }
    document.addEventListener('click', onClick, true)

    const id = takePlace()
    let timer = 0
    if (id) {
      const back = () => {
        const card = document.querySelector<HTMLElement>(`.cpl-card[data-park-id="${id}"]`)
        if (!card) return
        const box = card.closest('details')
        if (box) box.open = true
        card.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior })
        card.querySelector<HTMLElement>('a[data-park-page]')?.focus({ preventScroll: true })
      }
      back()
      // הדפדפן משחזר גלילה משלו קצת אחרי הציור הראשון, ולכן חוזרים על זה פעם אחת
      timer = window.setTimeout(back, 120)
    }
    return () => {
      document.removeEventListener('click', onClick, true)
      window.clearTimeout(timer)
    }
  }, [])
  return null
}
