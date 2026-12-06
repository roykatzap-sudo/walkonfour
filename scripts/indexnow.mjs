/* ════════════════════════════════════════════════════════════
   מודיע ל-Bing ולמנועים שתומכים ב-IndexNow על כתובות חדשות או שעודכנו.
   הרצה אחרי פריסה:  node scripts/indexnow.mjs            (כל ה-sitemap)
                      node scripts/indexnow.mjs /guides/x   (כתובות ספציפיות)
   גוגל לא תומך ב-IndexNow, בשבילו משתמשים ב-Search Console.
   ════════════════════════════════════════════════════════════ */
const HOST = 'walkonfour.org'
const KEY = '04f0600c7f593a855078ef5ebda02cf6'
const base = 'https://' + HOST

async function main() {
  const args = process.argv.slice(2)
  let urls
  if (args.length) {
    urls = args.map((p) => (p.startsWith('http') ? p : base + p))
  } else {
    const xml = await (await fetch(base + '/sitemap.xml')).text()
    urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  }
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: base + '/' + KEY + '.txt', urlList: urls }),
  })
  console.log('IndexNow', res.status, urls.length, 'urls')
}
main()
