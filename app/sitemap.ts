import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'
import { breeds } from '@/lib/breeds'
import { breedArticles } from '@/lib/articles'
import { guides } from '@/lib/guides'
import { FOOD_PAGES, FOOD_PAGES_UPDATED } from '@/lib/foodPages'
import { FOOD_PAGE_SLUGS } from '@/lib/foodLinks'
import { cityHubSlugs } from '@/lib/cityHubs'
import { allDogParks } from '@/lib/dogParksAll'
import { dogParksUpdated } from '@/lib/dogParkTable'
import { DOG_PARK_COUNT, CITY_GUIDE_COUNT } from '@/lib/siteStats'
import { comparisons } from '@/lib/comparisons'
import { polls } from '@/lib/polls'
import { lawSpokes } from '@/lib/lawSpokes'
import { lawsUpdated } from '@/lib/lawsContent'
import { parkSitemap } from '@/lib/parkPages'
import { RU_NAV, RU_UPDATED } from '@/lib/ruPages'
import { getRabiesEvents, rabiesStats, RABIES_PUBLISHED } from '@/lib/rabies'

/**
 * מפת אתר דינמית (Next.js native).
 *
 * רק עמודים שבאמת חיים ונגישים לציבור - לא עמודי קהילה סגורה (noindex),
 * לא עמודי "בקרוב" שמופנים ל-/soon ע"י ה-middleware, ולא עמודים פרטיים.
 * שולח לגוגל סיגנל נקי ועקבי כדי לקבל crawl budget מקסימלי לעמודים החשובים.
 */

const join = (path: string) => `${SITE_URL}${path}`

type ChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>

type StaticEntry = {
  path: string
  priority: number
  changeFrequency: ChangeFrequency
}

