/* העיצוב של עמודי הגינות. מוזרק פעם אחת בעמוד, כמו בדפי הערים. */
const FOCUS = 'outline: 3px solid #197e75; outline-offset: 3px;'
export const PARK_PAGE_CSS = `
.pk { max-width: 780px; }
.pk h1, .pk h2, .pk h3, .pk p { overflow-wrap: anywhere; }
.pk-crumbs ol { list-style: none; display: flex; flex-wrap: wrap; align-items: center; margin: 0 0 10px; padding: 0; font-size: 15.5px; color: #5b4d3c; }
.pk-crumbs li { display: inline-flex; align-items: center; min-width: 0; }
.pk-crumbs li + li::before { content: "‹"; margin: 0 8px; color: #8a744f; }
.pk-crumbs a { display: inline-flex; align-items: center; min-height: 44px; color: #6b4a1c; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; }
.pk-h1 { margin: 0; font-size: clamp(29px, 6.4vw, 42px); line-height: 1.18; font-weight: 900; letter-spacing: -.6px; color: var(--ink); text-wrap: balance; }
.pk-lead { margin: 14px 0 0; font-size: 18.5px; line-height: 1.75; color: #2f251b; max-width: 62ch; }
.pk-btns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 20px; max-width: 560px; }
.pk-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 52px; padding: 8px 14px; border-radius: 14px; cursor: pointer; font: inherit; font-size: 16.5px; font-weight: 800; line-height: 1.25; text-align: center; text-decoration: none; color: #4e3817; background: #fff; border: 1.5px solid #c7a877; transition: transform 160ms cubic-bezier(.23,1,.32,1), background-color 160ms ease; }
.pk-btn-main { background: #241a12; color: #fff; border-color: #241a12; }
.pk-btn:active { transform: scale(.97); }
.pk-btn:disabled { opacity: .55; cursor: default; transform: none; }
.pk-btn:focus-visible, .pk a:focus-visible, .pk summary:focus-visible, .pk textarea:focus-visible { ${FOCUS} border-radius: 10px; }
.pk-copied { grid-column: 1 / -1; margin: 0; font-size: 16px; font-weight: 700; color: #135549; user-select: text; }
.pk-copied:empty { display: none; }
.pk-approx { margin: 14px 0 0; font-size: 16px; line-height: 1.65; color: #584536; max-width: 60ch; }
.pk .pk-notice { margin: 16px 0 0; padding: 14px 16px; max-width: 62ch; border-radius: 14px; background: #fdf1d8; border: 1.5px solid #c99a3b; font-size: 17px; line-height: 1.7; color: #3d2c0c; }
.pk .pk-notice a, .pk-how a { color: #6b4a1c; text-decoration: underline; text-underline-offset: 3px; }
.pk-sec > p.pk-how { margin: 14px 0 0; font-size: 16px; color: #584536; }
.pk-sec { margin-top: 40px; }
.pk-sec > h2 { margin: 0 0 12px; font-size: 25px; line-height: 1.3; font-weight: 900; color: var(--ink); }
.pk-sec > p { margin: 0 0 14px; font-size: 17px; line-height: 1.7; color: #453627; max-width: 62ch; }
.pk-table { width: 100%; border-collapse: collapse; font-size: 17px; }
.pk-table th, .pk-table td { padding: 12px 0; padding-inline-end: 14px; text-align: start; vertical-align: top; border-bottom: 1px solid #e6d8bf; line-height: 1.5; }
.pk-table thead th { font-size: 15px; font-weight: 700; color: #6b5a44; border-bottom: 2px solid #c7a877; }
.pk-table tbody th { font-weight: 700; color: var(--ink); }
.pk-v { font-weight: 800; }
.pk-v-yes { color: #23652a; } .pk-v-no { color: #8c2f1c; } .pk-v-mixed { color: #7a4b00; } .pk-v-unknown { color: #6b5a44; font-weight: 600; }
.pk-src { font-size: 15px; color: #5b4d3c; }
.pk-src span { display: block; }
.pk-src a, .pk-foot a { color: #6b4a1c; text-decoration: underline; text-underline-offset: 3px; }
.pk-map-wrap { position: relative; isolation: isolate; }
.pk-map { height: min(360px, 56vh); border-radius: 18px; overflow: hidden; background: #eee8dc; border: 1px solid #d9c6a2; }
.pk-map-note { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; padding: 20px; text-align: center; font-size: 16.5px; font-weight: 700; color: #584536; pointer-events: none; }
.pk-map .leaflet-control-attribution { font-size: 13px; }
.pk-map .leaflet-control-zoom a { width: 44px; height: 44px; line-height: 44px; }
.pk-near { list-style: none; margin: 0; padding: 0; }
.pk-near li { border-bottom: 1px solid #e6d8bf; }
.pk-near li:first-child { border-top: 1px solid #e6d8bf; }
.pk-near a { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 16px; min-height: 60px; padding: 12px 4px; text-decoration: none; color: inherit; }
.pk-near b { font-size: 17.5px; color: #4e3817; text-decoration: underline; text-underline-offset: 4px; text-decoration-color: #c7a877; }
.pk-near i { font-style: normal; font-size: 16px; font-weight: 700; color: #23652a; }
.pk-near small { flex-basis: 100%; font-size: 15.5px; color: #5b4d3c; }
.pk-fix { margin-top: 36px; }
.pk-fix summary { display: inline-flex; align-items: center; min-height: 48px; cursor: pointer; font-size: 17px; font-weight: 800; color: #6b4a1c; text-decoration: underline; text-underline-offset: 4px; }
.pk-fix label { display: block; margin: 6px 0 8px; font-size: 16.5px; line-height: 1.6; color: #2f251b; }
.pk-fix textarea { width: 100%; max-width: 560px; padding: 12px 14px; border-radius: 12px; border: 1.5px solid #a88a5a; background: #fff; font: inherit; font-size: 17px; line-height: 1.6; color: #241a12; display: block; }
.pk-fix-note { margin: 8px 0 12px; font-size: 15px; color: #5b4d3c; }
.pk-fix-ok { font-size: 17px; font-weight: 800; color: #135549; }
.pk-fix-err { margin: 8px 0 0; font-size: 16px; font-weight: 700; color: #7a2e1e; }
.pk-foot { margin-top: 28px; padding-top: 18px; border-top: 1px solid #e6d8bf; font-size: 15.5px; line-height: 1.75; color: #5b4d3c; }
.pk-foot p { margin: 0 0 6px; }
.pk .kv-sr-only { position: absolute; }
@media (max-width: 560px) {
  .pk-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .pk-table tbody tr { display: grid; grid-template-columns: minmax(84px, auto) minmax(0, 1fr); gap: 0 12px; border-bottom: 1px solid #e6d8bf; padding: 10px 0; }
  .pk-table tbody td:not(.pk-src) { text-align: end; }
  .pk-table tbody th, .pk-table tbody td { border: 0; padding: 2px 0; }
  .pk-table tbody .pk-src { grid-column: 1 / -1; }
}
@media (hover: hover) and (pointer: fine) {
  .pk-btn:hover { background: #fdf3df; } .pk-btn-main:hover { background: #3a2c20; }
  .pk-near a:hover b { text-decoration-color: currentColor; }
}
@media (prefers-reduced-motion: reduce) { .pk-btn { transition: none; } .pk-btn:active { transform: none; } }
@media print { .pk-map-wrap, .pk-fix, .park-invite, .pk-ask { display: none; } }
`
