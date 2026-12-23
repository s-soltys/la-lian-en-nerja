"""
Buildings, walls and cliffs of the little Nerja, plus their colliders.  Blender -b --factory-startup -P art/town.py
Every building is its own model (the game fades it when it hides a child). Colliders: ["box",x,y,z,w,h,d,ry] / ["cyl",x,y,z,r,h].
"""
import sys, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import plan as L

reset()
OUT_M, COL, INFO, LIGHTS = {}, [], {}, []
IRON, WOODD = 0x33323a, 0x6e4630
TILES = [0xcf7a52, 0xc36d47, 0xd98a60, 0xb9623f]
FLOWERS = ['magenta', 0xe8559a, 'red', 'orange', 'white', 'purple']
g = random.Random(11)
def H(x, z): return float(L.height(x, z))


# ---------------------------------------------------------------- parts (all face +z; origin where they touch the wall, at their bottom middle)
_c = {}
def part(f):
    def w(*a):
        k = (f.__name__,) + a
        if k not in _c: _c[k] = f(*a)
        return _c[k]
    return w

@part
def pot(c, s=1.0, v=0):
    r = random.Random(v); m = M().cyl(.13 * s, .09 * s, .2 * s, 'terra', (0, .1 * s, 0), seg=10).cyl(.145 * s, .14 * s, .045 * s, 'terraDark', (0, .2 * s, 0), seg=10)
    m.ball(.15 * s, 'greenDark', (0, .31 * s, 0), (1.05, .8, 1.05), seg=8)
    for i in range(7): a = i * .9 + v; m.ball(.052 * s, c, (math.cos(a) * .11 * s, (.34 + .06 * math.sin(i * 2.1)) * s, math.sin(a) * .11 * s), seg=6)
    return m

@part
def window(w, h, trim, style, shut):
    """style: bars | plain | shutters | balcony-door"""
    m = M(); f = .09; glass = 0x5f8796
    m.box(w + .02, h + .02, .03, glass, (0, h / 2, .012), bevel=0)
    m.prism([(-w * .42, h * .1), (-w * .2, h * .1), (w * .12, h * .9), (-w * .1, h * .9)], .006, 0x86abb6, (0, 0, .031))
    for x, y, a, b in ((-w / 2 - f / 2, h / 2, f, h + 2 * f), (w / 2 + f / 2, h / 2, f, h + 2 * f), (0, h + f / 2, w, f), (0, -f / 2, w, f)): m.box(a, b, .11, trim, (x, y, .045), bevel=.018)
    fr = 0x7a4c33 if style != 'plain' else 0xf7f1e4
    for x in (-w / 2 + .03, 0, w / 2 - .03): m.box(.05, h, .05, fr, (x, h / 2, .03), bevel=.008)
    for y in (.03, h * .62, h - .03): m.box(w, .045, .05, fr, (0, y, .03), bevel=.008)
    if style != 'door': m.box(w + .34, .075, .22, trim, (0, -f - .03, .08), bevel=.02)
    if style == 'bars':
        n = max(4, int(w / .15))
        for i in range(n): m.cyl(.011, .011, h + .1, IRON, (-w / 2 + (i + .5) * w / n, h / 2, .15), seg=5, bevel=0)
        for y in (.08, h * .5, h - .08): m.box(w + .06, .025, .02, IRON, (0, y, .15), bevel=0)
        for x in (-w / 2 - .02, w / 2 + .02): m.box(.025, h + .1, .16, IRON, (x, h / 2, .08), bevel=0)
    if style == 'shutters':
        for q in (1, -1):
            x = q * (w * .75 + .1); m.box(w / 2, h + .06, .05, shut, (x, h / 2, .06), bevel=.012)
            for i in range(6): m.box(w / 2 - .1, h / 6 - .05, .02, dark(shut, .86), (x, (i + .5) * h / 6, .086), (-.25, 0, 0), bevel=.004)
    return m

@part
def door(w, h, c, trim, arch, studs):
    m = M(); f = .13
    if arch:
        def ring(hw, hh, r=9): return [(-hw, 0)] + [(-math.cos(a) * hw, hh - hw + math.sin(a) * hw) for a in np.linspace(0, PI, r)] + [(hw, 0)]
        o, i = ring(w / 2 + f, h + f), ring(w / 2, h); m.prism(o, .13, trim, (0, 0, .05), bevel=.015, holes=[i]); m.prism(i, .05, c, (0, 0, .02))
    else:
        m.box(w, h, .05, c, (0, h / 2, .02), bevel=0)
        for x, y, a, b in ((-w / 2 - f / 2, h / 2, f, h), (w / 2 + f / 2, h / 2, f, h), (0, h + f / 2, w + 2 * f, f)): m.box(a, b, .13, trim, (x, y, .05), bevel=.02)
        m.box(w + 2 * f + .1, .06, .2, trim, (0, h + f + .03, .07), bevel=.02)
    top = h - (w / 2 if arch else 0) - .06
    for q in (1, -1):
        for a, b in ((.1, top * .46), (top * .54, top)): m.box(w / 2 - .12, b - a, .03, dark(c, .84), (q * w / 4, (a + b) / 2, .05), bevel=.012).box(w / 2 - .22, b - a - .12, .03, c, (q * w / 4, (a + b) / 2, .062), bevel=.012)
        if studs:
            for i in range(5):
                for k in (.12, .38): m.ball(.018, 'gold', (q * w * k, .2 + i * (top - .3) / 4, .082), (1, 1, .6), seg=6)
    m.box(.025, top + .05, .03, dark(c, .6), (0, top / 2, .055), bevel=0).ball(.035, 'gold', (.07, h * .47, .1), seg=8)
    return m.box(w + .3, .1, .34, 'stone', (0, .02, .14), bevel=.02)

@part
def balcony(w, trim, iron):
    """Moulded white slab with a black iron rail; origin on the wall at floor level."""
    m = M(); d = .72
    for i, (a, y) in enumerate(((0, -.06), (.07, -.155), (.15, -.235))): m.box(w - a * 2, .1 if i == 0 else .085, d - a * 1.5, trim, (0, y, (d - a * 1.5) / 2 - .02), bevel=.025)
    n = int(w / .125); hh = .9
    def bar(x, z): m.cyl(.0105, .0105, hh, iron, (x, hh / 2, z), seg=5, bevel=0, cap=False); m.ball(.02, iron, (x, hh * .45, z), (1, 1.8, 1), seg=5)
    for i in range(n + 1): bar(-w / 2 + .05 + i * (w - .1) / n, d - .07)
    for q in (1, -1):
        for i in range(1, 5): bar(q * (w / 2 - .05), i * (d - .07) / 5)
        m.box(.04, .035, d - .05, iron, (q * (w / 2 - .05), hh, (d - .05) / 2), bevel=.008).box(.025, .025, d - .05, iron, (q * (w / 2 - .05), .07, (d - .05) / 2), bevel=0)
    return m.box(w - .06, .035, .045, iron, (0, hh, d - .07), bevel=.008).box(w - .06, .025, .025, iron, (0, .07, d - .07), bevel=0)

