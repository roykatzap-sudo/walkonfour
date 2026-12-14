/* האיור שמעל כל שאלה: אותו כלב, עם החפץ של הנושא. צויר כאן, בקוד, עבור האתר
   (בלי תמונות חיצוניות). הכפות מונחות על קצה הכרטיס שמתחתיו, ולכן הגובה קבוע.
   דקורטיבי בלבד: השאלה עצמה כתובה בטקסט. */

import type { ReactNode } from 'react'

/** הרקע של כל שאלה: כולם ממשפחת החום והזהב של האתר, כדי שהסקרים ייראו חלק ממנו. */
export const POLL_TONE: Record<string, { bg: string; deep: string }> = {
  beach: { bg: '#ecc987', deep: '#a8763a' },
  petting: { bg: '#e6b877', deep: '#8a5527' },
  leash: { bg: '#e9c27c', deep: '#8f5a26' },
  poop: { bg: '#e2c993', deep: '#836430' },
  barking: { bg: '#e0b27a', deep: '#80502a' },
  elevator: { bg: '#e7d3ab', deep: '#80603a' },
  bed: { bg: '#4d3826', deep: '#2a1d13' },
  cost: { bg: '#e8bf68', deep: '#8c6220' },
  muzzle: { bg: '#dcbb8c', deep: '#76532f' },
  cafe: { bg: '#e3bd86', deep: '#7c4c22' },
}

const INK = '#2a1d13'
const CREAM = '#fff6e6'

function Dog({ caged = false }: { caged?: boolean }) {
  return (
    <g>
      <g className="pl-dog">
        {/* צוואר */}
        <path d="M146 210 C148 170 153 140 156 118 H204 C207 140 212 170 214 210 Z" fill="#b06f2a" /><path d="M153 139 C168 147 192 147 207 139 L208 152 C192 160 168 160 152 152 Z" fill="#2a1d13" /><circle cx="180" cy="160" r="8" fill="#f3d08a" stroke="#2a1d13" strokeWidth="2.600" />
        {/* ראש */}
        <path d="M180 30 C212 30 226 52 225 82 C224 116 206 138 180 138 C154 138 136 116 135 82 C134 52 148 30 180 30 Z" fill="#cf8a3e" />
        {/* כתם סביב העין */}
        <path d="M200 48 C216 52 222 70 218 88 C212 98 196 96 192 82 C189 68 191 52 200 48 Z" fill="#8a5220" />
        {/* פס בהיר */}
        <path d="M180 31 C186 31 188 44 187 62 C186 80 190 88 198 96 C206 106 205 130 180 136 C155 130 154 106 162 96 C170 88 174 80 173 62 C172 44 174 31 180 31 Z" fill={CREAM} />
        {/* אוזניים */}
        <g className="pl-ear pl-ear-l"><path d="M150 36 C128 28 106 46 102 78 C100 98 110 108 120 102 C134 92 136 66 152 52 Z" fill="#8a5220" /></g>
        <g className="pl-ear pl-ear-r"><path d="M210 36 C232 28 254 46 258 78 C260 98 250 108 240 102 C226 92 224 66 208 52 Z" fill="#6d3e16" /></g>
        {/* עיניים */}
        <circle cx="160" cy="76" r="6.6" fill={INK} /><circle cx="162.400" cy="73.600" r="2.100" fill="#fff" />
        <circle cx="201" cy="76" r="6.6" fill={INK} /><circle cx="203.400" cy="73.600" r="2.100" fill="#fff" />
        {/* אף ופה */}
        <path d="M169 95 C172 91 188 91 191 95 C192 101 184 107 180 107 C176 107 168 101 169 95 Z" fill={INK} />
        <path d="M180 107 V114 M180 114 C176 121 167 121 163 116 M180 114 C184 121 193 121 197 116" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        {caged && (
          <g fill="none" stroke={INK} strokeWidth="3.400" strokeLinecap="round">
            <path d="M150 92 C150 128 162 134 180 134 C198 134 210 128 210 92" />
            <path d="M148 94 C164 88 196 88 212 94" /><path d="M152 112 C166 106 194 106 208 112" />
            <path d="M166 90 V131 M194 90 V131 M180 89 V134" />
            <path d="M148 94 L128 84 M212 94 L232 84" />
          </g>
        )}
      </g>
    </g>
  )
}

