import Link from 'next/link'
import { WalkBoard } from '@/components/walks/WalkCard'
import '@/components/walks/walks.css'
import { JoinCommunityCard } from '@/components/fx/JoinCommunityCard'
import { allWalks, demoWalks, WALKS_CHECKED_AT, walkDate } from '@/lib/walks'
import { PageArt } from '@/components/shared/PageArt'

const DESCRIPTION =
  'לאן מותר לטייל עם כלב, ולאן אסור: גנים לאומיים, שמורות, פארקים וחוף. לכל מקום כתוב אם צריך רצועה ומחסום פה, עם קישור למקור הרשמי ותאריך הבדיקה.'

export const metadata = {
  alternates: { canonical: '/walks' },
  title: 'איפה מטיילים עם הכלב: לאן מותר ולאן אסור · קהילה על ארבע',
  description: DESCRIPTION,
}

export default function WalksPage() {
  return (
    <main className="page">
      <section className="wk-hero">
        <PageArt name="04-trail-trot" />
        <span className="section-tag">יוצאים החוצה</span>
        <h1 className="page-title" style={{ marginTop: 8 }}>
          לאן מותר לטייל עם הכלב?
        </h1>
        <p className="page-sub">
          בדקנו {allWalks.length} מקומות מול הגוף שמנהל אותם. ב-{demoWalks.length} מהם מצאנו שמותר להיכנס עם כלב. לכל מקום יש קישור למקור, והבדיקה האחרונה הייתה ב-{walkDate(WALKS_CHECKED_AT)}.
        </p>
      </section>

      <section className="wk-basics" aria-labelledby="wk-basics">
        <h2 id="wk-basics">הכללים בקצרה</h2>
        <ul>
          <li>
            <strong>ברצועה בכל מקום.</strong> מחוץ לבית החוק מחייב רצועה של עד חמישה מטרים. משחררים רק במקום ובשעה שהרשות המקומית קבעה, בדרך כלל ב<Link href="/dog-parks">גינת כלבים</Link>.
          </li>
          <li>
            <strong>ברוב הגנים הלאומיים מותר,</strong> עם רצועה ומחסום פה.
          </li>
          <li>
            <strong>ברוב שמורות הטבע אסור.</strong> בשמורות שאינן בתשלום אסור לכלבים ללכת בשבילים.
          </li>
          <li>
            <strong>לא נכנסים למים.</strong> בגנים ובשמורות אסור לכלבים להיכנס למעיינות ולבריכות.
          </li>
          <li>
            <strong>כלב שמוגדר בחוק כמסוכן</strong> לא נכנס לגנים ולשמורות.
          </li>
        </ul>
        <p>
          הפירוט במדריך <Link href="/guides/dog-national-parks-israel">כלב בגן לאומי ובשמורת טבע</Link> ובעמוד <Link href="/laws">חוקי הכלבים</Link>. כלבי שירות נכנסים לרוב האתרים גם כשהכניסה אסורה לכלבים אחרים.
        </p>
      </section>

      <WalkBoard walks={allWalks} />

      <section className="wk-share" aria-labelledby="wk-share">
        <div>
          <h2 id="wk-share">ראיתם שלט אחר בכניסה?</h2>
          <p>כתבו לנו מה כתוב בו ומתי הייתם שם. גם מקום שחסר ברשימה מעניין אותנו. נבדוק מול הגוף המנהל ונעדכן.</p>
        </div>
        <Link href="/contact" className="btn btn-primary" style={{ textDecoration: 'none', minHeight: 48 }}>
          כתבו לנו
        </Link>
      </section>

      <JoinCommunityCard tone="walks" />
    </main>
  )
}
