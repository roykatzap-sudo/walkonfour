import { QuietLink as Link } from '@/components/shared/QuietLink'
import { Counter } from '@/components/shared/Counter'
import { MapSection } from '@/components/map/MapSection'
import { Reveal3D } from '@/components/fx/Reveal3D'
import { Tilt3D } from '@/components/fx/Tilt3D'
import { FloatingPaws } from '@/components/fx/FloatingPaws'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { Carousel } from '@/components/fx/Carousel'
import { FounderNote } from '@/components/home/FounderNote'
import { HomePoll } from '@/components/home/HomePoll'
import { HomeGuides } from '@/components/home/HomeGuides'
import { HeroParallax } from '@/components/home/HeroParallax'
import { HomeParkSearch, type HomePlace } from '@/components/home/HomeParkSearch'
import { CityBoard } from '@/components/polls/CityBoard'
import { communities, img } from '@/lib/communities'
import { dogParkTable } from '@/lib/dogParkTable'
import { cityHubSlugs } from '@/lib/cityHubs'
import { DOG_PARK_COUNT, CITY_GUIDE_COUNT } from '@/lib/siteStats'
import { breeds, getBreed, breedAlt, breedFace } from '@/lib/breeds'
import { demoWalks } from '@/lib/walks'
import { pollOfTheDay } from '@/lib/polls'
import { MicroArt } from '@/components/shared/MicroArt'
import { CompactQuestion } from '@/components/home/CompactQuestion'
import woQuick from '@/components/home/CompactQuestion.module.css'
import { GroupLink } from '@/components/shared/GroupLink'
import { DogOfWeek } from '@/components/shared/DogOfWeek'
import { Icon, type IconName } from '@/components/shared/Icon'

const MARQUEE = [
  'מדריכי גזעים בלי לייפות',
  'גינות כלבים על המפה',
  'מדריך לכל עיר בארץ',
  'מסלולי טיול עם כלב',
  'מחירון מזון ומחשבון עלויות',
]

// תמונות אילוסטרציה (Unsplash), לא כלבים של חברי הקהילה. לכן בלי שמות, רק הגזע שרואים בתמונה.
const PHOTOS = [
  { name: 'ביגל', img: 'photo-1543466835-00a7907e9de1', cls: 'tall', d: 1 as const },
  { name: 'חום לבן', img: 'photo-1587300003388-59208cc962cb', cls: '', d: 2 as const },
  { name: 'קורגי וחבר', img: 'photo-1548199973-03cce0bbc87b', cls: '', d: 3 as const },
  { name: 'בורדר קולי', img: 'photo-1503256207526-0d5d80fa2f47', cls: 'wide', d: 2 as const },
  { name: 'פאג', img: 'photo-1518020382113-a7e8fc38eac9', cls: '', d: 4 as const },
]

const REEL = ['photo-1552053831-71594a27632d', 'photo-1548199973-03cce0bbc87b', 'photo-1518020382113-a7e8fc38eac9', 'photo-1503256207526-0d5d80fa2f47', 'photo-1543466835-00a7907e9de1']
const REEL_LABELS = ['גולדן רטריבר', 'קורגי וחבר', 'פאג', 'בורדר קולי', 'ביגל']

// רק מה שאפשר לעשות היום. פורום, אירועים וקבוצות רכישה עוד לא קיימים, ולכן לא כאן.
const FEATURES = [
  { icon: '01', title: 'שואלים', sub: 'על אוכל, אילוף, נביחות או הלילה הראשון של הגור. במצב רפואי פונים לווטרינר', d: 1 as const },
  { icon: '02', title: 'ממליצים לפי עיר', sub: 'גינה עם צל, וטרינר, מקום שאפשר לשבת בו עם הכלב. ספרו מה עובד אצלכם', d: 2 as const },
  { icon: '03', title: 'מחפשים חברים לטיול', sub: 'כותבים עיר, גודל הכלב ואיך הוא עם כלבים אחרים. שעה ומקום סוגרים בהודעה פרטית', d: 3 as const },
]



