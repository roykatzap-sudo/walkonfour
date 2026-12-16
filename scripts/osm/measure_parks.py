#!/usr/bin/env python3
"""Measure each dog-park polygon (OpenStreetMap) against official municipal layers -> lib/parkMeasured.json

usage: measure_parks.py <extract.json> <layers.json> <records.json>
  extract.json  Overpass extract with geometry: dog parks and amenity=drinking_water nodes
  layers.json   { "<osm id>": { "lamps": [[lng,lat]..], "taps": [[lng,lat]..], "canopy": [[ring..]..], "trees": [[lng,lat]..] } }
                features already cut to ~10 m around the park, from the layers listed in SOURCES (lib/parkPages.ts, MEASURED)
  records.json  [{ id, city, osm: [ids] }] of the pages on the site

lamps  = municipal lamp posts inside the polygon or up to 5 m from it (utility poles without a lamp are dropped earlier)
shade  = share of the polygon covered by tree canopy, sampled on a 0.5-1 m grid and rounded to 5%
trees  = mapped trees inside the polygon, where the city publishes points and not canopy
tap    = a drinking fountain mapped inside the polygon
"""
import json, math, os, sys
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../lib/parkMeasured.json')
ext, layers, records = (json.load(open(a)) for a in sys.argv[1:4])
poly = {}; taps = {}
for e in ext['elements']:
    t = e.get('tags', {})
    if t.get('leisure') == 'dog_park' and e['type'] == 'way' and e.get('geometry'): poly[e['id']] = [(g['lon'], g['lat']) for g in e['geometry']]
    if t.get('amenity') == 'drinking_water' and e['type'] == 'node': taps[e['id']] = (e['lon'], e['lat'])
def proj(lat0):
    k = 111320 * math.cos(math.radians(lat0))
    return lambda p: (p[0] * k, p[1] * 110900)
def inside(p, rings):
    x, y = p; c = False
    for r in rings:
        for (x1, y1), (x2, y2) in zip(r, r[1:] + r[:1]):
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
def seg(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy
    t = 0 if not L else max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L))
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
def near(p, ring, m): return inside(p, [ring]) or any(seg(p, a, b) <= m for a, b in zip(ring, ring[1:] + ring[:1]))
out = {}
for rec in records:
    shapes = [i for i in rec['osm'] if i in poly]
    if not shapes: continue
    f = proj(poly[shapes[0]][0][1]); rings = [[f(p) for p in poly[i]] for i in shapes]; r = {}
    L = [layers[str(i)] for i in shapes if str(i) in layers]
    uniq = lambda k: {tuple(p) for l in L for p in l.get(k, [])}
    lamps = []
    for p in sorted(map(f, uniq('lamps'))):  # the pole and its lamp are separate layers: the same spot counts once
        if any(near(p, g, 5) for g in rings) and all(math.dist(p, q) > 1.5 for q in lamps): lamps.append(p)
    if lamps: r['lamps'] = len(lamps)
    if any(near(f(p), g, 0) for p in uniq('taps') for g in rings): r['tap'] = 'city'
    elif any(near(f(p), g, 0) for p in taps.values() for g in rings): r['tap'] = 'osm'
    trees = sum(1 for p in uniq('trees') if any(inside(f(p), [g]) for g in rings))
    if trees: r['trees'] = trees
    canopy = [[[f(p) for p in ring] for ring in c] for c in {json.dumps(c): c for l in L for c in l.get('canopy', [])}.values()]
    if canopy:
        hit = n = 0
        for g in rings:
            xs = [p[0] for p in g]; ys = [p[1] for p in g]
            step = 0.5 if (max(xs) - min(xs)) * (max(ys) - min(ys)) < 4000 else 1
            y = min(ys) + step / 2
            while y < max(ys):
                x = min(xs) + step / 2
                while x < max(xs):
                    if inside((x, y), [g]):
                        n += 1; hit += any(inside((x, y), c) for c in canopy)
                    x += step
                y += step
        if n: r['shade'] = min(100, 5 * round(100 * hit / n / 5))
    if r: out[rec['id']] = r
with open(OUT, 'w') as fh:
    fh.write('{\n' + ',\n'.join(f' "{k}": {json.dumps(out[k], ensure_ascii=False)}' for k in sorted(out)) + '\n}\n')
print(len(out), 'parks;', {k: sum(k in v for v in out.values()) for k in ('lamps', 'shade', 'trees', 'tap')})
