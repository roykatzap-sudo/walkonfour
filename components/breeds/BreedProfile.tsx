import { Icon } from '@/components/shared/Icon'
import type { Breed } from '@/lib/breeds'
import { breedAlt, breedFace, breedImg } from '@/lib/breeds'
import { BreedPhotoCredit } from '@/components/shared/BreedPhotoCredit'
import { getBreedDetail, type BreedDetail } from '@/lib/breedDetails'
import { hasArticle } from '@/lib/articles'
import { priceGuideForBreed } from '@/lib/relatedContent'
import { Tilt3D } from '@/components/fx/Tilt3D'
import { Reveal3D } from '@/components/fx/Reveal3D'
import { MagneticButton } from '@/components/fx/MagneticButton'
import { FloatingPaws } from '@/components/fx/FloatingPaws'
import { FloatingShapes } from '@/components/fx/FloatingShapes'
import { CostCalculatorBox as CostCalculator } from '@/components/tools/CostCalculatorBox'

const ENERGY_LABEL: Record<number, string> = {
  1: 'רגוע מאוד',
  2: 'נינוח',
  3: 'מאוזן',
  4: 'אנרגטי',
  5: 'מלא מרץ',
}

const AGGRESSION_LABEL: Record<number, string> = {
  1: 'לרוב ידידותי',
  2: 'לרוב נוח, לפעמים מסתייג',
  3: 'ערני, לפעמים שומר',
  4: 'נוטה לשמור, צריך ניסיון',
  5: 'רק לבעלים מנוסים',
}

/** צבע מדד התוקפנות - זהב רגוע בנמוך, טרקוטה בגבוה (בלי ירוקים). */
function aggColor(level: number, n: number): string {
  if (n > level) return '#e5e2da'
  if (level <= 2) return '#c99a5b'
  if (level === 3) return '#cf8a3a'
  return '#a3472a'
}

/** הבדיקה לפני שמחליטים: נגזרת מהתנועה, מהגודל, מהפרווה וממה שכתוב על ילדים. */
function fitText(b: Breed, d: BreedDetail | null): { headline: string; points: string[] } {
  const points: string[] = []
  const ex = d?.exercise ?? ''

  if (ex.startsWith('יותר משעתיים'))
    points.push('יש לכם יותר משעתיים ביום לטיולים ולמשחק, גם ביום עבודה?')
  else if (ex === 'עד שעה ביום') points.push('יש לכם עד שעה ביום לטיולים, בכל יום ובכל מזג אוויר?')
  else if (ex) points.push('חצי שעה של תנועה ביום מספיקה לו. יש מי שייצא איתו גם בגשם?')
  else if (b.slug === 'mixed') points.push('ביקשתם מהעמותה לספר איך הוא ביום רגיל, ולא רק איך הוא נראה?')
  else points.push('יש לכם זמן לתנועה ולמשחק בכל יום?')

  if (b.slug !== 'mixed') {
    if (b.size === 'ענק') points.push('יש לכם מקום, רכב ותקציב לכלב בגודל הזה? אוכל ותרופות נקנים לפי משקל.')
    else if (b.size === 'גדול') points.push('מי יחזיק אותו ברצועה כשהוא מושך? גם הילדים וגם הסבים?')
    else if (b.size === 'קטן') points.push('כולם בבית יודעים שלא מרימים אותו סתם, ושגם כלב קטן צריך אילוף?')
    else points.push('בדקתם מה הוא ילמד לעשות כשמישהו בדלת וכשהוא נשאר לבד?')
  }

  if (d?.grooming.includes('כל יום') || d?.grooming.includes('סירוק יומי') || d?.grooming.includes('תספורת קבועה'))
    points.push('מי יסרק אותו, ומה עולה ספר באזור שלכם?')
  else if (d?.grooming.includes('משיר הרבה')) points.push('שיער על הספה ועל הבגדים מפריע למישהו בבית?')

  points.push(
    b.goodWithKids
      ? 'יש ילדים קטנים? מי המבוגר שנמצא בחדר כשהם עם הכלב?'
      : 'יש ילדים קטנים? לבית כזה הגזע פחות מומלץ.',
  )
  return { headline: b.slug === 'mixed' ? 'לפני שמאמצים: כמה שאלות' : `לפני שמביאים ${b.name}: כמה שאלות`, points }
}

