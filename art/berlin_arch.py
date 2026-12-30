"""
Berlin's landmarks, houses, kiosks, street furniture and yellow city train, for art/berlin.py:
    from berlin_arch import build_arch; build_arch(OUT, META)
Needs lib.py's Blender session (call reset() first). Everything faces +z. Buildings stand on y = 0 with .ground().
The bridge is the exception: y = 0 is the bank, so its piers go below zero and it is only centred on x/z.
Panes 0x5e8b9b and 0xffe2a0 are the colours the game lights up after dark, so real windows and lamps use exactly those.
"""
import os, sys, random
_HERE = os.path.dirname(os.path.abspath(__file__))
if _HERE not in sys.path: sys.path.insert(0, _HERE)
from lib import *

X90 = (PI / 2, 0, 0)
WHITE, INK, PANE, LIT = 0xf7f1e4, 0x33303a, 0x5e8b9b, 0xffe2a0
SHEEN, SHEEN_LIT = 0x86abb6, 0xfff1c9
IRON, STEEL, STEEL_D = 0x3a3842, 0xb9c1c6, 0x848d95
SAND, SAND_D, SAND_L, SAND_DD = 0xe6d3a7, 0xcbb382, 0xf1e3c0, 0xb39a6c
GRAN, GRAN_L, GRAN_D = 0x9c9891, 0xc3beb5, 0x77737a
CONC, CONC_L, CONC_D = 0xd8d3cb, 0xe8e2d8, 0xb7b2aa
BRICK, BRICK_D, BRICK_L = 0xb95342, 0x8f3a2e, 0xcb6a55
COPPER, COPPER_D, COPPER_L = 0x5c9b88, 0x3d6e5e, 0x7fb8a2
GOLD, BVG, UBLUE = 0xdcb44a, 0xf2c12e, 0x2559a6
RED, TEAL, PINK, BLUE, ORANGE, GREEN = 0xd64a40, 0x3cb3a6, 0xdd5a93, 0x3f7fb8, 0xf08f35, 0x5d8a4c
FLOWERS = [0xe9628f, 0xf4c645, RED, 0xc93d83, ORANGE, WHITE]


# ================================================================ small tools
def bx(m, w, h, d, c, at, r=(0, 0, 0), b=.02):
    """A box with one cheap chamfer; b=0 is sharp."""
    return m.box(w, h, d, c, at, r, bevel=b, seg=1)

