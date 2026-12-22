'use client'

import { useEffect, useState } from 'react'
import { GroupLink } from '@/components/shared/GroupLink'

/** פס הצטרפות בתחתית המסך בטלפון. מופיע רק כשהפתיח, עם הכפתור שלו, כבר לא על המסך, ונעלם לפני הפוטר. */
export function JoinBar({ after }: { after: string }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const seen = new Set<Element>()
    const targets = [document.getElementById(after), document.querySelector('footer')].filter((x): x is HTMLElement => !!x)
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)))
      setShow(seen.size === 0)
    })
    targets.forEach((t) => obs.observe(t))
    return () => obs.disconnect()
  }, [after])

  return (
    <div className={`fbp-bar no-print${show ? ' on' : ''}`}>
      <GroupLink src="facebook-page-bar" className="fbp-bar-btn">לקבוצה בפייסבוק</GroupLink>
    </div>
  )
}