export const revalidate = 86400

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rabiesLast = rabiesStats(await getRabiesEvents()).lastDate
  const rabiesUpdated = rabiesLast > RABIES_PUBLISHED ? rabiesLast : RABIES_PUBLISHED

  // lastModified נשלח רק כשיש תאריך עדכון אמיתי. תאריך build על כל העמודים
  // מלמד את גוגל ובינג להתעלם מהשדה, ולכן עדיף להשמיט אותו מאשר לנחש.
  const day = (iso?: string) => (iso ? { lastModified: new Date(iso) } : {})

  // רשת ביטחון: המספרים שמוצגים בדף הבית מוקלדים ידנית (כדי לא לנפח את הבאנדל),
  // ולכן כאן, בזמן build, מוודאים שהם תואמים לנתונים האמיתיים.
  if (DOG_PARK_COUNT !== allDogParks.length || CITY_GUIDE_COUNT !== cityHubSlugs().length) {
    throw new Error(
      `lib/siteStats.ts לא מסונכרן: DOG_PARK_COUNT=${DOG_PARK_COUNT} (בפועל ${allDogParks.length}), CITY_GUIDE_COUNT=${CITY_GUIDE_COUNT} (בפועל ${cityHubSlugs().length})`,
    )
  }

  // רק עמודים חיים ולא חסומים ב-middleware. חסומים (מופנים ל-/soon): forum/events/groups/petsitting/lost-found/adopt/market/businesses/wall/premium/start/digest/health-tracker.
  const staticPages: StaticEntry[] = [
    { path: '/', priority: 1.0, changeFrequency: 'daily' },
    // תוכן ראשי
    { path: '/breeds', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/articles', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/guides', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/cities', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/walks', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/walks/north', priority: 0.75, changeFrequency: 'weekly' },
    { path: '/walks/center', priority: 0.75, changeFrequency: 'weekly' },
    { path: '/walks/jerusalem-south', priority: 0.75, changeFrequency: 'weekly' },
    { path: '/dog-parks', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/for-sites', priority: 0.5, changeFrequency: 'monthly' },
    { path: '/rabies-map', priority: 0.95, changeFrequency: 'daily' },
    { path: '/map', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/vet', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/facebook', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/emergency', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/near-me', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/glossary', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/quiz', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/quiz/food', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/polls', priority: 0.7, changeFrequency: 'weekly' },
    ...polls.map((p) => ({ path: `/polls/${p.slug}`, priority: 0.6, changeFrequency: 'weekly' as ChangeFrequency })),
    { path: '/checklists', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/tools/dog-id-card', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/tools/sitter-sheet', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/welcome', priority: 0.5, changeFrequency: 'monthly' },
    { path: '/tools/vaccine-reminder', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/whats-new', priority: 0.5, changeFrequency: 'weekly' },
    { path: '/tools/lost-dog-poster', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/faq', priority: 0.7, changeFrequency: 'monthly' },
    // הגזע הלאומי - דף עם תכולה ייחודית
    { path: '/canaan-dog', priority: 0.85, changeFrequency: 'monthly' },
    // כלים חינמיים - long-tail SEO
    { path: '/tools', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/match', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/names', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/calculator', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/food-calculator', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/dog-age', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/health', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/prices', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/dog-food-prices', priority: 0.85, changeFrequency: 'weekly' },
    // pillar SEO חדש - תוכן שאף מתחרה לא בנה ברצינות
    { path: '/laws', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/dog-friendly', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/compare', priority: 0.8, changeFrequency: 'monthly' },
    // הצטרפות
    { path: '/waitlist', priority: 0.8, changeFrequency: 'weekly' },
    // אינפו
    // כבר מתחת ל-0.6, נשאר כפי שהוא (הנחיית ה-spec היא תקרה, לא העלאה).
    { path: '/how-we-check', priority: 0.5, changeFrequency: 'monthly' },
    { path: '/credits', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/contact', priority: 0.5, changeFrequency: 'yearly' },
    { path: '/accessibility', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/cookies', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
  ]
  const staticEntries: MetadataRoute.Sitemap = staticPages.map((e) => ({
    url: join(e.path),
    ...(e.path === '/laws' ? day(lawsUpdated) : e.path === '/dog-parks' ? day(dogParksUpdated) : e.path === '/rabies-map' ? day(rabiesUpdated) : {}),
    changeFrequency: e.changeFrequency,
    priority: e.priority,
  }))

  // עמודי גזע - /breeds/[slug] (~30 דפים)
  const breedEntries: MetadataRoute.Sitemap = breeds.map((b) => ({
    url: join(`/breeds/${b.slug}`),
    changeFrequency: 'monthly',
    priority: 0.75,
  }))

  // מדריכי גזע (מאמרים) - /articles/[slug]
  const articleEntries: MetadataRoute.Sitemap = breedArticles.map((a) => ({
    url: join(`/articles/${a.slug}`),
    changeFrequency: 'monthly',
    priority: 0.75,
  }))

  // מדריכי טיפול, אילוף ועלויות - /guides/[slug].
  // העדיפות הועלתה ל-0.9: אשכול המחירונים הוא המשטח שבאמת מדורג באתר.
  const guideEntries: MetadataRoute.Sitemap = guides.map((g) => ({
    url: join(`/guides/${g.slug}`),
    ...day(g.dateModified ?? g.datePublished),
    changeFrequency: 'monthly',
    priority: 0.9,
  }))

  // עמוד לכל מאכל - /food/[slug]. הקישורים בטבלה באים מרשימה נפרדת, ולכן בודקים ששתיהן זהות.
  if (FOOD_PAGES.map((p) => p.slug).join() !== FOOD_PAGE_SLUGS.join()) throw new Error('FOOD_PAGE_SLUGS לא תואם ל-FOOD_PAGES')
  const foodEntries: MetadataRoute.Sitemap = FOOD_PAGES.map((p) => ({
    url: join(`/food/${p.slug}`),
    ...day(FOOD_PAGES_UPDATED),
    changeFrequency: 'monthly',
    priority: 0.85,
  }))

  // מדריכי ערים - /city/[slug] (41 דפים עם תכולה אמיתית)
  const cityEntries: MetadataRoute.Sitemap = cityHubSlugs().map((slug) => ({
    url: join(`/city/${slug}`),
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  // השוואות גזעים - /compare/[slug] - long-tail commercial-intent
  const compareEntries: MetadataRoute.Sitemap = comparisons.map((c) => ({
    url: join(`/compare/${c.slug}`),
    changeFrequency: 'monthly',
    priority: 0.8,
  }))

  const lawSpokeEntries: MetadataRoute.Sitemap = lawSpokes.map((s) => ({
    url: join(`/laws/${s.slug}`),
    ...day(s.updated),
    changeFrequency: 'monthly' as ChangeFrequency,
    priority: 0.85,
  }))

  return [
    ...staticEntries,
    ...breedEntries,
    ...articleEntries,
    ...guideEntries,
    ...foodEntries,
    ...cityEntries,
    ...compareEntries,
    ...lawSpokeEntries,
    ...RU_NAV.map((n) => ({ url: join(n.href), ...day(RU_UPDATED), changeFrequency: 'monthly' as ChangeFrequency, priority: 0.85 })),
    ...parkSitemap.map((p) => ({ url: join(p.path), ...day(p.updated), changeFrequency: 'monthly' as ChangeFrequency, priority: 0.6 })),
  ]
}