@part
def lantern():
    c = 0x35563f; m = M().box(.05, .5, .035, c, (0, 0, .02), bevel=.01)
    m.tube([(0, -.2, .03), (0, -.12, .2), (0, .05, .32), (0, .2, .4)], .017, c, sides=6).tube([(0, .1, .03), (0, .16, .2), (0, .2, .42)], .014, c, sides=6)
    m.cyl(.13, .085, .27, 0xffe9ad, (0, .4, .42), (0, PI / 4, 0), seg=4, bevel=0, smooth=0).cyl(.03, .165, .1, c, (0, .58, .42), (0, PI / 4, 0), seg=4, bevel=0, smooth=0).cyl(.1, .07, .04, c, (0, .25, .42), (0, PI / 4, 0), seg=4, bevel=0, smooth=0).ball(.025, c, (0, .65, .42), seg=6)
    for i in range(4): a = PI / 4 + i * PI / 2; m.tube([(math.sin(a) * .085, .27, .42 + math.cos(a) * .085), (math.sin(a) * .13, .53, .42 + math.cos(a) * .13)], .01, c, sides=4, caps=False)
    return m

def awning(m, w, d, c1, c2, at, drop=.5, scallop=True):
    n = max(4, int(w / .36) // 2 * 2 + 1); x0, y0, z0 = at; e = w / n
    for i in range(n):
        c = c1 if i % 2 == 0 else c2; x = x0 - w / 2 + (i + .5) * e; a = math.atan2(drop, d); l = math.hypot(d, drop); m.box(e, .035, l, c, (x, y0 - drop / 2, z0 + d / 2), (a, 0, 0), bevel=.004)
        if scallop: m.prism([(-e / 2, 0), (-e / 2, -.1)] + [(-math.cos(t) * e / 2, -.1 - math.sin(t) * .09) for t in np.linspace(0, PI, 6)][1:-1] + [(e / 2, -.1), (e / 2, 0)], .03, c, (x, y0 - drop + .015, z0 + d))
    for q in (1, -1): m.tube([(x0 + q * (w / 2 - .03), y0 - drop, z0 + d - .02), (x0 + q * (w / 2 - .03), y0 - drop - .15, z0)], .012, IRON, sides=5, curve=False)

def barrel_awning(m, w, c, at):
    x, y, z = at; m.lathe([(0, -w / 2), (.55, -w / 2), (.55, w / 2), (0, w / 2)], c, (x, y - .5, z - .02), (0, 0, PI / 2), seg=16, arc=PI / 2, smooth=30, s=(1, 1, 1)) if False else None
    v, f = [], []; n = 6
    for i in range(n + 1): a = i / n * PI / 2; v += [(x - w / 2, y - .5 + math.cos(a) * .5, z + math.sin(a) * .6), (x + w / 2, y - .5 + math.cos(a) * .5, z + math.sin(a) * .6)]
    for i in range(n): f.append((i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1))
    v += [(x - w / 2, y - .5, z), (x + w / 2, y - .5, z)]; f += [(len(v) - 2, *[(i + 1) * 2 for i in range(n)][::1], 0)[::-1] if False else tuple([len(v) - 2] + [i * 2 for i in range(n, -1, -1)])[::-1], tuple([len(v) - 1] + [i * 2 + 1 for i in range(n, -1, -1)])]
    m.raw(v, f, c, 30); m.box(w, .1, .02, dark(c, .85), (x, y - .55, z + .6), bevel=.004)

def tiles(m, w, run, rise, y, z, seed=0, back=False):
    """One roof slope of curved tiles going up from the eave at (y, z) towards -z (or +z when back)."""
    r = random.Random(seed); s = 1 if not back else -1; n = int(w / .27); e = w / n; l = math.hypot(run, rise); a = math.atan2(rise, run)
    m.box(w, .09, l, 'terraDark', (0, y + rise / 2 - .02, z - s * run / 2), (s * a, 0, 0), bevel=0)
    for i in range(n):
        x = -w / 2 + (i + .5) * e; k = 3 if l > 2 else 2
        for j in range(k):
            t0, t1 = j / k, (j + 1) / k + .03; p0 = (x, y + rise * t0 + .035 + .02 * (1 - j / k), z - s * run * t0 + s * (.06 if j == 0 else 0)); p1 = (x, y + rise * min(t1, 1) + .03, z - s * run * min(t1, 1)); m.tube([p0, p1], [e * .47, e * .41], TILES[r.randrange(4)], sides=6, curve=False, caps=(j == 0), up=(0, 1, 0))

def house(w, d, floors=2, wall='white', roof='tile', trim='white', base='tile', door_c=WOODD, door_x=0.0, arch=False, win='bars', shut='blue', balc=(), cols=None, awn=None, sign=None, sign_c='blue', shop=None, lamp=(), vine=None, pots=(), num=None, stuff=(), fh=2.75, studs=True, gdoor=True, band=None, barrel=None, seed=1):
    """A house whose front wall lies in the plane z=0, standing on y=0, with a skirt below for sloping streets."""
    m = M(); r = random.Random(seed); h = floors * fh + .25; m.box(w, h + 1.6, d, wall, (0, (h - 1.6) / 2, -d / 2), bevel=.07)
    if base == 'tile':  # green line, black and white mosaic
        m.box(w + .05, .1, d + .05, 0x3f7a56, (0, .78, -d / 2), bevel=.012).box(w + .03, 1.6, d + .03, 0xf2ede0, (0, -.04, -d / 2), bevel=.012); n = int(w / .16)
        for i in range(n):
            for j in range(4):
                if (i + j) % 2: m.box(w / n * .98, .15, .01, 0x3b3a42, (-w / 2 + (i + .5) * w / n, .14 + j * .155, .018), bevel=0)
        m.box(w + .06, .09, d + .06, 0x3f7a56, (0, .04, -d / 2), bevel=.012)
    elif base: m.box(w + .05, 2.2, d + .05, base, (0, -.36, -d / 2), bevel=.02)
    if band: m.box(w + .06, .2, d + .04, band, (0, fh + .06, -d / 2), bevel=.03)
    cols = cols or max(2, int(w / 2.3)); xs = [-w / 2 + (i + .5) * w / cols for i in range(cols)]
    if shop:
        fr, disp = shop; sw = w - 1.9; m.box(w - .3, 2.5, .1, fr, (0, 1.27, .03), bevel=.02); m.box(sw - .3, 1.55, .04, 0x9cc9d2, (-.72, 1.4, .075), bevel=0).prism([(-1.1, .75), (-.5, .75), (.3, 2.1), (-.3, 2.1)], .006, 0xc4e2e6, (-.72, 0, .1)); m.box(sw - .1, .1, .3, light(fr, .15), (-.72, .56, .15), bevel=.02)
        for i in range(4): x = -.72 + (i - 1.5) * (sw - .3) / 4; m.box(.06, 1.6, .07, light(fr, .1), (x + (sw - .3) / 8, 1.4, .09), bevel=.01) if i < 3 else None; m.box(.22 + .12 * (i % 2), .22 + .1 * ((i * 7) % 3), .05, disp[i % len(disp)], (x, .78 + .06 * (i % 2), .105), bevel=.02)
        m.put(door(.92, 2.15, fr if fr != 'white' else 'teal', light(fr, .25), False, False), (w / 2 - .82, 0, .06)).box(.62, 1.15, .02, 0x9cc9d2, (w / 2 - .82, 1.35, .15), bevel=0)
    elif gdoor:
        m.put(door(1.05, 2.15, door_c, trim, arch, studs), (door_x * w, 0, 0))
        for x in xs:
            if abs(x - door_x * w) > 1.25: m.put(window(.85, 1.15, trim, win, shut), (x, .98, 0))
    for f in range(1, floors):
        y = f * fh + .2
        for i, x in enumerate(xs):
            if (i, f) in balc or i in balc: m.put(window(.9, 1.95, trim, 'door', shut), (x, y + .02, 0)); m.put(balcony(1.75, trim, IRON), (x, y, 0)); m.put(pot(FLOWERS[r.randrange(6)], .95, r.randrange(3)), (x + .6 * (1 if r.random() > .5 else -1), y, .5)); m.put(pot(FLOWERS[r.randrange(6)], .8, r.randrange(3)), (x + .25 * (1 if r.random() > .5 else -1), y, .55))
            else: m.put(window(.8, 1.15, trim, 'shutters' if win == 'shutters' else 'bars' if win == 'bars' and r.random() < .4 else 'plain', shut), (x, y + .62, 0))
    if roof == 'tile':
        o = .28; run = d / 2 + o; ri = run * .42; m.box(w + .16, .16, d + .3, trim, (0, h - .02, -d / 2), bevel=.04); tiles(m, w + .3, run, ri, h + .07, o, seed); tiles(m, w + .3, run, ri, h + .07, -d - o, seed + 5, True)
        for q in (1, -1): m.prism([(-d / 2, 0), (d / 2, 0), (0, d / 2 * .42 + .03)], .14, wall, (q * (w / 2 - .02), h, -d / 2), (0, PI / 2, 0))
        n = int(w / .4)
        for i in range(n): m.tube([(-w / 2 - .1 + (i) * (w + .2) / n, h + ri + .1, -d / 2), (-w / 2 - .1 + (i + 1) * (w + .2) / n + .03, h + ri + .1, -d / 2)], [.135, .115], TILES[(i * 7) % 4], sides=7, curve=False)
        m.box(.42, .8, .42, 'white', (w * .28, h + ri * .75 + .2, -d * .62), bevel=.04).box(.54, .08, .54, 'terra', (w * .28, h + ri * .75 + .64, -d * .62), bevel=.02).box(.3, .16, .3, 'white', (w * .28, h + ri * .75 + .74, -d * .62), bevel=.03)
    else:
        for x, z, a, b in ((0, -.1, w, .2), (0, -d + .1, w, .2), (-w / 2 + .1, -d / 2, .2, d), (w / 2 - .1, -d / 2, .2, d)): m.box(a, .62, b, wall, (x, h + .25, z), bevel=.04).box(a + .1, .07, b + .1, 'terra', (x, h + .58, z), bevel=.02)
        m.box(w - .3, .03, d - .3, 0xd98a63, (0, h + .02, -d / 2), bevel=0); tiles_edge = int(w / .3)
        for i in range(tiles_edge): m.tube([(-w / 2 + (i + .5) * w / tiles_edge, h - .02, .26), (-w / 2 + (i + .5) * w / tiles_edge, h + .1, -.02)], [.13, .12], TILES[(i * 5) % 4], sides=6, curve=False)
        s = r.randrange(3)
        if s == 0 or 'solar' in stuff: m.cyl(.3, .3, 1.3, 'white', (w * .2, h + 1.05, -d * .6), (0, 0, PI / 2), seg=14).box(1.3, .05, 1.0, 0x3a4a66, (w * .2, h + .62, -d * .6 + .75), (.6, 0, 0), bevel=.01).box(.06, .8, .06, 'metalDark', (w * .2 - .45, h + .4, -d * .6), bevel=0).box(.06, .8, .06, 'metalDark', (w * .2 + .45, h + .4, -d * .6), bevel=0)
        if s == 1 or 'laundry' in stuff:
            for q in (1, -1): m.cyl(.03, .03, 1.4, 'metalDark', (q * w * .32, h + .7, -d * .5), seg=6, bevel=0)
            m.box(w * .64, .012, .012, 'dark', (0, h + 1.36, -d * .5), bevel=0)
            for i in range(5): m.box(.42, .55 - .1 * (i % 2), .03, [0x7fb2d6, 'white', 'pinkLight', 'yellow', 'white'][i], (-w * .26 + i * w * .13, h + 1.08, -d * .5), (.05 * (i % 3 - 1), 0, 0), bevel=.008)
        for i in range(3): m.put(pot(FLOWERS[(i + seed) % 6], 1.5, i % 3), (-w * .4 + i * .55, h + .02, -.55 - .2 * i))
    ax = -w * .36; hh = h + (d / 2 * .42 if roof == 'tile' else .3); m.cyl(.016, .016, 1.5, 'metalDark', (ax, hh + .65, -d * .55), seg=5, bevel=0)
    for i in range(4): m.box(.6 - i * .1, .016, .016, 'metalDark', (ax, hh + .95 + i * .13, -d * .55), bevel=0)
    if awn: c1, c2, y = awn; awning(m, w - .5, 1.25, c1, c2, (0, y, .03))
    if barrel:
        for x in barrel[1]: barrel_awning(m, 1.3, barrel[0], (x, fh * .92, .02))
    if sign:
        t, sy = sign; ww = min(w - .6, .19 * len(t) + .7); m.box(ww, .52, .07, 'cream', (0, sy, .06), bevel=.02).box(ww + .1, .62, .05, sign_c, (0, sy, .04), bevel=.02).text(t, .23, sign_c, (0, sy, .1), depth=.03)
    for x, y in lamp: m.put(lantern(), (x, y, 0))
    if num: m.box(.3, .24, .03, 'white', ((door_x * w) + .86, 2.05, .02), bevel=.01).text(str(num), .12, 'blueDark', ((door_x * w) + .86, 2.05, .042), depth=.015)
    if vine:
        for q, (vx, vy, n) in enumerate(vine):
            rr = random.Random(seed * 7 + q)
            for i in range(n):
                t = i / n; a = rr.uniform(-1, 1); x = max(-w / 2 + .45, min(w / 2 - .45, vx + a * (.35 + .75 * t))); y = vy * (.12 + .92 * t) + rr.uniform(-.2, .2); m.ball(rr.uniform(.2, .34), ['greenDark', 'green'][i % 2], (x, y, .08), (1, .9, .55), seg=7)
                for k in range(3): m.ball(rr.uniform(.09, .15), ['magenta', 0xe8559a, 0xd84a94][k], (x + rr.uniform(-.3, .3), y + rr.uniform(-.25, .25), .22 + rr.uniform(0, .08)), (1, .9, .7), seg=6)
    for x, z in pots: m.put(pot(FLOWERS[r.randrange(6)], 1.7, r.randrange(3)), (x, 0, z))
    if roof == 'tile' and r.random() < .5: m.box(.7, .5, .3, 0xe8e6e0, (w * .36, fh * .95, .16), bevel=.04).cyl(.17, .17, .02, 0xa9a9ab, (w * .36 - .1, fh * .95, .32), (PI / 2, 0, 0), seg=12)
    m.hh = h + (d * .21 if roof == 'tile' else .6); return m


def place(name, m, x, z, ry=0.0, w=None, d=None, y=None, solid=True, fade=True, hgt=None):
    y = H(x, z) if y is None else y; q = M().put(m, (x, y, z), ry); OUT_M[name] = q
    if w: hgt = hgt or getattr(m, 'hh', 6); cx, cz = x - math.sin(ry) * d / 2, z - math.cos(ry) * d / 2; INFO[name] = dict(c=[round(cx, 2), round(y, 2), round(cz, 2)], s=[w, round(hgt, 2), d], ry=round(ry, 4), fade=1 if fade else 0)
    if w and solid: COL.append(['box', round(cx, 3), round(y + 2.5, 3), round(cz, 3), w, 8, d, round(ry, 4)])
    return q

def box_col(x, y, z, w, h, d, ry=0.0): COL.append(['box', round(x, 3), round(y, 3), round(z, 3), round(w, 3), round(h, 3), round(d, 3), round(ry, 4)])
def cyl_col(x, y, z, r, h): COL.append(['cyl', round(x, 3), round(y, 3), round(z, 3), round(r, 3), round(h, 3)])


# ---------------------------------------------------------------- Calle Huertos (north side; fronts look at the street)
ZH = -47.05
place('hu1', house(9.4, 7, 2, 'cream', 'tile', base='tile', door_x=-.24, num=3, balc=(1, 2), lamp=[(-3.9, 2.9)], seed=2), -51.5, ZH, 0, 9.4, 7)
place('hu2', house(8.6, 7, 1, 'white', 'flat', trim='terra', base='terra', door_x=.25, num=5, win='bars', vine=[(-3.4, 2.4, 9)], seed=3), -42.2, ZH, 0, 8.6, 7)
place('hu3', house(10.6, 7, 2, 'white', 'tile', base='stone', door_x=0, arch=True, num=7, balc=(0, 3), win='shutters', shut='greenDark', lamp=[(-1.4, 2.7)], pots=[(-1.3, .4), (1.3, .4)], seed=4), -32.4, ZH, 0, 10.6, 7)
place('cottage', house(6.4, 5, 1, 'white', 'tile', trim='blueLight', base='blueLight', door_c='blue', door_x=-.2, win='shutters', shut='blue', vine=[(2.7, 2.3, 7)], pots=[(-2.6, .4)], studs=False, seed=5), -8.6, -59.6, 0, 6.4, 5)
place('home', house(10.4, 7, 2, 'white', 'tile', trim='yellow', base='teal', door_c='teal', door_x=.02, arch=True, win='shutters', shut='teal', balc=(1, 2), lamp=[(-1.35, 2.75)], vine=[(4.4, 4.6, 15)], pots=[(-4.4, .45), (-3.6, .4), (1.5, .4)], studs=False, seed=6), 2.0, -51.0, 0, 10.4, 7)
place('hu5', house(8, 7, 2, 'white', 'flat', trim='white', base='tile', door_x=.27, num=11, balc=(0, 1), lamp=[(.7, 2.7)], stuff=('laundry',), seed=7), 13.1, ZH, 0, 8, 7)
place('hu6', house(8.6, 7, 2, 0xf6dcc4, 'tile', base='terraDark', door_x=-.28, num=13, arch=True, balc=(1,), vine=[(3.6, 4.4, 12)], seed=8), 21.6, ZH, 0, 8.6, 7)
place('hu7', house(7.2, 7, 1, 'white', 'tile', trim='blue', base='blue', door_c='blue', door_x=0, num=15, win='shutters', shut='blue', pots=[(-1.1, .4), (1.1, .4), (3, .4)], studs=False, seed=9), 29.8, ZH, 0, 7.2, 7)
place('hu8', house(9, 7, 2, 'white', 'tile', base='stone', door_x=.3, num=17, balc=(0, 1), win='bars', lamp=[(1.1, 2.7)], seed=10), 38.3, ZH, 0, 9, 7)
# Patio in front of the home: low wall, arch and gate opening.
w_ = M(); y = H(2, -47)
for a, b in ((-3.4, .75), (3.25, 7.4)): w_.box(b - a, 1.5, .28, 'white', ((a + b) / 2, y + .1, -47.0), bevel=.05).box(b - a + .06, .1, .4, 'terra', ((a + b) / 2, y + .88, -47.0), bevel=.03); box_col((a + b) / 2, y + .4, -47.0, b - a, 1.4, .3); [w_.put(pot(FLOWERS[i % 6], 1.15, i % 3), (a + .5 + i * .95, y + .92, -47.0)) for i in range(int((b - a) / .95))]
for q in (-3.4, 7.4): w_.box(.28, 1.5, 4.0, 'white', (q, y + .1, -49.0), bevel=.05).box(.4, .1, 4.05, 'terra', (q, y + .88, -49.0), bevel=.03); box_col(q, y + .4, -49, .3, 1.4, 4)
w_.prism([(-1.55, 0), (-1.55, 2.75), (1.55, 2.75), (1.55, 0), (1.25, 0), (1.25, 1.55)] + [(math.cos(a) * 1.25, 1.55 + math.sin(a) * .85) for a in np.linspace(.15, PI - .15, 9)] + [(-1.25, 1.55), (-1.25, 0)], .34, 'white', (2.0, y, -47.0), bevel=.03); w_.box(3.4, .12, .5, 'terra', (2, y + 2.82, -47.0), bevel=.03)
for q in (.6, 3.4): cyl_col(q, y + 1, -47, .2, 2.4)
OUT_M['patio'] = w_


# ---------------------------------------------------------------- the alley and Calle Pintada
yA = lambda x: H(x, -27)
for i, (x, w, o) in enumerate([(-56.2, 8.4, dict(floors=1, roof='flat', trim='terra', base='tile', door_x=.26, num=2, stuff=('laundry',))), (-46.6, 9.6, dict(floors=2, base='stone', balc=(1, 2), door_x=-.28, num=4, lamp=[(-1.4, 2.7)])), (-36.6, 9.2, dict(floors=1, wall='cream', base='terraDark', door_x=0, arch=True, num=6, vine=[(-3.8, 2.6, 9)])), (-27.0, 8.6, dict(floors=2, roof='flat', base='tile', balc=(0, 2), door_x=.3, num=8, win='shutters', shut='greenDark', stuff=('solar',)))]): place(f'al{i}', house(w, 6.4, seed=20 + i, **o), x, -29.3, 0, w, 6.4)

def street(name, t, w, d, o): x, z = L.pin(t, 4.75); return place(name, house(w, d, **o), x, z, L.PANG, w, d, y=H(*L.pin(t, 1)))
street('panaderia', 32.0, 8.2, 6.2, dict(floors=2, wall='white', base=None, shop=(0xb07a45, [0xd9a25c, 0xe8c07a, 0xc98a45]), awn=(0xf08f35, 'white', 2.95), sign=('Panadería', 3.25), sign_c=0xa9632e, balc=(0, 2), cols=3, lamp=[(3.7, 3.2)], seed=31))
street('libreria', 52.6, 8.0, 6.0, dict(floors=2, wall='cream', base=None, shop=(0x3f7a56, ['red', 'blue', 'yellow', 'purple']), awn=(0x3f7a56, 'cream', 2.95), sign=('Librería', 3.25), sign_c=0x2f5d43, balc=(0, 2), cols=3, lamp=[(-3.6, 3.2)], roof='flat', seed=33))

# Mish Mash: a shop you can walk into. Walls and floor are one model, the top half and roof another that melts away.
MW, MD, MT = 11.4, 7.4, 42.3; mx, mz = L.pin(MT, 4.75); my = H(*L.pin(MT, 2.5)); a = L.PANG
lo, up = M(), M(); wall_c, in_c = 'white', 0xfbe6cf
def wall(m, x0, x1, z0, z1, y0, y1, c): m.box(abs(x1 - x0), y1 - y0, abs(z1 - z0), c, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), bevel=.03)
LOW = 1.25
for m, y0, y1 in ((lo, -1.4, LOW), (up, LOW, 3.4)):
    wall(m, -MW / 2, -MW / 2 + .25, -MD, 0, y0, y1, wall_c); wall(m, MW / 2 - .25, MW / 2, -MD, 0, y0, y1, wall_c)
