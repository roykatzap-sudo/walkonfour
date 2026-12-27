import type { CSSProperties } from 'react'
import type { Metadata, Viewport } from 'next'
import { FREDOKA, HEEBO } from './fonts'
import './globals.css'
import './fx3d.css'
import './signature.css'
import './homepage.css'
import { Navbar } from '@/components/nav/Navbar'
import { PhoneBar } from '@/components/nav/PhoneBar'
import { Footer } from '@/components/shared/Footer'
import { ToastProvider } from '@/components/shared/Toast'
import { SkipLink } from '@/components/a11y/SkipLink'
import { AccessibilityMenu } from '@/components/a11y/AccessibilityMenu'
import { FacebookCTA } from '@/components/fx/FacebookCTA'
import { LazyFx } from '@/components/fx/LazyFx'
import { RouteProgress } from '@/components/fx/RouteProgress'
import { SignatureMotion } from '@/components/fx/useSignatureMotion'
import { JsonLd, organizationSchema, websiteSchema } from '@/components/seo/JsonLd'
import { StyledJsxRegistry } from '@/components/shared/StyledJsxRegistry'
import { SafeAnalytics } from '@/components/fx/SafeAnalytics'
import { PostVisitBeacon } from '@/components/fx/PostVisitBeacon'
import {
  SITE_URL,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_LOCALE,
  DEFAULT_OG_IMAGE,
} from '@/lib/seo'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // canonical עצמי לדף הבית (הוא client ולא מייצא metadata משלו). כל הדפים
  // החיים האחרים דורסים canonical משלהם דרך buildMetadata / alternates; רק
  // דפים חסומים (/soon) יורשים את זה, והם ממילא לא מאונדקסים.
  alternates: { canonical: SITE_URL },
  icons: {
    // אייקון יחיד וברור, מספיק גדול (512²) שגוגל יזהה - בלי כפילויות וה-sizes הקטן שבלבל אותו
    icon: [
      // 96x96 = כפולה של 48 - הגודל שגוגל ממליץ עליו רשמית לתוצאות חיפוש
      { url: '/icon-96.png', type: 'image/png', sizes: '96x96' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: '/icon.png',
  },
  title: 'קהילה על ארבע: גינות כלבים, טיולים ומדריכים לבעלי כלבים',
  description:
    'מפת גינות כלבים לפי עיר, מקומות לטיול עם כלב, מדריכים לגזעים, לאילוף ולבריאות, מחשבונים וקבוצת פייסבוק לבעלי כלבים בישראל.',
  keywords: ['גזעי כלבים', 'איזה כלב מתאים לי', 'אילוף כלבים', 'גינות כלבים', 'כלבים בישראל'],
  openGraph: {
    title: `קהילה על ארבע - ${SITE_TAGLINE}`,
    description: SITE_TAGLINE,
    type: 'website',
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: `קהילה על ארבע - ${SITE_TAGLINE}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `קהילה על ארבע - ${SITE_TAGLINE}`,
    description: SITE_TAGLINE,
    images: [DEFAULT_OG_IMAGE],
  },
}

/** הצבע של סרגל הדפדפן בטלפון: אותו קרם של ראש העמוד. האתר בהיר בלבד. */
export const viewport: Viewport = { themeColor: '#fbf7ef', colorScheme: 'light' }

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="he" dir="rtl" style={{ '--font-heebo': HEEBO, '--font-display': FREDOKA } as CSSProperties}>
      <head>
        {/* תמונות מ-Unsplash. בלי crossOrigin: תמונה רגילה לא משתמשת בחיבור שנפתח במצב הזה, והוא נשאר פתוח לשווא. */}
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body>
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <StyledJsxRegistry>
        <ToastProvider>
          <RouteProgress />
          <SignatureMotion />
          <SkipLink />
          <Navbar />
          {/* יעד הקישור "דלג לתוכן". ה-main עצמו נמצא בכל עמוד, כדי שלא יהיו שניים מקוננים. */}
          <div id="main" tabIndex={-1} style={{ outline: 'none' }}>{children}</div>
          <Footer />
          <PhoneBar />
          <AccessibilityMenu />
          <FacebookCTA />
          <LazyFx />
          <PostVisitBeacon />
        </ToastProvider>
        </StyledJsxRegistry>
        <SafeAnalytics />
      </body>
    </html>
  )
}
