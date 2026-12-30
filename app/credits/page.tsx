import { QuietLink as Link } from '@/components/shared/QuietLink'
import type { ReactNode } from 'react'
import { buildMetadata, ogImageUrl } from '@/lib/seo'
import { JsonLd, breadcrumbSchema } from '@/components/seo/JsonLd'
import { LIFESPAN_STUDY_URL } from '@/lib/lifespan'
import { PARK_LAYERS } from '@/lib/parkPages'
import { PARK_SOURCES } from '@/lib/parkSources'
import { RABIES_DATASET_URL } from '@/lib/rabies'
import { BREED_PHOTOS } from '@/lib/breedPhotos'
import { breeds } from '@/lib/breeds'
import { UNSPLASH_PHOTOS } from '@/lib/photoCredits'
import './credits.css'

/* כלל לעמוד הזה: כותבים כאן רק מקור ורישיון שיש להם ראיה. חומר שמקורו לא הוכח לא נכנס לכאן.
   הודעות הרישיון של חבילות הקוד נבנות ב-scripts/third-party-notices.mjs. */

const UPDATED = '2026-12-16'

export const metadata = buildMetadata({
  title: 'קרדיטים ורישיונות',
  description:
    'מאיפה מגיעים הנתונים, המפות, התמונות, הגופנים והקוד באתר קהילה על ארבע, באיזה רישיון, ואיך מדווחים על בעיית זכויות.',
  path: '/credits',
  image: ogImageUrl({ title: 'קרדיטים ורישיונות', subtitle: 'נתונים, מפות, תמונות, גופנים וקוד', tag: 'על האתר' }),
})

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="link">{children}</a>
)

const day = (iso: string) => iso.split('-').reverse().join('.')
const { bs: BEER_SHEVA, ...OTHER_CITIES } = PARK_SOURCES
const CC_BY = 'https://creativecommons.org/licenses/by/4.0/deed.he'

