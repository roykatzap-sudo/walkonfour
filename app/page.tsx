'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Counter } from '@/components/shared/Counter'
import { MapSection } from '@/components/map/MapSection'
import { Reveal3D } from '@/components/fx/Reveal3D'
import { Tilt3D } from '@/components/fx/Tilt3D'
import { FloatingPaws } from '@/components/fx/FloatingPaws'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { Carousel } from '@/components/fx/Carousel'
import { FounderNote } from '@/components/home/FounderNote'
import { HomePoll } from '@/components/home/HomePoll'
import { CityBoard } from '@/components/polls/CityBoard'
import { communities, img } from '@/lib/communities'
import { DOG_PARK_COUNT, CITY_GUIDE_COUNT } from '@/lib/siteStats'
import { breeds, getBreed, breedImg } from '@/lib/breeds'
import { demoWalks } from '@/lib/walks'
import { GroupLink } from '@/components/shared/GroupLink'
import { Icon, type IconName } from '@/components/shared/Icon'

const MARQUEE = [
  'מדריכי גזעים בלי לייפות',
  'גינות כלבים על המפה',
  'מדריך לכל עיר בארץ',
  'מסלולים אמיתיים, לא רק על המפה',
  'מחירון מזון ומחשבון עלויות',
]

// תמונות אילוסטרציה (Unsplash), לא כלבים של חברי הקהילה. לכן בלי שמות, רק הגזע שרואים בתמונה.
const PHOTOS = [
  { name: 'ביגל', img: 'photo-1543466835-00a7907e9de1', cls: 'tall', d: 1 as const },
  { name: 'רועה אוסטרלי', img: 'photo-1587300003388-59208cc962cb', cls: '', d: 2 as const },
  { name: 'קורגי וחבר', img: 'photo-1548199973-03cce0bbc87b', cls: '', d: 3 as const },
  { name: 'בורדר קולי', img: 'photo-1503256207526-0d5d80fa2f47', cls: 'wide', d: 2 as const },
  { name: 'פאג', img: 'photo-1518020382113-a7e8fc38eac9', cls: '', d: 4 as const },
]

const REEL = ['photo-1552053831-71594a27632d', 'photo-1587300003388-59208cc962cb', 'photo-1548199973-03cce0bbc87b', 'photo-1518020382113-a7e8fc38eac9', 'photo-1503256207526-0d5d80fa2f47', 'photo-1543466835-00a7907e9de1']
const REEL_LABELS = ['רטריבר', 'רועה אוסטרלי', 'קורגי', 'פאג', 'בורדר קולי', 'ביגל']

const FEATURES = [
  { icon: '01', title: 'קונים יחד', sub: 'שק מזון או ציוד בכמות. המחיר יורד, אף אחד לא נשאר עם 30 קילו לבד', d: 1 as const },
  { icon: '02', title: 'נפגשים', sub: 'בוקר בפארק, ערב אילוף, יריד יד שנייה. מתארגנים בקבוצה, באים בלי לתאם פגישות', d: 2 as const },
  { icon: '03', title: 'שומרים אחד על הכלב של השני', sub: 'נוסעים לחו"ל? יש מי שכבר עשה את זה ושמח להחזיר טובה', d: 3 as const },
  { icon: '04', title: 'שואלים בלי בושה', sub: 'את השאלות שלא נעים לשאול את הווטרינר. עונים אנשים שעברו את זה', d: 2 as const },
  { icon: '05', title: 'יד שנייה', sub: 'רתמה כמעט חדשה במקום לזרוק. כלבים גדלים מהר, ההורים יודעים', d: 3 as const },
  { icon: '06', title: 'שאלות לווטרינר', sub: 'הכלב הקיא בלילה? שואלים, מקבלים תשובה, מחליטים אם רצים למרפאה', d: 4 as const },
]