const TOOLS: { href: string; icon: IconName; title: string; sub: string; d: 1 | 2 | 3 | 4 }[] = [
  { href: '/rabies-map', icon: 'shield', title: 'מפת הכלבת', sub: 'כותבים את שם היישוב ורואים מה נרשם עד 20 ק"מ מהבית, לפי המאגר של משרד החקלאות', d: 1 as const },
  { href: '/match', icon: 'compass', title: 'מתאם הגזע', sub: 'שמונה שאלות, שלוש המלצות. בכנות, כולל הגזעים שלא יסתדרו עם הסלון שלכם', d: 1 as const },
  { href: '/calculator', icon: 'calculator', title: 'מחשבון עלות', sub: 'כמה כלב באמת עולה בחודש, כולל וטרינר פתאומי שאף אחד לא מספר עליו מראש', d: 3 as const },
  { href: '/health', icon: 'health', title: 'מרכז בריאות', sub: 'מתי "נחכה לבוקר" ומתי "עכשיו לווטרינר". וגם לוח חיסונים', d: 4 as const },
  { href: '/walks', icon: 'route', title: 'לאן מותר לטייל', sub: 'לכל מקום: מותר או אסור, אם צריך מחסום פה, וקישור למקור הרשמי', d: 1 as const },
  { href: '/tools', icon: 'checklist', title: 'עוד כלים', sub: 'תזכורת חיסון, מודעת כלב אבד, תעודת זהות לכלב, שמות ועוד', d: 2 as const },
]


// כל היישובים שיש עליהם גינה במפה, ואחריהם ערים עם מדריך שעוד לא מיפינו בהן גינה
const TABLE = dogParkTable()
const PLACES: HomePlace[] = [
  ...TABLE.withPage.map((r) => ({ city: r.city, href: `/city/${r.slug}#parks`, count: r.count })),
  ...TABLE.others.map((r) => ({ city: r.city, href: r.href, count: r.count })),
  ...cityHubSlugs().map((slug) => communities.find((c) => c.slug === slug)!)
    .filter((c) => !TABLE.withPage.some((r) => r.slug === c.slug))
    .map((c) => ({ city: c.name, href: `/city/${c.slug}#parks`, count: 0 })),
]

// ערים נבחרות לרצועת "קהילה בכל עיר"
const CITY_SLUGS = ['tel-aviv', 'jerusalem', 'haifa', 'rishon', 'netanya', 'beer-sheva', 'herzliya', 'ramat-gan']
const CITY_CARDS = CITY_SLUGS
  .map((s) => communities.find((c) => c.slug === s))
  .filter((c): c is NonNullable<typeof c> => Boolean(c))

// גזעים פופולריים לגריד
const BREED_SLUGS = ['canaan', 'labrador', 'golden', 'german-shepherd', 'husky', 'french-bulldog', 'poodle', 'border-collie']
const POPULAR_BREEDS = BREED_SLUGS
  .map((s) => getBreed(s))
  .filter((b): b is NonNullable<ReturnType<typeof getBreed>> => Boolean(b))

const u = (id: string, w = 600) =>
  `https://images.unsplash.com/${id}?w=${w}&auto=format&fit=crop&q=55`

// srcSet רספונסיבי כדי שמסכי מובייל לא ימשכו את הגרסה הרחבה ביותר.
// נשאר על <img> גולמי + q=55 (כללי הפרויקט) - רק מוסיפים וריאנטים ברוחב.
const srcSetFor = (id: string, widths: number[]) =>
  widths.map((w) => `${u(id, w)} ${w}w`).join(', ')

// העמוד נבנה מחדש לכל היותר פעם בשעתיים (כל בנייה נספרת במכסה של Vercel), כדי שהשאלה של היום תגיע כבר מוכנה מהשרת.
export const revalidate = 7200

