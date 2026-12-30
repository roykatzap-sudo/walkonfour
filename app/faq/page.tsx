import { Fragment, type ReactNode } from 'react'
import { QuietLink as Link } from '@/components/shared/QuietLink'
import { FaqAccordion } from '@/components/marketing/FaqAccordion'
import { JsonLd, faqSchema } from '@/components/seo/JsonLd'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { JoinCommunityCard } from '@/components/fx/JoinCommunityCard'
import { GroupLink } from '@/components/shared/GroupLink'
// משתמש ב-helper המרכזי buildMetadata מ-lib/seo.ts
import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
  title: 'שאלות נפוצות',
  description:
    'מה יש באתר קהילה על ארבע, איך מצטרפים לקבוצת הפייסבוק, איך מוצאים גינת כלבים ואיך מתקנים טעות. תשובות קצרות.',
  path: '/faq',
})

/* כאן כותבים רק על מה שקיים ועובד היום. פורום, אירועים, קבוצות רכישה ושמירה על כלבים עוד
   לא קיימים, ולכן אין עליהם שאלות. בלי מחירים, דוגמאות או מספרים שלא נבדקו.
   קישור בתוך תשובה: [טקסט](/כתובת), או [טקסט](group) לקבוצת הפייסבוק. אותו טקסט, בלי
   הקישורים, הולך גם לנתונים המובנים, כך ששני העותקים תמיד זהים. */
const GROUPS: { title: string; items: { q: string; a: string }[] }[] = [
  {
    title: 'על האתר והקבוצה',
    items: [
      {
        q: 'מה זה קהילה על ארבע?',
        a: 'אתר עם מדריכים, כלים ומפת גינות לבעלי כלבים בישראל, וקבוצת פייסבוק שבה אפשר לשאול ולשתף.',
      },
      {
        q: 'צריך להירשם כדי להשתמש באתר?',
        a: 'לא. [מדריכי הגזעים](/breeds), [הכלים](/tools), [מפת הגינות](/map) ו[השאלה של היום](/polls) פתוחים לכולם, בלי חשבון ובלי סיסמה.',
      },
      {
        q: 'יש לי כלב מעורב, זה בשבילי?',
        a: 'כן. רוב התוכן מתאים לכל כלב: חוקים, גינות, אילוף, אוכל ומצבי חירום. יש גם [עמוד על כלבים מעורבים](/breeds/mixed).',
      },
      {
        q: 'אפשר מהטלפון?',
        a: 'כן. האתר נבנה קודם כול לטלפון, עם טקסט וכפתורים גדולים. כפתור הנגישות בפינת המסך מאפשר להגדיל עוד.',
      },
    ],
  },
  {
    title: 'קבוצת הפייסבוק',
    items: [
      {
        q: 'איך מצטרפים לקבוצה?',
        a: 'לוחצים על [הקישור לקבוצה](group), עוברים לפייסבוק ולוחצים שם על הצטרפות לקבוצה. לא צריך להירשם לאתר קודם. אפשר גם לקרוא [מה עושים בקבוצה](/facebook).',
      },
      {
        q: 'מי רואה מה שכותבים בקבוצה?',
        a: 'הקבוצה ציבורית. כל אחד בפייסבוק יכול לראות מי חבר בה ומה נכתב בה. לכן לא כותבים בה כתובת, טלפון או שעות קבועות של טיולים.',
      },
      {
        q: 'יש לי שאלה על הכלב. את מי שואלים?',
        a: 'את הקבוצה. כתבו בן כמה הכלב, מה קורה ומה כבר ניסיתם. לא על כל שאלה תהיה שם תשובה מהר. במצב רפואי לא מחכים לתשובה, מתקשרים לווטרינר. יש גם [עמוד מצבי חירום](/emergency).',
      },
      {
        q: 'אין לי פייסבוק. מה יש לי כאן?',
        a: 'כל המדריכים, הכלים והמפות באתר. אם תרצו לדעת כשייפתח אזור קהילה באתר עצמו, אפשר [להשאיר מייל](/waitlist).',
      },
    ],
  },
  {
    title: 'גינות, ערים ותיקונים',
    items: [
      {
        q: 'איך מוצאים גינת כלבים קרובה?',
        a: 'ב[הגינה הקרובה אליי](/near-me) מאשרים מיקום ורואים את הקרובות ביותר. אפשר גם לבחור עיר ב[מדריכי הערים](/cities), או לפתוח את [מפת הגינות](/map).',
      },
      {
        q: 'הפרטים על הגינות תמיד מדויקים?',
        a: 'לא תמיד. גינות נסגרות, נפתחות ומשתנות. אם כתוב שפרט לא ידוע, זה לא אומר שהוא לא קיים. כדאי לבדוק במקום, במיוחד גדר ומים.',
      },
      {
        q: 'מצאתי טעות, או שמשהו חסר. איך מתקנים?',
        a: 'לוחצים על כפתור ההצעות בפינת המסך וכותבים מה צריך לשנות. אפשר גם לכתוב ב[קבוצת הפייסבוק](group).',
      },
    ],
  },
]

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g

function withLinks(text: string): ReactNode {
  const out: ReactNode[] = []
  let last = 0
  for (const m of Array.from(text.matchAll(LINK))) {
    const [all, label, to] = m as unknown as [string, string, string]
    out.push(text.slice(last, m.index))
    out.push(to === 'group'
      ? <GroupLink key={m.index} src="faq" className="link">{label}</GroupLink>
      : <Link key={m.index} href={to} className="link">{label}</Link>)
    last = m.index! + all.length
  }
  out.push(text.slice(last))
  return <p>{out.map((x, i) => <Fragment key={i}>{x}</Fragment>)}</p>
}

const plain = (text: string) => text.replace(LINK, '$1')

export default function FaqPage() {
  return (
    <main className="page page-narrow">
      <JsonLd data={faqSchema(GROUPS.flatMap((g) => g.items.map((i) => ({ q: i.q, a: plain(i.a) }))))} />
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 28,
          padding: '34px 28px',
          marginBottom: 22,
          background:
            'radial-gradient(560px 280px at 50% 0%, rgba(232,200,135,.22), transparent 70%), linear-gradient(160deg, #fdf6e9, #fbf7ef)',
          border: '1px solid rgba(201,154,91,.14)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <FloatingShapes />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <span className="section-tag">עזרה</span>
          <h1 className="page-title display">שאלות נפוצות</h1>
          <p className="page-sub" style={{ margin: 0 }}>
            מה יש באתר, איך מצטרפים לקבוצה ואיך מתקנים טעות.
          </p>
        </div>
      </div>

      <FaqAccordion groups={GROUPS.map((g) => ({ title: g.title, items: g.items.map((i) => ({ q: i.q, a: withLinks(i.a) })) }))} />

      <JoinCommunityCard tone="guides" src="faq-end" />
    </main>
  )
}