function Chip({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <span className={dark ? 'chip3d-dark' : 'chip3d'}>{children}</span>
}

export function BreedProfile({ breed, titleAs: Title = 'h1' }: { breed: Breed; titleAs?: 'h1' | 'h2' }) {
  const detail = getBreedDetail(breed.slug)
  const priceGuide = priceGuideForBreed(breed.slug)
  const fit = fitText(breed, detail)

  return (
    <div className="page" style={{ paddingTop: 0 }}>
      {/* סגנון משולב-רכיב: hero רספונסיבי שמתקפל לעמודה אחת במובייל */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .breed-hero-grid {
              position: relative; z-index: 1;
              display: grid;
              grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
              gap: 0; align-items: stretch;
            }
            .breed-hero-media { display: flex; flex-direction: column; }
            .breed-hero-img { position: relative; min-height: 460px; flex: 1; }
            .breed-hero-fade {
              position: absolute; inset: 0;
              background: linear-gradient(to left, rgba(42,32,24,0) 55%, rgba(42,32,24,.92) 100%);
            }
            .breed-hero-body {
              padding: clamp(28px, 5vw, 52px) clamp(24px, 5vw, 48px);
              display: flex; flex-direction: column; justify-content: center; color: #fff;
            }
            .breed-hero-title {
              font-size: clamp(34px, 7vw, 56px);
              font-weight: 900; letter-spacing: -2px; line-height: 1.02; margin: 4px 0 2px;
            }
            @media (max-width: 760px) {
              .breed-hero-grid { grid-template-columns: 1fr; }
              .breed-hero-img { min-height: 0; flex: none; aspect-ratio: 6 / 5; }
              .breed-hero-fade {
                background: linear-gradient(to top, rgba(42,32,24,.92) 0%, rgba(42,32,24,0) 55%);
              }
            }

            /* ── מבטא חי על תמונת ההירו: ברק זהב עדין שחולף פעם אחת עם החשיפה ──
               transform/opacity בלבד (GPU), חד-פעמי, לא לולאה. */
            .breed-hero-sheen {
              position: absolute; inset: 0; pointer-events: none; overflow: hidden;
              border-radius: inherit;
            }
            .breed-hero-sheen::before {
              content: ''; position: absolute; top: -30%; bottom: -30%;
              inset-inline-start: -40%; width: 45%;
              background: linear-gradient(
                100deg,
                rgba(232,200,135,0) 0%,
                rgba(232,200,135,.16) 45%,
                rgba(255,255,255,.24) 50%,
                rgba(232,200,135,.16) 55%,
                rgba(232,200,135,0) 100%
              );
              transform: translateX(0) rotate(6deg);
              opacity: 0;
            }
            @media (prefers-reduced-motion: no-preference) {
              .breed-hero-sheen::before {
                transition:
                  transform 1.15s var(--kv-ease-glide),
                  opacity .9s var(--kv-ease-warm);
              }
              /* ב-RTL הברק נע מכיוון ההתחלה (ימין) לכיוון הסוף (שמאל) */
              [data-kv-reveal="in"] .breed-hero-sheen::before {
                transform: translateX(-320%) rotate(6deg);
                opacity: 1;
              }
            }

            /* ── רצועות מדד שמתמלאות (scaleX) כשהכרטיס נחשף ──
               כל מקטע מתחיל מכווץ מכיוון ההתחלה (ימין ב-RTL) וממלא בעדינות.
               transform בלבד; העיכוב מדורג לתחושת "מילוי". */
            .kv-meter { display: flex; gap: 6px; }
            .kv-meter > span {
              flex: 1; height: 11px; border-radius: 99px;
              transform-origin: right center; /* RTL: המילוי מתחיל מימין */
            }
            @media (prefers-reduced-motion: no-preference) {
              .kv-meter > span {
                transform: scaleX(0);
                transition: transform var(--kv-dur-3) var(--kv-ease-warm);
              }
              [data-kv-reveal="in"] .kv-meter > span { transform: scaleX(1); }
              [data-kv-reveal="in"] .kv-meter > span:nth-child(1) { transition-delay: .05s; }
              [data-kv-reveal="in"] .kv-meter > span:nth-child(2) { transition-delay: .12s; }
              [data-kv-reveal="in"] .kv-meter > span:nth-child(3) { transition-delay: .19s; }
              [data-kv-reveal="in"] .kv-meter > span:nth-child(4) { transition-delay: .26s; }
              [data-kv-reveal="in"] .kv-meter > span:nth-child(5) { transition-delay: .33s; }
            }

            /* ── מתג הנגישות באתר (class/data על <html>) מכבה גם את המבטאים
               המקומיים האלה: המקטעים מלאים, הברק כבוי. שום תוכן לא נעלם. ── */
            html.kv-a11y-reduce-motion .kv-meter > span,
            html[data-reduce-motion="1"] .kv-meter > span {
              transform: none !important; transition: none !important;
            }
            html.kv-a11y-reduce-motion .breed-hero-sheen::before,
            html[data-reduce-motion="1"] .breed-hero-sheen::before {
              opacity: 0 !important; transition: none !important;
            }
          `,
        }}
      />
      {/* ===== HERO ===== */}
      <section
        className="glass-dark kv-reveal"
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 28,
          margin: '8px 0 56px',
          padding: 0,
        }}
      >
        <FloatingShapes dark />
        <div className="breed-hero-grid">
          {/* תמונה */}
          <div className="breed-hero-media">
          <div className="breed-hero-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              fetchPriority="high"
              decoding="async"
              src={breedImg(breed.photo, 1400)}
              srcSet={`${breedFace(breed.photo)} 400w, ${breedImg(breed.photo)} 600w`}
              sizes="(max-width: 760px) 100vw, 55vw"
              alt={breedAlt(breed)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 15%',
              }}
            />
            <div aria-hidden className="breed-hero-fade" />
            {/* מבטא חי: ברק זהב עדין שחולף פעם אחת על התמונה עם החשיפה */}
            <div aria-hidden className="breed-hero-sheen" />
          </div>
          <BreedPhotoCredit slug={breed.slug} dark />
          </div>

          {/* מידע */}
          <div className="breed-hero-body">
            <span className="section-tag" style={{ color: '#e8c887' }}>
              מדריך הגזע
            </span>
            <Title className="grad-text breed-hero-title">
              {breed.name}
            </Title>
            <div
              lang="en"
              style={{
                fontSize: 20,
                fontWeight: 600,
                color: 'rgba(255,255,255,.78)',
                letterSpacing: '.5px',
                marginBottom: 20,
              }}
            >
              {breed.en}
            </div>

            <p
              style={{
                fontSize: 17,
                lineHeight: 1.75,
                color: 'rgba(255,255,255,.88)',
                margin: '0 0 26px',
                maxWidth: 480,
              }}
            >
              {breed.blurb}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Chip dark>
                <Icon name="ruler" size={18} /> {breed.size}
              </Chip>
              <Chip dark>
                <Icon name="compass" size={18} /> {breed.group}
              </Chip>
              <Chip dark>
                <Icon name="clock" size={18} /> {breed.lifespan} שנים
              </Chip>
              {detail?.exercise && (
                <Chip dark>
                  <Icon name="route" size={18} /> תנועה: {detail.exercise}
                </Chip>
              )}
            </div>

            {breed.origin && (
              <div
                style={{
                  marginTop: 22,
                  fontSize: 15,
                  fontWeight: 700,
                  color: '#e8c887',
                }}
              >
                מוצא: {breed.origin}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===== כרטיסי מאפיין ===== */}
      {/* ===== רצועת נתוני תקן (key stats) ===== */}
      {detail && (
        <Reveal3D as="section">
          <div
            data-kv-stagger
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(150px, 100%), 1fr))',
              gap: 14,
              marginBottom: 56,
            }}
          >
            {[
              { icon: 'ruler' as const, label: 'גובה', value: `${detail.heightCm} ס"מ` },
              { icon: 'scale' as const, label: 'משקל', value: `${detail.weightKg} ק"ג` },
              { icon: 'clock' as const, label: 'תוחלת חיים', value: `${breed.lifespan} שנים` },
              { icon: 'tag' as const, label: 'קבוצת FCI', value: detail.fciGroup },
            ].map((s) => (
              <div
                key={s.label}
                className="card kv-lift kv-reveal"
                style={{
                  padding: '22px 18px',
                  borderRadius: 18,
                  textAlign: 'center',
                  background: 'linear-gradient(165deg, #fffdf8, #fbf7ef)',
                  border: '1px solid rgba(201,154,91,.18)',
                }}
              >
                <div
                  aria-hidden
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 52,
                    height: 52,
                    borderRadius: 16,
                    color: '#8a5f2e',
                    background: 'rgba(201,154,91,.12)',
                    marginBottom: 4,
                  }}
                >
                  <Icon name={s.icon} size={28} />
                </div>
                <div className="muted" style={{ fontSize: 14, margin: '6px 0 4px' }}>{s.label}</div>
                <div style={{ fontWeight: 800, fontSize: 17, color: '#241a12', lineHeight: 1.35 }}>{s.value}</div>
              </div>
            ))}
          </div>
        </Reveal3D>
      )}

      <Reveal3D as="section">
        <div className="kv-reveal">
          <h2 className="section-title" style={{ fontSize: 26, fontWeight: 900, marginBottom: 4 }}>
            מאפייני הגזע
          </h2>
          <span className="kv-shimmer-line" aria-hidden style={{ margin: '10px 0 14px' }} />
        </div>
        <p className="muted" style={{ marginBottom: 24 }}>
          כמה הוא פעיל, כמה הוא גדול ואיך מתארים את האופי שלו.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))',
            gap: 20,
            marginBottom: 64,
          }}
        >
          {/* אנרגיה */}
          <Tilt3D max={10}>
            <div className="lift-3d" style={{ padding: 26 }}>
              <div
                aria-hidden
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  color: '#8a5f2e',
                  background: 'rgba(201,154,91,.12)',
                }}
              >
                <Icon name="bolt" size={30} />
              </div>
              <h3 style={{ fontWeight: 800, fontSize: 18, margin: '10px 0 4px' }}>אנרגיה</h3>
              <div
                className="muted"
                style={{ marginBottom: 14, fontSize: 15, display: 'flex', alignItems: 'baseline', gap: 8 }}
              >
                <span>{ENERGY_LABEL[breed.energy]}</span>
                <strong style={{ color: '#8a5f2e', fontSize: 15 }}>{breed.energy}/5</strong>
              </div>
              {/* .kv-reveal מדליק את המילוי; .kv-meter נותן לכל מקטע scaleX מדורג */}
              <div className="kv-reveal">
                <div className="kv-meter" role="img" aria-label={`${breed.energy} מתוך 5`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span
                      key={n}
                      style={{
                        background:
                          n <= breed.energy
                            ? 'linear-gradient(135deg, #dcb072, #c99a5b)'
                            : '#e5e2da',
                        boxShadow: n <= breed.energy ? '0 1px 3px rgba(201,154,91,.35)' : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </Tilt3D>

          {/* זהירות עם זרים (הערכה של האתר) */}
          <Tilt3D max={10}>
            <div className="lift-3d" style={{ padding: 26 }}>
              <div
                aria-hidden
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  color: '#8a5f2e',
                  background: 'rgba(201,154,91,.12)',
                }}
              >
                <Icon name="shield" size={30} />
              </div>
              <h3 style={{ fontWeight: 800, fontSize: 18, margin: '10px 0 4px' }}>זהירות עם זרים</h3>
              <div
                className="muted"
                style={{ marginBottom: 14, fontSize: 15, display: 'flex', alignItems: 'baseline', gap: 8 }}
              >
                <span>{AGGRESSION_LABEL[breed.aggression]}</span>
                <strong style={{ color: '#6b4a22', fontSize: 15 }}>
                  {breed.aggression}/5
                </strong>
              </div>
              <div className="kv-reveal">
                <div className="kv-meter" role="img" aria-label={`${breed.aggression} מתוך 5`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span
                      key={n}
                      style={{
                        background: aggColor(breed.aggression, n),
                        boxShadow: n <= breed.aggression ? '0 1px 3px rgba(0,0,0,.12)' : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </Tilt3D>

          {/* גודל */}
          <Tilt3D max={10}>
            <div className="lift-3d" style={{ padding: 26 }}>
              <div
                aria-hidden
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  color: '#8a5f2e',
                  background: 'rgba(201,154,91,.12)',
                }}
              >
                <Icon name="ruler" size={30} />
              </div>
              <h3 style={{ fontWeight: 800, fontSize: 18, margin: '10px 0 4px' }}>גודל</h3>
              <div className="muted" style={{ marginBottom: 14, fontSize: 15 }}>מבנה הגוף</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: '#8a5f2e', lineHeight: 1 }}>
                {breed.size}
              </div>
            </div>
          </Tilt3D>

          {/* אופי */}
          <Tilt3D max={10}>
            <div className="lift-3d" style={{ padding: 26 }}>
              <div
                aria-hidden
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  color: '#8a5f2e',
                  background: 'rgba(201,154,91,.12)',
                }}
              >
                <Icon name="paw" size={30} />
              </div>
              <h3 style={{ fontWeight: 800, fontSize: 18, margin: '10px 0 4px' }}>אופי</h3>
              <div className="muted" style={{ marginBottom: 14, fontSize: 15 }}>תכונות בולטות</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {breed.temperament.map((t) => (
                  <span key={t} className="chip3d">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </Tilt3D>

          {/* קבוצת ייעוד */}
          <Tilt3D max={10}>
            <div className="lift-3d" style={{ padding: 26 }}>
              <div
                aria-hidden
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  color: '#8a5f2e',
                  background: 'rgba(201,154,91,.12)',
                }}
              >
                <Icon name="compass" size={30} />
              </div>
              <h3 style={{ fontWeight: 800, fontSize: 18, margin: '10px 0 4px' }}>קבוצת ייעוד</h3>
              <div className="muted" style={{ marginBottom: 14, fontSize: 15 }}>למה הגזע נועד</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#8a5f2e', lineHeight: 1.1 }}>
                {breed.group}
              </div>
            </div>
          </Tilt3D>
        </div>

        <p
          className="muted"
          style={{
            marginTop: 0,
            marginBottom: 64,
            fontSize: 14,
            lineHeight: 1.7,
            background: 'rgba(180,80,46,.06)',
            border: '1px solid rgba(180,80,46,.18)',
            borderRadius: 14,
            padding: '14px 18px',
          }}
        >
          <strong style={{ color: '#a3472a' }}>חשוב להבין:</strong> המדדים של האנרגיה ושל הזהירות עם זרים
          הם הערכה שלנו לפי תקן הגזע, ולא מדידה. במחקר אמריקאי מ-2022, על יותר מ-18,000 כלבים, הגזע הסביר
          רק כ-9% מההבדלים בהתנהגות בין כלב לכלב. לכן פוגשים את הכלב עצמו לפני שמחליטים, וזוכרים שכל כלב
          יכול לנשוך.{' '}
          <a href="https://pubmed.ncbi.nlm.nih.gov/35482869/" target="_blank" rel="noopener noreferrer" className="link">למחקר</a>
        </p>
      </Reveal3D>

      {/* ===== עובדות · בריאות · טיפוח ===== */}
      {detail && (
        <Reveal3D as="section">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
              gap: 20,
              marginBottom: 64,
            }}
          >
            {/* כמה עובדות */}
            <div className="card kv-lift" style={{ padding: 26, borderRadius: 20 }}>
              <div
                aria-hidden
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 54,
                  height: 54,
                  borderRadius: 16,
                  color: '#8a5f2e',
                  background: 'rgba(201,154,91,.12)',
                }}
              >
                <Icon name="bulb" size={28} />
              </div>
              <h3 style={{ fontWeight: 900, fontSize: 19, margin: '10px 0 14px' }}>כמה עובדות</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
                {detail.quickFacts.map((f, i) => (
                  <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, color: '#3a3128' }}>
                    <span aria-hidden style={{ color: '#8a5f2e', fontWeight: 900 }}>•</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* בריאות */}
            <div className="card kv-lift" style={{ padding: 26, borderRadius: 20 }}>
              <div
                aria-hidden
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 54,
                  height: 54,
                  borderRadius: 16,
                  color: '#a3472a',
                  background: 'rgba(180,80,46,.1)',
                }}
              >
                <Icon name="health" size={28} />
              </div>
              <h3 style={{ fontWeight: 900, fontSize: 19, margin: '10px 0 14px' }}>על מה לשאול בבריאות</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 12px', display: 'grid', gap: 10 }}>
                {detail.health.map((h, i) => (
                  <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, color: '#3a3128' }}>
                    <span aria-hidden style={{ color: '#a3472a', fontWeight: 900 }}>‹</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <p className="muted" style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                אלה דברים שמוכרים בגזע, ולא תחזית לכלב שלכם. מבקשים מהמגדל את הבדיקות של ההורים, ובודקים את הכלב אצל הווטרינר פעם בשנה.
              </p>
            </div>

            {/* טיפוח */}
            <div className="card kv-lift" style={{ padding: 26, borderRadius: 20 }}>
              <div
                aria-hidden
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 54,
                  height: 54,
                  borderRadius: 16,
                  color: '#8a5f2e',
                  background: 'rgba(201,154,91,.12)',
                }}
              >
                <Icon name="brush" size={28} />
              </div>
              <h3 style={{ fontWeight: 900, fontSize: 19, margin: '10px 0 14px' }}>טיפוח</h3>
              <p style={{ fontSize: 15, lineHeight: 1.7, color: '#3a3128', margin: 0 }}>{detail.grooming}</p>
            </div>
          </div>
        </Reveal3D>
      )}

      {/* ===== האם הגזע מתאים לי? ===== */}
      <Reveal3D as="section">
        <div
          className="card"
          style={{
            position: 'relative',
            overflow: 'hidden',
            padding: '40px 36px',
            marginBottom: 64,
            borderRadius: 24,
          }}
        >
          <FloatingPaws />
          <div style={{ position: 'relative', zIndex: 1, maxWidth: 720 }}>
            <div className="kv-reveal">
              <span className="section-tag">בדיקת התאמה</span>
              <h2 style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-1px', margin: '2px 0 12px' }}>
                {fit.headline}
              </h2>
              <span className="kv-shimmer-line" aria-hidden style={{ marginBottom: 18 }} />
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 14 }}>
              {fit.points.map((p, i) => (
                <li
                  key={i}
                  style={{
                    display: 'flex',
                    gap: 12,
                    alignItems: 'flex-start',
                    fontSize: 16,
                    lineHeight: 1.65,
                    color: '#241a12',
                  }}
                >
                  <span
                    aria-hidden
                    style={{
                      flexShrink: 0,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 26,
                      height: 26,
                      borderRadius: 999,
                      background: 'rgba(201,154,91,.16)',
                      color: '#a97b3f',
                      fontWeight: 900,
                      fontSize: 15,
                      marginTop: 2,
                    }}
                  >
                    <Icon name="paw" size={15} />
                  </span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal3D>

      {/* ===== כמה עולה לגדל את הגזע? ===== */}
      <Reveal3D as="section">
        <div style={{ marginBottom: 64 }}>
          <div className="kv-reveal">
            <span className="section-tag">מחשבון עלות</span>
            <h2 style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-1px', margin: '2px 0 6px' }}>
              כמה עולה לגדל {breed.name}?
            </h2>
            <span className="kv-shimmer-line" aria-hidden style={{ margin: '4px 0 10px' }} />
          </div>
          <p style={{ fontSize: 16, color: '#6a6155', lineHeight: 1.7, marginBottom: 22, maxWidth: 640 }}>
            המחשבון כבר מכוון לגודל של {breed.name}. משנים את סוג המזון, את הווטרינר ואת מספר השנים,
            ורואים את הסכום לחודש ולכל השנים.
          </p>
          {priceGuide && (
            <p style={{ fontSize: 17, lineHeight: 1.7, margin: '-8px 0 22px', maxWidth: 640 }}>
              והמחיר של הגור עצמו?{' '}
              <a href={priceGuide.href} className="link" style={{ fontWeight: 800, display: 'inline-block', padding: '6px 0' }}>
                {priceGuide.own ? `כמה עולה גור ${breed.name}` : `כמה עולה גור, טבלה לפי גזע`} ←
              </a>
            </p>
          )}
          <CostCalculator presetBreed={breed.slug} />
        </div>
      </Reveal3D>

      {/* מעבר סקשן ממותג: כף-רגל זהב עדינה במקום מרווח יבש לפני ה-CTA */}
      <div className="kv-reveal" style={{ marginBottom: 8 }}>
        <div className="kv-paw-divider" aria-hidden />
      </div>

      {/* ===== CTA ===== */}
      <Reveal3D as="section">
        <div
          className="glass-dark"
          style={{
            position: 'relative',
            overflow: 'hidden',
            textAlign: 'center',
            padding: '48px 32px',
            borderRadius: 24,
            color: '#fff',
          }}
        >
          <FloatingShapes dark />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h2
              className="grad-text"
              style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-1px', marginBottom: 10 }}
            >
              שוקלים {breed.name}?
            </h2>
            <p
              style={{
                color: 'rgba(255,255,255,.8)',
                fontSize: 16,
                maxWidth: 520,
                margin: '0 auto 28px',
                lineHeight: 1.7,
              }}
            >
              לפני שמחליטים, בדקו אם סדר היום, הבית והתקציב שלכם מתאימים. כל כלב שונה, ולכן כדאי גם
              לפגוש את הכלב עצמו כמה פעמים.
            </p>
            <div
              style={{
                display: 'flex',
                gap: 14,
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              {hasArticle(breed.slug) && (
                <MagneticButton href={`/articles/${breed.slug}`} className="btn btn-primary kv-press kv-glow">
                  קראו את המדריך המלא על {breed.name}
                </MagneticButton>
              )}
              <MagneticButton href="/match" className="btn btn-dark kv-press kv-glow">
                לשאלון ההתאמה
              </MagneticButton>
              <MagneticButton href="/breeds" className="btn btn-ghost btn-on-dark kv-press">
                ← לכל הגזעים
              </MagneticButton>
            </div>
          </div>
        </div>
      </Reveal3D>
    </div>
  )
}
