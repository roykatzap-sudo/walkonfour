'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const ClickBurst = dynamic(() => import('./ClickBurst').then((m) => m.ClickBurst), { ssr: false })
const WanderingDog = dynamic(() => import('./WanderingDog').then((m) => m.WanderingDog), { ssr: false })
const GlobalSuggest = dynamic(() => import('./GlobalSuggest').then((m) => m.GlobalSuggest), { ssr: false })
const CursorFX = dynamic(() => import('@/components/shared/CursorFX').then((m) => m.CursorFX), { ssr: false })
const PawTrail = dynamic(() => import('./PawTrail').then((m) => m.PawTrail), { ssr: false })

/**
 * קישוטים וכפתור ההצעות. נטענים רק אחרי שהעמוד סיים להיטען והדפדפן פנוי,
 * כדי שלא יתחרו בתוכן. הסמן והשובל של העכבר לא יורדים בכלל במסך מגע.
 */
export function LazyFx() {
  const [on, setOn] = useState<false | 'touch' | 'mouse'>(false)

  useEffect(() => {
    let idle = 0
    let timer = 0
    const start = () => setOn(window.matchMedia('(hover: hover) and (pointer: fine)').matches ? 'mouse' : 'touch')
    const queue = () => {
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(start, { timeout: 4000 })
      else timer = window.setTimeout(start, 1200)
    }
    if (document.readyState === 'complete') queue()
    else window.addEventListener('load', queue, { once: true })
    return () => {
      window.removeEventListener('load', queue)
      if (idle) window.cancelIdleCallback(idle)
      window.clearTimeout(timer)
    }
  }, [])

  if (!on) return null
  return (
    <>
      <ClickBurst />
      <WanderingDog />
      <GlobalSuggest />
      {on === 'mouse' && (
        <>
          <CursorFX />
          <PawTrail />
        </>
      )}
    </>
  )
}