wall(lo, -MW / 2, MW / 2, -MD, -MD + .25, -1.4, 3.2, in_c); lo.box(MW - .4, .08, MD - .3, 0xe0a878, (0, .02, -MD / 2), bevel=0)
for i in range(11):
    for j in range(7):
        if (i + j) % 2: lo.box(.98, .02, .98, 0xf0d9b0, (-5 + i, .065, -.75 - j), bevel=0)
# Front: two glass bays and a wide open arch between them.
for q in (1, -1):
    c_ = q * 4.05; wall(lo, c_ - 1.6, c_ + 1.6, -.22, .02, -1.4, .55, 'teal'); lo.box(3.3, .09, .42, 'yellow', (c_, .58, -.08), bevel=.02); lo.box(2.9, .62, .05, 0xbfe3e4, (c_, .92, -.1), bevel=0) if False else None
    for x in (c_ - 1.56, c_ + 1.56): lo.box(.14, LOW - .55, .2, 'magenta', (x, (LOW + .55) / 2 + .02, -.1), bevel=.02); up.box(.14, 1.35, .2, 'magenta', (x, LOW + .65, -.1), bevel=.02)
    up.box(3.26, .14, .2, 'magenta', (c_, 2.62, -.1), bevel=.02)
wall(up, -MW / 2, MW / 2, -.24, .02, 2.68, 5.9, wall_c)
for q in (1, -1): up.box(.3, 3.1, .3, 'yellow', (q * 2.38, LOW + .1, -.08), bevel=.05); lo.box(.3, 1.4, .3, 'yellow', (q * 2.38, .5, -.08), bevel=.05)
bt = house(MW, MD, 1, 'white', 'tile', gdoor=False, base=None, fh=2.4, seed=35); bt.p = [p + np.array([0, 3.35, 0]) for p in bt.p]; up.put(bt)
for i, x in enumerate((-3.9, 0, 3.9)): up.put(window(.9, 1.95, 'yellow', 'door', 'teal'), (x, 3.55, .02)); up.put(balcony(1.8, 'white', IRON), (x, 3.55, .02)); up.put(pot(FLOWERS[i], 1.0, i), (x - .55, 3.55, .52)); up.put(pot(FLOWERS[i + 2], .9, i), (x + .5, 3.55, .5))
sg = M().box(6.2, .92, .1, 'cream', (0, 0, 0), bevel=.05).box(6.4, 1.1, .07, 'teal', (0, 0, -.03), bevel=.05); cs = ['magenta', 'orange', 'teal', 'red', None, 'blue', 'purple', 'greenDark', 'pink']; x = -2.32
for ch, c in zip('Mish Mash', cs):
    if c: t = M().text(ch, .52, c, depth=.05); lo_, hi_ = t.bounds(); sg.put(t, (x + (hi_[0] - lo_[0]) / 2 - (hi_[0] + lo_[0]) / 2, .02 + .045 * math.sin(x * 3), .075), r=(0, 0, .09 * math.sin(x * 5))); x += hi_[0] - lo_[0] + .07
    else: x += .28
