/* ════════════════════════════════════════════════════════════
   בונה את public/third-party-licenses.txt: הודעות הרישיון של חבילות הקוד שהאתר משתמש בהן.
   להריץ אחרי כל שינוי ב-package-lock.json:  node scripts/third-party-notices.mjs
   נכללות כל החבילות שאינן לפיתוח בלבד, והרכיבים שארוזים בתוך next. הרשימה רחבה בכוונה:
   חלק מהחבילות רצות רק בשרת ולא מגיעות לדפדפן.
   ════════════════════════════════════════════════════════════ */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'public/third-party-licenses.txt'
const isLicence = (f) => /^(mit-)?(licen[cs]e|copying|notice)/i.test(f)
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n').trim()
const json = (p) => JSON.parse(readFileSync(p, 'utf8'))
const repo = (p) => (typeof p.repository === 'string' ? p.repository : p.repository?.url ?? p.homepage ?? '').replace(/^git\+/, '').replace(/\.git$/, '')

/** נוסח Apache 2.0 המלא, לחבילה שמצהירה עליו ולא מצרפת אותו. */
const APACHE = read('node_modules/typescript/LICENSE.txt').replace(/^[\s\S]*?(?=Apache License)/, '')

/** הטקסט מהקבצים של החבילה, ואם אין קובץ, מהסעיף על הרישיון ב-README. */
function licenceText(dir) {
  const files = readdirSync(dir).filter((f) => isLicence(f) && !/\.(js|ts|json)$/.test(f)).sort()
  if (files.length) return files.map((f) => read(join(dir, f))).join('\n\n')
  const md = existsSync(join(dir, 'README.md')) ? read(join(dir, 'README.md')) : ''
  const at = md.search(/^#+\s*licen[cs]e\s*$/im)
  const section = at < 0 ? '' : md.slice(at).replace(/^.*\n/, '').trim()
  return /permission is hereby granted/i.test(section) ? section : ''
}

/** חבילות בלי טקסט רישיון, שיוצאות מאותו מאגר קוד כמו חבילה שיש לה. */
const SAME_REPO = (name) => (name === 'client-only' ? 'react' : name === '@next/env' || name.startsWith('@next/swc-') ? 'next' : null)

const groups = new Map()
const without = []
function add(label, text) {
  if (!text) return void without.push(label)
  const key = text.replace(/\s+/g, ' ')
  const g = groups.get(key) ?? { text, labels: new Set() }
  g.labels.add(label)
  groups.set(key, g)
}

let count = 0
for (const [path, meta] of Object.entries(json('package-lock.json').packages)) {
  if (!path || meta.dev || path.includes('node_modules/@types/')) continue
  if (!existsSync(join(path, 'package.json'))) {
    // רכיב אופציונלי למערכת הפעלה אחרת, שלא מותקן במחשב הזה
    const name = path.split('node_modules/').pop()
    if (SAME_REPO(name)) continue
    without.push(`${name} ${meta.version} (${meta.license}), platform-specific build`)
    continue
  }
  const pkg = json(join(path, 'package.json'))
  count++
  const license = pkg.license ?? pkg.licenses?.[0]?.type ?? meta.license
  const label = `${pkg.name} ${pkg.version} (${license})`
  const sibling = SAME_REPO(pkg.name)
  const text = licenceText(path) || (sibling ? licenceText(`node_modules/${sibling}`) : '')
  add(text ? label : `${label}${repo(pkg) ? `, ${repo(pkg)}` : ''}`, text || (license === 'Apache-2.0' ? APACHE : ''))
}

// רכיבים שארוזים בתוך next. חלקם, כמו react, הם הקוד שנשלח לדפדפן
const bundled = 'node_modules/next/dist/compiled'
const walk = (dir, name) => {
  const entries = readdirSync(dir, { withFileTypes: true })
  if (entries.some((e) => e.isFile() && isLicence(e.name))) {
    const pkg = existsSync(join(dir, 'package.json')) ? json(join(dir, 'package.json')) : {}
    add(`${name}${pkg.version ? ` ${pkg.version}` : ''}${pkg.license ? ` (${pkg.license})` : ''}, bundled in next`, licenceText(dir))
  }
  for (const e of entries) if (e.isDirectory() && (name === '' || name.startsWith('@')) && !name.includes('/')) walk(join(dir, e.name), name ? `${name}/${e.name}` : e.name)
}
walk(bundled, '')

// קוד שארוז בתוך קבצים של next בלי קובץ רישיון משלו. הנוסח הועתק מהמאגר של כל פרויקט (scripts/licenses)
const polyfills = 'node_modules/next/dist/build/polyfills/polyfill-nomodule.js'
const coreJs = existsSync(polyfills) ? readFileSync(polyfills, 'utf8').match(/core-js\/blob\/v([\d.]+)/)?.[1] : null
add(`core-js${coreJs ? ` ${coreJs}` : ''} (MIT), bundled in next`, read('scripts/licenses/core-js.txt'))
add('base64-js (MIT), bundled in next', read('scripts/licenses/base64-js.txt'))
add('ieee754 (BSD-3-Clause), bundled in next', read('scripts/licenses/ieee754.txt'))

const rule = '='.repeat(72)
const body = [...groups.values()]
  .map((g) => ({ ...g, labels: [...g.labels].sort() }))
  .sort((a, b) => a.labels[0].localeCompare(b.labels[0]))
  .map((g) => `${rule}\n${g.labels.join('\n')}\n${rule}\n\n${g.text}\n`)

const fonts = `${rule}\nHeebo, Fredoka (fonts, SIL Open Font License 1.1)\n${rule}\n\n${read('app/fonts/OFL.txt')}\n`

writeFileSync(
  OUT,
  `THIRD-PARTY NOTICES - walkonfour.org

This file is generated from the installed packages by scripts/third-party-notices.mjs.
It covers the packages the site depends on and the components bundled inside Next.js.
Some of them run only on the server and are not delivered to visitors.

${fonts}
${body.join('\n')}
${rule}
Packages that declare a licence but ship no licence text
${rule}

${without.sort().join('\n')}
`,
)
console.log(`${OUT}: ${count} packages, ${groups.size} licence texts, ${without.length} without text`)
console.log(without.join('\n'))