export default function CreditsPage() {
  return (
    <main className="page page-narrow crd" style={{ maxWidth: 820 }}>
      <JsonLd data={breadcrumbSchema([{ name: 'דף הבית', path: '/' }, { name: 'קרדיטים ורישיונות', path: '/credits' }])} />
      <span className="section-tag">על האתר</span>
      <h1 className="page-title" style={{ fontSize: 'clamp(30px,4.6vw,44px)' }}>קרדיטים ורישיונות</h1>
      <p>
        האתר נשען על עבודה של אחרים: מתנדבים שממפים, רשויות שמפרסמות נתונים, צלמים, מעצבי גופנים ומפתחים. כאן כתוב מה לקחנו, ממי ובאיזה רישיון.
      </p>
      <p>עודכן ב-<time dateTime={UPDATED}>16 בדצמבר 2026</time>.</p>

      <h2 id="maps">מפות ומיקומים</h2>
      <ul>
        <li>
          רקע המפות, רוב מיקומי הגינות, המרפאות והחנויות בעמודי הערים, הרחוב הקרוב לכל גינה, חלק מנקודות המסלולים ושמות היישובים במפת הכלבת:
          © <Out href="https://www.openstreetmap.org/copyright">תורמי OpenStreetMap</Out>.
          הנתונים זמינים לפי <Out href="https://opendatacommons.org/licenses/odbl/1-0/">רישיון ODbL</Out>.
        </li>
        <li>
          את סימוני הגינות מהמפה אפשר <a href="/data/dog-parks-israel.csv" download className="link">להוריד כקובץ טבלה</a>.
          הקובץ כולו לפי אותו רישיון. ליד כל סימון כתוב אם הוא מוצג באתר, אוחד או הוסר. מי שמשתמש בקובץ צריך לתת קרדיט לתורמי OpenStreetMap,
          ולשתף באותו רישיון מאגר שבנה ממנו ופרסם.
        </li>
        <li>
          גם את המרפאות והחנויות שלקחנו מהמפה אפשר <a href="/data/pet-places-israel.csv" download className="link">להוריד כקובץ טבלה</a>, באותו רישיון.
          ליד כל מקום כתוב מה תיקנו או הסרנו. מרפאות שבדקנו באתר שלהן ולא באו מהמפה לא נמצאות בקובץ.
        </li>
        <li>
          מצאתם טעות במפה עצמה? אפשר <Out href="https://www.openstreetmap.org/fixthemap">לדווח לקהילת OpenStreetMap</Out>.
        </li>
      </ul>

      <h2 id="data">נתונים של רשויות ומחקרים</h2>
      <ul>
        <li>
          אירועי כלבת: <Out href={RABIES_DATASET_URL}>אירועי מחלת הכלבת בישראל</Out>, משרד החקלאות וביטחון המזון, באתר מאגרי המידע הממשלתיים.
          תאריך האירוע האחרון כתוב ב<Link href="/rabies-map" className="link">מפת הכלבת</Link>.
        </li>
        <li>
          גינות בבאר שבע: <Out href={BEER_SHEVA.url}>{BEER_SHEVA.name}</Out>, באתר מאגרי המידע הממשלתיים, מעודכן ל-{day(BEER_SHEVA.date)}.
        </li>
        <li>
          שמות, כתובות, ולפעמים גם שעות, גודל ומתקנים של גינות בערים נוספות נלקחו מפרסומים של העיריות:{' '}
          {Object.values(OTHER_CITIES).map((s, i) => <span key={s.url}>{i > 0 && ', '}<Out href={s.url}>{s.name}</Out></span>)}.
          העיריות לא קשורות לאתר ולא אישרו אותו. אלה פרסומים של העיריות, ולא קבצים שקיבלנו עליהם רישיון, ולכן הם לא נמצאים בקובץ להורדה.
        </li>
        <li>
          תאורה, צל, עצים וברזיות ליד הגינות: חישוב שלנו לפי שכבות של העיריות:{' '}
          {PARK_LAYERS.map((s, i) => <span key={s.url}>{i > 0 && ', '}<Out href={s.url}>{s.name}</Out></span>)}.
        </li>
        <li>
          מזג האוויר בעמודי הערים: <Out href="https://open-meteo.com/">Open-Meteo</Out>, לפי <Out href={CC_BY}>רישיון ייחוס 4.0</Out>. הטמפרטורות מעוגלות.
        </li>
        <li>
          תוחלת החיים של הגזעים: <Out href={LIFESPAN_STUDY_URL}>מחקר של McMillan ואחרים</Out>, 2024, לפי <Out href={CC_BY}>רישיון ייחוס 4.0</Out>. לקחנו ממנו את החציון לכל גזע.
        </li>
      </ul>
      <p>מקורות של מדריך מסוים רשומים בסוף המדריך.</p>

      <h2 id="images">תמונות</h2>
      <ul>
        <li>
          התצלומים בדף הבית ובמדריכים הם מ-Unsplash, לפי <Out href="https://unsplash.com/license">הרישיון של האתר</Out>. הם להמחשה, ולא מראים כלבים של חברי הקהילה.
          הרישיון לא מחייב לציין את שם הצלם, אבל אנחנו רוצים לומר תודה.{' '}
          <details>
            <summary style={{ minHeight: 44, alignContent: 'center' }}>שמות הצלמים של התצלומים האלה</summary>
            <p>{UNSPLASH_PHOTOS.map((p, i) => <span key={p.id}>{i > 0 && ', '}<Out href={p.url}><bdi>{p.author}</bdi></Out></span>)}.</p>
          </details>
        </li>
        <li>תמונת הפתיחה בדף הבית נוצרה בכלי בינה מלאכותית. האנשים בה לא אמיתיים.</li>
        <li>האיורים המונפשים באתר נוצרו בקוד, בעזרת כלי בינה מלאכותית.</li>
      </ul>

      <h3 id="breed-photos">תצלומי הגזעים</h3>
      <p>
        תמונות הגזעים הן תצלומים של כלבים אמיתיים, ממאגר Wikimedia Commons. את כל התצלומים חתכנו והקטנו. כלב אחד לא מייצג גזע שלם.
        הצלמים לא קשורים לאתר ולא אישרו אותו. תצלום שהרישיון שלו הוא BY-SA נשאר תחת אותו רישיון גם אחרי החיתוך.
      </p>
      <ul className="crd-photos">
        {breeds.filter((b) => BREED_PHOTOS[b.slug]).map((b) => {
          const p = BREED_PHOTOS[b.slug]
          return (
            <li key={b.slug} id={`photo-${b.slug}`}>
              <Link href={`/breeds/${b.slug}`} className="link">{b.name}</Link>: צילום <bdi>{p.author}</bdi>,{' '}
              <Out href={p.source}><bdi lang="en">{p.title}</bdi></Out>, {p.licenceUrl ? <>רישיון <Out href={p.licenceUrl}><bdi>{p.licence}</bdi></Out>.</> : <>{p.licence}.</>} נחתך והוקטן.
            </li>
          )
        })}
      </ul>

      <h2 id="fonts">גופנים</h2>
      <p>
        הגופנים הם <Out href="https://fonts.google.com/specimen/Heebo">Heebo</Out> ו-<Out href="https://fonts.google.com/specimen/Fredoka">Fredoka</Out>,
        לפי <Out href="https://openfontlicense.org/">רישיון הגופנים הפתוח, גרסה 1.1</Out>.
      </p>
      <ul className="crd-en" dir="ltr" lang="en">
        <li>Heebo: Copyright 2014 The Heebo Project Authors</li>
        <li>Fredoka: Copyright 2016 The Fredoka Project Authors</li>
      </ul>

      <h2 id="code">קוד פתוח</h2>
      <p>אלה חבילות הקוד המרכזיות שמגיעות לדפדפן שלכם:</p>
      <ul className="crd-en" dir="ltr" lang="en">
        <li>React: Copyright (c) Facebook, Inc. and its affiliates, MIT</li>
        <li>Next.js: Copyright (c) Vercel, Inc., MIT</li>
        <li>Leaflet: Copyright (c) 2010-2023 Volodymyr Agafonkin, 2010-2011 CloudMade, BSD 2-Clause</li>
        <li>Leaflet.markercluster: Copyright 2012 David Leaver, MIT</li>
        <li>Vercel Analytics, MIT</li>
      </ul>
      <p>
        <a href="/third-party-licenses.txt" className="link">כל החבילות ונוסח הרישיונות המלא</a> נמצאים בקובץ טקסט אחד, באנגלית. הקובץ כולל גם חבילות שרצות רק בשרת.
      </p>

      <h2 id="report">מצאתם חומר שלכם, או קרדיט חסר?</h2>
      <p>
        <Link href="/how-we-check#rights" className="link">דווחו לנו בטופס הזכויות והפרטיות</Link>. כתבו באיזה עמוד זה נמצא, מה החומר ומה הקשר שלכם אליו.
      </p>
    </main>
  )
}