sg.star(.17, .04, 'yellow', (2.72, .16, .07)).ball(.06, 'pink', (-2.75, -.2, .07), (1, 1, .4)).ball(.06, 'orange', (-2.6, -.28, .07), (1, 1, .4)).ball(.05, 'teal', (2.55, -.26, .07), (1, 1, .4)); up.put(sg, (0, 3.02, .1)); awning(up, 3.2, 1.0, 'magenta', 'white', (-4.05, 2.72, .04), .4); awning(up, 3.2, 1.0, 'magenta', 'white', (4.05, 2.72, .04), .4)
for i in range(15): u = i / 14; px = -5.6 + 11.2 * u; up.prism([(-.13, 0), (.13, 0), (0, -.26)], .02, ['yellow', 'teal', 'pink', 'orange', 'blue'][i % 5], (px, 2.5 - .25 * math.sin(PI * ((u * 2) % 1)), .5)) if False else None
# Inside: counter, shelves full of things, rugs, a round mirror.
lo.box(2.6, .92, .75, 0xb58455, (2.9, .5, -4.7), bevel=.05).box(2.8, .08, .92, 0xe9d3a8, (2.9, .98, -4.7), bevel=.03).box(2.3, .55, .04, 'teal', (2.9, .5, -4.3), bevel=.02)
for i in range(4): lo.star(.13, .03, 'yellow', (2.05 + i * .57, .5, -4.27))
for sx in (-3.7, -1.1):
    for yy in (.5, 1.15, 1.8, 2.45): lo.box(2.3, .06, .46, 'woodPale', (sx, yy, -6.88), bevel=.015)
    for q in (1, -1): lo.box(.07, 2.5, .46, 'wood', (sx + q * 1.15, 1.25, -6.88), bevel=.015)
    for j, yy in enumerate((.53, 1.18, 1.83)):
        for i in range(6):
            c = ['magenta', 'teal', 'yellow', 'orange', 'blueLight', 'purple', 'red', 'green'][(i * 3 + j * 2 + int(sx)) % 8]; xx = sx - .92 + i * .37
            if (i + j) % 3 == 0: lo.box(.28, .2 + .06 * (i % 2), .3, c, (xx, yy + .12, -6.86), bevel=.03)
            elif (i + j) % 3 == 1: lo.lathe([(0, 0), (.09, 0), (.13, .12), (.05, .25), (.07, .32), (0, .32)], c, (xx, yy, -6.86), seg=10)
            else: lo.ball(.13, c, (xx, yy + .12, -6.86), (1, .9, 1), seg=8)