def stone(m, w, h, d, c, at, r=(0, 0, 0), b=.02):
    """The same for blocks lying on a wall: a front and four sloping edges, no back."""
    v = [(sx * (w / 2 - i), sy * (h / 2 - i), z) for i, z in ((0, -d / 2), (b, d / 2)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    return m.raw(v, [(i, (i + 1) % 4, (i + 1) % 4 + 4, i + 4) for i in range(4)] + [(4, 5, 6, 7)], c, 0, at, r)

def bar(m, w, h, c, at):
    """Thin upright of a railing: front and sides only."""
    a = w / 2; return m.raw([(x, y, z) for y in (-h / 2, h / 2) for x, z in ((-a, -a), (-a, a), (a, a), (a, -a))], [(i, i + 1, i + 5, i + 4) for i in range(3)], c, 0, at)

def gem(m, r, c, at, s=(1, 1, 1)):
    """A blossom or a bulb: eight soft faces."""
    return m.raw([(0, r, 0), (0, 0, r), (r, 0, 0), (0, 0, -r), (-r, 0, 0), (0, -r, 0)], [(0, i, i % 4 + 1) for i in (1, 2, 3, 4)] + [(5, i % 4 + 1, i) for i in (1, 2, 3, 4)], c, 85, at, (0, 0, 0), s)

def arch(w, h, rise=None, n=8, gothic=False):
    """Doorway outline standing on y=0. rise is the height of the curved part."""
    a = w / 2
    if gothic:
        k = (rise or a * 1.5) / .8660254 / w; y0 = h - (rise or a * 1.5); t = np.linspace(0, PI / 3, n // 2 + 1)
        left = [(a - math.cos(q) * w, y0 + math.sin(q) * w * k) for q in t]
        return [(-a, 0)] + left + [(-x, y) for x, y in left[-2::-1]] + [(a, 0)]
    rise = a if rise is None else rise
    return [(-a, 0)] + [(-math.cos(q) * a, h - rise + math.sin(q) * rise) for q in np.linspace(0, PI, n + 1)] + [(a, 0)]

def rr(w, h, r, x=0, y=0, n=3):
    """Rounded rectangle outline."""
    p = []
    for cx, cy, a in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, PI / 2), (-w / 2 + r, -h / 2 + r, PI), (w / 2 - r, -h / 2 + r, PI * 1.5)):
        p += [(x + cx + math.cos(a + i / n * PI / 2) * r, y + cy + math.sin(a + i / n * PI / 2) * r) for i in range(n + 1)]
    return p

def circle(r, n=16, x=0, y=0): return [(x + math.cos(i / n * 2 * PI) * r, y + math.sin(i / n * 2 * PI) * r) for i in range(n)]
def move(pts, x=0, y=0, k=1): return [(px * k + x, py * k + y) for px, py in pts]

def flat(m, pts, c, at=(0, 0, 0), r=(0, 0, 0)):
    """Paint: one-sided convex shape facing +z. Costs next to nothing."""
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
    return m.raw([(x, y, 0) for x, y in (pts if area > 0 else pts[::-1])], [tuple(range(len(pts)))], c, 0, at, r)

def quad(m, w, h, c, at, r=(0, 0, 0)): return flat(m, [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], c, at, r)

def sheen(m, w, h, at, lit=False, r=(0, 0, 0)):
    """Two diagonal glints on a pane centred on `at`."""
    c = SHEEN_LIT if lit else SHEEN
    flat(m, [(-w * .44, -h * .36), (-w * .22, -h * .36), (w * .2, h * .42), (-w * .02, h * .42)], c, at, r)
    return flat(m, [(-w * .12, -h * .36), (-w * .05, -h * .36), (w * .37, h * .42), (w * .3, h * .42)], c, at, r)

def word(m, t, size, c, at, r=(0, 0, 0), depth=.03, thin=False, **k):
    """Lettering without the back that nobody sees; thin=True keeps the faces only, for small print."""
    q = M().text(t, size, c, depth=depth, **k)
    for i in range(len(q.p)):
        n = q.n[i].reshape(-1, 3, 3); ok = n[:, :, 2].min(1) > .9 if thin else n[:, :, 2].max(1) > -.9
        q.p[i], q.n[i], q.c[i] = (a.reshape(-1, 3, 3)[ok].reshape(-1, 3) for a in (q.p[i], q.n[i], q.c[i]))
    return m.put(q, at, r=r)

def flute(m, prof, c, at=(0, 0, 0), n=16, dep=.07, r=(0, 0, 0), smooth=25):
    """A lathe with grooves: columns, ribbed domes, cast-iron feet."""
    k = n * 2; v, f, cols = [], [], []
    for rad, y in prof:
        for i in range(k): a = i / k * 2 * PI; q = rad * (1 - dep * (i % 2)); v.append((math.sin(a) * q, y, math.cos(a) * q))
    for j in range(len(prof) - 1):
        for i in range(k): l = (i + 1) % k; f.append((j * k + i, j * k + l, (j + 1) * k + l, (j + 1) * k + i)); cols.append(c[min(j, len(c) - 1)] if isinstance(c, list) else c)
    return m.raw(v, f, cols, smooth, at, r)

def taper(m, w0, d0, w1, d1, y0, y1, c, at=(0, 0, 0), smooth=20):
    """Four-sided block that narrows towards the top."""
    v = [(x * a, y, z * b) for a, b, y in ((w0 / 2, d0 / 2, y0), (w1 / 2, d1 / 2, y1)) for x, z in ((-1, 1), (1, 1), (1, -1), (-1, -1))]
    return m.raw(v, [(i, (i + 1) % 4, (i + 1) % 4 + 4, i + 4) for i in range(4)] + [(4, 5, 6, 7), (3, 2, 1, 0)], c, smooth, at)

def wrap(m, src, R, a, y):
    """Bend a flat drawing (facing +z) round a pillar of radius R at angle a."""
    for p, n, c in zip(src.p, src.n, src.c):
        t = p[:, 0] / R + a; q = R + p[:, 2]; s, k = np.sin(t), np.cos(t)
        m.p.append(np.stack([s * q, p[:, 1] + y, k * q], 1)); m.n.append(np.stack([n[:, 0] * k + n[:, 2] * s, n[:, 1], -n[:, 0] * s + n[:, 2] * k], 1)); m.c.append(c)
    return m

def bulb(m, r, at, c=LIT): return m.ball(r, c, at, seg=5)

def awning(m, w, d, c1, c2, at, drop=.5, pitch=.36, struts=True, scallop=True):
    """Striped canvas with a scalloped hem on iron struts; `at` is where its top meets the wall."""
    n = max(4, int(w / pitch) // 2 * 2 + 1); x0, y0, z0 = at; e = w / n; a, l = math.atan2(drop, d), math.hypot(d, drop)
    hem = [(-e / 2, 0), (-e / 2, -.09)] + [(-math.cos(t) * e / 2, -.09 - math.sin(t) * .08) for t in np.linspace(0, PI, 5)][1:-1] + [(e / 2, -.09), (e / 2, 0)]
    for i in range(n):
        c = c1 if i % 2 == 0 else c2; x = x0 - w / 2 + (i + .5) * e
        m.box(e, .035, l, c, (x, y0 - drop / 2, z0 + d / 2), (a, 0, 0), bevel=0)
        if scallop: m.prism(hem, .03, dark(c, .94), (x, y0 - drop + .015, z0 + d - .015))
    m.tube([(x0 - w / 2, y0 + .01, z0 + .02), (x0 + w / 2, y0 + .01, z0 + .02)], .03, IRON, sides=6, curve=False)
    if struts:
        for q in (1, -1):
            x = x0 + q * (w / 2 - .05); m.tube([(x, y0 - drop, z0 + d - .05), (x, y0 - drop - .2, z0)], .016, IRON, sides=5, curve=False).tube([(x, y0 - drop * .55, z0 + d * .5), (x, y0 - drop - .13, z0 + d * .35)], .012, IRON, sides=4, curve=False, caps=False)
    return m

def flowerbox(m, w, at, seed=0, c=0xc8644c):
    """Terracotta trough brimming over."""
    r = random.Random(seed); x, y, z = at; taper(m, w * .94, .17, w, .22, -.11, .06, c, at); bx(m, w + .05, .045, .27, dark(c, .86), (x, y + .07, z), b=0); n = max(3, int(w / .24))
    for i in range(n):
        fx = x - w / 2 + (i + .5) * w / n; m.ball(.13, [GREEN, 0x86ab58][i % 2], (fx, y + .13, z), (1.05, .75, .85), seg=5)
        for k in range(2): gem(m, .068, FLOWERS[r.randrange(6)], (fx + r.uniform(-.07, .07), y + .19 + r.uniform(0, .06), z + .04 + k * .06))
    return m

def patches(m, w, h, cols, seed, n, at=(0, 0, 0), r=(0, 0, 0), bw=.3, bh=.1):
    """A scatter of odd-coloured bricks on a wall that is centred on `at`."""
    g = random.Random(seed); rows, k = max(1, int(h / bh)), max(1, int(w / bw)); q = M(); seen = set()
    for i in range(n):
        j, u = g.randrange(rows), g.randrange(k); half = .25 * bw * (1 if j % 2 else -1)
        if (j, u) in seen: continue
        seen.add((j, u)); x = max(-w / 2 + bw / 2, min(w / 2 - bw / 2, -w / 2 + (u + .5) * bw + half)); quad(q, bw * .9, bh * .78, cols[g.randrange(len(cols))], (x, -h / 2 + (j + .5) * h / rows, 0))
    return m.put(q, at, r=r)

def scroll(m, pts, rad, c): return m.tube(pts, rad, c, sides=4, steps=2, caps=False)


# ================================================================ Brandenburg Gate
def horse(turn=0):
    """A trotting bronze horse, 1.75 m to the ears; looks along +z, hooves on y=0."""
    legs = [('tube', [(-.15, .92, -.4), (-.17, .58, -.34), (-.17, .4, -.5), (-.17, .06, -.44)], [.17, .115, .075, .07]), ('tube', [(.15, .92, -.4), (.17, .58, -.26), (.17, .38, -.36), (.17, .06, -.24)], [.17, .115, .075, .07]),
            ('tube', [(.14, .9, .36), (.15, .5, .4), (.15, .06, .38)], [.14, .085, .07]), ('tube', [(-.14, .92, .38), (-.15, .74, .72), (-.15, .46, .68)], [.14, .09, .068])]
    m = M().clay([('ball', .31, (0, .98, 0), (.86, .92, 1.5)), ('ball', .27, (0, 1.02, .34), (.92, 1.05, .95)), ('ball', .3, (0, 1.02, -.36), (.95, .95, .95)),
                  ('tube', [(0, 1.08, .36), (0, 1.38, .58), (0, 1.63, .66)], [.24, .17, .13]), ('ball', .145, (0, 1.65, .74), (.82, .95, 1.1)), ('tube', [(0, 1.62, .78), (0, 1.5, 1.0)], [.12, .085]), ('ball', .095, (0, 1.48, 1.02), (.95, .9, 1)), *legs],
                 lambda q, n: mix(COPPER, COPPER_L, max(0, n[1]) * .7) if q[1] > .35 else COPPER_D, voxel=.046, smooth_iter=3, keep=.13)
    for x, y, z in ((-.17, .05, -.43), (.17, .05, -.23), (.15, .05, .39), (-.15, .42, .69)): m.cyl(.075, .1, .11, GOLD, (x, y, z), seg=8, bevel=0)
    for i in range(7): t = i / 6; m.prism([(-.09, -.03), (.1, -.07), (.02, .14)], .05, GOLD, (0, 1.78 - t * .56, .62 - t * .36), (0, -PI / 2, 0))  # mane
    for q in (1, -1):
        m.cyl(.0, .045, .15, COPPER_L, (q * .07, 1.82, .7), (.1, 0, -q * .2), seg=5, bevel=0).ball(.024, INK, (q * .115, 1.68, .83), seg=5).ball(.017, COPPER_D, (q * .055, 1.5, 1.1), seg=4)
    m.torus(.105, .016, GOLD, (0, 1.545, .925), (.95, 0, 0), seg=10, sides=4).torus(.285, .024, GOLD, (0, 1.0, .1), (PI / 2, 0, 0), seg=12, sides=3)
    m.tube([(0, 1.14, -.6), (0, 1.12, -.82), (.03, .78, -.86), (.05, .5, -.78)], [.06, .1, .09, .02], GOLD, sides=6, steps=2)
    m.torus(.2, .03, GOLD, (0, 1.17, .4), (1.0, 0, 0), seg=10, sides=4)
    return m

def quadriga():
    """Victory drives four horses. Stands on y=0."""
    m = M(); h = horse(); G2 = 0xc99a35
    for i, x in enumerate((-1.44, -.48, .48, 1.44)): m.put(h, (x, 0, .5 + (.12 if i in (1, 2) else 0)), (x / 1.44) * .1, (1 if i % 2 else -1, 1, 1))
    # Chariot: a curved shield of a body on two spoked wheels.
    bx(m, 1.15, .1, .85, COPPER_D, (0, .5, -.95), b=.03); m.lathe([(.5, 0), (.6, .1), (.6, .62), (.66, .7), (.58, .7), (.5, .6), (.48, 0)], [COPPER, COPPER, GOLD, GOLD, COPPER_D, COPPER_D], (0, .52, -.95), (0, -PI * .56, 0), seg=14, arc=PI * 1.12)
    for i in range(5): a = (i - 2) * .55; m.ball(.075, GOLD, (math.sin(a) * .61, .86, -.95 + math.cos(a) * .61), (1, 1, .6), (0, a, 0), seg=7)
    for q in (1, -1):
        x = q * .74; m.torus(.42, .05, GOLD, (x, .44, -1.0), (0, 0, PI / 2), seg=18, sides=6).cyl(.085, .085, .16, GOLD, (x, .44, -1.0), (0, 0, PI / 2), seg=8, bevel=0)
        for i in range(4): m.box(.035, .8, .045, G2, (x, .44, -1.0), (i * PI / 4, 0, 0), bevel=0)
        m.tube([(q * .48, .55, -.4), (q * .48, .75, .2), (q * .48, .9, .6)], .03, COPPER_D, sides=5, steps=2)
    m.cyl(.04, .04, 1.4, COPPER_D, (0, .44, -1.0), (0, 0, PI / 2), seg=6, bevel=0)
    # The driver
    m.clay([('tube', [(0, .55, -1.0), (0, 1.1, -1.0), (0, 1.42, -.99)], [.3, .2, .17]), ('ball', .21, (0, 1.58, -.98), (1.05, 1, .8)), ('tube', [(0, 1.7, -.98), (0, 1.88, -.96)], [.08, .075]), ('ball', .155, (0, 1.97, -.95), (.92, 1.08, .98)),
            ('tube', [(.18, 1.66, -.98), (.4, 1.62, -.84), (.5, 1.84, -.72)], [.085, .07, .06]), ('tube', [(-.18, 1.66, -.98), (-.32, 1.42, -.8), (-.2, 1.34, -.52)], [.085, .07, .06])], lambda q, n: mix(COPPER, COPPER_L, max(0, n[1])), voxel=.036, smooth_iter=3, keep=.16)
    m.torus(.2, .03, GOLD, (0, 1.4, -.99), seg=12, sides=5).dome(.165, GOLD, (0, 2.0, -.97), (1, 1, 1), seg=10, cut=.52).ball(.07, GOLD, (0, 2.12, -1.06), seg=7)
    for q in (1, -1):
        m.ball(.02, INK, (q * .055, 1.985, -.808), seg=5)
        wing = [(0, 0), (.22, .24), (.5, .62), (.62, .95), (.56, .55), (.5, .28), (.4, .02), (.26, -.2), (.1, -.24)]
        m.prism([(q * x, y) for x, y in wing], .06, GOLD, (q * .08, 1.6, -1.2), (0, q * .45, 0)); [m.tube([(q * (.14 + i * .1), 1.62 + i * .02, -1.14 - i * .045), (q * (.32 + i * .07), 2.0 + i * .1, -1.2 - i * .04)], .016, G2, sides=4, curve=False, caps=False) for i in range(3)]
    # Staff with a wreath, and a bird on top
    m.cyl(.028, .028, 1.75, GOLD, (.5, 2.0, -.7), seg=6, bevel=0)
    for i in range(12): a = i / 12 * 2 * PI; m.ball(.058, [COPPER_L, GOLD][i % 2], (.5 + math.sin(a) * .25, 2.72 + math.cos(a) * .25, -.7), (1, 1, .6), seg=5)
    m.star(.13, .05, GOLD, (.5, 2.72, -.7)).ball(.085, GOLD, (.5, 3.08, -.7), (.8, 1.2, .8), seg=7)
    for q in (1, -1): m.prism([(0, 0), (q * .1, .17), (q * .32, .2), (q * .2, .02), (0, -.09)], .035, GOLD, (.5, 3.06, -.7))
    for x in (-1.44, -.48, .48, 1.44): m.tube([(-.2 + x * .04, 1.34, -.52), (x * .7, 1.42, .3), (x, 1.5, 1.38)], .013, 0x7b4a2c, sides=4, steps=3, caps=False)
    return m

def doric(h, r0, r1, n=16):
    """Fluted column with a moulded foot and capital; h includes both."""
    m = M(); bx(m, r0 * 2.18, .2, r0 * 2.18, SAND_D, (0, .1, 0), b=.025); m.lathe([(r0 * 1.06, .2), (r0 * 1.1, .27), (r0 * 1.04, .34), (r0 * .97, .36), (r0 * 1.0, .42)], [SAND, SAND, SAND_D, SAND], seg=14)
    t = h - .36; flute(m, [(r0, .4), (r0 * .985, h * .35), (r1, t - .08)], SAND, n=n, dep=.085)
    m.lathe([(r1, t - .1), (r1 * 1.06, t - .07), (r1 * 1.06, t - .02), (r1, t), (r1 * 1.05, t + .04), (r1 * 1.32, t + .16)], [SAND_D, SAND_D, SAND_D, SAND, SAND_L], seg=14)
    return bx(m, r1 * 2.75, .2, r1 * 2.75, SAND_D, (0, h - .1, 0), b=.025)

def wing():
    """Side pavilion: a small temple, 2.6 x 5.2 on plan."""
    m = M(); bx(m, 2.6, 5.2, 4.96, SAND, (0, 2.7, 0), b=.04); bx(m, 2.84, .3, 5.44, SAND_DD, (0, .15, 0), b=.04); bx(m, 2.72, .2, 5.32, SAND_D, (0, .4, 0), b=.03)
    for y, h, o, c in ((4.72, .1, .08, SAND_D), (5.28, .13, .16, SAND_L), (5.42, .16, .26, SAND_D)): bx(m, 2.6 + o, h, 5.2 + o, c, (0, y, 0), b=.025)
    col = doric(4.2, .24, .2, 10); niche = M()
    niche.prism(arch(1.02, 2.5, n=10), .1, SAND_L, (0, 0, 0), holes=[move(arch(.74, 2.3, n=10), 0, .06)]); flat(niche, arch(.78, 2.32, n=10), PANE, (0, .04, .015)); sheen(niche, .6, 1.4, (0, 1.1, .024))
    for x, w, h, y in ((0, .05, 2.2, 1.16), ): niche.box(w, h, .04, SAND_D, (x, y, .03), bevel=0)
    for y in (.75, 1.45, 1.95): niche.box(.74, .045, .04, SAND_D, (0, y, .03), bevel=0)
    bx(niche, 1.3, .12, .16, SAND_D, (0, -.03, .04), b=.03); bx(niche, .2, .3, .14, SAND_D, (0, 2.42, .05), b=.03)
    medal = M().lathe([(.32, 0), (.32, .05), (.26, .07), (.24, .035), (0, .035)], [SAND_D, SAND_L, SAND_D, SAND_D], (0, 0, 0), X90, seg=16).star(.17, .05, GOLD, (0, 0, .055))
    for q in (1, -1):
        ry = 0 if q > 0 else PI
        for x in (-.95, .95): m.put(col, (x, .5, q * 2.49))
        m.put(niche, (0, .85, q * 2.48), ry).put(medal, (0, 4.05, q * 2.48), ry)
        for z in (-1.5, 0, 1.5): m.put(niche, (q * 1.3, .85, z), q * PI / 2)
        for z in (-2.3, -.75, .75, 2.3): stone(m, .3, 4.15, .09, SAND_L, (q * 1.3, 2.6, z), (0, q * PI / 2, 0), .025)
    # Gabled roof with a carved tympanum
    m.prism([(-1.45, 0), (1.45, 0), (0, .78)], 5.3, SAND_D, (0, 5.48, 0)); m.prism([(-1.4, .1), (1.4, .1), (0, .86)], 5.0, COPPER, (0, 5.5, 0))
    for q in (1, -1):
        for s in (1, -1): m.box(1.68, .1, .16, SAND_L, (s * .73, 5.94, q * 2.66), (0, 0, -s * .494), bevel=0)
        m.put(M().lathe([(.2, 0), (.2, .05), (.13, .06), (0, .1)], [SAND_L, SAND_L, GOLD], r=X90, seg=12), (0, 5.72, q * 2.65), 0 if q > 0 else PI)
        for s in (0, 1, -1): m.ball(.1, GOLD if s == 0 else SAND_L, (s * 1.38, 6.42 if s == 0 else 5.66, q * 2.55), (1, 1.3, 1), seg=7)
    return m

def brandenburger_tor():
    m = M(); w = wing()
    for s in (1, -1): m.put(w, (s * 8.2, 0, 0), 0, (s, 1, 1))
    xs = [-6.2, -3.7, -1.35, 1.35, 3.7, 6.2]; col = doric(6.12, .45, .37)
    for x in xs:
        for z in (-1.75, 1.75): m.put(col, (x, 0, z))
    # Beams and coffers: what the children see when they look up
    bx(m, 14.5, .1, 4.5, SAND_L, (0, 6.62, 0), b=0)
    for z in (-1.75, 1.75): bx(m, 14.8, .42, 1.2, SAND, (0, 6.32, z), b=.04); bx(m, 14.94, .09, 1.34, SAND_D, (0, 6.55, z), b=.02)
    for x in xs + [-7.05, 7.05]: bx(m, .62, .4, 2.5, SAND, (x, 6.33, 0), b=.03)
    for a, b in zip([-7.05] + xs, xs + [7.05]):
        if b - a > 1.5:
            m.prism(rr(b - a - .75, 2.1, .06, n=1), .06, SAND_D, ((a + b) / 2, 6.54, 0), X90, holes=[rr(b - a - 1.05, 1.8, .06, n=1)]); m.lathe([(.5, 0), (.44, .07), (.3, .05), (.18, .12), (0, .14)], [SAND_D, SAND_L, GOLD, GOLD], ((a + b) / 2, 6.58, 0), (PI, 0, 0), seg=14)
    # Frieze: triglyphs and round reliefs, front and back
    bx(m, 14.7, .78, 4.7, SAND, (0, 6.96, 0), b=.03); us = sorted(xs + [(a + b) / 2 for a, b in zip(xs, xs[1:])] + [-7.12, 7.12]); tri, med = M(), []
    bx(tri, .5, .62, .07, SAND_L, (0, 0, .02), b=0); bx(tri, .56, .08, .12, SAND_D, (0, .34, .04), b=0)
    for x in (-.17, 0, .17): tri.prism([(-.055, -.05), (.055, -.05), (.0, .035)], .56, SAND_D, (x, -.02, .075), X90)
    for k in range(3):  # star, sun and laurel
        q = M().lathe([(.27, 0), (.27, .05), (.22, .07), (.2, .03), (0, .03)], [SAND_D, SAND_L, SAND_D, SAND_D], r=X90, seg=10)
        if k == 0: q.star(.16, .04, GOLD, (0, 0, .045))
        elif k == 1: q.star(.17, .04, SAND_L, (0, 0, .045), n=7, inner=.62); gem(q, .09, GOLD, (0, 0, .06), (1, 1, .5))
        else: q.torus(.13, .03, COPPER, (0, 0, .045), X90, seg=10, sides=4); gem(q, .05, GOLD, (0, 0, .05))
        med.append(q)
    for s in (1, -1):
        ry = 0 if s > 0 else PI
        for i, x in enumerate(us): m.put(tri, (x, 6.93, s * 2.35), ry)
        for i, (a, b) in enumerate(zip(us[1:], us[2:-1])): m.put(med[i % 3], ((a + b) / 2, 6.93, s * 2.355), ry)
        for i in range(37): m.box(.22, .1, .16, SAND_L, (-7.2 + i * .4, 7.39, s * 2.46), bevel=0)
        for z in (-1.5, -.5, .5, 1.5): m.put(tri, (s * 7.35, 6.93, z), s * PI / 2)
    for y, h, a, b, c in ((7.5, .13, 15.2, 5.2, SAND_D), (7.62, .12, 15.4, 5.4, SAND_L), (7.72, .08, 15.1, 5.1, COPPER)): bx(m, a, h, b, c, (0, y, 0), b=.03)
    # Attic with a long relief of dancing children, and three steps up to the chariot
    bx(m, 12.2, .92, 4.0, SAND, (0, 8.2, 0), b=.04); bx(m, 12.4, .13, 4.2, SAND_D, (0, 7.82, 0), b=.03); bx(m, 12.5, .15, 4.3, SAND_L, (0, 8.68, 0), b=.04)
    for i, (a, b) in enumerate(((8.4, 3.7), (7.4, 3.5), (6.4, 3.3))): bx(m, a, .17, b, [SAND_D, SAND, SAND_D][i], (0, 8.83 + i * .16, 0), b=.03)
    for s in (1, -1):
        m.prism(rr(7.0, .62, .05, n=1), .1, SAND_L, (0, 8.25, s * 2.02), holes=[rr(6.76, .42, .04, n=1)])
        for i in range(13):
            x = -3.1 + i * .517; c = [SAND_D, COPPER, SAND_DD][i % 3]; z = s * 2.02; m.ball(.05, c, (x, 8.37, z), (1, 1, .6), seg=5).prism([(-.07, -.17), (.07, -.17), (.035, .06), (-.035, .06)], .05, c, (x, 8.25, z)); m.tube([(x + .03, 8.29, z + s * .012), (x + .26, 8.33 - .06 * (i % 2), z + s * .012), (x + .49, 8.29, z + s * .012)], .016, c, sides=3, steps=2, caps=False) if i < 12 else None
        for x in (-5.6, -4.3, 4.3, 5.6): m.put(med[0 if abs(x) > 5 else 2], (x, 8.25, s * 2.0), 0 if s > 0 else PI, 1.05)
    return m.put(quadriga(), (0, 9.23, -.02), 0, .98)


# ================================================================ TV tower
def fernsehturm():
    m = M(); R, ap = 4.0, 4.0 * math.cos(PI / 8); g = random.Random(5)
    m.cyl(4.28, 4.3, .16, GRAN, (0, .08, 0), (0, PI / 8, 0), seg=8, bevel=.03, smooth=20).cyl(4.1, 4.14, .12, GRAN_L, (0, .2, 0), (0, PI / 8, 0), seg=8, bevel=.02, smooth=20)
    m.cyl(R - .28, R - .28, 2.0, CONC_D, (0, 1.2, 0), (0, PI / 8, 0), seg=8, bevel=0, smooth=20)
    for i in range(8):  # eight glazed bays between concrete piers
        a = i * PI / 4; b = M(); door = i % 4 == 0; lit = i % 2 == 0; pane = LIT if lit else PANE; z = -.2
        quad(b, 2.62, 1.72, pane, (0, 1.2, z)); bx(b, 2.75, .2, .3, CONC, (0, .34, -.1), b=.03); bx(b, 2.75, .24, .3, CONC, (0, 2.1, -.1), b=.03)
        for x in (-.84, 0, .84) if not door else (-.95, 0, .95): b.box(.07, 1.6, .12, STEEL_D, (x, 1.22, z + .06), bevel=0)
        b.box(2.62, .06, .1, STEEL_D, (0, 1.62, z + .05), bevel=0)
        for x in (-1.08, -.42, .42, 1.08): sheen(b, .5, .95, (x, 1.03, z + .012), lit)
        if door:
            for q in (1, -1): b.box(.035, .5, .06, 'gold', (q * .1, 1.05, z + .14), bevel=0)
            bx(b, 1.9, .1, .28, GRAN_L, (0, .29, .12), b=.02); b.prism([(-1.1, 0), (1.1, 0), (1.25, .16), (0, .52), (-1.25, .16)], .5, CONC_L, (0, 1.95, .27), (.12, 0, 0), bevel=.03)
            for q in (1, -1): b.prism([(0, 0), (.46, 0), (.12, 1.95), (0, 1.95)], .14, CONC_L, (q * 1.08, .26, 0), (0, -PI / 2, 0), bevel=.02)
        m.put(b, (math.sin(a) * ap, 0, math.cos(a) * ap), a); p = a + PI / 8; bx(m, .34, 2.05, .34, CONC_L, (math.sin(p) * 3.88, 1.22, math.cos(p) * 3.88), (0, p, 0), b=.04)
    # Folded concrete roof, like a paper star
    n = 32; ring = lambda r0, y0, r1, y1: [(math.sin(i / n * 2 * PI) * (r0 if i % 2 == 0 else r1), y0 if i % 2 == 0 else y1, math.cos(i / n * 2 * PI) * (r0 if i % 2 == 0 else r1)) for i in range(n)]
    v = ring(1.6, 2.72, 1.6, 2.62) + ring(4.29, 2.46, 4.16, 2.16) + ring(4.29, 2.62, 4.16, 2.32) + ring(1.6, 3.12, 1.6, 2.98)
    m.raw(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(3) for i in range(n)], [CONC] * n + [STEEL_D] * n + [CONC_L] * n, 12)
    # Shaft: flared foot, a slow taper, thin shutter rings, little lit portholes
    m.lathe([(2.1, 2.8), (1.78, 3.3), (1.58, 4.1), (1.46, 5.4), (1.12, 11), (.9, 15.1)], CONC, seg=24); rad = lambda y: np.interp(y, [3.3, 4.1, 5.4, 11, 15.1], [1.78, 1.58, 1.46, 1.12, .9])
    for i in range(9): y = 3.95 + i * 1.32; k = rad(y); m.lathe([(k - .02, y - .06), (k + .035, y - .035), (k + .035, y + .035), (k - .02, y + .06)], CONC_D, seg=24)
    for i in range(16): y = 4.6 + i * .66; a = i * .9; k = rad(y); m.put(M().box(.2, .3, .1, CONC_L, bevel=.02, seg=1).box(.12, .2, .12, LIT if i % 3 else PANE, bevel=0), (math.sin(a) * (k + .0), y, math.cos(a) * (k + .0)), a)
    m.lathe([(.9, 15.0), (1.0, 15.4), (1.35, 15.9), (1.85, 16.4), (1.95, 16.55), (0, 16.6)], [CONC_L, CONC_D, CONC, STEEL_D, STEEL_D], seg=24)
    for i in range(12): a = i / 12 * 2 * PI; m.prism([(.88, 14.85), (.97, 14.9), (1.12, 15.35), (1.92, 16.28), (1.86, 16.42), (1.3, 15.8), (.9, 15.4)], .08, CONC_L, r=(0, a - PI / 2, 0))
    # The ball: every facet its own silver, with one bright diagonal of sunlight across it
    S, cy, ns, nr = 2.75, 18.6, 28, 18; v, f, col = [], [], []
    for j in range(nr + 1):
        for i in range(ns): t, a = PI * j / nr, (i + .5 * (j % 2)) / ns * 2 * PI; v.append((math.sin(t) * math.sin(a) * S, cy - math.cos(t) * S, math.sin(t) * math.cos(a) * S))
    SILVER = [0xd5dce2, 0xc6cfd7, 0xe2e8ec, 0xb9c4ce]
    for j in range(nr):
        for i in range(ns):
            l = (i + 1) % ns; a, b, c, d = j * ns + i, j * ns + l, (j + 1) * ns + l, (j + 1) * ns + i; fs = [(a, b, d), (b, c, d)] if j % 2 == 0 else [(a, b, c), (a, c, d)]
            for q in fs:
                if j == 0 and q in ((a, b, d), (a, b, c)) or j == nr - 1 and q in ((b, c, d), (a, c, d)): continue
                p = np.mean([v[k] for k in q], 0) / S; u = p[0] * .8 + (p[1] - cy / S) * .62 - .02; f.append(q); col.append(0xf6f4ea if p[2] > .1 and (abs(u) < .085 or abs(u - .25) < .03) else SILVER[g.randrange(4)] if p[1] > cy / S - .75 else [0xa9b5c0, 0xb9c4ce][g.randrange(2)])
    m.raw(v, f, col, 0)
    m.lathe([(2.74, 17.72), (2.86, 17.78), (2.9, 17.86), (2.79, 17.86), (2.79, 18.32), (2.92, 18.32), (2.9, 18.42), (2.74, 18.48)], [STEEL_D, STEEL_D, STEEL_D, 0x3f5b72, BVG, BVG, STEEL], seg=36)
    for i in range(30): a = i / 30 * 2 * PI; m.box(.42, .36, .1, [LIT, PANE, LIT][i % 3], (math.sin(a) * 2.79, 18.09, math.cos(a) * 2.79), (0, a, 0), bevel=0)
    m.lathe([(2.74, 18.9), (2.79, 18.93), (2.79, 19.0), (2.72, 19.03)], STEEL_D, seg=36)
    # Antenna
    m.lathe([(1.0, 21.1), (.98, 21.32), (.62, 21.5), (.6, 21.7), (.46, 21.8)], [STEEL_D, STEEL, CONC, STEEL_D], seg=16).torus(.8, .03, STEEL, (0, 21.62, 0), seg=16, sides=4)
    for i in range(8): a = i / 8 * 2 * PI; m.cyl(.018, .018, .26, STEEL, (math.sin(a) * .8, 21.5, math.cos(a) * .8), seg=4, bevel=0, cap=False)
    r0, y = .42, 21.75
    for i in range(7):
        h = 1.3 - i * .03; r1 = r0 - .048; c = RED if i % 2 == 0 else WHITE; m.lathe([(r0, y), (r1, y + h), (r1 - .03, y + h)], c, seg=12).lathe([(r1, y + h - .06), (r1 + .07, y + h - .04), (r1 + .07, y + h + .03), (r1 - .04, y + h + .05)], STEEL_D, seg=12)
        if i < 5:
            for k in range(4): a = k * PI / 2 + i * PI / 4; m.box(.05, .5, .05, STEEL, (math.sin(a) * (r0 + .1), y + .62, math.cos(a) * (r0 + .1)), (0, a, 0), bevel=0).box(.04, .04, .16, STEEL_D, (math.sin(a) * r0, y + .62, math.cos(a) * r0), (0, a, 0), bevel=0)
        r0, y = r1 - .003, y + h
    return m.cyl(.03, .07, 30.1 - y + .1, STEEL, (0, (y + 30.1) / 2, 0), seg=6, bevel=0).ball(.2, 0xff5a4a, (0, 30.1, 0), seg=10)


# ================================================================ World Clock
def weltzeituhr():
    m = M(); T, TD = 0x3b8f94, 0x2b6d74
    for r, y, h, c in ((1.46, .07, .14, GRAN), (1.18, .2, .14, GRAN_L), (.92, .34, .16, GRAN)): m.cyl(r - .02, r, h, c, (0, y, 0), seg=24, bevel=.025)
    m.lathe([(.72, .4), (.66, .5), (.5, .58), (.46, .62)], [GRAN_L, GRAN, STEEL_D], seg=24); flute(m, [(.44, .6), (.36, 1.1), (.34, 2.2), (.46, 2.5)], 0x5c7378, n=12, dep=.1)
    for y in (.68, 2.18): m.torus(.4 if y > 1 else .47, .035, GOLD, (0, y, 0), seg=20, sides=6)
    m.lathe([(.4, 2.44), (.7, 2.56), (1.3, 2.72), (1.46, 2.78), (1.48, 2.88), (1.4, 2.9)], [TD, TD, STEEL_D, GOLD, GOLD], seg=24, smooth=25)
    # Drum of 24 enamel panels: hours in gold on top, places of the world beneath
    rot12 = (0, PI / 24, 0); m.lathe([(1.4, 2.88), (1.4, 3.12), (1.34, 3.14), (1.34, 3.56), (1.4, 3.58), (1.4, 3.84)], [T, T, 0x1f4c55, T, T], r=rot12, seg=24, smooth=10); ap = math.cos(PI / 24)
    for i in range(24):
        a = i / 24 * 2 * PI; s, c = math.sin(a), math.cos(a); e = a + PI / 24; [m.box(.04, t, .07, GOLD, (math.sin(e) * 1.395, y, math.cos(e) * 1.395), (0, e, 0), bevel=0) for y, t in ((3.0, .25), (3.71, .27))]
        m.box(.3, .17, .04, [LIT, GOLD, 0xf4c645][i % 3], (s * 1.4 * ap, 3.71, c * 1.4 * ap), (0, a, 0), bevel=0); flat(m, circle(.035, 7), INK, (s * (1.4 * ap + .026), 3.71, c * (1.4 * ap + .026)), (0, a, 0)); m.box(.27, .09, .03, [WHITE, 0x8fd0cc][i % 2], (s * 1.4 * ap, 3.0, c * 1.4 * ap), (0, a, 0), bevel=0)
    for i, t in enumerate(('BERLIN', 'LONDON', 'MADRID', 'WARSZAWA', 'ROMA', 'TOKYO', 'PARIS', 'LIMA')):
        q = M(); word(q, t, .125, 0xffe9ad, (0, 0, .0), depth=.03, thin=True); wrap(m, q, 1.345, i * PI / 4, 3.35)
        d = M().star(.07, .025, GOLD); wrap(m, d, 1.345, i * PI / 4 + PI / 8, 3.35)
    m.lathe([(1.4, 3.84), (1.5, 3.86), (1.52, 3.95), (1.42, 4.02), (.9, 4.12), (.3, 4.2), (.2, 4.32), (.12, 4.4), (0, 4.4)], [GOLD, GOLD, STEEL_D, T, TD, TD, GOLD, GOLD], seg=24, smooth=25)
    for i in range(12): a = i / 12 * 2 * PI; m.box(.035, .035, .62, GOLD, (math.sin(a) * 1.13, 4.09, math.cos(a) * 1.13), (.19, a, 0), bevel=0)
    # Sun, planets and their paths
    m.cyl(.045, .07, .75, STEEL_D, (0, 4.6, 0), seg=8, bevel=0); C0 = np.array([0, 4.95, 0]); m.ball(.23, 0xf4c645, C0, seg=14)
    for i in range(10): a = i / 10 * 2 * PI; m.put(M().cyl(0, .05, .14, GOLD, (0, .29, 0), seg=5, bevel=0), C0, r=(.45, .2, a))
    for R, r, c, ps in ((1.08, (.42, .2, .3), GOLD, ((.5, .1, BLUE), (3.4, .075, RED))), (.8, (-.45, .8, .12), STEEL, ((1.6, .085, ORANGE), (4.6, .06, TEAL))), (.53, (.2, 0, -.55), GOLD, ((2.6, .055, PINK),))):
        m.torus(R, .026, c, C0, r, seg=32, sides=5); Q = rot(*r)
        for a, k, pc in ps:
            p = Q @ np.array([math.cos(a) * R, 0, math.sin(a) * R]) + C0; m.ball(k, pc, p, seg=9)
            if pc == ORANGE: m.torus(k * 1.65, .013, WHITE, p, (.5, 0, .4), seg=14, sides=4)
    return m


# ================================================================ Buddy Bear
def berliner_baer(META):
    m = M(); y0 = .58
    for a, h, y, c in ((1.5, .2, .1, GRAN_D), (1.4, .22, .3, GRAN), (1.46, .07, .43, GRAN_L), (1.3, .12, .52, GRAN_L)): bx(m, a, h, a, c, (0, y, 0), b=.03)
    bx(m, .78, .19, .04, GOLD, (0, .3, .7), b=.015); word(m, 'BERLIN', .11, 0x6b4a24, (0, .3, .722), depth=.015, thin=True)
    for i in range(3): m.star(.045, .02, [RED, TEAL, BLUE][i], (-.54 + 1.08 * (i == 2), .3, .705)) if i != 1 else None
    BODY, L, R, BL, BR = 0xf7ecd2, TEAL, BVG, RED, BLUE; parts = []
    for q in (1, -1):
        parts += [('tube', [(q * .24, y0 + .72, 0), (q * .29, y0 + .36, .0), (q * .31, y0 + .14, .03)], [.27, .235, .21]), ('ball', .2, (q * .32, y0 + .115, .15), (1.05, .62, 1.4)),
                  ('tube', [(q * .34, y0 + 1.24, 0), (q * .6, y0 + 1.36, .04), (q * .75, y0 + 1.66, .09)], [.19, .165, .14]), ('ball', .16, (q * .775, y0 + 1.76, .11), (1, 1.05, .85)),
                  ('ball', .135, (q * .3, y0 + 1.98, -.02), (1, 1, .62)), ('ball', .15, (q * .2, y0 + 1.6, .22), (1, .85, .9))]
    parts += [('ball', .5, (0, y0 + .86, 0), (.98, 1.05, .86)), ('ball', .42, (0, y0 + .78, .13), (1, 1, .9)), ('ball', .4, (0, y0 + 1.2, .0), (1, .95, .85)), ('ball', .385, (0, y0 + 1.68, .02), (1.06, .96, .96)), ('ball', .2, (0, y0 + 1.585, .33), (1.12, .82, .95)), ('ball', .1, (0, y0 + .72, -.44))]
    def clay(ps, c, keep=.3): q = M().clay(ps, c, voxel=.034, smooth_iter=5, keep=keep); skin.append(q); m.put(q)
    skin = []; clay(parts, BODY)
    for q in (1, -1):  # boots, sleeves, ears, all a little fatter than what is under them
        clay([('tube', [(q * .298, y0 + .33, .003), (q * .304, y0 + .22, .015), (q * .31, y0 + .14, .03)], [.24, .238, .228]), ('ball', .215, (q * .32, y0 + .125, .15), (1.05, .62, 1.38))], BL if q < 0 else BR)
        clay([('tube', [(q * .53, y0 + 1.325, .035), (q * .62, y0 + 1.385, .05), (q * .75, y0 + 1.66, .09)], [.18, .18, .157]), ('ball', .176, (q * .775, y0 + 1.76, .11), (1, 1.05, .85))], L if q < 0 else R)
        skin.append(M().ball(.14, BL if q < 0 else BR, (q * .3, y0 + 1.99, -.02), (1, 1, .64), seg=14)); m.put(skin[-1])
    skin.append(M().ball(.203, 0xf3cf9a, (0, y0 + 1.585, .335), (1.14, .84, .94), seg=16)); m.put(skin[-1]); P = np.concatenate([p for q in skin for p in q.p])
    top = P[(np.abs(P[:, 0]) < .1) & (np.abs(P[:, 2]) < .2)][:, 1].max()
    def surface(on, side=1):
        """Depth of the skin at (x, y), seen from the front (or the back), by shooting at its triangles."""
        T = np.concatenate([p for q in on for p in q.p]).reshape(-1, 3, 3); T = T[np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])[:, 2] * side > 0]; A, B, C_ = T[:, 0], T[:, 1], T[:, 2]; mid = T.mean(1)
        D = (B[:, 1] - C_[:, 1]) * (A[:, 0] - C_[:, 0]) + (C_[:, 0] - B[:, 0]) * (A[:, 1] - C_[:, 1]); D[np.abs(D) < 1e-12] = 1e-12
        def z(x, y):
            u = ((B[:, 1] - C_[:, 1]) * (x - C_[:, 0]) + (C_[:, 0] - B[:, 0]) * (y - C_[:, 1])) / D; v = ((C_[:, 1] - A[:, 1]) * (x - C_[:, 0]) + (A[:, 0] - C_[:, 0]) * (y - C_[:, 1])) / D; k = (u > -1e-4) & (v > -1e-4) & (u + v < 1.0001)
            return side * (side * (u * A[:, 2] + v * B[:, 2] + (1 - u - v) * C_[:, 2]))[k].max() if k.any() else mid[np.argmin(np.hypot(mid[:, 0] - x, mid[:, 1] - y)), 2]
        return z
    zs = surface(skin)
    def lay(pts, c, k=5, lift=.012, side=1, soft=70, on=0):
        """Paint a shape (outline, star-shaped round its middle) onto the bear, following his curves. on: which piece of skin."""
        z = surface([skin[on]], side); o = np.mean(pts, 0); v = []
        for j in range(k + 1):
            for x, y in pts:
                p = o + (np.array([x, y]) - o) * (j / k); v.append((p[0], p[1], z(*p) + side * lift))
        n = len(pts); area = sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(pts, list(pts[1:]) + [pts[0]])); f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)[::(-1 if (area > 0) == (side > 0) else 1)] for j in range(k) for i in range(n)]
        m.raw(v, f, c, soft)
    heart = [(math.sin(t) ** 3, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in np.linspace(0, 2 * PI, 26)[:-1]]; blob = lambda x, y, r, n=11: move(circle(r, n), x, y)
    star = lambda x, y, r: [(x + math.sin(i * PI / 5) * r * (1 if i % 2 == 0 else .5), y + math.cos(i * PI / 5) * r * (1 if i % 2 == 0 else .5)) for i in range(10)]
    lay(move(heart, 0, y0 + .88, .315), WHITE, 6, .010); lay(move(heart, 0, y0 + .88, .265), RED, 6, .02); lay(move(heart, -.09, y0 + .97, .06), 0xf2aac2, 2, .03)
    for x, y, r, c, k in ((-.33, 1.2, .07, BVG, 's'), (.32, 1.22, .06, PINK, 'o'), (.3, .52, .07, TEAL, 's'), (-.31, .5, .06, ORANGE, 'o'), (0, 1.26, .055, BLUE, 'o'), (-.16, 1.31, .035, RED, 'o'), (.16, 1.31, .035, TEAL, 'o'), (-.38, .92, .04, BLUE, 'o'), (.385, .9, .04, 0x8562a5, 'o')): lay(star(x, y0 + y, r) if k == 's' else blob(x, y0 + y, r), c, 2, .012)
    for x, y, r, c in ((0, 1.02, .2, BVG), (-.25, .62, .09, TEAL), (.25, .62, .09, PINK), (.02, 1.02, .1, ORANGE)): lay(star(x, y0 + y, r) if c != ORANGE else blob(x, y0 + y, r), c, 3, .03 if c == ORANGE else .012, side=-1)
    for q in (1, -1):  # cuffs, soles of the paws, inner ears, face
        c = BVG if q < 0 else RED; m.torus(.236, .034, c, (q * .3, y0 + .31, .0), (0, 0, q * .12), seg=18, sides=6).torus(.182, .03, PINK if q < 0 else BLUE, (q * .525, y0 + 1.315, .035), (0, 0, -q * 1.12), seg=16, sides=6)
        e = 0 if q > 0 else 3; lay(blob(q * .78, y0 + 1.755, .075), 0xf3cf9a, 2, on=2 + e); lay(blob(q * .305, y0 + 1.995, .078), 0xf2aac2, 2, on=3 + e); [lay(blob(q * .78 + dx, y0 + 1.86 - abs(dx) * .35, .026, 7), 0xf3cf9a, 1, on=2 + e) for dx in (-.07, 0, .07)]
        for i in range(3): m.ball(.03, WHITE, (q * .32 + (i - 1) * .1, y0 + .09, .425 - abs(i - 1) * .025), (1, .8, .6), seg=5)
        z = zs(q * .155, y0 + 1.76) - .012; m.ball(.058, INK, (q * .155, y0 + 1.76, z), (.9, 1.15, .6), seg=10).ball(.019, WHITE, (q * .155 + .018, y0 + 1.785, z + .033), seg=6); lay(blob(q * .285, y0 + 1.6, .055), 0xf2aac2, 2)
        brow = [(q * x, y0 + y) for x, y in ((.105, 1.897), (.165, 1.906), (.225, 1.868))]; m.tube([(x, y, zs(x, y) + .008) for x, y in brow], .014, 0x85593a, sides=5, steps=2)
    m.ball(.078, INK, (0, y0 + 1.665, zs(0, y0 + 1.65) + .02), (1.2, .85, .8), seg=12).ball(.02, WHITE, (.025, y0 + 1.695, zs(0, y0 + 1.65) + .075), seg=6)
    m.tube([(x, y0 + y, zs(x, y0 + y) + .006) for x, y in ((-.125, 1.545), (-.07, 1.505), (0, 1.49), (.07, 1.505), (.125, 1.545))], .015, 0x7a3b3b, sides=5, steps=2).tube([(0, y0 + 1.6, zs(0, y0 + 1.6) + .004), (0, y0 + 1.5, zs(0, y0 + 1.5) + .004)], .012, 0x7a3b3b, sides=4, curve=False)
    META['berliner_baer'] = dict(head=[0, round(float(top), 2), 0.02])
    return m


# ================================================================ street and underground
def ampel_post():
    m = M(); D, D2 = 0x45424c, 0x59565f
    m.cyl(.28, .29, .07, GRAN_D, (0, .035, 0), seg=16, bevel=.015); flute(m, [(.25, .07), (.24, .16), (.17, .3), (.15, .52)], D2, n=10, dep=.12); m.torus(.165, .028, D2, (0, .54, 0), seg=16, sides=6)
    m.cyl(.115, .125, 1.7, D, (0, 1.38, 0), seg=14, bevel=0).torus(.125, .024, D2, (0, 2.22, 0), seg=16, sides=6).cyl(.09, .1, 1.4, D, (0, 2.9, 0), seg=14, bevel=0)
    # Lamp housing. The game's little man is drawn live at z = 0.39, 0.76 wide and 1.18 high.
    bx(m, .92, 1.42, .46, INK, (0, 3.25, .14), b=.05); quad(m, .84, 1.26, 0x26242c, (0, 3.25, .378))
    m.prism(rr(.94, 1.4, .07, 0, 3.25), .09, D, (0, 0, .4), bevel=.018, holes=[rr(.79, 1.21, .015, 0, 3.25, 1)])
    for q in (1, -1): m.prism([(.36, 3.0), (.36, 3.92), (.5, 3.92)], .03, D, (q * .445, 0, 0), (0, -PI / 2, 0)); [m.ball(.017, STEEL, (q * .432, y, .445), (1, 1, .5), seg=5) for y in (2.62, 3.88)]
    m.prism([(-.5, 3.93), (.5, 3.93), (.5, 3.98), (.34, 4.03), (-.34, 4.03), (-.5, 3.98)], 1.02, D2, (0, 0, 0), (0, -PI / 2, 0)).ball(.05, D2, (0, 4.05, 0), seg=8)  # rain hood
    bx(m, .56, .8, .3, D2, (0, 3.3, -.22), b=.035); [m.box(.36, .025, .03, INK, (0, 3.1 + i * .08, -.375), (.4, 0, 0), bevel=0) for i in range(5)]; m.ball(.025, 'gold', (.2, 3.55, -.375), seg=6)
    for y in (2.68, 3.1): m.box(.26, .06, .1, D2, (0, y, -.09), bevel=0)
    # Push button, at a child's height
    Y = 0xf2c12e; [m.torus(.128, .016, STEEL_D, (0, y, 0), seg=14, sides=5) for y in (.95, 1.3)]; bx(m, .34, .5, .22, Y, (0, 1.12, .19), b=.045); m.prism(rr(.3, .46, .05, 0, 1.12, 2), .02, dark(Y, .88), (0, 0, .302), holes=[rr(.26, .42, .04, 0, 1.12, 2)])
    m.lathe([(.1, 0), (.1, .03), (.082, .045), (.078, .02), (0, .02)], [STEEL, STEEL, STEEL_D, INK], (0, 1.06, .3), X90, seg=18).lathe([(.068, .0), (.068, .055), (.05, .075), (0, .08)], [RED, RED, 0xe8665a], (0, 1.06, .31), X90, seg=16)
    for i in range(3): m.box(.13, .012, .012, 0x8a6a1c, (0, 1.2 + i * .026, .305), bevel=0)
    m.torus(.128, .011, 0xfff0b8, (0, 1.06, .31), X90, seg=18, sides=4); m.prism([(-.17, 0), (.17, 0), (.17, .06), (.1, .1), (-.1, .1), (-.17, .06)], .26, D2, (0, 1.36, .19), bevel=.012)
    return m.prism([(-.09, -.014), (.02, -.014), (.02, -.036), (.09, 0), (.02, .036), (.02, .014), (-.09, .014)], .02, WHITE, (0, 1.408, .322))

def ubahn_sign():
    m = M(); D, B2 = 0x45424c, 0x1f4a8c
    m.cyl(.26, .28, .08, GRAN_D, (0, .04, 0), seg=16, bevel=.02); flute(m, [(.23, .08), (.21, .2), (.13, .34), (.12, .5)], D, n=10, dep=.13); flute(m, [(.085, .5), (.08, 2.72)], D, n=8, dep=.12)
    for y, r in ((.52, .125), (1.5, .1), (2.4, .1)): m.torus(r, .024, GOLD if y == 1.5 else D, (0, y, 0), seg=14, sides=6)
    m.lathe([(.09, 2.68), (.16, 2.74), (.16, 2.8), (.24, 2.88), (.24, 2.93)], D, seg=14); bx(m, 1.05, 1.05, .28, UBLUE, (0, 3.45, 0), b=.06)
    for q in (1, -1):
        ry = 0 if q > 0 else PI; f = M().prism(rr(.99, .99, .09), .05, WHITE, bevel=.014, holes=[rr(.85, .85, .06)]); quad(f, .88, .88, 0x2c66ba, (0, 0, .008)); word(f, 'U', .6, WHITE, (0, -.02, .035), depth=.06); m.put(f, (0, 3.45, q * .15), ry)
        m.prism(rr(.86, .16, .05, 0, 0), .02, B2, (q * .532, 3.45, 0), (0, q * PI / 2, PI / 2))
        for x in (-.44, .44): m.ball(.018, STEEL, (x, 2.985, q * .135), seg=5)
        scroll(m, [(q * .09, 2.55, 0), (q * .3, 2.6, 0), (q * .34, 2.78, 0), (q * .22, 2.78, 0), (q * .24, 2.68, 0)], .02, D)
    bx(m, 1.12, .07, .36, B2, (0, 4.0, 0), b=.02); m.lathe([(.12, 4.03), (.09, 4.07), (.045, 4.1), (.07, 4.15), (.045, 4.2), (0, 4.24)], [D, D, GOLD, GOLD, GOLD], seg=10)
    return m

def ubahn_entrance():
    m = M(); T, TD, TL = 0x2d7a78, 0x205958, 0x4b9c96; TILE = [0xefe2c6, 0xe2d2b0]
    # Kerb round three sides, open at the front. The stairs shrink and darken towards the back, so a hand's depth reads as a deep shaft.
    for q in (1, -1): bx(m, .5, .16, 6.2, GRAN, (q * 2.15, .08, 0), b=.03); bx(m, .2, .05, 5.7, GRAN_L, (q * 1.98, .17, .15), b=0)
    bx(m, 4.8, .16, .55, GRAN, (0, .08, -2.82), b=.03); quad(m, 3.9, 5.7, 0x3a4654, (0, .012, .2), (-PI / 2, 0, 0)); z, k = 3.05, 0
    for i in range(14):
        t = i / 13; d = .53 - .27 * t; y = .15 - .009 * i; w = 3.76 - .9 * t; c = mix(TILE[i % 2], 0x8f6b3c, t * .55); z -= d
        m.box(w, .1, d - .015, c, (0, y - .05, z + d / 2), bevel=0); m.box(w, .014, .05, BVG if i % 2 == 0 else TEAL, (0, y + .002, z + d - .04), bevel=0)
        for q in (1, -1): m.box(.06 + (3.8 - w) / 2, .12, d, mix(0x4b9c96, 0x24504f, t), (q * (w / 2 + (3.8 - w) / 4 + .02), .08, z + d / 2), bevel=0)
        if i % 2 == 0: [flat(m, circle(.05, 6), mix(WHITE, 0xc98f3a, t), (q * w * .3, y + .008, z + d * .45), (-PI / 2, 0, 0)) for q in (1, 0, -1)]
    # Tunnel mouth: lit, tiled and arched
    po = M(); po.prism([(-1.95, 0), (1.95, 0), (1.95, 1.5), (-1.95, 1.5)], .1, 0xe8dcc0, holes=[arch(2.5, 1.32, rise=.62, n=12)]); flat(po, arch(2.56, 1.35, rise=.64, n=12), LIT, (0, 0, -.03)); flat(po, move(arch(1.5, .92, rise=.4, n=8), 0, .02), 0xf5b65a, (0, 0, -.018)); flat(po, move(arch(.9, .6, rise=.26, n=8), 0, .03), 0x9a6638, (0, 0, -.006))
    po.prism(arch(2.76, 1.45, rise=.7, n=12), .16, T, holes=[move(arch(2.5, 1.32, rise=.62, n=12), 0, .0)], bevel=.02)
    for i in range(11): po.box(.3, .09, .02, [TL, WHITE][i % 2], (-1.65 + i * .33, 1.44, .06), bevel=0)
    m.put(po, (0, .1, -2.54))
    # Balustrade: posts, moulded rails and whiplash curls
    zs = [-2.7, -1.35, 0, 1.35, 2.7]; post = M(); bx(post, .24, .2, .24, TD, (0, .26, 0), b=.03); bx(post, .15, .86, .15, T, (0, .72, 0), b=.025); post.lathe([(.1, 1.12), (.14, 1.17), (.14, 1.21), (.08, 1.24)], TD, seg=10)
    knob = M().lathe([(.05, 1.22), (.09, 1.3), (.06, 1.38), (0, 1.42)], GOLD, seg=8); pan = M(); L = 1.2
    pan.box(L, .06, .07, TD, (0, .28, 0), bevel=0).tube([(-.6, 1.02, 0), (-.3, 1.13, 0), (0, 1.17, 0), (.3, 1.13, 0), (.6, 1.02, 0)], .038, T, sides=5, steps=2, caps=False)
    for q in (1, -1):
        scroll(pan, [(q * .56, .32, 0), (q * .5, .72, 0), (q * .24, .95, 0), (q * .08, .78, 0), (q * .2, .64, 0), (q * .28, .74, 0)], .021, T); scroll(pan, [(q * .05, .32, 0), (q * .1, .5, 0), (q * .3, .52, 0), (q * .36, .4, 0), (q * .25, .36, 0)], .018, TL)
    pan.tube([(0, .3, 0), (0, .66, 0)], .02, T, sides=5, curve=False, caps=False).ball(.055, GOLD, (0, .72, 0), (1, 1.5, .7), seg=5)
    for i in range(5): a = -1 + i * .5; gem(pan, .04, [PINK, BVG][i % 2], (math.sin(a) * .11, .77 + math.cos(a) * .09, 0), (1, 1, .7))
    for q in (1, -1):
        for i, zz in enumerate(zs): m.put(post, (q * 2.15, 0, zz)); m.put(knob, (q * 2.15, 0, zz)) if 0 < i < 4 else None
        for a, b in zip(zs, zs[1:]): m.put(pan, (q * 2.15, 0, (a + b) / 2), PI / 2)
        # Lamp bollards at the foot of the stairs
        x, zz = q * 2.15, 2.7; m.lathe([(.06, 1.22), (.045, 1.4), (.045, 1.85), (.1, 1.95), (.12, 2.0)], [TD, TD, TD, GOLD], (x, 0, zz), seg=10).ball(.19, LIT, (x, 2.17, zz), (1, 1.05, 1), seg=12).lathe([(.13, 2.32), (.1, 2.38), (.03, 2.42), (0, 2.48)], [TD, TD, GOLD], (x, 0, zz), seg=10)
        for s in (1, -1): scroll(m, [(x, 1.42, zz + s * .04), (x, 1.56, zz + s * .19), (x, 1.76, zz + s * .15), (x, 1.68, zz + s * .07)], .015, T)
    for x in (-.72, .72): m.put(pan, (x, 0, -2.9), 0, (1.12, 1, 1))
    # Vaulted glass hood over the back of the stairs
    N, zf, zb, y0, hw, ri = 10, -1.2, -3.02, 2.02, 2.24, .74; pt = lambda i, o=0: (-math.cos(i / N * PI) * (hw + o), y0 + math.sin(i / N * PI) * (ri + o))
    for q in (1, -1):
        for zz in (zf - .08, zb + .1): m.cyl(.06, .075, 1.95, TD, (q * 2.15, 1.1, zz), seg=8, bevel=0).lathe([(.06, 1.88), (.13, 1.98), (.13, 2.05)], TD, (q * 2.15, 0, zz), seg=8)
        bx(m, .16, .12, 1.95, T, (q * 2.17, 2.06, (zf + zb) / 2), b=.025); scroll(m, [(q * 2.1, 1.35, zf - .08), (q * 2.0, 1.72, zf - .08), (q * 1.66, 1.96, zf - .08), (q * 1.52, 1.82, zf - .08), (q * 1.66, 1.74, zf - .08)], .024, T)
    for i in range(N):
        a, b = pt(i), pt(i + 1); c = [0xa9d3dc, 0xbfe0e6][i % 2]; v = [(a[0], a[1], zf), (b[0], b[1], zf), (b[0], b[1], zb), (a[0], a[1], zb)]; v += [(x, y - .03, z) for x, y, z in v]; m.raw(v, [(0, 1, 2, 3), (7, 6, 5, 4)], c, 0)
        if 2 < i < 8: e = lambda u, s: (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + .014, zf + (zb - zf) * s); m.raw([e(.12, .62), e(.88, .3), e(.88, .42), e(.12, .74)], [(0, 1, 2, 3)], 0xe3f3f4, 0)
    for zz, k in ((zf, .055), (zf - .6, .032), (zf - 1.21, .032), (zb, .055)): m.tube([(*pt(i), zz) for i in range(N + 1)], k, T, sides=6, curve=False)
    for i in range(1, N): m.box(.035, .035, zf - zb, TD, (*pt(i, .012), (zf + zb) / 2), bevel=0)
    for q in (1, -1): scroll(m, [(q * .1, y0 + ri + .05, zf + .02), (q * .34, y0 + ri + .16, zf + .02), (q * .3, y0 + ri + .3, zf + .02), (q * .16, y0 + ri + .24, zf + .02)], .026, GOLD)
    m.ball(.075, GOLD, (0, y0 + ri + .12, zf + .02), (1, 1.4, 1), seg=8)
    m.prism(rr(2.5, .5, .12), .12, UBLUE, (0, 2.22, zf + .06), bevel=.025).prism(rr(2.4, .4, .09), .03, WHITE, (0, 2.22, zf + .125), holes=[rr(2.32, .32, .07)]); word(m, 'U-BAHN', .27, WHITE, (0, 2.205, zf + .14), depth=.035)
    for q in (1, -1): m.tube([(q * .95, 2.45, zf + .02), (q * .95, 2.62, zf + .01)], .02, TD, sides=5, curve=False, caps=False)
    return m

def poster(k):
    """Six posters: concert, zoo, ice cream, circus, cinema, flower market. Flat, about 0.6 x 0.86, facing +z."""
    m = M(); W, H = .6, .86; c = [0x8562a5, 0x86c06a, 0xf2aac2, RED, 0x34406b, BVG][k]; e = 5
    for i in range(e): bx(m, W / e, H, .012, WHITE, (-W / 2 + (i + .5) * W / e, 0, 0), b=0); quad(m, W / e + (.0 if 0 < i < e - 1 else -.03), H - .06, c, (-W / 2 + (i + .5) * W / e + (.015 if i == 0 else -.015 if i == e - 1 else 0), 0, .012))
    def bar(w, y, col, h=.03): [quad(m, w / 3, h, col, ((i - 1) * w / 3, y, .018)) for i in range(3)]
    z = .02; t = ['MUSIK', 'ZOO', 'EIS', 'ZIRKUS', 'KINO', 'BLUMEN'][k]; word(m, t, .1 if len(t) > 3 else .13, [BVG, WHITE, RED, BVG, 0xf4c645, RED][k], (0, .31, z), depth=.014, thin=True); bar(.4, -.33, [WHITE, WHITE, WHITE, WHITE, RED, GREEN][k]); bar(.26, -.38, [WHITE, WHITE, RED, BVG, WHITE, WHITE][k], .02)
    o = lambda r, x, y, col, n=12, d=z: flat(m, circle(r, n), col, (x, y, d))
    if k == 0:
        for x, y in ((-.12, -.12), (.1, -.06)): o(.06, x, y, BVG); quad(m, .022, .26, BVG, (x + .046, y + .13, z))
        flat(m, [(-.085, .13), (-.085, .08), (.157, .14), (.157, .2)], BVG, (0, 0, z)); o(.02, .2, -.2, PINK); o(.028, -.2, .16, TEAL)
    elif k == 1:  # elephant
        G = 0x8fa3b0; o(.13, .03, -.05, G); o(.085, -.12, .03, G); o(.06, -.075, .035, dark(G, .85), d=.024); o(.013, -.155, .06, INK, 6, .026); quad(m, .035, .19, G, (-.19, -.07, z), (0, 0, -.12)); [quad(m, .05, .13, G, (x, -.2, z)) for x in (-.04, .1)]; o(.05, .2, .17, BVG)
    elif k == 2:
        flat(m, [(-.1, .0), (0, -.27), (.1, .0)], 0xd99a4e, (0, 0, z)); o(.075, -.06, .04, WHITE); o(.075, .06, .04, 0x8a5a3c); o(.08, 0, .13, PINK, d=.024); o(.025, 0, .22, RED, 8, .028)
    elif k == 3:
        [flat(m, [(-.21 + i * .07, -.08), (-.14 + i * .07, -.08), (0, .2)], [WHITE, BVG][i % 2], (0, 0, z)) for i in range(6)]; [quad(m, .07, .16, [BVG, WHITE][i % 2], (-.175 + i * .07, -.16, z)) for i in range(6)]; flat(m, [(0, .2), (.09, .23), (0, .26)], TEAL, (0, 0, z)); flat(m, arch(.11, .15, n=6), INK, (0, -.24, .026))
    elif k == 4:
        o(.15, 0, .02, STEEL, 14); [o(.036, math.sin(a) * .085, .02 + math.cos(a) * .085, 0x34406b, 8, .024) for a in np.arange(5) * 2 * PI / 5]; o(.022, 0, .02, 0x34406b, 6, .024); [quad(m, .05, .035, WHITE, (-.2 + i * .08, -.21, z)) for i in range(6)]
    else:
        for x, y, col in ((-.13, .02, PINK), (.12, .05, RED), (0, .13, 0x8562a5)): quad(m, .018, y + .24, GREEN, (x, (y - .24) / 2, .018)); [o(.034, x + math.sin(a) * .045, y + math.cos(a) * .045, col, 7) for a in np.arange(5) * 2 * PI / 5]; o(.026, x, y, WHITE, 7, .026)
        flat(m, [(-.13, -.27), (.13, -.27), (.17, -.16), (-.17, -.16)], TEAL, (0, 0, .024))
    return m

def litfasssaeule():
    m = M().cyl(.62, .64, .12, GRAN_D, (0, .06, 0), seg=24, bevel=.025).cyl(.58, .6, .1, GRAN_L, (0, .16, 0), seg=24, bevel=.02); R = .5
    flute(m, [(.565, .2), (.555, .5)], COPPER_D, n=20, dep=.05); m.lathe([(.56, .5), (.59, .53), (.59, .57), (.53, .61), (R, .62), (R, 2.52)], [COPPER, COPPER, COPPER_D, COPPER_D, 0xe8dcc0], seg=24)
    ps = [poster(k) for k in range(6)]; r = random.Random(3)
    for row, y in enumerate((1.08, 2.0)):
        for i in range(5):
            q = M().put(ps[(i * 2 + row * 3 + (i > 2)) % 6], (0, 0, 0), r=(0, 0, r.uniform(-.045, .045))); wrap(m, q, R + .012 + .012 * (i % 2), i * 2 * PI / 5 + row * .62, y + r.uniform(-.03, .03))
    for i, (a, y, c) in enumerate(((.65, 1.52, TEAL), (2.0, 1.56, ORANGE), (3.3, 1.5, WHITE), (4.7, 1.55, PINK), (5.7, 1.5, BVG))):  # little notes stuck over the joins
        q = M(); [quad(q, .11, .17, c, ((j - .5) * .11, 0, 0)) for j in range(2)]; [quad(q, .15, .016, INK, (0, .04 - j * .035, .008)) for j in range(3)]; wrap(m, q, R + .05, a, y)
    m.lathe([(R, 2.48), (.54, 2.52), (.54, 2.56), (.6, 2.6), (.64, 2.68), (.64, 2.73), (.57, 2.77)], [COPPER_D, COPPER, COPPER_D, COPPER, COPPER_L, COPPER], seg=28)
    for i in range(20): a = i / 20 * 2 * PI; m.put(M().prism([(-.09, 0), (-.085, -.05), (0, -.11), (.085, -.05), (.09, 0)], .02, [COPPER_L, COPPER][i % 2]), (math.sin(a) * .625, 2.665, math.cos(a) * .625), a)
    flute(m, [(.56, 2.76), (.52, 2.88), (.4, 3.0), (.22, 3.08), (.1, 3.11)], COPPER, n=12, dep=.08, smooth=35)
    return m.lathe([(.11, 3.08), (.12, 3.13), (.05, 3.16), (.085, 3.22), (.05, 3.28), (0, 3.36)], [COPPER_D, COPPER_D, GOLD, GOLD, GOLD], seg=10)


# ================================================================ yellow city train
def bogie(m, z, hw, R):
    """Two wheels, their frame, springs and brakes. hw: where the outside of the wheels is."""
    D = 0x4a4852; m.cyl(.05, .05, hw * 1.8, STEEL_D, (0, R, z), (0, 0, PI / 2), seg=8, bevel=0)
    for q in (1, -1):
        m.lathe([(R, -.17), (R, -.13), (R * .9, -.115), (R * .88, -.02), (R * .8, 0), (R * .72, -.03), (R * .36, -.03), (R * .3, .015), (0, .02)], [STEEL, STEEL, STEEL_D, STEEL, D, D, STEEL_D, 'gold'], (q * hw, R, z), (0, 0, -q * PI / 2), seg=18)
        for i in range(4): a = i * PI / 2 + .4; m.ball(.022, INK, (q * (hw - .025), R + math.sin(a) * R * .54, z + math.cos(a) * R * .54), seg=4)
        x = q * (hw - .07); bx(m, .1, .12, 1.0, D, (x - q * .16, R + .06, z), b=.02)
        for s in (1, -1):
            for i in range(3): m.torus(.055, .015, STEEL, (x - q * .02, R + .1 + i * .035, z + s * .36), seg=8, sides=4)
            bx(m, .09, .17, .08, RED, (x - q * .02, R, z + s * (R + .045)), b=.015)

def coupler(m, z, s, y=.42):
    m.cyl(.05, .05, .16, STEEL_D, (0, y, z - s * .1), X90, seg=8, bevel=0); bx(m, .26, .16, .07, 0x4a4852, (0, y, z - s * .035), b=.02)
    for q in (1, -1): m.cyl(.035, .035, .1, STEEL_D, (q * .62, y, z - s * .1), X90, seg=8, bevel=0).lathe([(.1, 0), (.1, .025), (.07, .045), (0, .05)], STEEL, (q * .62, y, z - s * .05), (s * PI / 2, 0, 0), seg=12)

def bench(m, w, at, back=True):
    """Dark blue cushions sprinkled like the real ones; faces +z."""
    x, y, z = at; r = random.Random(int(abs(z) * 100)); B = 0x2f5d8c
    bx(m, w, .1, .46, 0x24486e, (x, y - .1, z), b=.02); bx(m, w - .02, .1, .48, B, (x, y - .03, z), b=.035)
    if back: bx(m, w - .02, .26, .09, B, (x, y + .1, z - .25), (-.12, 0, 0), b=.03)
    for i in range(int(w * 11)): c = [RED, TEAL, WHITE, BVG][i % 4]; quad(m, .06, .028, c, (x + r.uniform(-.45, .45) * w, y + .024, z + r.uniform(-.16, .19)), (-PI / 2, 0, r.uniform(0, 3)))
    for q in (1, -1): bx(m, .06, y - .6, .3, STEEL_D, (x + q * (w / 2 - .12), (y + .45) / 2, z), b=0)

def ubahn_front():
    """Open windows all round, so the driver inside can be seen."""
    m = M(); D = INK; Y, YD = BVG, dark(BVG, .88)
    bx(m, 1.96, .2, 4.3, D, (0, .5, 0), b=.03)
    for z in (-1.4, 1.4): bogie(m, z, 1.02, .28)
    for s in (1, -1): coupler(m, s * 2.31, s)
    for x, z, w in ((-.5, 0, .5), (.45, .1, .6)): bx(m, .5, .2, w, 0x59565f, (x, .34, z), b=.03)
    m.box(1.9, .05, 4.2, 0x8d8a94, (0, .63, 0), bevel=0)
    # Sides: one outline each, with the windows really cut out
    side = [(-2.2, .58), (2.14, .58), (2.21, .66), (2.21, 1.3), (2.0, 2.34), (1.92, 2.46), (-2.12, 2.46), (-2.2, 2.38)]; wins = [(-1.55, .78), (-.62, .78)]; cab = [(1.02, 1.4), (1.94, 1.4), (1.8, 2.08), (1.02, 2.08)]; holes = [rr(w, .72, .1, z, 1.76) for z, w in wins] + [rr(.24, .8, .07, z, 1.72, 2) for z in (.18, .5)] + [cab]
    for q in (1, -1):
        r = (0, -PI / 2, 0); at = (q * 1.0, 0, 0); m.prism(side, .1, Y, at, r, holes=holes, bevel=.012)
        for h in holes[:-1]: c = np.mean(h, 0); m.prism([tuple(c + (np.array(p) - c) * np.array([1.1, 1.07])) for p in h], .03, D, (q * 1.052, 0, 0), r, holes=[h])
        c = np.mean(cab, 0); m.prism([tuple(c + (np.array(p) - c) * 1.1) for p in cab], .03, D, (q * 1.052, 0, 0), r, holes=[cab])
        out = (0, q * PI / 2, 0); X = q * 1.058
        for z, w in wins + [(1.42, .6)]: flat(m, [(-w * .4, -.3), (-w * .28, -.3), (-w * .02, .3), (-w * .14, .3)], 0xcfe6ea, (q * 1.0, 1.76, z), out)  # a glint where the glass would be
        for y, h, col in ((.72, .16, D), (.84, .035, WHITE), (2.36, .05, YD)): m.box(.02, h, 4.12 if y < 2 else 3.95, col, (q * 1.055, y, -.02 if y < 2 else -.1), bevel=0)
        for z, w in ((-.02, .02), (.34, .025), (.7, .02)): m.box(.015, 1.42, w, 0x9c7a1c, (X, 1.5, z), bevel=0)
        for z in (.27, .41): m.box(.03, .2, .025, STEEL, (X + q * .01, 1.2, z), bevel=0)
        m.box(.04, .04, .9, STEEL_D, (X, .6, .34), bevel=0); m.ball(.03, 0x6fe08a, (X, 2.22, .34), (.5, 1, 1), seg=6)
        word(m, 'BERLIN', .13, D, (X, 1.17, -1.08), out, .014, True); m.star(.08, .02, RED, (X, 1.17, 1.45), (0, PI / 2, 0))
        bx(m, .04, .2, .12, D, (q * 1.07, 1.62, 2.06), b=0)
    # Nose, sloping windscreen, destination board
    m.loft([(.58, 1.02, .16), (.68, 1.05, .2), (1.2, 1.05, .2), (1.33, 1.03, .16)], Y, (0, 0, 2.07), seg=20, curve=False, power=5, smooth=35); bx(m, 2.12, .16, .3, D, (0, .72, 2.12), b=.05); m.box(1.96, .035, .02, WHITE, (0, .85, 2.276), bevel=0)
    f = M(); f.prism([(-1.04, 0), (1.04, 0), (1.02, 1.0), (.94, 1.14), (-.94, 1.14), (-1.02, 1.0)], .1, Y, bevel=.02, holes=[rr(1.74, .68, .1, 0, .44)]).prism(rr(1.84, .78, .14, 0, .44), .04, D, (0, 0, .05), holes=[rr(1.7, .64, .1, 0, .44)])
    flat(f, [(-.62, .16), (-.5, .16), (-.24, .72), (-.36, .72)], 0xcfe6ea, (0, 0, .02)); flat(f, [(-.42, .16), (-.38, .16), (-.12, .72), (-.16, .72)], 0xcfe6ea, (0, 0, .02))
    f.prism(rr(1.34, .25, .05, 0, .955), .08, D, (0, 0, .05), bevel=.012); quad(f, 1.22, .17, 0x4a3a1e, (0, .955, .094)); word(f, 'ALEXANDERPLATZ', .095, LIT, (0, .95, .1), depth=.012, thin=True)
    for q in (1, -1): f.tube([(q * .12, .1, .085), (q * .2, .2, .1), (q * .64, .42, .095)], .013, D, sides=5, curve=False).box(.5, .022, .03, D, (q * .5, .35, .09), (0, 0, q * .46), bevel=0).cyl(.03, .03, .04, STEEL_D, (q * .12, .1, .08), X90, seg=7, bevel=0)
    m.put(f, (0, 1.3, 2.17), r=(-.197, 0, 0))
    for q in (1, -1):
        bx(m, .5, .2, .05, D, (q * .7, 1.05, 2.255), b=.02)
        for x in (.8, .62): m.lathe([(.085, 0), (.085, .03), (.065, .035), (0, .05)], [STEEL, STEEL, 0xfff0b8], (q * x, 1.05, 2.268), X90, seg=14)
        m.ball(.035, RED, (q * .49, 1.05, 2.28), (1, 1, .5), seg=7)
    m.star(.12, .025, WHITE, (0, 1.06, 2.268))
    # Back wall with its door
    bx(m, 1.92, .62, .1, Y, (0, .92, -2.14), b=0); bx(m, 1.92, .34, .1, Y, (0, 2.29, -2.14), b=0); [bx(m, .5, .95, .1, Y, (q * .72, 1.67, -2.14), b=0) for q in (1, -1)]; bx(m, .94, .06, .14, D, (0, 1.24, -2.15), b=0); m.ball(.05, RED, (-.8, .95, -2.2), (1, 1, .5), seg=7).ball(.05, RED, (.8, .95, -2.2), (1, 1, .5), seg=7)
    # Roof
    m.loft([(2.42, 1.06, 2.07), (2.49, 1.05, 2.06), (2.57, .92, 1.94), (2.6, .5, 1.7)], CONC, (0, 0, -.13), seg=32, curve=False, power=16, smooth=35)
    for z in (-1.25, .15): bx(m, .9, .1, .8, STEEL_D, (0, 2.63, z), b=.03); [m.box(.74, .02, .05, D, (0, 2.685, z - .24 + i * .12), bevel=0) for i in range(5)]
    # Inside: benches, poles, a lit ceiling, the driver's desk
    m.box(1.8, .03, 3.9, 0xefe2c6, (0, 2.4, -.12), bevel=0).box(.3, .03, 3.2, LIT, (0, 2.375, -.3), bevel=0); bench(m, 1.76, (0, 1.05, -1.72)); bench(m, 1.76, (0, 1.05, -.75))
    for q in (1, -1): m.cyl(.022, .022, 1.75, 'gold', (q * .72, 1.52, -.35), seg=6, bevel=0, cap=False)
    m.prism([(0, .62), (.42, .62), (.42, 1.3), (.3, 1.34), (0, 1.16)], 1.7, 0x4b5a6b, (0, 0, 1.6), (0, -PI / 2, 0)); [m.ball(.03, [RED, BVG, 0x6fe08a, WHITE][i], (-.5 + i * .33, 1.29, 1.72), seg=5) for i in range(4)]
    bx(m, .55, .5, .1, 0x2f5d8c, (0, 1.15, .22), b=.03)
    return m

def ubahn_car():
    m = M(); D = INK; Y = BVG
    bx(m, 1.86, .2, 3.7, D, (0, .42, 0), b=.03); bx(m, .6, .18, .9, 0x59565f, (0, .3, 0), b=.03)
    for z in (-1.2, 1.2): bogie(m, z, .98, .26)
    # Floor of ribbed rubber
    bx(m, 1.82, .08, 3.62, 0x6d6c70, (0, .535, 0), b=0); [quad(m, .05, 3.5, 0x858389, (-.78 + i * .13, .582, 0), (-PI / 2, 0, 0)) for i in range(13)]; [m.box(1.7, .012, .06, BVG, (0, .582, s * 1.7), bevel=0) for s in (1, -1)]
    for q in (1, -1):
        bx(m, .13, .68, 3.76, Y, (q * .95, .87, 0), b=.035); X = q * 1.018; out = (0, q * PI / 2, 0)
        for y, h, c in ((.62, .13, D), (.72, .03, WHITE), (1.1, .035, D)): m.box(.025, h, 3.72, c, (X, y, 0), bevel=0)
        for z in (-1.26, 0, 1.26): m.prism(rr(1.08, .25, .06, z, .91, 2), .02, dark(Y, .86), (X, 0, 0), (0, -PI / 2, 0), holes=[rr(1.02, .19, .045, z, .91, 2)])
        word(m, 'U-BAHN', .11, UBLUE, (q * 1.022, .905, 0), out, .014, True); [m.star(.065, .02, [RED, TEAL][i], (X + q * .004, .91, z), (0, PI / 2, 0)) for i, z in enumerate((-1.26, 1.26))]
        bx(m, .15, .05, 3.72, 0x59565f, (q * .95, 1.215, 0), b=.015)
        m.tube([(q * .95, 1.23, -1.55), (q * .95, 1.33, -1.42), (q * .95, 1.33, 1.42), (q * .95, 1.23, 1.55)], .024, 'gold', sides=6, curve=False); [m.cyl(.016, .016, .11, 'gold', (q * .95, 1.28, z), seg=5, bevel=0, cap=False) for z in (-.7, 0, .7)]
        for s in (1, -1): m.cyl(.026, .026, .95, 'gold', (q * .78, 1.04, s * 1.66), seg=8, bevel=0).ball(.045, 'gold', (q * .78, 1.54, s * 1.66), seg=8)
    for s in (1, -1):
        bx(m, 1.9, .64, .1, Y, (0, .89, s * 1.8), b=.03); bx(m, 1.92, .13, .12, D, (0, .62, s * 1.8), b=0); bx(m, 1.92, .05, .13, 0x59565f, (0, 1.215, s * 1.8), b=.015)
        [m.box(.95 - .06 * (i % 2), .52 - .06 * (i % 2), .03, [D, 0x59565f][i % 2], (0, .9, s * (1.86 + i * .022)), bevel=0) for i in range(4)]
        [m.ball(.045, RED if s < 0 else 0xfff0b8, (q * .76, .95, s * 1.86), (1, 1, .5), seg=7) for q in (1, -1)]; coupler(m, s * 1.95, s, .36)
    for z in (-.8, .8): bench(m, 1.6, (0, .72, z))
    return m


# ================================================================ houses
def sash(w, h, trim, lit, head, seed=0, door=False):
    """Window for a hole in the wall: its origin is the middle of the hole's bottom edge, on the face of the wall. The glass sits 0.14 back."""
    m = M(); z = -.14; r = random.Random(seed); fr = WHITE; f = .075
    quad(m, w + .04, h + .04, LIT if lit else PANE, (0, h / 2, z)); [sheen(m, w * .46, h * .55, (q * w * .25, h * .36, z + .015), lit) for q in (1, -1)]
    if r.random() < .75:  # curtains
        c = [0xf3dcc8, 0xe7eef0, 0xf5cfd6][r.randrange(3)]
        for q in (1, -1): flat(m, [(q * w * .5, h * .1), (q * w * .5, h), (q * w * .12, h), (q * w * .36, h * .5)], c, (0, 0, z + .022))
    for x, y, a, b in ((-w / 2 + f / 2, h / 2, f, h), (w / 2 - f / 2, h / 2, f, h), (0, h - f / 2, w, f), (0, f / 2, w, f if not door else f * 3), (0, h * .7, w, .06), (0, h * .35, .07, h * .7)): m.box(a, b, .07, fr, (x, y, z + .045), bevel=0)
    # Moulded surround
    for q in (1, -1): m.box(.13, h + .06, .1, trim, (q * (w / 2 + .055), h / 2, .03), bevel=0); stone(m, .07, h, .04, light(trim, .3), (q * (w / 2 + .06), h / 2, .1))
    m.box(w + .24, .15, .1, trim, (0, h + .06, .03), bevel=0)
    if not door: bx(m, w + .42, .09, .24, trim, (0, -.045, .08), b=.03); [m.prism([(0, 0), (.13, 0), (0, -.17)], .09, trim, (q * (w / 2 + .05), -.09, 0), (0, -PI / 2, 0)) for q in (1, -1)]
    y = h + .13; W = w + .44
    if head == 'tri': bx(m, W, .07, .2, trim, (0, y + .05, .06), b=.02); m.prism([(-W / 2, 0), (W / 2, 0), (0, .3)], .17, trim, (0, y + .08, .05), bevel=.0); flat(m, [(-W / 2 + .16, .04), (W / 2 - .16, .04), (0, .22)], dark(trim, .87), (0, y + .08, .142)); gem(m, .055, GOLD, (0, y + .17, .14), (1, 1, .6))
    elif head == 'round': bx(m, W, .07, .2, trim, (0, y + .05, .06), b=.02); m.prism(arch(W, .28, rise=.28, n=8), .17, trim, (0, y + .08, .05)); flat(m, arch(W - .3, .19, rise=.17, n=8), dark(trim, .87), (0, y + .09, .142)); gem(m, .07, trim, (0, y + .17, .14), (1.4, 1, .6))
    else: bx(m, W, .1, .22, trim, (0, y + .06, .06), b=.035); m.prism([(-.06, -.2), (.06, -.2), (.1, .1), (-.1, .1)], .17, light(trim, .1), (0, y, .05))
    return m

def balcony(w, trim, seed, d=.8):
    """Moulded slab on brackets, wrought-iron rail and a trough of flowers; origin on the wall at floor level."""
    m = M(); h = .72
    for a, y, t in ((0, -.05, .1), (.12, -.14, .08)): bx(m, w - a, t, d - a * .6, trim, (0, y, (d - a * .6) / 2 - .02), b=.025)
    for q in (1, -1): m.prism([(0, 0), (.55, 0), (.4, -.12), (.14, -.2), (0, -.42)], .13, trim, (q * (w / 2 - .28), -.17, 0), (0, -PI / 2, 0), bevel=.015)
    z = d - .07; n = int(w / .17)
    for i in range(n + 1): x = -w / 2 + .05 + i * (w - .1) / n; bar(m, .02, h, IRON, (x, h / 2, z)); m.torus(.05, .01, IRON, (x + (w - .1) / n / 2, h * .62, z), X90, seg=6, sides=3) if i < n and i % 2 == 0 else None
    for q in (1, -1):
        [m.box(.018, h, .018, IRON, (q * (w / 2 - .05), h / 2, z * k / 4), bevel=0) for k in range(1, 4)]; m.box(.04, .035, z, IRON, (q * (w / 2 - .05), h, z / 2), bevel=0).box(.025, .025, z, IRON, (q * (w / 2 - .05), .08, z / 2), bevel=0).ball(.045, 'gold', (q * (w / 2 - .05), h + .05, z), seg=6)
    m.box(w - .06, .035, .045, IRON, (0, h, z), bevel=0).box(w - .06, .025, .025, IRON, (0, .08, z), bevel=0).box(w - .06, .02, .02, IRON, (0, h * .84 - .02, z), bevel=0)
    return flowerbox(m, w * .74, (0, h - .1, z + .06), seed)

def shopfront(w, h, rise, frame, goods, seed):
    """Glazed shop window for an arched hole; the shelf of goods is lit from behind."""
    m = M(); r = random.Random(seed); z = -.24; flat(m, arch(w + .02, h + .02, rise, 8), LIT, (0, 0, z)); bx(m, w, .3, .2, frame, (0, .15, -.08), b=.02); [bx(m, w / 3 - .12, .17, .04, light(frame, .18), ((i - 1) * w / 3, .15, .03), b=.015) for i in range(3)]
    m.box(w, .04, .14, 'wood', (0, .32, -.17), bevel=0)
    for i in range(9):
        x = -w / 2 + .2 + i * (w - .4) / 8; c = goods[r.randrange(len(goods))]; q = r.uniform(.16, .34)
        if i % 3 == 0: m.cyl(.07, .1, q, c, (x, .34 + q / 2, -.17), seg=7, bevel=0).ball(.06, light(c, .3), (x, .36 + q, -.17), seg=5)
        elif i % 3 == 1: m.box(.17, q, .1, c, (x, .34 + q / 2, -.17), (0, r.uniform(-.3, .3), 0), bevel=0)
        else: m.ball(.095, c, (x, .43, -.17), seg=7)
    flat(m, [(-w * .4, .55), (-w * .28, .55), (-w * .04, h - .3), (-w * .16, h - .3)], SHEEN_LIT, (0, 0, -.1)); flat(m, [(-w * .22, .55), (-w * .18, .55), (w * .06, h - .3), (w * .02, h - .3)], SHEEN_LIT, (0, 0, -.1))
    m.prism(arch(w, h, rise, 8), .08, frame, (0, 0, -.05), holes=[move(arch(w - .16, h - .16, rise * .93, 8), 0, .08)])
    for x in (-w / 6, w / 6): m.box(.055, h - .16, .07, frame, (x, (h + .1) / 2, -.05), bevel=0)
    return m.box(w - .1, .055, .07, frame, (0, h - rise - .12, -.05), bevel=0)

def entrance(w, h, c, trim):
    """Arched double door with a fanlight, 0.24 deep in the wall."""
    m = M(); z = -.2; H = h - w / 2; flat(m, move(arch(w, w / 2, n=10), 0, H), LIT, (0, 0, z)); m.box(w, H, .05, c, (0, H / 2, z), bevel=0).box(w, .11, .14, trim, (0, H, z + .06), bevel=0)
    for i in range(1, 6): a = i * PI / 6; m.box(w * .4, .035, .05, trim, (math.cos(a) * w * .27, H + math.sin(a) * w * .27, z + .03), (0, 0, a), bevel=0)
    flat(m, move(arch(.32, .16, n=6), 0, H + .05), trim, (0, 0, z + .058))
    for q in (1, -1):
        for y, t in ((.42, .5), (1.22, .82)): stone(m, w / 2 - .14, t, .04, dark(c, .82), (q * w / 4, y, z + .035), b=.012); stone(m, w / 2 - .26, t - .13, .04, light(c, .1), (q * w / 4, y, z + .058), b=.015)
        m.ball(.045, 'gold', (q * .09, .92, z + .1), seg=8).box(.05, .22, .02, 'gold', (q * .09, .92, z + .05), bevel=0)
    m.box(.03, H, .05, dark(c, .6), (0, H / 2, z + .02), bevel=0).box(.26, .05, .02, 'gold', (w / 4, 1.0, z + .078), bevel=0)
    m.prism(arch(w + .34, h + .17, n=10), .14, trim, (0, 0, .05), holes=[arch(w, h, n=10)], bevel=.02); m.prism([(-.09, -.16), (.09, -.16), (.14, .16), (-.14, .16)], .24, light(trim, .1), (0, h + .1, .07), bevel=.02)
    return bx(m, w + .5, .14, .5, GRAN_L, (0, .07, .12), b=.03)

def dormer(trim, roof, lit, kind):
    """Roof window, 1.3 wide; origin: middle of its foot, on the front."""
    m = M(); w, h = 1.16, 1.18; bx(m, w, h, 1.1, trim, (0, h / 2, -.55), b=.02); quad(m, .74, .84, LIT if lit else PANE, (0, .58, .012)); sheen(m, .66, .8, (0, .56, .022), lit)
    for x, y, a, b in ((-.39, .58, .07, .94), (.39, .58, .07, .94), (0, 1.02, .8, .07), (0, .14, .94, .09), (0, .58, .05, .84), (0, .72, .74, .05)): m.box(a, b, .08, WHITE, (x, y, .03), bevel=0)
    if kind == 'round': m.prism(arch(w + .3, .44, rise=.44, n=8), 1.3, roof, (0, h, -.55)); m.prism(arch(w + .2, .38, rise=.38, n=8), .06, trim, (0, h, .12)); m.ball(.09, GOLD, (0, h + .17, .15), (1, 1, .4), seg=8)
    else: m.prism([(-w / 2 - .16, 0), (w / 2 + .16, 0), (0, .52)], 1.3, roof, (0, h, -.55)); m.prism([(-w / 2 - .06, 0), (w / 2 + .06, 0), (0, .42)], .06, trim, (0, h + .01, .12)); m.ball(.07, GOLD, (0, h + .16, .15), (1, 1, .4), seg=7).lathe([(.04, .5), (.07, .56), (0, .72)], GOLD, (0, h, .04), seg=6)
    return m

def altbau(wall, trim, base, roof, frame, door_c, heads, balc, dorm, awn, seed, w=11.0, d=6.8):
    """Founders' years townhouse. balc: (storey, column) with a balcony; dorm: roof windows and their shape."""
    m = M(); r = random.Random(seed); f = d / 2; t = .3; W = w / 2; cols = (-3.95, -1.35, 1.35, 3.95); sw, sh, sr = 2.45, 2.42, .42
    # Core, then a front wall with real holes in it
    bx(m, w, 3.1, d - t, base, (0, 1.55, -t / 2), b=.03); bx(m, w, 5.75, d - t, wall, (0, 5.95, -t / 2), b=.03)
    m.prism([(-W, 0), (W, 0), (W, 3.1), (-W, 3.1)], t, base, (0, 0, f - t / 2), holes=[move(arch(sw, sh, sr, 8), x, .16) for x in (-3.2, 3.2)] + [move(arch(1.45, 2.6, n=10), 0, .02)])
    ws = {(k, i): (cols[i], (3.36, 6.12)[k] if (k, i) in balc else (3.82, 6.52)[k], 1.12, (1.92 if (k, i) in balc else 1.48)) for k in (0, 1) for i in range(4)}
    m.prism([(-W, 3.1), (W, 3.1), (W, 8.8), (-W, 8.8)], t, wall, (0, 0, f - t / 2), holes=[rr(b, h, .02, x, y + h / 2, 1) for x, y, b, h in ws.values()])
    # Rusticated stone, plinth and shops
    [stone(m, b, .3, .14, dark(base, .8), (x, .15, f + .02), b=.03) for x, b in ((-4.98, 1.1), (4.98, 1.1), (-1.4, 1.05), (1.4, 1.05))]
    for x, b in ((-4.98, 1.02), (4.98, 1.02), (-1.4, .96), (1.4, .96)):
        for i in range(6): stone(m, b - (.1 if i % 2 else 0), .36, .1, light(base, .13 if i % 2 else .06), (x, .5 + i * .385, f + .02), b=.03)
    for s in (1, -1):
        for i in range(4): stone(m, d - .3, .58, .06, light(base, .08), (s * W, .55 + i * .64, 0), (0, s * PI / 2, 0), .025)
    goods = [RED, BVG, TEAL, PINK, 0x8562a5, WHITE, ORANGE]
    for i, x in enumerate((-3.2, 3.2)):
        m.put(shopfront(sw, sh, sr, frame, goods, seed + i), (x, .16, f)); o = move(arch(sw + .3, sh + .15, sr + .04, 8), 0, 0); m.prism(o, .12, trim, (x, .16, f + .03), holes=[arch(sw, sh, sr, 8)], bevel=.02)
        awning(m, sw + .5, .88, awn[i][0], awn[i][1], (x, 2.98, f + .04), drop=.42, pitch=.27)
    m.put(entrance(1.45, 2.6, door_c, trim), (0, .02, f))
    for q in (1, -1): m.tube([(q * 1.08, 1.98, f + .04), (q * 1.08, 2.1, f + .22), (q * 1.08, 2.22, f + .24)], .018, IRON, sides=5, steps=2).cyl(.1, .07, .2, LIT, (q * 1.08, 2.3, f + .24), seg=6, bevel=0).cyl(.02, .13, .09, IRON, (q * 1.08, 2.44, f + .24), seg=6, bevel=0)
    # Ledges between the floors
    for y, h, o, c in ((3.06, .1, .1, trim), (3.17, .13, .24, trim), (5.84, .08, .1, trim), (5.93, .11, .2, trim), (8.42, .1, .1, trim), (8.66, .14, .3, trim), (8.8, .13, .42, light(trim, .1))): bx(m, w + o, h, d + o, c, (0, y, 0), b=.03)
    for i in range(23): m.box(.13, .15, .2, trim, (-W + .2 + i * (w - .4) / 22, 8.54, f + .08), bevel=0)
    # Corner stones and plaster panels
    for q in (1, -1):
        for i in range(9): stone(m, .52 if i % 2 else .34, .25, .09, trim, (q * (W - (.26 if i % 2 else .17)), 3.44 + i * .27, f + .02), b=.02)
        for i in range(9): stone(m, .52 if i % 2 else .34, .24, .09, trim, (q * (W - (.26 if i % 2 else .17)), 6.14 + i * .265, f + .02), b=.02)
    for x in (-2.65, 0, 2.65):
        m.put(M().lathe([(.2, 0), (.2, .05), (.15, .065), (.13, .03), (0, .06)], [trim, trim, trim, GOLD], r=X90, seg=12), (x, 7.55, f)); m.prism([(-.12, .3), (.12, .3), (.09, -.2), (0, -.34), (-.09, -.2)], .05, trim, (x, 6.98, f + .02))
        m.prism(rr(.34, 1.3, .05, x, 4.7, 1), .05, trim, (0, 0, f + .02), holes=[rr(.22, 1.18, .03, x, 4.7, 1)])
    for (k, i), (x, y, b, h) in ws.items():
        m.put(sash(b, h, trim, (k + i + seed) % 2 == 0, heads[k], seed * 9 + k * 4 + i, (k, i) in balc), (x, y, f))
        if (k, i) in balc: m.put(balcony(1.95, trim, seed + i + k * 5), (x, y, f))
        elif (k + i + seed) % 3 != 1: flowerbox(m, .98, (x, y + .06, f + .15), seed + i * 3 + k)
    for q in (1, -1):  # plain windows round the side
        for y in (3.86, 6.56):
            for z in (-1.6, 1.0): s = M(); quad(s, 1.0, 1.4, PANE, (0, .7, .02)); sheen(s, .9, 1.2, (0, .7, .032)); [s.box(a, b, .09, trim, (x, yy, .03), bevel=0) for x, yy, a, b in ((-.54, .7, .1, 1.5), (.54, .7, .1, 1.5), (0, 1.46, 1.3, .12), (0, -.04, 1.3, .1), (0, .7, .06, 1.4), (0, .95, 1, .06))]; m.put(s, (q * W, y, z), q * PI / 2)
    # Mansard: courses of slate, the odd one a different blue
    H, n, y0, ix, iz = 1.9, 7, 8.86, .72, .85; A, B = w + .2, d + .2
    for i in range(n):
        u, v = i / n, (i + 1) / n + .02; taper(m, A - 2 * ix * u + .07, B - 2 * iz * u + .07, A - 2 * ix * v + .03, B - 2 * iz * v + .03, y0 + H * u, y0 + H * v, light(roof, .07) if i % 2 else roof)
    tilt = -math.atan2(iz, H)
    for i in range(46): row = r.randrange(n); u = (row + .5) / n; hw = A / 2 - ix * u - .3; quad(m, .3, .2, [light(roof, .2), dark(roof, .86), mix(roof, 0x7f93a6, .5)][i % 3], (r.uniform(-hw, hw), y0 + H * u, B / 2 - iz * u + .052), (tilt, 0, 0))
    ty = y0 + H; bx(m, A - 2 * ix + .16, .12, B - 2 * iz + .16, trim, (0, ty + .04, 0), b=.03); m.box(A - 2 * ix - .1, .06, B - 2 * iz - .1, COPPER_D, (0, ty + .1, 0), bevel=0)
    for i in range(18): x = (i - 8.5) * (A - 2 * ix) / 18.5; m.cyl(0, .035, .2, IRON, (x, ty + .26, B / 2 - iz), seg=4, bevel=0).box(.02, .16, .02, IRON, (x, ty + .14, B / 2 - iz), bevel=0)
    m.box(A - 2 * ix, .025, .025, IRON, (0, ty + .2, B / 2 - iz), bevel=0)
    for i, (x, kind) in enumerate(dorm): m.put(dormer(trim, dark(roof, .92), (i + seed) % 2 == 0, kind), (x, y0 + .16, f + .02))
    if len(dorm) == 2:  # a big gable in the middle instead of a third roof window
        g = M(); g.prism([(-1.3, 0), (1.3, 0), (1.3, .95), (1.0, 1.0), (.92, 1.35), (.55, 1.55), (.42, 1.95), (0, 2.12), (-.42, 1.95), (-.55, 1.55), (-.92, 1.35), (-1.0, 1.0), (-1.3, .95)], 1.0, wall, (0, 0, -.5), bevel=.02); g.prism([(-1.2, 0), (1.2, 0), (0, .6)], 1.6, roof, (0, .95, -1.2)); g.put(sash(.9, 1.0, trim, True, 'flat', 3), (0, .22, .15)); [bx(g, .72, .09, 1.1, trim, (q * 1.0, 1.0, -.5), b=.02) for q in (1, -1)]; g.lathe([(.05, 2.08), (.13, 2.18), (.06, 2.3), (0, 2.42)], GOLD, (0, 0, -.4), seg=8); g.put(M().lathe([(.2, 0), (.2, .05), (.0, .06)], [trim, GOLD], r=X90, seg=12), (0, 1.68, 0)); m.put(g, (0, y0, f + .06))
    for x, z, k in ((-W + 1.9, -1.4, 3), (W - 1.7, -1.0, 2)):
        a = .34 * k + .16; bx(m, a, 1.15, .62, BRICK, (x, ty + .45, z), b=.02); bx(m, a + .14, .1, .76, trim, (x, ty + 1.02, z), b=.025); bx(m, a + .06, .07, .68, BRICK_D, (x, ty + .62, z), b=0); patches(m, a - .06, .8, [BRICK_L, BRICK_D], int(x * 9), 7, (x, ty + .5, z + .322), bw=.2)
        for i in range(k): m.lathe([(.12, 0), (.1, .26), (.14, .28), (.14, .34), (.08, .34)], ['terra', 'terraDark', 'terraDark', INK], (x + (i - (k - 1) / 2) * .34, ty + 1.07, z), seg=9)
    return m


# ================================================================ kiosks
def bottle(m, c, at, s=1.0, cap=None): return m.lathe([(.045 * s, 0), (.045 * s, .15 * s), (.018 * s, .21 * s), (.018 * s, .27 * s), (0, .27 * s)], [c, c, c, cap or WHITE], at, seg=6)

def shell(m, w, h, d, t, c, holes):
    """Box of a building whose front wall is t thick and has real holes. The front face is at z = d/2."""
    bx(m, w, h, d - t, c, (0, h / 2, -t / 2), b=.03); return m.prism([(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], t, c, (0, 0, d / 2 - t / 2), holes=holes)

def dado(m, w, h, c1, c2, at, gap=(), e=.26, r=(0, 0, 0)):
    """Tiles in two tones on the foot of a wall. gap: (from, to) stretches left out."""
    n = round(w / e); q = M(); k = max(1, round(h / e))
    for i in range(n):
        x = -w / 2 + (i + .5) * w / n
        if any(a < x < b for a, b in gap): continue
        for j in range(k): quad(q, w / n * .9, h / k * .9, [c1, c2][(i + j) % 2], (x, (j + .5) * h / k, 0))
    return m.put(q, at, r=r)

def spati_kiosk():
    w, h, d = 6.4, 3.2, 4.4; f = d / 2; t = .62; m = M(); CR, TE, TED = 0xf2e4c9, 0x35b5ab, 0x237f7b; wx, ww, wy, wh = -1.62, 2.7, .82, 1.42; dx, dw, dh = 1.55, 1.12, 2.16
    shell(m, w, h, d, t, CR, [rr(ww, wh, .05, wx, wy + wh / 2, 2), [(dx - dw / 2, .1), (dx + dw / 2, .1), (dx + dw / 2, dh), (dx - dw / 2, dh)]])
    bx(m, w + .12, .14, d + .12, GRAN_D, (0, .07, 0), b=.03); dado(m, w - .1, .5, TED, 0x4fc3b9, (0, .16, f + .012), [(dx - dw / 2 - .08, dx + dw / 2 + .08)])
    for q in (1, -1): dado(m, d - .1, .5, TED, 0x4fc3b9, (q * (w / 2 + .012), .16, 0), r=(0, q * PI / 2, 0))
    [bx(m, b, .07, .08, WHITE, (x, .7, f + .02), b=.015) for x, b in ((-1.14, 4.1), (2.7, .98))]
    # Lit shelves behind the window
    z = f - t; quad(m, ww + .1, wh + .1, LIT, (wx, wy + wh / 2, z + .02)); r = random.Random(4); SN = [RED, BVG, TEAL, PINK, 0x8562a5, ORANGE, BLUE, 0x86c06a]
    for j in range(3):
        y = wy + .03 + j * .46; m.box(ww, .035, .34, 'woodPale', (wx, y, z + .2), bevel=0)
        for i in range(12):
            x = wx - ww / 2 + .14 + i * (ww - .28) / 11; c = SN[(i * 3 + j * 2) % 8]
            if (i // 3 + j) % 2 == 0: bottle(m, [0x4d8a5a, 0x9a5a34, c][i % 3], (x, y + .018, z + .24), 1.15, c)
            else: a = r.uniform(.15, .3); m.box(.16, a, .11, c, (x, y + .018 + a / 2, z + .24), (0, r.uniform(-.2, .2), 0), bevel=0); quad(m, .1, a * .35, WHITE, (x, y + .02 + a / 2, z + .305))
    m.prism(rr(ww + .22, wh + .22, .09, wx, wy + wh / 2, 2), .14, TE, (0, 0, f + .02), holes=[rr(ww - .06, wh - .06, .05, wx, wy + wh / 2, 2)], bevel=.025)
    for x in (wx - ww / 6, wx + ww / 6): m.box(.05, wh, .07, TE, (x, wy + wh / 2, f - .03), bevel=0)
    for i in (-1, 0, 1): flat(m, [(-.34, -.5), (-.22, -.5), (.12, .5), (0, .5)], 0xfff6dc, (wx + i * ww / 3, wy + wh / 2, f - .05))
    bx(m, ww + .4, .08, .3, WHITE, (wx, wy - .13, f + .1), b=.025)
    # Door
    zd = f - .22; bx(m, dw, dh - .1, .07, TE, (dx, dh / 2 + .05, zd), b=0); quad(m, dw - .3, 1.12, LIT, (dx, 1.42, zd + .042)); flat(m, [(-.3, -.5), (-.14, -.5), (.18, .5), (.02, .5)], 0xfff6dc, (dx, 1.42, zd + .052)); m.prism([(-.47, .82), (.47, .82), (.47, 2.02), (-.47, 2.02)], .06, TED, (dx, 0, zd + .05), holes=[[(-.4, .89), (.4, .89), (.4, 1.95), (-.4, 1.95)]])
    bx(m, dw - .3, .48, .04, TED, (dx, .46, zd + .045), b=.015); bx(m, dw - .42, .36, .04, light(TE, .15), (dx, .46, zd + .06), b=.015); m.box(.045, .5, .05, 'gold', (dx - .46, 1.2, zd + .12), bevel=0); bx(m, .5, .2, .03, RED, (dx + .02, 1.62, zd + .085), (0, 0, .06), b=.012); word(m, 'OPEN', .1, WHITE, (dx + .02, 1.62, zd + .104), (0, 0, .06), .012)
    [bx(m, .1, dh + .04, .16, WHITE, (dx + q * (dw / 2 + .05), dh / 2 + .02, f), b=.02) for q in (1, -1)]; bx(m, dw + .34, .12, .2, WHITE, (dx, dh + .06, f + .02), b=.025); bx(m, dw + .3, .1, .4, GRAN_L, (dx, .12, f + .12), b=.025)
    # Ice cream menu, side windows
    bx(m, .62, .9, .06, BLUE, (2.72, 1.5, f + .03), b=.02); quad(m, .52, .8, WHITE, (2.72, 1.5, f + .066)); word(m, 'EIS', .13, RED, (2.72, 1.79, f + .07), depth=.014)
    for i in range(6): x, y = 2.55 + (i % 3) * .17, 1.56 - (i // 3) * .3; flat(m, [(-.045, 0), (0, -.13), (.045, 0)], 0xd99a4e, (x, y, f + .074)); flat(m, circle(.052, 8), [PINK, 0x86c06a, 0x8a5a3c, BVG, TEAL, RED][i], (x, y + .03, f + .08))
    for q in (1, -1):
        s = M().prism(rr(2.0, 1.2, .08), .1, TE, (0, 0, .03), holes=[rr(1.8, 1.0, .05)], bevel=.02); quad(s, 1.84, 1.04, LIT, (0, 0, .014)); [quad(s, .13, .24 + .1 * (i % 3), SN[i % 8], (-.72 + i * .2, -.36 + .05 * (i % 3), .024)) for i in range(8)]; [s.box(.05, 1.0, .06, TE, (x, 0, .04), bevel=0) for x in (-.3, .3)]; sheen(s, 1.5, .95, (0, 0, .034), True); m.put(s, (q * w / 2, 1.62, 0), q * PI / 2)
    # Roof, awning, sign
    bx(m, w + .16, .14, d + .16, TED, (0, h + .02, 0), b=.03); bx(m, w + .3, .16, d + .3, WHITE, (0, h + .16, 0), b=.04); m.box(w - .2, .06, d - .2, 0x9a96a0, (0, h + .25, 0), bevel=0); awning(m, 6.1, 1.05, 0x35b5ab, WHITE, (0, 2.98, f + .04), drop=.42, pitch=.4)
    sy, sz = 3.86, 1.98; [bx(m, .1, .5, .5, IRON, (x, 3.5, sz - .28), b=0) for x in (-2, 0, 2)]; m.prism(rr(5.3, 1.02, .16, 0, sy), .24, 0x263256, (0, 0, sz), bevel=.03).prism(rr(5.06, .8, .1, 0, sy), .05, PINK, (0, 0, sz + .13)); m.prism(rr(4.92, .66, .08, 0, sy), .03, 0xc9407d, (0, 0, sz + .15))
    word(m, 'SPÄTI', .47, LIT, (0, sy - .05, sz + .2), depth=.08); [m.star(.17, .05, BVG, (q * 1.95, sy, sz + .19), (0, 0, q * .15)) for q in (1, -1)]
    P = [(-2.5 + i * .5, y) for y in (sy - .455, sy + .455) for i in range(11)] + [(q * 2.59, sy + o) for q in (1, -1) for o in (-.22, .0, .22)]; [bulb(m, .045, (x, y, sz + .15)) for x, y in P]
    # Crates of drinks and fruit on a wooden bench outside
    y = .5; bx(m, 2.5, .07, .52, 'wood', (wx, y, f + .42), b=.02); [bx(m, .08, y - .02, .42, 'woodDark', (wx + q * 1.08, y / 2, f + .42), b=0) for q in (1, -1)]; bx(m, 2.1, .06, .06, 'woodDark', (wx, .22, f + .42), b=0)
    for k in range(3):
        x = wx + (k - 1) * .8; c = [0xc98f50, 0xd64a40, 0xc98f50][k]; [m.box(.68, .1, .03, c, (x, y + .1 + j * .12, f + .42 + s * .2), bevel=0) for s in (1, -1) for j in (0, 1)]; [m.box(.03, .22, .4, dark(c, .88), (x + s * .34, y + .16, f + .42), bevel=0) for s in (1, -1)]; m.box(.64, .02, .38, 0x6b4a30, (x, y + .06, f + .42), bevel=0)
        for i in range(4):
            for j in range(2): p = (x - .24 + i * .16, y + .07, f + .33 + j * .18); bottle(m, [0x4d8a5a, 0x9a5a34][i % 2], p, 1.25, BVG) if k == 1 else m.ball(.088, [ORANGE, 0xf2a53c] [(i + j) % 2] if k == 0 else [RED, 0x86c06a][(i + j) % 2], (p[0], p[1] + .13, p[2]), seg=7)
    bx(m, .9, .34, .7, STEEL, (2.1, h + .44, -1.0), b=.04); m.lathe([(.22, 0), (.22, .03), (.0, .035)], [STEEL_D, INK], (2.1, h + .61, -1.0), seg=12)
    return m

def imbiss():
    w, h, d = 5.2, 2.9, 3.6; f = d / 2; t = 1.0; m = M(); CR = 0xf7ecd4; hw, hy, hh = 3.5, 1.12, 1.2; hx = -.2
    shell(m, w, h, d, t, CR, [rr(hw, hh, .06, hx, hy + hh / 2, 2)]); bx(m, w + .12, .14, d + .12, GRAN_D, (0, .07, 0), b=.03)
    dado(m, w - .06, .84, RED, WHITE, (0, .15, f + .012), e=.21); [dado(m, d - .06, .84, RED, WHITE, (q * (w / 2 + .012), .15, 0), r=(0, q * PI / 2, 0), e=.28) for q in (1, -1)]
    [bx(m, .12, 1.75, .06, 0xf2c12e, (q * (w / 2 - .06), 1.95, f + .01), b=.015) for q in (1, -1)]
    # Kitchen behind the hatch
    z = f - t; quad(m, hw + .1, hh + .1, LIT, (hx, hy + hh / 2, z + .02)); bx(m, hw, .08, .6, STEEL, (hx, hy - .0, z + .5), b=.015)
    bx(m, 1.45, .2, .5, 0x59565f, (hx - .75, hy + .13, z + .42), b=.03); [m.box(.02, .02, .46, STEEL, (hx - 1.38 + i * .14, hy + .24, z + .42), bevel=0) for i in range(10)]
    for i in range(7): x = hx - 1.28 + i * .175; m.tube([(x, hy + .28, z + .26), (x + .02, hy + .3, z + .42), (x, hy + .28, z + .58)], .042, [0xb8602f, 0xa8522a][i % 2], sides=6, steps=2)
    m.prism([(-.72, 0), (.72, 0), (.42, .34), (-.42, .34)], .5, STEEL, (hx - .75, hy + .82, z + .32), bevel=.012); m.box(1.5, .05, .54, STEEL_D, (hx - .75, hy + .81, z + .33), bevel=0)
    quad(m, 1.6, .3, INK, (hx + .85, hy + 1.0, z + .035)); [quad(m, .4, .22, [0xc92c28, 0xf2c94c, 0x9a5a34][i], (hx + .32 + i * .53, hy + 1.0, z + .045)) for i in range(3)]; [quad(m, .42 - .1 * (i % 2), .03, WHITE, (hx + .32 + i * .53, hy + .78, z + .035)) for i in range(3)]
    bx(m, .6, .34, .3, STEEL, (hx + .45, hy + .2, z + .32), b=.03); [m.box(.03, .22, .03, 0xf2c94c, (hx + .27 + i * .06, hy + .42, z + .3 + .04 * (i % 2)), (0, 0, .1 * (i % 3 - 1)), bevel=0) for i in range(7)]  # chips
    [m.cyl(.09, .07, .02, WHITE, (hx + 1.15, hy + .06 + i * .022, z + .32), seg=9, bevel=0) for i in range(5)]
    m.prism(rr(hw + .24, hh + .24, .1, hx, hy + hh / 2, 2), .14, RED, (0, 0, f + .02), holes=[rr(hw - .04, hh - .04, .06, hx, hy + hh / 2, 2)], bevel=.025)
    # Sliding panes pushed to one side
    for i, x in enumerate((hx + hw / 2 - .34, hx + hw / 2 - .5)): m.prism(rr(.62, hh - .1, .04, x, hy + hh / 2, 1), .035, STEEL, (0, 0, f - .08 - i * .06), holes=[rr(.52, hh - .22, .03, x, hy + hh / 2, 1)])
    flat(m, [(-.2, -.4), (-.1, -.4), (.16, .4), (.06, .4)], 0xfff6dc, (hx + hw / 2 - .34, hy + hh / 2, f - .1))
    # Counter with sauces, napkins and a tray
    bx(m, hw + .5, .09, .62, 'wood', (hx, hy - .1, f + .3), b=.03); bx(m, hw + .4, .1, .05, 'woodDark', (hx, hy - .19, f + .52), b=.015); [m.prism([(0, 0), (.42, 0), (0, -.4)], .07, 'woodDark', (x, hy - .15, f + .02), (0, -PI / 2, 0)) for x in (hx - 1.6, hx, hx + 1.6)]; Y = hy - .055
    for x, c in ((hx - 1.42, RED), (hx - 1.24, BVG), (hx + .62, RED), (hx + .8, BVG)): m.lathe([(.06, 0), (.065, .16), (.05, .2), (.03, .22), (.012, .31), (0, .32)], [c, c, dark(c, .85), dark(c, .85), WHITE], (x, Y, f + .34), seg=9)
    bx(m, .2, .13, .15, STEEL, (hx + 1.15, Y + .065, f + .33), b=.02); bx(m, .15, .06, .11, WHITE, (hx + 1.15, Y + .15, f + .33), b=0); m.prism([(-.17, 0), (.17, 0), (.21, .06), (-.21, .06)], .2, WHITE, (hx - .4, Y, f + .33)); [m.cyl(.04, .04, .05, 0xb8602f, (hx - .53 + i * .065, Y + .075, f + .33 + .03 * (i % 2)), (.2, 0, .4), seg=7, bevel=0) for i in range(5)]; m.ball(.09, 0xc92c28, (hx - .4, Y + .1, f + .33), (1.2, .3, .7), seg=7)
    for q in (1, -1):  # painted sausages on the side walls, service door on the left
        s = M(); flat(s, circle(.62, 18), BVG); flat(s, circle(.54, 18), WHITE, (0, 0, .01)); s.tube([(-.36, .06, .03), (0, -.12, .05), (.36, .06, .03)], .1, 0xb8602f, sides=7, steps=3); s.tube([(-.28, .1, .12), (-.14, -.02, .14), (0, .02, .15), (.14, -.02, .14), (.28, .1, .12)], .025, RED, sides=5, steps=2); m.put(s, (q * (w / 2 + .015), 1.85, .35), q * PI / 2)
    # Roof, awning, sign with bulbs, chimney
    bx(m, w + .14, .12, d + .14, RED, (0, h + .02, 0), b=.03); bx(m, w + .3, .14, d + .3, WHITE, (0, h + .14, 0), b=.04); m.box(w - .2, .05, d - .2, 0x9a96a0, (0, h + .22, 0), bevel=0); awning(m, 4.9, .84, RED, 0xf2c12e, (0, 2.84, f + .04), drop=.36, pitch=.34)
    sy, sz = 3.53, 1.6; [bx(m, .08, .4, .45, IRON, (x, 3.24, sz - .26), b=0) for x in (-1.7, 0, 1.7)]; m.prism(rr(4.7, .86, .2, 0, sy), .22, RED, (0, 0, sz), bevel=.03).prism(rr(4.42, .6, .12, 0, sy), .05, LIT, (0, 0, sz + .115)); word(m, 'CURRYWURST', .34, 0xa93a36, (0, sy - .035, sz + .16), depth=.05)
    [bulb(m, .042, (x, y, sz + .13), 0xfff0b8) for x, y in [(-2.1 + i * .42, sy + s * .368) for s in (1, -1) for i in range(11)] + [(q * 2.27, sy + o) for q in (1, -1) for o in (-.12, .12)]]
    m.lathe([(.3, 3.1), (.3, 3.18), (.2, 3.24), (.2, 4.05), (.24, 4.07), (.24, 4.12), (.17, 4.12)], [STEEL_D, STEEL_D, STEEL, STEEL_D, STEEL_D, INK], (1.75, 0, -.8), seg=14).torus(.21, .02, STEEL_D, (1.75, 3.62, -.8), seg=14, sides=5); [m.cyl(.015, .015, .18, STEEL_D, (1.75 + math.sin(a) * .18, 4.18, -.8 + math.cos(a) * .18), seg=4, bevel=0, cap=False) for a in (0, 2.1, 4.2)]
    m.lathe([(.32, 4.25), (.3, 4.28), (.1, 4.38), (0, 4.42)], STEEL, (1.75, 0, -.8), seg=14).lathe([(0, 4.25), (.32, 4.25)], STEEL_D, (1.75, 0, -.8), seg=14); bx(m, .8, .3, .6, STEEL, (-1.6, h + .38, -.9), b=.03); [m.box(.6, .02, .04, STEEL_D, (-1.6, h + .54, -1.1 + i * .1), bevel=0) for i in range(5)]
    return m

def pfand_automat():
    m = M(); w, h, G, GD, GL, CR = 1.38, 2.15, 0x3db56d, 0x2a8a50, 0x6ccb90, 0xf7f1e4; cy = 1.3; f = .5; hole = circle(.25, 24, 0, cy)
    bx(m, w - .06, .12, 1.0, INK, (0, .06, -.02), b=.02); bx(m, w, h - .1, .62, G, (0, h / 2 + .05, -.215), b=.06); m.prism(rr(w, h - .1, .07, 0, h / 2 + .05), f - .06, G, (0, 0, f / 2 - .0), bevel=.025, holes=[hole])
    m.prism(rr(1.2, 1.34, .08, 0, 1.2), .07, CR, (0, 0, f), bevel=.016, holes=[hole])
    # The mouth: a lit tunnel with rollers, a bevelled ring and three arrows running round it
    m.lathe([(.25, .5), (.235, .1), (.235, 0)], [0xfff0b8, 0x4a6b56], (0, cy, .0), X90, seg=24); flat(m, circle(.24, 24), 0x203528, (0, cy, .11)); [m.cyl(.026, .026, .4 - .03 * i, STEEL, (0, cy - .15, .42 - i * .1), (0, 0, PI / 2), seg=7, bevel=0) for i in range(4)]
    m.lathe([(.25, -.02), (.25, .03), (.3, .06), (.35, .035), (.355, 0)][::-1], [BVG, BVG, 0xfff0b8, BVG], (0, cy, f + .035), X90, seg=28)
    for k in range(3):
        a0 = k * 2 * PI / 3 + .25; A = np.linspace(a0, a0 + 1.35, 7); R0, R1 = .385, .425; band = [(math.sin(a) * r, math.cos(a) * r) for a in A for r in (R0, R1)]
        [flat(m, [band[i * 2], band[i * 2 + 1], band[i * 2 + 3], band[i * 2 + 2]], GD, (0, cy, f + .047)) for i in range(6)]
        a, e = A[-1], A[-1] + .24; flat(m, [(math.sin(a) * .35, math.cos(a) * .35), (math.sin(a) * .46, math.cos(a) * .46), (math.sin(e) * .405, math.cos(e) * .405)], GD, (0, cy, f + .049))
    # Header
    bx(m, w + .0, .4, .16, G, (0, 2.2, .46), b=.04); bx(m, 1.24, .3, .1, 0xf4c645, (0, 2.2, .51), b=.03); word(m, 'PFAND', .2, 0x205936, (0, 2.19, .57), depth=.03); bx(m, w + .02, .07, .95, GD, (0, 2.165, -.05), b=.025); [bulb(m, .024, (-.6 + i * .15, y, .56), 0xfff0b8) for y in (2.075, 2.325) for i in range(9)]
    # Screen, lamps, receipt, coins
    m.prism(rr(.46, .2, .03, .3, 1.755, 2), .05, 0x59565f, (0, 0, f + .05), holes=[rr(.4, .14, .02, .3, 1.755, 1)]); quad(m, .42, .16, PANE, (.3, 1.755, f + .055)); word(m, '0,25', .075, 0xe6f7c8, (.33, 1.752, f + .062), depth=.008); flat(m, [(-.02, 0), (.02, 0), (.02, .04), (.008, .06), (-.008, .06), (-.02, .04)], 0x9dd8e6, (.155, 1.73, f + .062))
    for x, c, o in ((-.46, 0x6fe08a, 1), (-.31, 0xe2564b, 0)): m.lathe([(.055, 0), (.055, .025), (.04, .03), (0, .055)], [STEEL, STEEL, c], (x, 1.755, f + .035), X90, seg=12)
    m.box(.3, .11, .03, 0x59565f, (.32, .82, f + .045), bevel=0).box(.24, .02, .02, INK, (.32, .83, f + .062), bevel=0).box(.17, .15, .008, WHITE, (.32, .76, f + .075), (-.25, 0, 0), bevel=0); [m.box(.11, .008, .004, STEEL_D, (.32, .78 - i * .03, f + .086 - i * .008), (-.25, 0, 0), bevel=0) for i in range(3)]
    m.prism(rr(.46, .28, .05, -.3, .78, 2), .05, STEEL_D, (0, 0, f + .045), holes=[rr(.36, .18, .03, -.3, .78, 2)]); quad(m, .38, .2, INK, (-.3, .78, f + .04)); m.prism([(0, 0), (.13, .07), (.13, .1), (.1, .1), (.02, .04), (0, .04)], .4, STEEL, (-.3, .67, f + .05), (0, -PI / 2, 0)); [m.cyl(.035, .035, .012, 'gold', (-.38 + i * .08, .73 + .008 * i, f + .1), (.3, 0, .3 * i), seg=9, bevel=0) for i in range(3)]
    # Kickplate, side vents and a big painted bottle
    bx(m, 1.2, .3, .05, STEEL_D, (0, .32, f + .0), b=.02); [m.box(.9, .022, .03, INK, (0, .24 + i * .055, f + .025), (.4, 0, 0), bevel=0) for i in range(4)]; [m.ball(.018, STEEL, (q * .55, y, f + .03), seg=5) for q in (1, -1) for y in (.22, .42)]
    for q in (1, -1):
        s = M(); [s.box(.5, .025, .03, GD, (0, .35 + i * .07, .0), bevel=0) for i in range(5)]; flat(s, [(-.14, .85), (.14, .85), (.14, 1.35), (.06, 1.52), (.06, 1.66), (-.06, 1.66), (-.06, 1.52), (-.14, 1.35)], GL, (0, 0, .012)); quad(s, .28, .2, WHITE, (0, 1.12, .02)); flat(s, [(-.06, 1.68), (.06, 1.68), (.06, 1.74), (-.06, 1.74)], BVG, (0, 0, .012)); m.put(s, (q * w / 2, 0, -.1), q * PI / 2)
    return m


# ================================================================ bridge and wall
def lancet(w, h, lit=False):
    """Narrow pointed window in a sandstone surround, its foot at the origin."""
    m = M().prism(arch(w + .2, h + .16, gothic=True, n=8), .1, SAND, (0, -.06, .02), holes=[arch(w, h, gothic=True, n=8)]); flat(m, arch(w + .02, h + .01, gothic=True, n=8), LIT if lit else 0x4a2a2c, (0, 0, .018))
    return m.box(w + .3, .07, .16, SAND_L, (0, -.05, .03), bevel=0)

def turret(sx, sz):
    """Gate tower, 1.15 square, from the deck up. sx, sz say which way is out."""
    m = M(); w = 1.15; f = w / 2; top = 4.35; bx(m, w, top, w, BRICK, (0, top / 2, 0), b=.03); bx(m, w + .2, .3, w + .2, SAND_D, (0, .15, 0), b=.04); bx(m, w + .12, .5, w + .12, BRICK_D, (0, .5, 0), b=.03)
    for y in (.8, 2.5, 3.9): bx(m, w + .1, .09, w + .1, SAND, (0, y, 0), b=.025)
    q = M().put(lancet(.24, .95), (0, 1.15, f)).put(lancet(.24, .8, True), (0, 2.78, f)); patches(q, 1.0, 1.5, [BRICK_L, BRICK_D], 7, 11, (0, 1.65, f + .008), bw=.22); patches(q, 1.0, 1.2, [BRICK_L, BRICK_D], 8, 9, (0, 3.2, f + .008), bw=.22)
    for x in (-.45, -.15, .15, .45): q.prism([(0, 0), (.0, .3), (.2, .3), (.2, .2)], .13, BRICK_D, (x, 4.05, f), (0, -PI / 2, 0)); q.prism(arch(.17, .16, gothic=True, n=4), .04, SAND, (x + .15, 4.19, f + .17)) if x < .4 else None
    W = w + .42; F = W / 2
    for x in (-F + .16, 0, F - .16): q.box(.32, .3, .16, BRICK, (x, 4.86, F - .08), bevel=0); q.box(.38, .07, .24, SAND_L, (x, 5.03, F - .08), bevel=0)
    for i in range(4): m.put(q, (0, 0, 0), i * PI / 2)
    bx(m, W, .38, W, BRICK, (0, 4.52, 0), b=.03); bx(m, W + .08, .08, W + .08, SAND, (0, 4.73, 0), b=.025)
    # Steep glazed roof in bands, a dormer on every side, brass on top
    y0, H, a = 4.76, 2.45, 1.16; m.lathe([(.7, 4.74), (.7, 5.02)], BRICK_D, (0, 0, 0), (0, PI / 8, 0), seg=8, smooth=10); n = 7
    for i in range(n): u, v = i / n, (i + 1) / n; r0, r1 = .82 * (1 - u) + .035, .82 * (1 - v) + .02; m.lathe([(max(r0 - .04, .01), 5.0 + H * u - .015), (r0 + .02, 5.0 + H * u), (r1, 5.0 + H * v)], [COPPER_D, [COPPER, COPPER_L, COPPER, 0x4d8774][i % 4]], r=(0, PI / 8, 0), seg=8, smooth=10)
    dm = M().prism([(-.17, 0), (.17, 0), (.17, .26), (0, .5), (-.17, .26)], .4, SAND, (0, 0, -.2)); flat(dm, arch(.17, .3, gothic=True, n=4), LIT, (0, .06, .012)); [dm.box(.34, .035, .46, COPPER_D, (s * .1, .41, -.18), (0, 0, -s * .955), bevel=0) for s in (1, -1)]
    for i in range(4): b = i * PI / 2; m.put(dm, (math.sin(b) * .72, 5.18, math.cos(b) * .72), b)
    m.lathe([(.05, 7.4), (.09, 7.47), (.04, 7.54), (.1, 7.64), (.04, 7.74), (0, 8.0)], GOLD, seg=8); m.prism([(0, -.06), (.3, -.09), (.22, 0), (.3, .09), (0, .06)], .02, GOLD, (0, 7.88, 0))
    # Lantern on a bracket, on the side people arrive from
    z = sz * f; l = lambda y, o: (0, y, z + sz * o); m.tube([l(3.35, .0), l(3.55, .22), l(3.72, .42), l(3.7, .55)], .03, IRON, sides=6, steps=3).tube([l(3.75, .0), l(3.72, .3), l(3.7, .55)], .022, IRON, sides=5, steps=2); at = (0, 0, z + sz * .55)
    return m.lathe([(.04, 3.68), (.17, 3.58), (.16, 3.56)], IRON, at, seg=8, smooth=10).lathe([(.1, 3.24), (.145, 3.56)], LIT, at, seg=8, smooth=10).lathe([(0, 3.16), (.06, 3.18), (.11, 3.24)], [GOLD, IRON], at, seg=8)

def oberbaum_bridge():
    w, L, deck = 7.4, 15.6, .62; m = M(); hw = w / 2; Lb = L - 2.6; ROAD = [0x8f8881, 0x9b948c, 0x847d77, 0xa69f95]; r = random.Random(12)
    bx(m, w, .68, Lb, BRICK, (0, deck - .35, 0), b=.02)
    # Cobbles between two stone pavements; the road is flat at y = 0.62, the ramps lie on their colliders
    def paving(q, width, length, y):
        k = round(length / .42); n = 11; quad(q, width, length, 0x79736e, (0, y, 0), (-PI / 2, 0, 0))
        for j in range(k):
            for i in range(n):
                e = width / n; quad(q, e * .9, length / k * .86, ROAD[r.randrange(4)], (-width / 2 + (i + .5) * e + (.09 if j % 2 else -.09), y + .012, -length / 2 + (j + .5) * length / k), (-PI / 2, 0, 0))
    paving(m, 4.6, Lb, deck)
    for s in (1, -1):
        bx(m, .9, .07, Lb, GRAN_L, (s * 2.74, deck + .02, 0), b=.02); [m.box(.72, .01, .03, GRAN, (s * 2.72, deck + .058, -Lb / 2 + .65 + i * 1.17), bevel=0) for i in range(11)]
        g = M(); bx(g, w, .16, 2.5, GRAN, (0, 0, 0), b=.02); paving(g, 5.9, 2.44, .082); [bx(g, .5, .2, 2.5, SAND_D, (q * (hw - .25), .06, 0), b=.03) for q in (1, -1)]; m.put(g, (0, deck / 2, s * 7.6), r=(s * .24, 0, 0))
        for q in (1, -1): bx(m, .62, 1.12, .62, BRICK, (q * (hw - .28), .72, s * 6.35), b=.03); bx(m, .74, .12, .74, SAND_L, (q * (hw - .28), 1.32, s * 6.35), b=.03); m.ball(.2, SAND, (q * (hw - .28), 1.52, s * 6.35), seg=10)
        # Parapet: brick, blind pointed arches outside, merlons under sandstone caps
        X = s * (hw - .21); bx(m, .42, .8, Lb - .2, BRICK, (X, deck + .4, 0), b=.02); bx(m, .5, .09, Lb - .2, SAND, (X, deck + .8, 0), b=.025); bx(m, .48, .12, Lb - .2, SAND_D, (X, deck + .05, 0), b=.02)
        zs = [z for z in np.arange(-5.7, 5.71, .76) if abs(abs(z) - 4.2) > .75]; fc = M().prism(arch(.44, .56, gothic=True, n=6), .05, SAND, holes=[move(arch(.32, .46, gothic=True, n=6), 0, .03)]); flat(fc, arch(.36, .5, gothic=True, n=6), BRICK_D, (0, .0, .006))
        for z in zs: m.box(.4, .2, .42, BRICK, (X, deck + .93, z), bevel=0); m.prism([(-.27, 0), (.27, 0), (.27, .05), (0, .13), (-.27, .05)], .5, SAND_L, (X, deck + 1.02, z)); m.put(fc, (X + s * .215, deck + .14, z), s * PI / 2); m.put(fc, (X - s * .215, deck + .14, z), -s * PI / 2)
        # Arcade on the river side: three pointed vaults standing in the Spree, clear of the bank under the deck
        XA = s * 4.62; face = M()
        flat(face, [(-6.1, -1.9), (6.1, -1.9), (6.1, .2), (-6.1, .2)], 0x5a2a28, (0, 0, -.13))
        for z in (-4.0, 0, 4.0):  # spandrel, stone ribs, a key
            out = [(-2.0, -1.9), (-1.5, -1.9)] + [(x, y - 2.1) for x, y in arch(3.0, 2.18, gothic=True, n=12, rise=1.25)][1:-1] + [(1.5, -1.9), (2.0, -1.9), (2.0, .24), (-2.0, .24)]; face.prism(out, .26, BRICK, (z, 0, 0))
            for a, b, c, k in ((3.0, 2.72, SAND, .36), (2.72, 2.52, BRICK_D, .14)): face.prism([(x, y - 2.1) for x, y in arch(a, 2.18 - (3.0 - a) * .55, gothic=True, n=12, rise=1.25 * a / 3)], k, c, (z, 0, .0), holes=[[(x, y - 2.1) for x, y in arch(b, 2.18 - (3.0 - b) * .55, gothic=True, n=12, rise=1.25 * b / 3)]])
            face.prism([(-.1, -.16), (.1, -.16), (.15, .16), (-.15, .16)], .44, SAND_L, (z, .06, 0), bevel=.02)
        for z in (-2.0, 2.0): face.lathe([(.24, 0), (.24, .06), (.17, .08), (.15, .04), (0, .05)], [SAND, SAND_L, SAND_D, GOLD], (z, -.12, .13), X90, seg=14)
        patches(face, 12, .3, [BRICK_L, BRICK_D], 5, 30, (0, .1, .138)); m.put(face, (XA, 0, 0), s * PI / 2)
        for z in (-6.0, -2.0, 2.0, 6.0):  # cutwaters
            v = [(-.34, 0), (.34, 0), (.34, .3), (0, .62), (-.34, .3)]; m.prism([(x, y) for x, y in v], 1.1, GRAN, (XA - s * .1, -1.35, z), (-PI / 2, 0, -s * PI / 2)); m.prism([(x * 1.12, y * 1.08) for x, y in v], .12, SAND_L, (XA - s * .1, -.76, z), (-PI / 2, 0, -s * PI / 2)); bx(m, .34, .75, .5, BRICK_D, (XA + s * .06, -.4, z), b=.03); m.prism([(0, 0), (.32, 0), (0, .26)], .5, SAND, (XA + s * .06, -.03, z), (0, 0 if s > 0 else PI, 0))
        bx(m, 1.2, .3, Lb - .4, BRICK, (s * 4.22, .22, 0), b=.02); bx(m, 1.32, .09, Lb - .3, SAND, (s * 4.24, .4, 0), b=.03); [m.box(.14, .12, .16, SAND_D, (s * 4.8, .3, -6.0 + i * .5), bevel=0) for i in range(25)]
    for sx in (1, -1):
        for sz in (1, -1): m.put(turret(sx, sz), (sx * (hw - .35), deck, sz * 4.2))
    # A light pointed gate between each pair of towers, high above everyone's heads
    for z in (-4.2, 4.2):
        g = M(); a = 5.56; g.prism([(-a / 2 - .05, .9), (-a / 2, .9)] + [(x, y) for x, y in arch(a, 2.6, gothic=True, n=14, rise=1.5)][1:-1] + [(a / 2, .9), (a / 2 + .05, .9), (a / 2 + .05, 2.5), (.45, 3.1), (0, 3.3), (-.45, 3.1), (-a / 2 - .05, 2.5)], .4, BRICK, (0, 0, 0)); g.prism(arch(a, 2.6, gothic=True, n=14, rise=1.5), .5, SAND, holes=[[(x, y) for x, y in arch(a - .3, 2.44, gothic=True, n=14, rise=1.42)]])
        for q in (1, -1): g.box(2.86, .1, .54, SAND_L, (q * 1.4, 2.93, 0), (0, 0, -q * .276), bevel=0); [bx(g, .3, .22, .4, BRICK, (q * x, 3.36 - x * .284, 0), b=.02) and bx(g, .36, .06, .48, SAND_L, (q * x, 3.49 - x * .284, 0), b=.015) for x in (.55, 1.1, 1.65, 2.2)]
        for s in (1, -1): b = M().lathe([(.3, 0), (.3, .07), (.23, .09), (.21, .04), (0, .05)], [SAND_L, SAND_L, SAND_D, 0x3f7fb8], r=X90, seg=16).star(.17, .05, GOLD, (0, 0, .06)); g.put(b, (0, 2.86, s * .2), 0 if s > 0 else PI)
        g.lathe([(.12, 3.28), (.12, 3.4), (.05, 3.46), (.1, 3.56), (0, 3.78)], [SAND, SAND, GOLD, GOLD], seg=8); m.put(g, (0, deck + 1.5, z))
    return m

def mauer_panel():
    """The game lays a live canvas 8.9 x 2.55 in front at y = 1.56, z = 0.25: that part of the front stays flat at 0.24, inside a raised frame."""
    m = M(); w, h = 9.6, 3.1; C, CD, CL = 0xf2eee6, 0xc3beb5, 0xe0dace; bx(m, w, 2.9, .48, C, (0, 1.5, 0), b=.03)
    # Foot, a little weathered
    bx(m, 9.8, .16, .64, GRAN, (0, .08, 0), b=.03); m.prism([(-.32, 0), (.32, 0), (.265, .1), (-.265, .1)], 9.7, CD, (0, .15, 0), (0, PI / 2, 0)); r = random.Random(3)
    for s in (1, -1):
        for i in range(12): x = r.uniform(-4.6, 4.6); a = r.uniform(.1, .3); flat(m, [(-a, 0), (a, 0), (a * .7, .035), (-a * .5, .045)], [GRAN_L, 0x9fae7c, GRAN_D][i % 3], (x, .03, s * .323), (0, 0 if s > 0 else PI, 0))
        ry = 0 if s > 0 else PI; k = M()
        for q in (1, -1): bx(k, .16, 2.62, .1, CL, (q * 4.62, 1.56, .25), b=.025)
        bx(k, 9.4, .06, .1, CL, (0, 2.875, .25), b=.02); [k.ball(.028, GRAN_D, (q * 4.62, y, .3), (1, 1, .5), seg=6) for q in (1, -1) for y in (.5, 1.56, 2.62)]
        if s < 0:  # joints, tie holes and some chalk on the quiet side
            for x in (-3.0, -1.0, 1.0, 3.0): k.box(.045, 2.52, .012, CD, (x, 1.58, .243), bevel=0)
            for x in (-4.0, -2.0, 0, 2.0, 4.0): [flat(k, circle(.045, 8), GRAN_D, (x, y, .247)) for y in (.8, 2.3)]
            for i in range(7): a = i / 7 * 2 * PI; quad(k, .035, .16, BVG, (2.0 + math.sin(a) * .4, 1.55 + math.cos(a) * .4, .25), (0, 0, -a))
            k.torus(.26, .014, BVG, (2.0, 1.55, .245), X90, seg=18, sides=4); [k.tube([(x, 1.0, .246), (x, 1.32, .246)], .014, c, sides=4, curve=False, caps=False).torus(.1, .013, c, (x, 1.45, .245), X90, seg=12, sides=4) for x, c in ((-1.7, RED), (-2.3, BLUE))]
        m.put(k, (0, 0, 0), ry)
    # The round pipe along the top, in sections
    prof = [(math.sin(a) * .3, 3.0 - math.cos(a) * .22) for a in np.linspace(-2.72, 2.72, 15)]; m.prism([(x, y) for x, y in prof], 9.76, CD, (0, .03, 0), (0, PI / 2, 0), smooth=50)
    for x in (-4.86, -2.4, 0, 2.4, 4.86): m.prism([(x0 * 1.06, 3.0 + (y - 3.0) * 1.08) for x0, y in prof], .08, CL, (x, .03, 0), (0, PI / 2, 0), smooth=50)
    return m


# ================================================================ all of it
def build_arch(OUT, META):
    """Fill OUT with the 18 models and META with the bear's head."""
    for f in (brandenburger_tor, fernsehturm, weltzeituhr, ampel_post, ubahn_sign, ubahn_entrance, litfasssaeule, ubahn_front, ubahn_car, spati_kiosk, imbiss, pfand_automat, mauer_panel): OUT[f.__name__] = f().ground()
    OUT['berliner_baer'] = berliner_baer(META).ground(); OUT['oberbaum_bridge'] = oberbaum_bridge().center(y=False)
    OUT['altbau_a'] = altbau(0xe8c484, WHITE, 0xc87d52, 0x6f554c, 0x2f6b5e, 0x7a4c33, ('tri', 'flat'), {(0, 1), (0, 2)}, [(-3.4, 'tri'), (0, 'tri'), (3.4, 'tri')], ((RED, WHITE), (TEAL, WHITE)), 1).ground()
    OUT['altbau_b'] = altbau(0xdf9ea8, WHITE, 0x4f7f8c, 0x5c4f5a, 0x7a3b52, 0x3a5a72, ('round', 'tri'), {(0, 0), (0, 3), (1, 1), (1, 2)}, [(-3.6, 'round'), (3.6, 'round')], ((PINK, WHITE), (BVG, WHITE)), 2).ground()
    OUT['altbau_c'] = altbau(0x9fb89f, WHITE, 0xb87654, 0x6b4f44, 0x34406b, 0x8a3f36, ('flat', 'round'), {(0, 1), (1, 1), (0, 2), (1, 2)}, [(-3.5, 'round'), (0, 'round'), (3.5, 'round')], ((BLUE, WHITE), (ORANGE, WHITE)), 3).ground()
    return OUT
