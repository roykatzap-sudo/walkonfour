/* איור מונפש קטן לראש עמוד. האנימציה רצת פעם אחת, כארבע שניות, ונעצרת.
   מי שביקש במכשיר להפחית תנועה מקבל את אותו איור בלי תנועה.
   האיור קישוטי בלבד, לכן alt ריק. הקבצים: public/wof. */

export type ArtName =
  | '01-park-pals' | '01-road-trip' | '02-park-finder' | '02-sniff-search' | '03-guide-book' | '03-poll-vote'
  | '04-reminder' | '04-trail-trot' | '05-dog-id' | '05-group-chat' | '06-fan-mail' | '06-saved'
  | '07-beach-day' | '07-fetch' | '08-adoption' | '08-dog-budget' | '09-breed-match' | '09-coffee'
  | '10-checklist' | '10-meal-time' | '11-bath' | '11-goodnight' | '12-launch' | '12-weekly-star'
  | '13-share' | '14-paw-trail' | '15-high-five'

export function PageArt({ name, size = 'md', lazy = false }: { name: ArtName; size?: 'sm' | 'md'; lazy?: boolean }) {
  return (
    <picture className={`page-art page-art-${size}`} aria-hidden="true">
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/wof/still/${name}.svg`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/wof/svg/${name}.svg`} alt="" width={180} height={150} loading={lazy ? 'lazy' : 'eager'} decoding="async" />
    </picture>
  )
}

/** איור שמתאים לנושא של מדריך. מדריך שלא ברשימה מקבל את סמל פייסבוק הרגיל. */
export const GUIDE_ART: Partial<Record<string, ArtName>> = {
  'dog-beaches-israel': '07-beach-day',
  'dog-adoption-israel': '08-adoption',
  'dog-grooming-cost': '11-bath',
  'co-sleeping': '11-goodnight',
  'perfect-hike': '04-trail-trot',
  'travel-prep': '01-road-trip',
  'dog-public-transport-israel': '01-road-trip',
  'monthly-dog-cost': '08-dog-budget',
  'dog-food-prices': '10-meal-time',
  'choosing-food': '10-meal-time',
  'what-dogs-can-eat': '10-meal-time',
}