lo.torus(.52, .07, 'gold', (3.4, 1.95, -7.1), (PI / 2, 0, 0), seg=22).cyl(.5, .5, .03, 0xcfe6ea, (3.4, 1.95, -7.12), (PI / 2, 0, 0), seg=22, bevel=0); lo.cyl(1.35, 1.35, .03, 'magenta', (-1.6, .08, -3.6), seg=28, bevel=0).cyl(1.1, 1.1, .035, 'orange', (-1.6, .085, -3.6), seg=28, bevel=0).cyl(.8, .8, .04, 'yellow', (-1.6, .09, -3.6), seg=24, bevel=0).cyl(.45, .45, .045, 'teal', (-1.6, .095, -3.6), seg=20, bevel=0)
place('mish', lo, mx, mz, a, y=my + .02); q = place('mish_top', up, mx, mz, a, y=my + .02)
def loc(x, z): return mx + math.cos(a) * x + math.sin(a) * z, mz - math.sin(a) * x + math.cos(a) * z
INFO['mish_top'] = dict(c=[round(v, 2) for v in (loc(0, -MD / 2)[0], my, loc(0, -MD / 2)[1])], s=[MW, 7.2, MD], ry=round(a, 4), fade=1, inside=1)
for x, z, w, d in ((-MW / 2 + .12, -MD / 2, .28, MD), (MW / 2 - .12, -MD / 2, .28, MD), (0, -MD + .12, MW, .28), (-4.05, -.1, 3.3, .3), (4.05, -.1, 3.3, .3)): c_ = loc(x, z); box_col(c_[0], my + 1.5, c_[1], w, 5, d, a)
for x, z, w, h_, d in ((2.9, -4.7, 2.8, 1.02, .92), (-2.4, -6.85, 5.0, 2.5, .55)): c_ = loc(x, z); box_col(c_[0], my + h_ / 2, c_[1], w, h_, d, a)
box_col(*[v for v in (loc(0, -MD / 2)[0], my - .12, loc(0, -MD / 2)[1])], MW - .3, .36, MD - .2, a)

place('rincon', house(13, 6.5, 2, 'white', 'tile', base='tile', door_x=.05, balc=(0, 4), cols=5, barrel=(0x2f6b50, [-4.4, 4.6]), sign=('Bar El Rincón', 3.0), sign_c=0x2f6b50, lamp=[(-2.2, 2.7), (2.4, 2.7)], seed=41), -74.5, 7.6, 0, 13, 6.5)
place('patioA', house(7.6, 5.6, 1, 'cream', 'tile', base='terra', seed=43), -25.8, -13.5, 0, 7.6, 5.6)


