#!/usr/bin/env python3
"""Refresh only the dog parks in lib/dogParksBaked.ts from a fresh Overpass extract (vets and shops stay as they are).

usage: refresh_parks.py <extract.json> <geocoded.json>
  extract.json   Overpass output of every leisure=dog_park in Israel, with geometry ("out geom")
  geocoded.json  { "<osm id>": {lat, lng, a: <Nominatim address>} } for the new ids to add
Existing parks keep their id, street and neighbourhood; only the tags are updated.
A park that is no longer in OpenStreetMap is printed, not deleted: decide by hand
("gone" or "dupOf" in lib/parkOverrides.json), because municipal records may point to it.
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'lib/dogParksBaked.ts')
src = open(os.path.join(HERE, 'build_data.py')).read()
helpers = {'re': re, 'json': json}
exec(src[src.index('PREF='):src.index('OLD_IDS=')], helpers)  # street(), hood(), city(), nm(), hours()
SURFACE = {'sand': 'חול', 'ground': 'אדמה', 'dirt': 'אדמה', 'grass': 'דשא', 'dirt/sand': 'אדמה וחול', 'artificial_turf': 'דשא סינתטי', 'fine_gravel': 'חצץ דק', 'gravel': 'חצץ'}
q = lambda s: json.dumps(s, ensure_ascii=False)
data = json.load(open(sys.argv[1])); geo = json.load(open(sys.argv[2]))
stamp = data['osm3s']['timestamp_osm_base'][:10]
tags = {}
for e in data['elements']:
    if e.get('tags', {}).get('leisure') == 'dog_park':
        tags[e['id'] + (2 * 10**12 if e['type'] == 'relation' else 0)] = e['tags']
val = lambda v: q(v) if v else 'null'
def flags(t):
    out = []
    if t.get('barrier') in ('fence', 'wall', 'yes', 'hedge') or t.get('fenced') == 'yes': out.append('fenced: true')
    if t.get('lit') == 'yes': out.append('lit: true')
    if t.get('wheelchair') == 'yes': out.append('wheelchair: true')
    return ''.join(', ' + f for f in out)
text = open(OUT).read(); head, body = text.split('[] = [\n', 1)
head = re.sub(r'ב-\d{4}-\d\d-\d\d ונאפה', f'ב-{stamp} ונאפה', head)
head = re.sub(r"OSM_PARKS_DATE = '[^']*'", f"OSM_PARKS_DATE = '{stamp}'", head)
rows = {}; gone = []; changed = 0
for line in body.splitlines():
    m = re.match(r'  \{ id: (\d+),', line)
    if not m: continue
    i = int(m.group(1)); t = tags.get(i); new = line
    if t is None: gone.append(i)
    else:
        new = re.sub(r'(, (fenced|lit|wheelchair): true)+ \},$', ' },', new)[:-3] + flags(t) + ' },'
        new = re.sub(r'opening_hours: (null|"[^"]*")', lambda _: 'opening_hours: ' + val(helpers['hours'](t.get('opening_hours'))), new, 1)
        new = re.sub(r'surface: (null|"[^"]*")', lambda _: 'surface: ' + val(SURFACE.get(t.get('surface'))), new, 1)
        if new != line: changed += 1; print('-', line, '\n+', new)
    rows[i] = new
for k, g in geo.items():
    i = int(k); t = tags[i]; a = g['a']
    if i in rows: continue
    p = f"  {{ id: {i}, name: {q(helpers['nm'](t) or 'גינת כלבים')}, city: {q(helpers['city'](a) or '')}, lat: {g['lat']}, lng: {g['lng']}, opening_hours: {val(helpers['hours'](t.get('opening_hours')))}, surface: {val(SURFACE.get(t.get('surface')))}, website: null"
    s = helpers['street'](a); h = helpers['hood'](a)
    if s: p += f', near: {q(s)}'
    if h: p += f', hood: {q(h)}'
    rows[i] = p.replace('  ', '  ', 1) + flags(t) + ' },'; print('NEW', rows[i])
open(OUT, 'w').write(head + '[] = [\n' + '\n'.join(rows[i] for i in sorted(rows)) + '\n]\n')
print('extract', stamp, 'rows', len(rows), 'changed', changed, 'not in OSM any more', gone)