const TOOLS: { href: string; icon: IconName; title: string; sub: string; d: 1 | 2 | 3 | 4 }[] = [
  { href: '/rabies-map', icon: 'shield', title: 'מפת הכלבת', sub: 'כותבים את שם היישוב ורואים מה נרשם עד 20 ק"מ מהבית, לפי המאגר של משרד החקלאות', d: 1 as const },
  { href: '/match', icon: 'compass', title: 'מתאם הגזע', sub: 'שמונה שאלות, שלוש המלצות. בכנות, כולל הגזעים שלא יסתדרו עם הסלון שלכם', d: 1 as const },
  { href: '/calculator', icon: 'calculator', title: 'מחשבון עלות', sub: 'כמה כלב באמת עולה בחודש, כולל וטרינר פתאומי שאף אחד לא מספר עליו מראש', d: 3 as const },
  { href: '/health', icon: 'health', title: 'מרכז בריאות', sub: 'מתי "נחכה לבוקר" ומתי "עכשיו לווטרינר". וגם לוח חיסונים', d: 4 as const },
  { href: '/walks', icon: 'route', title: 'מסלולי טיול', sub: 'מסלולים שאנשים באמת הולכים אליהם, לא רק שמופיעים על המפה', d: 1 as const },
  { href: '/tools', icon: 'checklist', title: 'עוד כלים', sub: 'תזכורת חיסון, מודעת כלב אבד, תעודת זהות לכלב, שמות ועוד', d: 2 as const },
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

export default function Home() {
  const heroParallaxRef = useRef<HTMLDivElement>(null)
  const heroDepthRef = useRef<HTMLDivElement>(null)

  // ── פרלקס-גלילה חתום להירו: התמונה והשכבה הדקורטיבית נעות בקצב שונה
  //    כשגוללים מעבר להירו, כדי לתת עומק "חי". transform בלבד (GPU),
  //    rAF-throttled, כותב ישירות ל-DOM דרך refs (כמו הטיית-העכבר),
  //    ומכבד גם את מערכת ההפעלה וגם את מתג הנגישות באתר.
  useEffect(() => {
    const root = document.documentElement
    const reduce =
      root.dataset.reduceMotion === '1' ||
      root.classList.contains('kv-a11y-reduce-motion') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    const parallax = heroParallaxRef.current
    const depth = heroDepthRef.current
    if (!parallax && !depth) return

    let raf: number | null = null
    const apply = () => {
      raf = null
      // 0 בראש הדף → 1 כשההירו יצא כמעט לגמרי מהמסך.
      const p = Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1.2)
      // התמונה נעה מעט כלפי מעלה + סקייל זעיר; השכבה הדקורטיבית נעה
      // מהר יותר לכיוון ההפוך = הפרדת עומק. transform בלבד.
      if (parallax) parallax.style.transform = `translate3d(0, ${(-46 * p).toFixed(2)}px, 0) scale(${(1 + 0.03 * p).toFixed(4)})`
      if (depth) depth.style.transform = `translate3d(0, ${(70 * p).toFixed(2)}px, 0)`
    }
    const onScroll = () => {
      if (raf !== null) return
      raf = requestAnimationFrame(apply)
    }
    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf !== null) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <main>
      {/* HERO v2 - טקסט ענק ממורכז → באנר קולנועי → כרטיסי זכוכית */}
      <section className="hero">
        <div ref={heroDepthRef} className="hero-depth">
          <FloatingShapes dark />
        </div>
        <FloatingPaws />
        <div className="hero-content">
          <div className="hero-eyebrow">
            <span className="ey-dot" />
            קהילה לבעלי כלבים בישראל
          </div>
          <h1 className="hero-h1 hero-h1-s display">
            לכלב שלך<em>מגיעה קהילה</em>
          </h1>
          <p className="hero-sub hero-sub-s">
            השאלה של היום: לוחצים על תשובה, ורואים מה עונים בעיר שלכם מול כל הארץ.
          </p>
          {/* מטרה אחת בראש העמוד: להצביע בשאלה של היום, ואז להצטרף לקבוצה. כל השאר מתחת. */}
          <HomePoll />
          <div className="hero-join">
            <p className="hero-join-h">הוויכוח ממשיך בקבוצת הפייסבוק</p>
            <GroupLink src="hero" className="hbm kv-press kv-glow">
              להצטרף לקבוצת הפייסבוק
            </GroupLink>
            <p className="hero-assure">
              בעלי כלבים מכל הארץ, בקבוצה אחת.{' '}
              <Link href="/facebook" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}>למה כדאי להצטרף?</Link>
            </p>
          </div>
          <div className="hp hp-board"><CityBoard /></div>
          <p className="hero-sub hero-sub-after">
            ומתחת: גינות, מסלולים ומה שאף ווטרינר לא יספיק לכם להגיד. מאנשים שכבר עברו את זה.{' '}
            <Link href="/cities" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}>מה יש כבר בעיר שלי</Link>
          </p>
        </div>
        <div className="hero-banner">
          <div ref={heroParallaxRef} className="hero-parallax">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              loading="eager"
              fetchPriority="high"
              decoding="async"
              src="/hero-opener.webp"
              srcSet="/hero-opener-640.webp 640w, /hero-opener.webp 1122w"
              width={1122}
              height={1402}
              sizes="(max-width: 700px) 92vw, 1122px"
              alt="בעל כלב וכלבו בפארק עירוני - קהילה על ארבע"
            />
          </div>
        </div>
        <div className="hero-stats">
          <div className="hero-stats-lead">כבר עכשיו באתר, בלי הרשמה:</div>
          <div className="hs"><div className="hs-val"><Counter to={breeds.length} /></div><div className="hs-lbl">גזעים</div></div>
          <div className="hs"><div className="hs-val"><Counter to={DOG_PARK_COUNT} /></div><div className="hs-lbl">גינות על המפה</div></div>
          <div className="hs"><div className="hs-val"><Counter to={demoWalks.length} /></div><div className="hs-lbl">מסלולים</div></div>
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
        <Carousel ariaLabel="קהילות לפי עיר" itemMinWidth={230}>
          {CITY_CARDS.map((c, i) => (
            <Reveal3D as="div" key={c.slug} delay={((i % 4) + 1) as 1 | 2 | 3 | 4}>
              <Tilt3D max={9} className="kv-fill-h">
                <Link
                  href={`/city/${c.slug}`}
                  className="lift-3d kv-card-link"
                  aria-label={`מדריך לבעלי כלבים ב${c.name}`}
                >
                  <div className="kv-card">
                    <div className="kv-card-media">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        loading="lazy"
                        decoding="async"
                        src={img(c.photo, 500)}
                        alt={`כלבים ובעליהם בקהילת ${c.name}`}
                      />
                      <span className="kv-card-dot" style={{ background: c.accent }} aria-hidden="true" />
                    </div>
                    <div className="kv-card-body">
                      <div className="kv-card-name">{c.name}</div>
                      <div className="kv-card-meta">{c.district}</div>
                      <div className="kv-pill">
                        <span aria-hidden="true">📍</span> מדריך עירוני
                      </div>
                    </div>
                  </div>
                </Link>
              </Tilt3D>
            </Reveal3D>
          ))}
        </Carousel>
      </section>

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
              <img loading="lazy" decoding="async" className="pg-img" src={u(p.img, p.cls === 'wide' ? 900 : 600)} srcSet={srcSetFor(p.img, p.cls === 'wide' ? [480, 720, 900] : [320, 480, 600])} sizes={p.cls === 'wide' ? '(max-width: 760px) 100vw, 66vw' : '(max-width: 760px) 100vw, 33vw'} alt={p.name} />
              <div className="pg-info">
                <div className="pg-name">{p.name}</div>
              </div>
            </Reveal3D>
          ))}
        </div>
      </section>

      {/* REEL */}
      <div className="reel-section">
        <div className="reel-lbl">גזעים בקהילה</div>
        <div className="reel-track">
          {[...REEL, ...REEL].map((id, i) => (
            <div className="rc" key={i}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img loading="lazy" decoding="async" src={u(id, 400)} srcSet={srcSetFor(id, [240, 320, 400])} sizes="210px" alt={`כלב מגזע ${REEL_LABELS[i % REEL_LABELS.length]}`} />
              <div className="rc-lbl">{REEL_LABELS[i % REEL_LABELS.length]}</div>
            </div>
          ))}
        </div>
      </div>

      {/* SPLIT FEATURES */}
      <section className="split" aria-labelledby="split-heading">
        <div className="split-img">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" decoding="async" src={u('photo-1587300003388-59208cc962cb', 900)} srcSet={srcSetFor('photo-1587300003388-59208cc962cb', [480, 720, 900])} sizes="(max-width: 900px) 100vw, 50vw" alt="גולדן רטריבר משחק בחוץ עם בעליו" />
        </div>
        <div className="split-content">
          <Reveal3D as="span" className="section-tag">מה מחכה בקהילה</Reveal3D>
          <Reveal3D><h2 id="split-heading" className="split-title display">מה אפשר<br /><em>לעשות כאן</em></h2></Reveal3D>
          <span className="kv-shimmer-line" data-kv-stagger aria-hidden="true" />
          <Reveal3D><p className="split-sub">להוריד את המחיר של שק המזון, למצוא חבר לטיול בוקר, ולשאול בלילה את מי שכבר עבר את זה. זה מה שאנחנו בונים.</p></Reveal3D>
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
                  aria-label={`מדריך הגזע ${b.name}`}
                >
                  <div className="kv-card kv-card--breeds">
                    <div className="kv-card-media kv-card-media--breeds">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        loading="lazy"
                        decoding="async"
                        src={breedImg(b.photo, 500)}
                        alt={`כלב מגזע ${b.name}`}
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
                      <div className="kv-energy" aria-label={`רמת אנרגיה ${b.energy} מתוך 5`}>
                        <span aria-hidden="true">
                          {'⚡'.repeat(b.energy)}
                          <span className="kv-energy-off">{'⚡'.repeat(5 - b.energy)}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </Tilt3D>
            </Reveal3D>
          ))}
        </Carousel>
      </section>

      {/* כלים חינמיים - רצועה כהה לקצב ויזואלי */}
      <div className="kv-band-dark">
      <section className="tools-home-section kv-section" aria-labelledby="tools-home-heading">
        <Reveal3D className="ev-head">
          <div>
            <span className="section-tag">בלי הרשמה</span>
            <h2 id="tools-home-heading" className="section-title display">כלים <em>חינמיים</em></h2>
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
                  aria-label={`${t.title} - ${t.sub}`}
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

      {/* CTA חוזר - קבוצת הפייסבוק (היעד המרכזי), ורשימת ההמתנה כאפשרות משנית */}
      <section className="wl-band" aria-labelledby="wl-band-heading">
        <div className="wl-band-inner">
          <span className="wl-band-paw" aria-hidden="true">🐾</span>
          <h2 id="wl-band-heading" className="wl-band-title display">
            הכלב שלכם כבר <em>בפנים?</em>
          </h2>
          <p className="wl-band-sub">
            הקהילה כבר חיה בקבוצת הפייסבוק: שואלים, ממליצים, מזהירים ומוצאים חברים לטיול. בואו להגיד שלום.
          </p>
          <Reveal3D as="div">
            <GroupLink src="home-band" className="wl-band-btn kv-press-mag kv-glow">
              הצטרפו לקבוצת הפייסבוק
            </GroupLink>
          </Reveal3D>
          <p className="wl-band-fb">
            רוצים גם עדכון כשהקהילה נפתחת בעיר שלכם? <Link href="/waitlist">הצטרפו לרשימת ההמתנה</Link>.
          </p>
        </div>
      </section>

    </main>
  )
}