# ---------------------------------------------------------------- churches
def tower(w, h, levels):
    m = M(); y = 0
    for i in range(levels):
        k = w * (1 - i * .07); hh = h / levels; m.box(k, hh + (1.5 if i == 0 else 0), k, 'white', (0, y + hh / 2 - (.75 if i == 0 else 0), 0), bevel=.06).box(k + .3, .16, k + .3, 0xe9b65f, (0, y + hh, 0), bevel=.04)
        for q in (1, -1): m.box(.22, hh, .06, 0xe9b65f, (q * (k / 2 - .12), y + hh / 2, k / 2 + .01), bevel=.02)
        y += hh
    return m, y
c = M(); W, D = 12.4, 10; hN = 6.6
c.box(W, hN + 1.5, D, 'white', (0, (hN - 1.5) / 2, -D / 2), bevel=.08).box(W + .1, 1.0, D + .1, 0xe9b65f, (0, .25, -D / 2), bevel=.03); tiles(c, W + .5, D / 2 + .3, 2.1, hN + .05, .3, 3); tiles(c, W + .5, D / 2 + .3, 2.1, hN + .05, -D - .3, 4, True)
c.prism([(-W / 2 - .05, 0), (W / 2 + .05, 0), (W / 2 + .05, .5), (W * .3, .9), (W * .22, 2.2), (0, 3.1), (-W * .22, 2.2), (-W * .3, .9), (-W / 2 - .05, .5)], .5, 'white', (0, hN, -.05), bevel=.04); c.tube([(-W / 2, hN + .55, .22), (-W * .3, hN + .95, .22), (-W * .22, hN + 2.2, .22), (0, hN + 3.12, .22), (W * .22, hN + 2.2, .22), (W * .3, hN + .95, .22), (W / 2, hN + .55, .22)], .1, 0xe9b65f, sides=7, steps=4)
for x in (-W / 2 + .3, -2.6, 2.6, W / 2 - .3): c.box(.42, hN, .14, 0xe9b65f, (x, hN / 2, .05), bevel=.03)
c.box(W + .2, .22, .3, 0xe9b65f, (0, hN, .1), bevel=.05); c.put(door(2.3, 3.7, WOODD, 0xe9b65f, True, True)); c.cyl(.75, .75, .1, 0xe9b65f, (0, 5.2, .05), (PI / 2, 0, 0), seg=24).cyl(.58, .58, .12, 0x4c7f95, (0, 5.2, .07), (PI / 2, 0, 0), seg=20, bevel=0)
for i in range(4): c.box(1.16, .06, .03, 'cream', (0, 5.2, .14), (0, 0, i * PI / 4), bevel=0)
for q in (1, -1): c.put(window(.8, 1.9, 0xe9b65f, 'bars', 'blue'), (q * 4.4, 2.2, .02))
c.box(.12, .9, .12, IRON, (0, hN + 3.6, 0), bevel=0).box(.5, .12, .12, IRON, (0, hN + 3.75, 0), bevel=0); c.box(4.4, .16, 1.4, 'stone', (0, .02, .6), bevel=.04); place('iglesia', c, -57, 8.2, 0, W, D, hgt=9)
t, y = tower(4.0, 11.4, 3); k = 4.0 * .86
t.lathe([(k * .62, 0), (k * .55, .9), (.32, 2.0), (.28, 2.4), (0, 2.9)], 0x3f73a8, (0, y + .08, 0), seg=8, smooth=0).ball(.18, 'gold', (0, y + 3.05, 0)).box(.07, .8, .07, IRON, (0, y + 3.5, 0), bevel=0).box(.4, .07, .07, IRON, (0, y + 3.6, 0), bevel=0)
for q in range(4): m2 = M().prism([(-.62, 0), (-.62, 1.6)] + [(-math.cos(a_) * .62, 1.6 + math.sin(a_) * .62) for a_ in np.linspace(0, PI, 8)][1:-1] + [(.62, 1.6), (.62, 0)], .05, 0x3d4a58, (0, y - 3.0, k / 2 + .02)); t.put(m2, ry=q * PI / 2)
t.cyl(.62, .62, .08, 'cream', (0, y - 4.6, 1.92), (PI / 2, 0, 0), seg=22).torus(.62, .06, 0xe9b65f, (0, y - 4.6, 1.95), (PI / 2, 0, 0), seg=22).box(.06, .42, .03, INK if 'INK' in globals() else IRON, (0, y - 4.42, 1.98), bevel=0).box(.3, .06, .03, IRON, (.12, y - 4.6, 1.98), bevel=0); place('torre', t, -48.6, 6.1, 0, solid=False); INFO['torre'] = dict(c=[-48.6, 0, 6.1], s=[4, 14.5, 4], ry=0, fade=1); box_col(-48.6, 3, 6.1, 4, 9, 4)
e = M(); e.box(7, 5.6, 7, 'white', (0, 1.3, -3.5), bevel=.07).box(7.1, .8, 7.1, 'blueLight', (0, .2, -3.5), bevel=.03); tiles(e, 7.4, 3.8, 1.5, 4.12, .3, 8); tiles(e, 7.4, 3.8, 1.5, 4.12, -7.3, 9, True)
e.prism([(-3.5, 0), (3.5, 0), (3.5, .25), (1.3, 1.4), (1.3, 2.9), (0, 3.7), (-1.3, 2.9), (-1.3, 1.4), (-3.5, .25)], .45, 'white', (0, 4.05, -.05), bevel=.04, holes=[[(-.55, 1.5), (.55, 1.5), (.55, 2.4), (0, 2.9), (-.55, 2.4)]]); e.lathe([(.36, 0), (.3, .12), (.22, .4), (.1, .5), (0, .5)], 'gold', (0, 5.75, -.05), seg=14); e.put(door(1.5, 2.6, 'blue', 'blueLight', True, False)); [e.put(window(.65, 1.2, 'blueLight', 'bars', 'blue'), (q * 2.4, 1.5, 0)) for q in (1, -1)]; e.box(.08, .7, .08, IRON, (0, 8.1, 0), bevel=0).box(.4, .08, .08, IRON, (0, 8.2, 0), bevel=0)
place('ermita', e, -70, -50.8, 0, 7, 7, hgt=6.5)