export default function Home() {
  return (
    <main>
      {/* HERO v2 - טקסט ענק ממורכז → באנר קולנועי → כרטיסי זכוכית */}
      <section className="hero">
        <HeroParallax className="hero-depth" y={70}>
          <FloatingShapes dark />
        </HeroParallax>
        <FloatingPaws />
        <div className="hero-content">
          <div className="hero-eyebrow">
            <span className="ey-dot" />
            קהילה לבעלי כלבים בישראל
          </div>
          <h1 className="hero-h1 hero-h1-s display">
            לאן יוצאים<em>עם הכלב היום?</em>
          </h1>
          <p className="hero-sub hero-sub-s">
            גינות ליד הבית, מסלולי טיול ועצות מהקהילה.
          </p>
          <HomeParkSearch places={PLACES} />
          <nav aria-label="עוד כלים לבעלי כלבים" className={`${woQuick.actions} kv-bigtext-1col`}>
            <Link href="/walks" prefetch={false}><MicroArt name="trail" /><span>לאן מטיילים?</span></Link>
            <Link href="/calculator" prefetch={false}><MicroArt name="budget" /><span>כמה עולה כלב?</span></Link>
            <Link href="/vet" prefetch={false}><MicroArt name="welcome" /><span>בריאות הכלב</span></Link>
          </nav>
          <div className="hero-join">
            <p className="hero-join-h">מי מכיר גינה עם צל באזור שלכם?</p>
            <GroupLink src="hero" className="hbm kv-press kv-glow">
              לשיחה בקבוצת הפייסבוק
            </GroupLink>
            <p className="hero-assure">
              כתבו את שם העיר ובקשו המלצה מאנשים שמטיילים שם.{' '}
              <Link href="/facebook" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}>למה כדאי להצטרף?</Link>
            </p>
            <CompactQuestion>
            <HomePoll initial={pollOfTheDay()} />
            </CompactQuestion>
          </div>
          <div className="hp hp-board"><CityBoard /></div>
          <p className="hero-sub hero-sub-after">
            ומתחת: גינות, מסלולים, גזעים וכלים.{' '}
            <Link href="/cities" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}>מה יש כבר בעיר שלי</Link>
          </p>
        </div>
        <div className="hero-banner">
          <HeroParallax className="hero-parallax" y={-46} grow={0.03}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              loading="lazy"
              decoding="async"
              src="/hero-opener.webp"
              srcSet="/hero-opener-640.webp 640w, /hero-opener-780.webp 780w, /hero-opener.webp 1122w"
              width={1122}
              height={1402}
              sizes="(max-width: 700px) 92vw, 1122px"
              alt="איור להמחשה: אנשים וכלבים בפארק עירוני"
            />
          </HeroParallax>
          <span className="hero-ai-note">תמונה להמחשה, נוצרה בבינה מלאכותית</span>
        </div>
        <div className="hero-stats">
          <div className="hero-stats-lead">כבר עכשיו באתר:</div>
          <div className="hs"><div className="hs-val"><Counter to={breeds.length} /></div><div className="hs-lbl">גזעים</div></div>
          <div className="hs"><div className="hs-val"><Counter to={DOG_PARK_COUNT} /></div><div className="hs-lbl">גינות על המפה</div></div>
          <div className="hs"><div className="hs-val"><Counter to={demoWalks.length} /></div><div className="hs-lbl">מקומות לטיול</div></div>
          <div className="hs"><div className="hs-val"><Counter to={CITY_GUIDE_COUNT} /></div><div className="hs-lbl">ערים</div></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 46px', position: 'relative', zIndex: 2 }}>
          <FounderNote />
        </div>
      </section>

      {/* MARQUEE */}
      <div className="mq-wrap">
        <div className="mq-track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <div className="mq-item" key={i}>
              {m} <span>·</span>
            </div>
          ))}
        </div>
      </div>

      {/* סרטון תדמית */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'VideoObject',
            name: 'קהילה על ארבע - כל האתר בסרטון אחד',
            description: 'סרטון של 23 שניות שמציג את קהילה על ארבע: מדריך 69 גזעי כלבים, מחשבון כמות אוכל ומדריך בעלי מקצוע לכלבים בישראל.',
            thumbnailUrl: 'https://walkonfour.org/film/walkonfour-film-poster.jpg',
            contentUrl: 'https://walkonfour.org/film/walkonfour-film.mp4',
            uploadDate: '2026-11-15T12:00:00+02:00',
            duration: 'PT23S',
            inLanguage: 'he',
          }),
        }}
      />
      <section className="kv-section" aria-labelledby="film-heading" style={{ paddingBottom: 0 }}>
        <Reveal3D className="ev-head">
          <div>
            <span className="section-tag">23 שניות</span>
            <h2 id="film-heading" className="section-title display">כל האתר <em>בסרטון אחד</em></h2>
            <span className="kv-shimmer-line" data-kv-stagger aria-hidden="true" />
          </div>
        </Reveal3D>
        <Reveal3D as="div">
          <div
            style={{
              borderRadius: 24,
              overflow: 'hidden',
              border: '1px solid rgba(201,154,91,.3)',
              boxShadow: 'var(--kv-card-shadow-lg)',
              background: '#2a2018',
              aspectRatio: '16 / 9',
            }}
          >
            <video
              controls
              playsInline
              preload="none"
              poster="/film/walkonfour-film-poster.jpg"
              aria-label="סרטון תדמית של קהילה על ארבע"
              style={{ width: '100%', height: '100%', display: 'block' }}
            >
              <source src="/film/walkonfour-film.mp4" type="video/mp4" />
            </video>
          </div>
        </Reveal3D>
      </section>

      {/* הכלב של השבוע - סיבה ברורה להיכנס לקבוצה */}
      <div className="kv-section" style={{ paddingBottom: 0 }}>
        <DogOfWeek src="dog-week-home" />
      </div>

      {/* קהילה בכל עיר */}
      <section className="cities-section kv-section" aria-labelledby="cities-heading">
        <Reveal3D className="ev-head">
          <div>
            <span className="section-tag">קרוב לבית</span>
            <h2 id="cities-heading" className="section-title display">מה יש <em>בעיר שלכם</em></h2>
            <span className="kv-shimmer-line" data-kv-stagger aria-hidden="true" />
          </div>
          <Link href="/cities" className="btn btn-ghost kv-press">לכל מדריכי הערים →</Link>
        </Reveal3D>
        <Carousel ariaLabel="מדריכים לפי עיר" itemMinWidth={230}>
          {CITY_CARDS.map((c, i) => (
            <Reveal3D as="div" key={c.slug} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
              <Tilt3D max={9} className="kv-fill-h">
                <Link
                  href={`/city/${c.slug}`}
                  className="lift-3d kv-card-link"
                >
                  <div className="kv-card">
                    <div className="kv-card-media">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        loading="lazy"
                        decoding="async"
                        src={img(c.photo, 500)}
                        alt=""
                      />
                      <span className="kv-card-dot" style={{ background: c.accent }} aria-hidden="true" />
                    </div>
                    <div className="kv-card-body">
                      <div className="kv-card-name">{c.name}</div>
                      <div className="kv-card-meta">{c.district}</div>
                      <div className="kv-pill">
                        <Icon name="pin" size={16} /> מדריך עירוני
                      </div>
                    </div>
                  </div>
                </Link>
              </Tilt3D>
            </Reveal3D>
          ))}
        </Carousel>
      </section>

      <HomeGuides />

      {/* מפריד ממותג - כף זהב בין הערים לפוטו-גריד (מעבר רך, לא קו חד) */}
      <div className="kv-paw-divider kv-seam" data-kv-stagger aria-hidden="true" />

      {/* PHOTO GRID */}
      <section className="pg-section">
        <Reveal3D className="pg-header">
          <div>
            <span className="section-tag">כל גזע, כל גודל</span>
            <h2 className="section-title display">הכלבים<br /><em>שאנחנו אוהבים</em></h2>
            <span className="kv-shimmer-line" data-kv-stagger aria-hidden="true" />
          </div>
          <p className="pg-sub">גזעיים ומעורבים, קטנים וגדולים. כולם מוזמנים.</p>
        </Reveal3D>
        <div className="pg-grid">
          {PHOTOS.map((p) => (
            <Reveal3D as="div" delay={p.d} key={p.name} className={`pg-item ${p.cls}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img loading="lazy" decoding="async" className="pg-img" src={u(p.img, p.cls === 'wide' ? 900 : 600)} srcSet={srcSetFor(p.img, p.cls === 'wide' ? [480, 720, 900] : [320, 480, 600])} sizes={p.cls === 'wide' ? '(max-width: 760px) 100vw, 66vw' : '(max-width: 760px) 100vw, 33vw'} alt={`${p.name}, תמונת המחשה`} />
              <div className="pg-info">
                <div className="pg-name">{p.name}</div>
              </div>
            </Reveal3D>
          ))}
        </div>
      </section>

      {/* REEL */}
      <div className="reel-section">
        <div className="reel-lbl">גזעים להכיר</div>
        <div className="reel-track">
          {[...REEL, ...REEL].map((id, i) => (
            <div className="rc" key={i}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img loading="lazy" decoding="async" src={u(id, 400)} srcSet={srcSetFor(id, [240, 320, 400])} sizes="210px" alt={`${REEL_LABELS[i % REEL_LABELS.length]}, תמונת המחשה`} />
              <div className="rc-lbl">{REEL_LABELS[i % REEL_LABELS.length]}</div>
            </div>
          ))}
        </div>
      </div>

      {/* SPLIT FEATURES */}
      <section className="split" aria-labelledby="split-heading">
        <div className="split-img">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" decoding="async" src={u('photo-1587300003388-59208cc962cb', 900)} srcSet={srcSetFor('photo-1587300003388-59208cc962cb', [480, 720, 900])} sizes="(max-width: 900px) 100vw, 50vw" alt="כלב חום לבן בחוץ, תמונת המחשה" />
        </div>
        <div className="split-content">
          <Reveal3D as="span" className="section-tag">בקבוצת הפייסבוק</Reveal3D>
          <Reveal3D><h2 id="split-heading" className="split-title display">מה אפשר<br /><em>לעשות שם</em></h2></Reveal3D>
          <span className="kv-shimmer-line" data-kv-stagger aria-hidden="true" />
          <Reveal3D><p className="split-sub">הקבוצה ציבורית, וכל אחד יכול לקרוא. אלה הדברים שאפשר לכתוב בה.</p></Reveal3D>
          <div className="features-list">
            {FEATURES.map((f) => (
              <Reveal3D as="div" delay={f.d} key={f.title} className="feat-row">
                <div className="fi">{f.icon}</div>
                <div className="ft">
                  <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 2 }}>{f.title}</h3>
                  <p>{f.sub}</p>
                </div>
              </Reveal3D>
            ))}
          </div>
        </div>
      </section>

      {/* MAP */}
      <MapSection />

      {/* גזעים פופולריים */}
      <section className="breeds-section kv-section kv-section--breeds" aria-labelledby="breeds-heading">
        <Reveal3D className="ev-head">
          <div>
            <span className="section-tag">מדריך הגזעים</span>
            <h2 id="breeds-heading" className="section-title display">הגזעים <em>הנפוצים</em></h2>
            <span className="kv-shimmer-line" data-kv-stagger aria-hidden="true" />
          </div>
          <Link href="/breeds" className="btn btn-ghost kv-press">לכל הגזעים →</Link>
        </Reveal3D>
        <Carousel ariaLabel="גזעים פופולריים" itemMinWidth={250}>
          {POPULAR_BREEDS.map((b, i) => (
            <Reveal3D as="div" key={b.slug} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
              <Tilt3D max={11} glare className="kv-fill-h">
                <Link
                  href={`/breeds/${b.slug}`}
                  className="lift-3d kv-card-link"
                >
                  <div className="kv-card kv-card--breeds">
                    <div className="kv-card-media kv-card-media--breeds">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        loading="lazy"
                        decoding="async"
                        src={breedFace(b.photo)}
                        alt={breedAlt(b)}
                      />
                      <span className="kv-card-size">{b.size}</span>
                    </div>
                    <div className="kv-card-body">
                      <div className="kv-card-name kv-card-name--breeds">{b.name}</div>
                      <div className="kv-card-en">{b.en}</div>
                      <div className="kv-tag-row">
                        {b.temperament.slice(0, 2).map((t) => (
                          <span key={t} className="kv-tag">{t}</span>
                        ))}
                      </div>
                      <div className="kv-energy" role="img" aria-label={`רמת אנרגיה ${b.energy} מתוך 5`}>
                        <span aria-hidden="true" className="kv-energy-dots">
                          {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= b.energy ? 'on' : undefined} />)}
                        </span>
                        <span aria-hidden="true">אנרגיה</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </Tilt3D>
            </Reveal3D>
          ))}
        </Carousel>
      </section>

      {/* כלים - רצועה כהה לקצב ויזואלי */}
      <div className="kv-band-dark">
      <section className="tools-home-section kv-section" aria-labelledby="tools-home-heading">
        <Reveal3D className="ev-head">
          <div>
            <span className="section-tag">ארגז הכלים</span>
            <h2 id="tools-home-heading" className="section-title display">כלים <em>שימושיים</em></h2>
            <span className="kv-shimmer-line" data-kv-stagger aria-hidden="true" />
          </div>
          <Link href="/tools" className="btn btn-ghost kv-press">לכל הכלים →</Link>
        </Reveal3D>
        <div className="kv-card-grid">
          {TOOLS.map((t, i) => (
            <Reveal3D as="div" key={t.href} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
              <Tilt3D max={9} className="kv-fill-h">
                <Link
                  href={t.href}
                  className="lift-3d kv-card-link"
                >
                  <div className="kv-card" style={{ padding: '26px 24px', display: 'flex', flexDirection: 'column', height: '100%' }}>
                    <div
                      aria-hidden="true"
                      className="kv-tool-icon"
                      style={{
                        fontSize: 34,
                        width: 64,
                        height: 64,
                        display: 'grid',
                        placeItems: 'center',
                        borderRadius: 18,
                        marginBottom: 16,
                        background: 'linear-gradient(160deg, #fdf0d8, #f6e3c2)',
                        border: '1px solid rgba(201,154,91,.2)',
                      }}
                    >
                      <Icon name={t.icon} size={32} />
                    </div>
                    <div className="kv-card-name" style={{ marginBottom: 6 }}>{t.title}</div>
                    <div className="kv-card-meta" style={{ lineHeight: 1.7, flex: 1 }}>{t.sub}</div>
                    <span aria-hidden="true" style={{ marginTop: 16, fontWeight: 700, color: 'var(--brand-dark)' }}>
                      לכלי ←
                    </span>
                  </div>
                </Link>
              </Tilt3D>
            </Reveal3D>
          ))}
        </div>
      </section>
      </div>

      {/* CTA חוזר - קבוצת הפייסבוק (היעד המרכזי) */}
      <section className="wl-band" aria-labelledby="wl-band-heading">
        <div className="wl-band-inner">
          <h2 id="wl-band-heading" className="wl-band-title display">
            ספרו לנו על <em>הכלב שלכם</em>
          </h2>
          <p className="wl-band-sub">
            איך קוראים לו, בן כמה הוא, ומה הייתם רוצים לשאול בעלי כלבים אחרים? כותבים את זה בקבוצת הפייסבוק שלנו.
          </p>
          <Reveal3D as="div">
            <GroupLink src="home-band" className="wl-band-btn kv-press-mag kv-glow">
              הצטרפו לקבוצת הפייסבוק
            </GroupLink>
          </Reveal3D>
        </div>
      </section>

    </main>
  )
}
