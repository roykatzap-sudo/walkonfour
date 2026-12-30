import { QuietLink as Link } from '@/components/shared/QuietLink'
import { BREED_PHOTOS } from '@/lib/breedPhotos'

/** שורת קרדיט קצרה מתחת לתצלום של גזע: מי צילם, מאיפה ובאיזה רישיון. הפרטים המלאים ב-/credits. */
export function BreedPhotoCredit({ slug, dark = false }: { slug: string; dark?: boolean }) {
  const p = BREED_PHOTOS[slug]
  if (!p) return null
  const style = { color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }
  return (
    <p
      className="breed-photo-credit"
      style={{ margin: 0, padding: '10px 16px', fontSize: 14, lineHeight: 1.6, color: dark ? 'rgba(255,255,255,.82)' : '#5f5547' }}
    >
      צילום: <a href={p.source} target="_blank" rel="noopener noreferrer" style={style}><bdi>{p.author}</bdi></a>
      {' · '}
      {p.licenceUrl ? <a href={p.licenceUrl} target="_blank" rel="license noopener noreferrer" style={style}><bdi>{p.licence}</bdi></a> : <bdi>{p.licence}</bdi>}
      {' · '}
      נחתך והוקטן{' · '}
      <Link href={`/credits#photo-${slug}`} style={style}>פרטים</Link>
    </p>
  )
}