# ---------------------------------------------------------------- plaza and Calle Carabeo
place('cafe', house(13, 6.4, 2, 'white', 'flat', trim='terra', base='tile', door_x=0, arch=True, balc=(0, 4), cols=5, awn=(0x3f7a56, 'white', 2.9), sign=('Café Plaza', 3.2), sign_c=0x2f5d43, lamp=[(-6, 3.0), (6, 3.0)], stuff=('laundry',), seed=51), -17.2, 7.2, 0, 13, 6.4)
hs = house(8, 6.8, 2, 'white', 'tile', base='stone', door_x=.1, arch=True, balc=(0, 2), cols=3, win='shutters', shut='blueDark', lamp=[(-3.6, 2.9)], seed=52); hs.box(.42, 2.9, .22, 'blueDark', (3.75, 4.0, .4), bevel=.04)
for i, ch in enumerate('HOSTAL'): hs.text(ch, .27, 'yellow', (3.75, 5.18 - i * .47, .53), depth=.03)
place('hostal', hs, -4.6, 2.1, 0, 8, 6.8)
for i, (x, w, o) in enumerate([(14.4, 9, dict(wall='white', base='tile', door_x=-.25, num=20, balc=(1, 2), lamp=[(-1.0, 2.7)], vine=[(4.0, 4.6, 13)])), (23.4, 8.2, dict(wall='cream', base='terraDark', roof='flat', door_x=.25, num=22, balc=(0, 1), win='shutters', shut='greenDark', stuff=('solar',))), (32.2, 8.6, dict(wall='white', shop=('blue', ['yellow', 'red', 'teal', 'orange']), base=None, awn=('blue', 'white', 2.95), sign=('Heladería', 3.25), sign_c='blueDark', cols=3, balc=(0, 2))), (41.2, 8.8, dict(wall='white', base='stone', door_x=0, arch=True, num=26, balc=(0, 3), vine=[(-4.0, 4.4, 12)], lamp=[(1.6, 2.7)])), (58.2, 8.6, dict(wall=0xf6dcc4, base='tile', door_x=-.26, num=30, balc=(1, 2), roof='flat', stuff=('laundry',))), (67.2, 8.8, dict(wall='white', shop=('red', ['yellow', 'teal', 'pink', 'white']), base=None, awn=('red', 'white', 2.95), sign=('Souvenirs', 3.25), sign_c='redDark', cols=3, balc=(0, 2))), (76.4, 8.8, dict(wall='white', base='blue', trim='blueLight', door_c='blue', door_x=.2, num=34, win='shutters', shut='blue', balc=(0, 1), studs=False))]): place(f'ca{i}', house(w, 6.8, 2, seed=60 + i, **o), x, 2.1, 0, w, 6.8)
# White arcade on the west side of the Balcon is placed from the kit by the game.