/** הכפות מצוירות בשכבה נפרדת, מעל הכרטיס, כאילו הכלב נשען עליו. */
function Paws() {
  return (
      <g>
        <path d="M112 172 V152 C112 138 146 138 146 152 V172 Z" fill="#cf8a3e" /><path d="M112 172 V160 C112 150 146 150 146 160 V172 C146 178 112 178 112 172 Z" fill={CREAM} />
        <path d="M124 164 V174 M134 164 V174" stroke={INK} strokeWidth="2.600" strokeLinecap="round" opacity=".55" />
        <path d="M214 172 V152 C214 138 248 138 248 152 V172 Z" fill="#cf8a3e" /><path d="M214 172 V160 C214 150 248 150 248 160 V172 C248 178 214 178 214 172 Z" fill={CREAM} />
        <path d="M226 164 V174 M236 164 V174" stroke={INK} strokeWidth="2.600" strokeLinecap="round" opacity=".55" />
      </g>
  )
}

const PROPS: Record<string, (deep: string) => ReactNode> = {
  beach: (d) => (
    <>
      <circle cx="296" cy="62" r="27" fill="#fff0c9" />
      <path d="M-20 118 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V180 H-20 Z" fill={d} opacity=".5" />
      <path d="M-30 136 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V180 H-30 Z" fill={d} />
      <path d="M62 60 L74 166" stroke={CREAM} strokeWidth="5" strokeLinecap="round" />
      <path d="M12 72 C18 34 46 20 60 18 C76 18 106 30 112 60 Z" fill={CREAM} />
      <path d="M35 67.500 C36 42 48 24 60 18 C70 24 84 38 88 62.500 Z" fill="#b8452c" />
    </>
  ),
  petting: (d) => (
    <>
      <path d="M392 8 L318 40 L334 78 L400 60 Z" fill={d} />
      <path d="M322 42 C300 40 276 46 262 58 C254 66 262 76 272 72 C268 82 276 88 286 84 C298 92 320 86 334 76 Z" fill="#f6cfa8" />
      <path d="M272 72 L288 66 M286 84 L300 76" stroke={INK} strokeWidth="2.600" strokeLinecap="round" opacity=".5" />
      <path d="M26 30 H88 C96 30 100 34 100 42 V74 C100 82 96 86 88 86 H72 L58 102 L56 86 H26 C18 86 14 82 14 74 V42 C14 34 18 30 26 30 Z" fill={CREAM} />
      <path d="M47 50 C48 40 68 40 68 52 C68 60 57 59 57 67" fill="none" stroke={d} strokeWidth="6" strokeLinecap="round" /><circle cx="57" cy="77" r="3.800" fill={d} />
    </>
  ),
  leash: (d) => (
    <>
      <path d="M-10 40 C40 20 70 60 46 92 C26 120 70 146 152 138" fill="none" stroke={d} strokeWidth="8" strokeLinecap="round" />
      <path d="M152 132 H208" stroke={d} strokeWidth="11" strokeLinecap="round" />
      <g transform="rotate(7 306 78)">
        <path d="M272 24 H342 V128 l-8.750 -8 l-8.750 8 l-8.750 -8 l-8.750 8 l-8.750 -8 l-8.750 8 l-8.750 -8 l-8.750 8 Z" fill={CREAM} />
        <path d="M284 42 H330 M284 54 H316" stroke={INK} strokeWidth="4" strokeLinecap="round" opacity=".35" />
        <text x="307" y="88" textAnchor="middle" fontSize="20" fontWeight="900" fill={d} direction="ltr">500 ₪</text>
      </g>
    </>
  ),
  poop: (d) => (
    <>
      <path d="M22 66 H94 L88 172 H28 Z" fill={d} /><path d="M14 52 H102 V68 H14 Z" fill={d} /><path d="M44 52 V42 H72 V52" fill="none" stroke={d} strokeWidth="7" />
      <path d="M44 84 L47 156 M58 84 V156 M72 84 L69 156" stroke={CREAM} strokeWidth="4" strokeLinecap="round" opacity=".6" />
      <path d="M306 84 C286 88 272 112 276 140 C278 158 292 164 308 164 C326 164 338 156 340 138 C342 110 328 88 310 84 Z" fill={CREAM} />
      <path d="M308 86 C296 74 288 62 294 56 C302 52 306 66 308 74 C310 66 316 52 324 56 C328 64 320 76 308 86 Z" fill={CREAM} />
      <path d="M298 88 H318" stroke={d} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  barking: (d) => (
    <>
      <path d="M274 62 C288 84 288 112 274 134 M298 46 C320 78 320 118 298 150 M322 30 C354 72 354 124 322 166" fill="none" stroke={CREAM} strokeWidth="9" strokeLinecap="round" />
      <path d="M0 14 H84 V172 H0 Z" fill={d} /><path d="M14 30 H70 V86 H14 Z" fill="#ffd774" /><path d="M42 30 V86 M14 58 H70" stroke={d} strokeWidth="5" />
      <path d="M30 86 V70 C30 60 54 60 54 70 V86 Z" fill={INK} opacity=".75" /><circle cx="42" cy="55" r="9" fill={INK} opacity=".75" />
      <path d="M14 108 H70 V164 H14 Z" fill={CREAM} opacity=".25" />
    </>
  ),
  elevator: (d) => (
    <>
      <path d="M0 0 H360 V180 H0 Z" fill={d} opacity=".35" />
      <path d="M-4 22 H66 V180 H-4 Z M294 22 H364 V180 H294 Z" fill="#d3b27c" />
      <path d="M66 22 V180 M294 22 V180" stroke={d} strokeWidth="6" />
      <path d="M-40 -60 H400 V52 H-40 Z" fill={d} />
      <path d="M286 31 H342 V47 H286 Z" fill={INK} /><path d="M296 43 L302.500 35.500 L309 43 Z" fill="#ffd774" /><path d="M319 35.500 H331 L324 43.500" fill="none" stroke="#ffd774" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="34" cy="96" r="12" fill="none" stroke={d} strokeWidth="4" /><path d="M28.500 99 L34 92 L39.500 99" fill="none" stroke={d} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  bed: (d) => (
    <>
      <path d="M318 22 C300 26 292 44 298 60 C304 76 324 82 338 72 C322 72 310 62 309 48 C308 36 311 28 318 22 Z" fill="#ffd774" />
      <path d="M36 34 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 Z M92 18 l2 5.500 l5.500 2 l-5.500 2 l-2 5.500 l-2 -5.500 l-5.500 -2 l5.500 -2 Z M268 20 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" fill={CREAM} />
      <path d="M36 112 C30 92 60 88 90 92 H272 C302 88 330 92 324 112 C330 150 320 160 300 158 H60 C40 160 30 150 36 112 Z" fill={CREAM} opacity=".94" />
      <path d="M-10 150 H370 V190 H-10 Z" fill={d} />
    </>
  ),
  cost: (d) => (
    <>
      {[148, 132, 116, 100].map((y) => <g key={y}><path d={`M22 ${y} a34 11 0 0 0 68 0 v14 a34 11 0 0 1 -68 0 Z`} fill={d} /><ellipse cx="56" cy={y} rx="34" ry="11" fill="#ffe08a" stroke={d} strokeWidth="3" /></g>)}
      <path d="M270 120 H350 L338 170 H282 Z" fill={d} /><ellipse cx="310" cy="120" rx="42" ry="12" fill={INK} opacity=".8" />
      <path d="M276 118 C280 100 296 108 298 102 C304 90 318 94 320 102 C330 98 342 106 344 118 Z" fill="#8a5220" />
      <path d="M300 146 h14 a5 5 0 1 1 4 7 a5 5 0 1 1 -4 -1 h-14 a5 5 0 1 1 -4 1 a5 5 0 1 1 4 -7" fill={CREAM} />
    </>
  ),
  muzzle: (d) => (
    <>
      <path d="M0 132 H360 V180 H0 Z" fill={d} opacity=".45" />
      <path d="M18 172 V70 C18 56 34 46 50 46 C66 46 82 56 82 70 V172 Z" fill={d} opacity=".65" />
      
      <path d="M312 46 V172" stroke={INK} strokeWidth="7" strokeLinecap="round" /><circle cx="312" cy="48" r="31" fill={CREAM} stroke="#b8452c" strokeWidth="8" />
      <path d="M303 41 C304 32 322 32 322 43 C322 50 312 49 312 56" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" /><circle cx="312" cy="64.500" r="3.200" fill={INK} />
    </>
  ),
  cafe: (d) => (
    <>
      <path d="M-10 0 H370 V18 H-10 Z" fill={d} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M${i * 40} 18 h40 v8 a20 15 0 0 1 -40 0 Z`} fill={i % 2 ? CREAM : '#b8452c'} />)}
      <path d="M24 108 H86 V136 C86 158 24 158 24 136 Z" fill={CREAM} /><path d="M86 114 C106 112 106 140 84 138" fill="none" stroke={CREAM} strokeWidth="7" />
      <path d="M42 96 C36 88 48 82 42 72 M62 96 C56 88 68 82 62 72" fill="none" stroke={CREAM} strokeWidth="4.500" strokeLinecap="round" opacity=".85" />
      <ellipse cx="56" cy="160" rx="46" ry="7" fill={d} />
      <ellipse cx="310" cy="152" rx="44" ry="9" fill={CREAM} /><path d="M290 138 h34 a8 8 0 1 1 7 11 a8 8 0 1 1 -7 -1 h-34 a8 8 0 1 1 -7 1 a8 8 0 1 1 7 -11" fill="#f0c27b" stroke={d} strokeWidth="3" />
    </>
  ),
}

export function PollScene({ slug, happy = false }: { slug: string; happy?: boolean }) {
  const tone = POLL_TONE[slug] ?? POLL_TONE.beach!
  return (
    <span className={`pl-scene${happy ? ' pl-happy' : ''}`} aria-hidden="true">
      <svg className="pl-back" viewBox="0 0 360 178" focusable="false" preserveAspectRatio="xMidYMax slice">
        {PROPS[slug]?.(tone.deep)}
        <Dog caged={slug === 'muzzle'} />
      </svg>
      <svg className="pl-front" viewBox="0 0 360 178" focusable="false" preserveAspectRatio="xMidYMax slice"><Paws /></svg>
    </span>
  )
}

/** כף, לכפתור "אהבתי" ולספירה של הצבעות מעיר. */
export function Paw({ size = 20, filled = true }: { size?: number; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={filled ? 0 : 1.8} aria-hidden="true" focusable="false">
      <ellipse cx="5" cy="11" rx="2.200" ry="2.900" /><ellipse cx="9.400" cy="6.200" rx="2.300" ry="3.100" /><ellipse cx="14.600" cy="6.200" rx="2.300" ry="3.100" /><ellipse cx="19" cy="11" rx="2.200" ry="2.900" />
      <path d="M12 11.400 C9 11.400 6.200 15 6.200 17.600 C6.200 19.600 7.700 20.600 9.300 20.300 C10.700 20 11.200 19.700 12 19.700 C12.800 19.700 13.300 20 14.700 20.300 C16.300 20.600 17.800 19.600 17.800 17.600 C17.800 15 15 11.400 12 11.400 Z" />
    </svg>
  )
}