# ---------------------------------------------------------------- walls between the terraces, ramps and steps
W = M()
def wallx(x0, x1, z, y0, y1, c='white', cap='terra', t=.36, rail=False):
    W.box(x1 - x0, y1 - y0, t, c, ((x0 + x1) / 2, (y0 + y1) / 2, z), bevel=.05).box(x1 - x0 + .04, .1, t + .14, cap, ((x0 + x1) / 2, y1 + .04, z), bevel=.03); box_col((x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, t)
def wallz(z0, z1, x, y0, y1, c='white', cap='terra', t=.36): W.box(t, y1 - y0, z1 - z0, c, (x, (y0 + y1) / 2, (z0 + z1) / 2), bevel=.05).box(t + .14, .1, z1 - z0 + .04, cap, (x, y1 + .04, (z0 + z1) / 2), bevel=.03); box_col(x, (y0 + y1) / 2, (z0 + z1) / 2, t, y1 - y0, z1 - z0)
def slope(x, z0, z1, up=.75, c='white', cap='terra', n=6, down=.8):
    for i in range(n): a_, b_ = z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n; xx = x; y = max(H(xx - .5, (a_ + b_) / 2), H(xx + .5, (a_ + b_) / 2)); W.box(.36, up + down, abs(b_ - a_) + .02, c, (x, y + (up - down) / 2, (a_ + b_) / 2), bevel=.04).box(.5, .1, abs(b_ - a_) + .03, cap, (x, y + up + .04, (a_ + b_) / 2), bevel=.03); box_col(x, y + (up - down) / 2, (a_ + b_) / 2, .36, up + down, abs(b_ - a_) + .02)
A, S, B = L.RAMP_A, L.STAIRS, L.RAMP_B
for a_, b_ in ((-21, A[0]), (A[1], S[0]), (S[1], B[0]), (B[1], 84)): wallx(a_, b_, -38.8, .8, 3.72)
for x in A: slope(x, -38.6, -30.5)
for x in B: slope(x, -38.6, -30.5)
for x in S: slope(x, -40.2, -36.6, n=4)
for i in range(8): z = -40.2 + i * .46; y = 3.0 - (i + .5) * 1.5 / 8; W.box(S[1] - S[0] - .3, .3, .52, ['stone', 0xc9bda6][i % 2], ((S[0] + S[1]) / 2, y - .12, z + .2), bevel=.03)
wallz(-37.6, -29.2, -18.6, .8, 2.5); wallz(-24.8, -7.6, -18.6, .4, 2.4)                         # car park, west edge (the alley opens between)
wallx(-18.6, 3.0, -7.4, .2, 2.3); wallx(9.0, 47.0, -5.3, .2, 2.3); wallx(53.0, 84, -5.3, .2, 2.3)   # car park, south edge
for x in (3, 9): slope(x, -8, 2.0, n=6)
for x in (47, 53): slope(x, -6, 2.0, n=5)
wallz(-38.6, -30.6, 50.7, .8, 2.3) if False else None; wallz(-29.0, -13.5, 50.6, .8, 2.1); wallz(-9.4, -5.4, 50.6, .8, 2.1) if False else None      # low wall between car park and play park
for x in L.BEACH_W: slope(x, 9.8, 30.0, up=.9, n=12, down=2.0)
for x in L.BEACH_E: slope(x, 9.8, 30.0, up=.9, n=12, down=2.0)
for r_ in (L.BEACH_W, L.BEACH_E):                                                             # broad cobbled steps on the ramps
    for i in range(15): z = 10.4 + i * 1.32; W.box(r_[1] - r_[0] - .4, .1, .16, 'stone', ((r_[0] + r_[1]) / 2, H((r_[0] + r_[1]) / 2, z) + .02, z), bevel=.02)
wallx(-46, -21, -40.2, 1.9, 3.75); wallx(-18.6 - 2.4, -18.6, -38.8, 1, 3.72) if False else None
OUT_M['walls'] = W


# ---------------------------------------------------------------- cliffs: broken ochre rock with green tufts
def noise(x, y, z): return math.sin(x * 1.7 + z * .6) * math.cos(y * 1.3 + x * .4) + .6 * math.sin(x * 3.9 + y * 2.7 + z * 3.1) + .35 * math.sin(x * 8.3 - y * 6.1 + z * 7.7)
def cliff(name, pts, top, bot, out=1.1, masonry=False):
    m = M(); P = [np.array(q, float) for q in pts]; line = []
    for a_, b_ in zip(P, P[1:]):
        n = max(1, int(np.linalg.norm(b_ - a_) / 1.1)); line += [a_ + (b_ - a_) * i / n for i in range(n)]
    line.append(P[-1]); rows = 8; v, f, cs = [], [], []
    for i, q in enumerate(line):
        t = line[min(i + 1, len(line) - 1)] - line[max(i - 1, 0)]; t /= np.linalg.norm(t); nx, nz = -t[1], t[0]
        for j in range(rows + 1):
            u = j / rows; y = top + (bot - top) * u; k = noise(q[0], y, q[1]); o = (.02 if j == 0 else .16 + out * u ** .8 + .34 * k * min(1, u * 3)); v.append((q[0] + nx * o, y + (0 if j in (0, rows) else .18 * noise(q[1], q[0], y)), q[1] + nz * o))
    for i in range(len(line) - 1):
        for j in range(rows):
            a_, b_ = i * (rows + 1) + j, (i + 1) * (rows + 1) + j; q = (a_, a_ + 1, b_ + 1, b_)
            for t_ in ((q[0], q[1], q[2]), (q[0], q[2], q[3])): f.append(t_); k = noise(v[t_[0]][0] * .7, v[t_[1]][1] * 1.4, v[t_[2]][2] * .7); cs.append(0xc79a6a if k > .55 else 0xb98757 if k > -.1 else 0xa87549 if k > -.8 else 0x8f9a56 if j < 5 else 0x9c6d45)
    m.raw(v, f, cs, 0); r = random.Random(len(line))
    for i in range(len(line) // 2):
        q = line[r.randrange(len(line))]; t = r.uniform(.5, 5); m.ball(r.uniform(.25, .5), ['green', 'greenDark', 'olive'][i % 3], (q[0] + r.uniform(-.3, .3), top - .2 - r.random() * (top - bot) * .55, q[1] + (.35 + r.random() * .3) * (1 if abs(P[0][1] - P[-1][1]) < 1 else 0)), (1.2, .7, .9), seg=7)
    OUT_M[name] = m
yb = -8.2; b = L.BALCON; e0, e1 = b['x'] - b['hw'], b['x'] + b['hw']
cliff('cliff_w', [(-84, 20.05), (e0, 20.05)], -.02, yb, 2.2)
arc_ = [(b['x'] - math.cos(t) * b['hw'], b['z'] + math.sin(t) * b['hw']) for t in np.linspace(0, PI, 26)]
cliff('cliff_b', [(e0, 20.0)] + arc_ + [(e1, 20.0)], -2.6, yb, 1.9)
cliff('cliff_e0', [(e1, 20.05), (0, 20.05)], -.02, yb, .9); cliff('cliff_e1', [(7.05, 20.05), (22, 20.05)], -.02, -4.5, .8); cliff('cliff_e2', [(31, 20.05), (71, 20.05)], -.02, -4.5, .9); cliff('cliff_e3', [(77, 20.05), (84, 20.05)], -.02, -4.5, .8)
cliff('cave_l', [(22.05, 20.3), (22.05, 12.6)], .1, -4.4, .25); cliff('cave_b', [(22.0, 12.55), (31, 12.55)], .1, -4.4, .2); cliff('cave_r', [(30.95, 12.6), (30.95, 20.3)], .1, -4.4, .25)
# The Balcon's masonry wall above the rock, with a moulded edge.
bm = M(); path = [(e0, 19.6)] + arc_ + [(e1, 19.6)]
for (x0, z0), (x1, z1) in zip(path, path[1:]):
    l = math.hypot(x1 - x0, z1 - z0); an = math.atan2(x1 - x0, z1 - z0); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; bm.box(.5, 2.9, l + .04, 'cream', (cx, -1.45, cz), (0, an, 0), bevel=0).box(.75, .16, l + .1, 'white', (cx, -.05, cz), (0, an, 0), bevel=.03); n = max(1, round(l / 1.6))
    for i in range(n): t = (i + .5) / n; nx, nz = math.cos(an), -math.sin(an); s_ = 1 if (cx - b['x']) * nx + (cz - 30) * nz > 0 else -1; bm.box(.16, .5, .9, 'stone', (x0 + (x1 - x0) * t + s_ * nx * .22, -1.0 - (i % 2) * .7, z0 + (z1 - z0) * t + s_ * nz * .22), (0, an, 0), bevel=.03)
OUT_M['balcon_wall'] = bm
# Roof of the grump's cave: a rocky lip; the street garden above it is out of bounds.
cv = M().clay([('box', (10.4, .9, 7.9), (26.5, .02, 16.2)), *[('ball', .9 + .3 * math.sin(i * 3), (21.6 + i * 1.12, -.25 + .3 * math.sin(i * 2.1), 20.0), (1.1, .75, .8)) for i in range(10)]], lambda q, n_: 0x9fb060 if n_[1] > .75 else 0xb98757 if math.sin(q[0] * 2) > 0 else 0xa87549, voxel=.24, smooth_iter=2, keep=.6)
for i in range(9): cv.cyl(.16, .01, .5 + .3 * math.sin(i * 4) ** 2, 0xa87549, (22.7 + i * .98, -.75, 19.6 - (i % 3) * .7), seg=6, bevel=0)
OUT_M['cave_top'] = cv; INFO['cave_top'] = dict(c=[26.5, -.5, 16.2], s=[10, 1, 8], ry=0, fade=1, inside=1); box_col(26.5, .5, 9.75, 10, 1.4, .3)


# ---------------------------------------------------------------- the town beyond: white cubes climbing the hills
bk = M(); r = random.Random(77)
def cube(x, z, y, w, d, h, tile):
    c = ['white', 'cream', 'white', 0xf1e7d6][r.randrange(4)]; bk.box(w, h + 3, d, c, (x, y + h / 2 - 1.5, z), bevel=0)
    if tile: k = d * .22; bk.prism([(-d / 2 - .2, 0), (d / 2 + .2, 0), (0, k)], w + .4, TILES[r.randrange(3)], (x, y + h, z), (0, PI / 2, 0))
    else: bk.box(w + .1, .16, d + .1, 'terra', (x, y + h, z), bevel=0)
    for i in range(int(w / 1.9)):
        for j in range(int(h / 2.6)): bk.box(.62, .95, .05, ['glassDark', 0x7a4c33, 'blue', 'greenDark'][r.randrange(4)], (x - w / 2 + 1 + i * 1.9, y + 1.0 + j * 2.6, z + d / 2 + .02), bevel=0)
for row in range(6):
    z, y = -62 - row * 7.5, 3 + max(0, row - .4) * 2.5; x = -100 + r.random() * 4
    while x < 100:
        w = r.uniform(5, 8.5)
        if row > 0 or (x < -24 or 10 < x < 42): cube(x + w / 2, z - r.random() * 2, y + r.random() * .8, w, 6, r.choice([2.9, 5.5, 5.5, 8.0] if row else [2.9, 5.4]), r.random() < .6)
        x += w + (r.uniform(.2, 1.2) if r.random() < .75 else r.uniform(2.5, 5))
for i in range(26): x, z = r.uniform(-95, 95), r.uniform(-104, -68); bk.cyl(.05, .7, 5.4, 'greenDeep', (x, 5.6 + (-66 - z) * .33, z), seg=7, bevel=0) if i % 2 else bk.ball(1.7, ['greenDark', 'green'][i % 4 // 2], (x, 4.4 + (-66 - z) * .33, z), (1.2, .9, 1.1), seg=9)
v = [(-140, 2.4, -60), (140, 2.4, -60), (140, 22, -118), (-140, 22, -118)]; bk.raw(v, [(0, 1, 2, 3)], 0xb9bd7c, 0)
for q in (1, -1):  # the sides
    for i in range(5): cube(q * (90 + 3 * (i % 2)), -40 + i * 11.5 - (6 if i == 4 else 0), 1.6 if i < 3 else 0, 8, 7.5, r.choice([5.5, 8]), i % 2 == 0)
OUT_M['town'] = bk; mt = M()
for (c1, c2, z, hmax, sd) in ((0x9db0a2, 0xb2c0ad, -150, 40, 1), (0x8aa3a8, 0xa3b8ba, -190, 62, 2)):
    v, f, cs = [], [], []; n = 44
    for i in range(n + 1):
        x = -230 + i * 460 / n; h = hmax * (.5 + .3 * math.sin(i * .37 + sd * 2) + .16 * math.sin(i * 1.1 + sd) + .1 * math.sin(i * 2.7)); v += [(x, 6, z + 26), (x, h * .55, z + 10 + 3 * math.sin(i * 1.9)), (x, h + 6, z)]
    for i in range(n):
        a_, b_ = i * 3, (i + 1) * 3
        for j in range(2): f += [(a_ + j, b_ + j, b_ + j + 1), (a_ + j, b_ + j + 1, a_ + j + 1)]; cs += [c1 if (i + j) % 2 else c2, c1 if (i * 3 + j) % 4 else c2]
    mt.raw(v, f, cs, 0)
OUT_M['hills'] = mt

for k, m in OUT_M.items(): print(k, m.tris)
save('town', OUT_M, dict(colliders=COL, info=INFO, mish=dict(x=mx, z=mz, y=my, ry=a, w=MW, d=MD)))
