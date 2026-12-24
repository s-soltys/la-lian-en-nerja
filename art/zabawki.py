"""
The toy world and the train -> public/assets/zabawki.pakz: a children's room seen by somebody as tall as a tin soldier,
the toys that live in it, and the carriages that run between the two towns.
  tools/bl.sh art/zabawki.py
Loose and living things have their origin in the middle of their box; furniture stands on y = 0.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lib import *; reset()
import random
OUT, X90, Z90 = {}, (PI / 2, 0, 0), (0, 0, PI / 2)
WHITE, INK, GLOW = 0xf7f1e4, 0x33303a, 0xffe2a0
RED, BLUE, YEL, GRN, ORA, PUR, TEAL, PINK = 0xd8483f, 0x3f7fb8, 0xf2b632, 0x5fa552, 0xf08f35, 0x8562a5, 0x3cb3a6, 0xe678a6
def kit(f): OUT[f.__name__] = f(); return f
def prop(f): OUT[f.__name__] = f().center(); return f
def part(name, m, **meta): m.meta = meta; OUT[name] = m; return m
def eyes(m, x, y, z, r=.04, white=True):
    for q in (1, -1):
        if white: m.ball(r * 1.7, WHITE, (q * x, y, z - r * .5), (1, 1.15, .6), seg=12)
        m.ball(r, INK, (q * x, y, z + r * .35), (1, 1.15, .7), seg=10).ball(r * .34, WHITE, (q * x + r * .3, y + r * .4, z + r * .95), seg=6)

def pila_txt(m, size, c, at, depth):
    """The lettering font has no crossed L, so the stroke is laid over it."""
    return m.text('PILA', size, c, at, depth=depth).box(size * .5, size * .15, depth, c, (at[0] + size * .02, at[1] + size * .02, at[2]), (0, 0, .5), bevel=0)

# ================================================================ furniture as big as houses
def lozko():
    lo, hi = M(), M(); wood, w2 = 0xd9a86c, 0xc48f55
    for x in (-12.3, 12.3):
        for z in (-10.3, 10.3): lo.box(1.3, 3.9, 1.3, wood, (x, 1.95, z), bevel=.25)
    hi.box(26, 1.3, .9, wood, (0, 3.75, 10.6), bevel=.25).box(26, 1.3, .9, wood, (0, 3.75, -10.6), bevel=.25)
    for x in (-12.6, 12.6): hi.box(.9, 1.3, 21, wood, (x, 3.75, 0), bevel=.25)
    hi.box(26.4, 8.6, 1.1, wood, (0, 6.6, -11.3), bevel=.5).box(22, 5.0, .3, w2, (0, 7.2, -10.75), bevel=.12)
    for x in (-7, 0, 7): hi.star(1.5, .24, YEL, (x, 7.3, -10.6), bevel=.06)
    hi.box(24.6, 1.5, 20.4, WHITE, (0, 4.4, 0), bevel=.55, seg=3)
    # the blanket: over most of the bed and down one side like a curtain
    hi.box(25.4, .5, 14.6, 0x5f8fd0, (0, 5.03, 3.4), bevel=.22, seg=3).box(25.5, .56, 1.7, 0xf2ecff, (0, 5.05, -3.4), bevel=.24, seg=3)
    r = random.Random(3)
    for i in range(26): hi.star(r.uniform(.4, .7), .05, [YEL, WHITE, 0xf7a8c4][i % 3], (r.uniform(-11.6, 11.6), 5.29, r.uniform(-1.8, 9.8)), (-PI / 2, 0, r.uniform(0, 6)))
    pts = []
    for i in range(29): pts.append((-12.9 + i * .47, .16 * math.sin(i * 1.15)))
    for i in range(28):
        a, b = pts[i], pts[i + 1]; hi.box(.52, 4.3 + .25 * math.sin(i * .7), .34, [0x5f8fd0, 0x5686c8][i % 2], ((a[0] + b[0]) / 2, 3.1 - .12 * math.sin(i * .7), 11.05 + (a[1] + b[1]) / 2), (0, -math.atan2(b[1] - a[1], .47), 0), bevel=.1)
    return lo, hi
OUT['lozko_dol'], OUT['lozko_gora'] = lozko()
@kit
def poduszka_olb():
    m = M(); m.loft([(0, 3.2, 1.9), (.35, 4.1, 2.6), (.95, 4.4, 2.8), (1.5, 4.0, 2.5), (1.9, 2.8, 1.6)], WHITE, power=3.2, seg=28)
    for x in (-2.4, 0, 2.4): m.torus(.46, .1, 0xf7a8c4, (x, 1.86 - .06 * abs(x), .2), seg=18, sides=6)
    return m
@kit
def mis_olb():
    """The biggest teddy in the world, asleep on the bed."""
    fur, f2, inn = 0xc58a55, 0xb0743f, 0xefd2a4
    def col(p, n): return inn if (p[2] > 1.0 and (p[0] ** 2 + (p[1] - 2.2) ** 2) < 1.7 and p[1] < 3.6) or (p[2] > 1.15 and p[0] ** 2 + ((p[1] - 4.7) * 1.3) ** 2 < .55) else fur
    m = M().clay([('ball', 2.0, (0, 2.0, 0), (1, 1.02, .9)), ('ball', 1.45, (0, 4.95, .05), (1.08, .95, .95)), ('ball', .62, (0, 4.65, 1.25), (1.1, .8, .8)), ('ball', .55, (-1.15, 6.05, 0), (1, 1, .6)), ('ball', .55, (1.15, 6.05, 0), (1, 1, .6)),
        ('tube', [(-1.3, 3.3, .3), (-2.3, 2.6, .9), (-2.5, 1.7, 1.4)], [.62, .6, .62]), ('tube', [(1.3, 3.3, .3), (2.3, 2.6, .9), (2.5, 1.7, 1.4)], [.62, .6, .62]), ('tube', [(-1, .8, .8), (-1.5, .7, 2.2), (-1.7, .85, 3.0)], [.8, .75, .8]), ('tube', [(1, .8, .8), (1.5, .7, 2.2), (1.7, .85, 3.0)], [.8, .75, .8])], col, voxel=.12, smooth_iter=5, keep=.6)
    for x in (-1.15, 1.15): m.ball(.3, inn, (x, 6.05, .24), (1, 1, .5), seg=14)
    for x in (-1.72, 1.72): m.ball(.5, inn, (x, .9, 3.6), (1, 1, .35), seg=16)
    m.ball(.24, INK, (0, 4.98, 1.72), (1.25, .8, .7), seg=14)
    for x in (-.55, .55): m.tube([(x - .2, 5.28, 1.3), (x, 5.18, 1.38), (x + .2, 5.28, 1.3)], .05, INK, sides=6)
    m.tube([(-.3, 4.5, 1.72), (0, 4.36, 1.78), (.3, 4.5, 1.72)], .05, INK, sides=6)
    m.torus(1.2, .24, RED, (0, 3.82, .05), seg=26, s=(1.05, 1, .98)).ball(.36, RED, (0, 3.6, 1.32), (.7, .9, .7), seg=12)
    for q in (1, -1): m.ball(.6, RED, (q * .62, 3.62, 1.35), (1, .62, .42), (0, 0, q * .35), seg=14)
    return m
@kit
def regal_olb():
    m = M(); w, d = 0xd9b283, 5.0; W = 18
    for x in (-W / 2 + .35, W / 2 - .35): m.box(.7, 14, d, w, (x, 7, 0), bevel=.14)
    for y in (.35, 4.4, 8.9, 13.7): m.box(W, .6, d, w, (0, y, 0), bevel=.14)
    m.box(W - .6, 13.4, .3, 0xc79c69, (0, 7, -d / 2 + .15), bevel=0); r = random.Random(8); cs = [RED, BLUE, YEL, GRN, PUR, TEAL, ORA, PINK, 0x34406b, WHITE]
    for y, x0, x1 in ((4.7, 2.2, 8.4), (9.2, -8.4, 1.5), (14.0, -8, -3), (.65, -8.4, -1.2)):
        x = x0; k = 0
        while x < x1 - .5: a = r.uniform(.45, .95); h = r.uniform(2.5, 3.6); c = cs[r.randrange(10)]; m.box(a - .04, h, r.uniform(2.8, 3.6), c, (x + a / 2, y + h / 2, -.6), bevel=.05).box(a - .02, .16, 3.0, light(c, .5), (x + a / 2, y + h * .78, -.55), bevel=0); x += a
    return m
def ksiazka(c, w=4.0, h=.72, d=2.8):
    m = M().box(w, .1, d, c, (0, .05, 0), bevel=.03).box(w, .1, d, c, (0, h - .05, 0), bevel=.03).box(.12, h, d, c, (-w / 2 + .06, h / 2, 0), bevel=.04).box(w - .22, h - .2, d - .24, 0xf5ecd8, (.02, h / 2, 0), bevel=0)
    for i in range(3): m.box(w - .21, .012, d - .23, 0xdccdb0, (.02, .16 + i * .17, 0), bevel=0)
    return m.star(.5, .03, light(c, .6), (.3, h + .01, 0), (-PI / 2, 0, .3))
for n, c in zip('abcde', (RED, TEAL, YEL, PUR, BLUE)): OUT['ksiazka_' + n] = ksiazka(c)
@kit
def grzybek():
    m = M().lathe([(0, 0), (1.7, 0), (1.75, .2), (1.2, .5), (.8, 1.6), (.72, 3), (.95, 3.7), (0, 3.7)], 0xfbf0d8, seg=28)
    m.lathe([(0, 3.45), (2.5, 3.5), (2.95, 3.75), (2.9, 4.2), (2.3, 5.2), (1.2, 5.85), (0, 6.05)], [0xffd9a0, 0xe8503f, 0xe8503f, 0xe8503f, 0xe8503f, 0xe8503f], seg=34)
    for i in range(9): a, e = i * 2.4, .35 + .1 * (i % 4); y = 3.6 + 2.35 * math.sin(e * 1.5 + .1); rr = 2.75 * math.cos(e * 1.15); m.ball(.34 - .02 * (i % 3), GLOW, (math.sin(a) * rr, y, math.cos(a) * rr), (1, .75, 1), seg=12)
    eyes(m, .34, 2.4, .72, .11); return m.tube([(-.22, 2.02, .74), (0, 1.9, .8), (.22, 2.02, .74)], .04, INK, sides=6)
@kit
def wlacznik(): return M().cyl(1.5, 1.6, .16, 0x565360, (0, .08, 0), seg=30).torus(1.2, .08, 0x45424c, (0, .18, 0), seg=30)
@kit
def wlacznik_guzik(): return M().dome(1.08, YEL, (0, 0, 0), (1, .34, 1), seg=26).star(.5, .05, WHITE, (0, .37, 0), (-PI / 2, 0, 0))
@kit
def okno_olb():
    m = M(); w, h, f = 17, 18, WHITE
    for x in (-w / 2, 0, w / 2): m.box(.9 if x else .6, h, .9, f, (x, h / 2, 0), bevel=.15)
    for y in (0, h * .56, h): m.box(w + .9, .8, .9, f, (0, y, 0), bevel=.15)
    m.box(w + 3, .5, 2.6, f, (0, -.2, .9), bevel=.16); m.cyl(.22, .22, w + 9, 0xb58455, (0, h + 1.8, 1.4), Z90, seg=12)
    for q in (1, -1):
        m.ball(.5, YEL, (q * (w / 2 + 4.6), h + 1.8, 1.4), seg=14)
        for i in range(7): x = q * (w / 2 + .3 + i * .62); m.cyl(.36, .46, h + 3.2, [0xf0b84c, 0xe9a93c][i % 2], (x, h / 2 + .2, 1.4 + .16 * (i % 2)), seg=10)
    return m
def dollhouse():
    """Two floors, open to the front, big enough to live in."""
    pink, p2, fl = 0xf4b6c6, 0xeb9db2, 0xd9b283; W, D, H = 16, 7, 3.5; lo, hi, top = M(), M(), M()
    def walls(m, y, wc, sp):
        m.box(W, H, .3, wc, (0, y + H / 2, -D / 2), bevel=0)
        for x in (-W / 2, W / 2): m.box(.3, H, D, pink, (x, y + H / 2, 0), bevel=0)
        for i in range(17): m.box(.16, H - .1, .04, sp, (-7.6 + i * .95, y + H / 2, -D / 2 + .17), bevel=0)
        m.box(W, .3, .08, WHITE, (0, y + .2, -D / 2 + .19), bevel=0)
        for x in (-5, 5): m.box(2.2, 1.7, .1, GLOW, (x, y + 1.95, -D / 2 + .16), bevel=0).box(2.5, .16, .24, WHITE, (x, y + 1.05, -D / 2 + .2), bevel=.03).box(2.5, .16, .24, WHITE, (x, y + 2.85, -D / 2 + .2), bevel=.03).box(.12, 1.8, .2, WHITE, (x, y + 1.95, -D / 2 + .2), bevel=0)
    lo.box(W + .6, .3, D + .8, WHITE, (0, .15, .1), bevel=.06).box(W - .3, .04, D - .1, fl, (0, .31, 0), bevel=0); walls(lo, .3, 0xbfe3da, 0xd2eee6); lo.box(.24, H, 3.4, WHITE, (0, .3 + H / 2, -1.8), bevel=.03)
    y2 = .3 + H; hi.box(W + .3, .34, D + .3, WHITE, (0, y2 + .17, 0), bevel=.05).box(W - .3, .04, D - .1, 0xe6c79a, (0, y2 + .36, 0), bevel=0); walls(hi, y2 + .34, 0xf8e3b0, 0xfcedc8); hi.box(.24, H, 3.4, WHITE, (0, y2 + .34 + H / 2, -1.8), bevel=.03)
    for x in [-7.6 + i * .8 for i in range(20)]:
        if not -8.2 < x < -5.4: hi.box(.12, .7, .1, WHITE, (x, y2 + .7, D / 2 + .02), bevel=.02)
    hi.box(W - 2.6, .12, .16, WHITE, (1.2, y2 + 1.1, D / 2 + .02), bevel=.03)
    y3 = y2 + .34 + H; top.prism([(-D / 2 - .7, 0), (D / 2 + .7, 0), (0, 3.4)], W, p2, (0, y3 + .1, 0), (0, PI / 2, 0)); a = math.atan2(3.4, D / 2 + .7); L = math.hypot(3.4, D / 2 + .7)
    for q in (1, -1):
        for i in range(8): k = (i + .5) / 8; top.box(W + 1, .16, L / 8 + .1, [0xc9566f, 0xd3657d][i % 2], (0, y3 + .2 + 3.4 * (1 - k), q * (D / 2 + .7) * k), (q * a, 0, 0), bevel=.05)
    top.box(1.4, 2.6, 1.4, 0xb9654c, (4.6, y3 + 2.7, -.8), bevel=.06).box(1.7, .3, 1.7, WHITE, (4.6, y3 + 4, -.8), bevel=.06).cyl(1.0, 1.0, .1, GLOW, (0, y3 + 1.3, D / 2 + .1), X90, seg=26) if False else top.box(1.4, 2.6, 1.4, 0xb9654c, (4.6, y3 + 2.7, -.8), bevel=.06).box(1.7, .3, 1.7, WHITE, (4.6, y3 + 4, -.8), bevel=.06)
    return lo, hi, top
OUT['domek_dol'], OUT['domek_gora'], OUT['domek_dach'] = dollhouse()

# ================================================================ building blocks
def cube(c, L):
    s = 2.0; m = M().box(s, s, s, c, (0, s / 2, 0), bevel=.16, seg=2); w = 0xe6c08c
    for q, r in (((0, 1, 1.0), (0, 0, 0)), ((1.0, 1, 0), (0, PI / 2, 0)), ((-1.0, 1, 0), (0, -PI / 2, 0))): m.box(1.44, 1.44, .05, light(c, .75), q, r, bevel=.02); k = np.array(q, float) + np.array([math.sin(r[1]), 0, math.cos(r[1])]) * .035; m.text(L, 1.05, c, tuple(k), r, .05)
    return m.box(1.44, .04, 1.44, light(c, .3), (0, 2.0, 0), bevel=.01)
for n, c, L in (('a', RED, 'G'), ('b', BLUE, 'E'), ('c', YEL, 'A'), ('d', GRN, 'L'), ('e', PUR, 'I'), ('f', ORA, 'N')): OUT['blok_' + n] = cube(c, L)
for n, c in (('r', RED), ('b', BLUE), ('y', YEL), ('g', GRN)):
    OUT['deska_' + n] = M().box(4.0, .55, 1.6, c, (0, .275, 0), bevel=.12)
    OUT['walec_' + n] = M().cyl(.85, .85, 4, c, (0, 2, 0), seg=24, bevel=.1)
    OUT['stozek_' + n] = M().cyl(0, 1.35, 2.2, c, (0, 1.1, 0), seg=26).torus(1.28, .1, dark(c), (0, .06, 0), seg=26, sides=6)
    OUT['dach_' + n] = M().prism([(-1.3, 0), (1.3, 0), (0, 1.5)], 2.0, c, bevel=.09)
def luk(c): 
    p = [(-2.2, 0), (-1.15, 0)] + [(-1.15 * math.cos(i / 12 * PI), .9 + 1.15 * math.sin(i / 12 * PI)) for i in range(13)] + [(1.15, 0), (2.2, 0), (2.2, 3), (-2.2, 3)]; return M().prism(p, 1.6, c, bevel=.09)
OUT['luk_r'], OUT['luk_b'], OUT['luk_y'] = luk(RED), luk(BLUE), luk(YEL)
def house(c, roof, w, h, d, sign=None):
    m = M().box(w, h, d, c, (0, h / 2, 0), bevel=.1); m.prism([(-w / 2 - .2, 0), (w / 2 + .2, 0), (0, w * .42)], d + .3, roof, (0, h, 0), bevel=.06)
    for x in (-w * .27, w * .27): m.box(w * .24, w * .26, .06, GLOW, (x, h * .66, d / 2 + .02), bevel=.02).box(w * .3, .08, .12, WHITE, (x, h * .66 - w * .15, d / 2 + .03), bevel=.02)
    m.box(w * .22, h * .4, .06, dark(roof), (0, h * .2, d / 2 + .02), bevel=.02).ball(.05, YEL, (w * .06, h * .2, d / 2 + .07), seg=7)
    return m.text(sign, .4, WHITE, (0, h * .95, d / 2 + .06), depth=.06) if sign else m
OUT['chatka_a'], OUT['chatka_b'], OUT['chatka_c'] = house(YEL, RED, 3, 2.3, 2.6), house(0x9cc8dc, BLUE, 2.6, 3.1, 2.6), house(0xf4b6c6, PUR, 3.2, 2.2, 2.6)
@kit
def garaz():
    m = M()
    for x in (-3.4, 3.4): m.box(.4, 3, 5, BLUE, (x, 1.5, 0), bevel=.06)
    m.box(7.2, 3, .4, BLUE, (0, 1.5, -2.4), bevel=.06).box(7.6, .4, 5.4, YEL, (0, 3.2, 0), bevel=.1).box(4.6, .9, .2, RED, (0, 3.75, 2.5), bevel=.06).text('GARAGE', .52, WHITE, (0, 3.75, 2.62), depth=.06)
    for x in (-1.1, 1.1): m.box(.1, .03, 4.4, WHITE, (x, .03, 0), bevel=0)
    return m
@kit
def dystrybutor(): return M().box(.9, .2, .7, 0xb7a88f, (0, .1, 0), bevel=.05).box(.7, 1.5, .5, RED, (0, .9, 0), bevel=.08).box(.5, .4, .04, WHITE, (0, 1.25, .26), bevel=.02).ball(.22, YEL, (0, 1.85, 0), seg=14).tube([(.36, 1.1, 0), (.6, .8, .05), (.55, .35, .1), (.38, .6, .2)], .045, INK, sides=6)
@kit
def swiatla():
    m = M().cyl(.4, .45, .16, 0x565360, (0, .08, 0)).cyl(.07, .07, 2.2, 0x565360, (0, 1.1, 0), seg=10).box(.46, 1.2, .34, INK, (0, 2.6, 0), bevel=.08)
    for y, c in ((3.0, RED), (2.6, YEL), (2.2, GRN)): m.ball(.14, c, (0, y, .17), (1, 1, .5), seg=12)
    return m
def znak(c, t): return lambda: M().cyl(.3, .34, .12, 0x565360, (0, .06, 0)).cyl(.05, .05, 1.7, WHITE, (0, .85, 0), seg=8).cyl(.42, .42, .08, c, (0, 1.9, 0), X90, seg=8 if t == 'STOP' else 24).text(t, .2 if len(t) > 2 else .4, WHITE, (0, 1.9, .06), depth=.03)
OUT['znak_stop'], OUT['znak_p'] = znak(RED, 'STOP')(), znak(BLUE, 'P')()

# ================================================================ the craft table that fell on the floor
for n, c in (('r', RED), ('y', YEL), ('g', GRN), ('b', BLUE), ('p', PUR), ('o', ORA)):
    m = M().cyl(.42, .42, 4.2, c, (0, 0, 0), Z90, seg=16, bevel=.04).cyl(.05, .4, .9, c, (2.5, 0, 0), (0, 0, -PI / 2), seg=16).cyl(.435, .435, 2.8, light(c, .55), (-.4, 0, 0), Z90, seg=16, bevel=0).cyl(.44, .44, .12, INK, (.8, 0, 0), Z90, seg=16, bevel=0).cyl(.44, .44, .12, INK, (-1.6, 0, 0), Z90, seg=16, bevel=0)
    q = M(); q.put(m, (0, .42, 0)); OUT['kredka_olb_' + n] = q
    s = M(); s.put(m, s=.2); OUT['kredka_' + n] = s.center()
@kit
def olowek_olb():
    m = M(); L = 9; m.cyl(.5, .5, L, YEL, (0, 0, 0), Z90, seg=6, bevel=0, smooth=0).cyl(.06, .5, 1.3, 0xe9c79a, (L / 2 + .65, 0, 0), (0, 0, -PI / 2), seg=6, smooth=0, bevel=0).cyl(0, .16, .42, INK, (L / 2 + 1.2, 0, 0), (0, 0, -PI / 2), seg=8, bevel=0).cyl(.52, .52, .6, 0xc3c9cd, (-L / 2 - .2, 0, 0), Z90, seg=16).cyl(.48, .48, .7, PINK, (-L / 2 - .8, 0, 0), Z90, seg=16, bevel=.12); q = M(); q.put(m, (0, .45, 0)); return q
@kit
def szpulka():
    m = M().cyl(1, 1, .24, 0xd9b283, (0, .12, 0), seg=26, bevel=.05).cyl(1, 1, .24, 0xd9b283, (0, 1.56, 0), seg=26, bevel=.05).cyl(.78, .78, 1.2, TEAL, (0, .84, 0), seg=26, bevel=0)
    for i in range(9): m.torus(.78, .055, [TEAL, dark(TEAL, .9)][i % 2], (0, .3 + i * .135, 0), seg=26, sides=6)
    return m
@prop
def guzik():
    m = M().lathe([(0, -.04), (.3, -.04), (.36, 0), (.34, .06), (.28, .05), (.26, .02), (0, .02)], PINK, seg=24)
    for i in range(4): a = i * PI / 2 + PI / 4; m.cyl(.045, .045, .03, dark(PINK, .55), (math.sin(a) * .11, .02, math.cos(a) * .11), seg=8, bevel=0)
    return m
@prop
def naparstek(): return M().lathe([(.24, 0), (.27, .02), (.26, .06), (.2, .34), (.12, .4), (0, .42)], 0xc3c9cd, seg=20)
@prop
def spinacz(): return M().tube([(-.05, 0, .32), (-.05, 0, -.24), (.02, 0, -.32), (.09, 0, -.24), (.09, 0, .22), (.02, 0, .3), (-.0, 0, .2), (-.0, 0, -.12)], .026, 0xc3c9cd, sides=7)
@prop
def magnes():
    p = [(math.cos(a / 10 * PI) * .3, -.05 + math.sin(a / 10 * PI) * .3) for a in range(11)]; m = M().tube([(.3, -.3, 0)] + [(x, y, 0) for x, y in p] + [(-.3, -.3, 0)], .1, RED, sides=10, curve=False)
    for x in (-.3, .3): m.cyl(.105, .105, .16, 0xe4e8ea, (x, -.34, 0), seg=12)
    return m
@kit
def farba():
    """A jar of paint on its side; the puddle is painted by the game."""
    m = M().cyl(1.1, 1.1, 2.2, WHITE, (0, 1.1, 0), Z90, seg=26, bevel=.08).cyl(1.16, 1.16, .5, 0x565360, (-1.0, 1.1, 0), Z90, seg=26); return m
@kit
def pudelko_farb():
    m = M().box(7, .3, 3, WHITE, (0, .15, 0), bevel=.1)
    for i, c in enumerate((RED, ORA, YEL, GRN, BLUE, PUR)): m.cyl(.92, .92, .1, dark(c, .9), (-2.6 + (i % 3) * 2.6, .34, -.75 + (i // 3) * 1.5), seg=22, bevel=0) if i < 0 else m.ball(.48, c, (-2.7 + i * 1.08, .3, -.2), (1, .3, 1.7), seg=16)
    return m.tube([(-3, .42, 1.1), (3, .42, 1.1)], .1, 0xb58455, sides=8).cyl(.16, .1, .6, 0x45424c, (3.3, .42, 1.1), Z90, seg=10)
OUT['gumka'] = M().prism([(-.7, 0), (.7, 0), (.4, .55), (-.4, .55)], 1.0, PINK, (0, 0, 0), bevel=.07).prism([(-.45, 0), (.45, 0), (.24, .56), (-.24, .56)], 1.04, BLUE)
def linijka():
    m = M().box(3.6, .1, .56, 0xf2cf6a, (0, 0, 0), bevel=.02)
    for i in range(35): m.box(.02, .012, .2 if i % 5 == 0 else .1, INK, (-1.7 + i * .1, .052, .27 - (.1 if i % 5 == 0 else .05)), bevel=0)
    return m
OUT['linijka'] = linijka()

# ================================================================ where the plastic dinosaurs live
@kit
def wulkan():
    r = random.Random(5); m = M(); pr = [(5.2, 0), (4.3, .5), (3.2, 1.5), (2.3, 2.6), (1.7, 3.5), (1.35, 3.7), (1.1, 3.4), (.9, 2.9), (0, 2.8)]
    m.lathe(pr, [0x8f6248, 0x966a4e, 0x9f7356, 0xa87b5d, 0x8a4a3a, 0xf08f35, 0xf4b63a, 0xf7d04a], seg=22, smooth=30)
    for i in range(7):
        a = i * .9; q = []; h = r.uniform(.8, 2.6)
        for k in range(5): t = k / 4; y = 3.6 - t * h; j = min(range(len(pr) - 4), key=lambda n: abs(pr[n][1] - y)); rr = np.interp(-y, [-p[1] for p in pr[5::-1]], [p[0] for p in pr[5::-1]]); q.append((math.sin(a + .08 * k) * (rr + .02), y, math.cos(a + .08 * k) * (rr + .02)))
        m.tube(q, [.3, .3, .26, .24, .32], [0xf0682f, 0xf08f35][i % 2], sides=8)
    return m
@kit
def palma_plast():
    m = M().tube([(0, 0, 0), (.15, 1.2, 0), (.05, 2.4, 0), (.3, 3.4, 0)], [.26, .2, .17, .15], 0xb58455, sides=8)
    for i in range(6): m.torus(.21 - i * .01, .035, 0x9a6d42, (.06 + .05 * math.sin(i), .4 + i * .5, 0), seg=12, sides=5)
    for i in range(7): a = i * .9; m.tube([(.3, 3.4, 0), (.3 + math.sin(a) * .8, 3.75, math.cos(a) * .8), (.3 + math.sin(a) * 1.6, 3.1, math.cos(a) * 1.6)], [.1, .3, .05], [GRN, 0x4d9048][i % 2], flat=.25, sides=8)
    return m
@kit
def drzewko_plast():
    m = M().cyl(.8, .85, .14, GRN, (0, .07, 0), seg=18).cyl(.16, .2, 1.3, 0x9a6d42, (0, .7, 0), seg=10)
    for y, s, c in ((1.5, 1.1, 0x5fa552), (2.2, .85, 0x6bb35d), (2.8, .55, 0x79c069)): m.ball(s, c, (0, y, 0), (1, .75, 1), seg=16)
    return m
@prop
def jajo():
    m = M().lathe([(0, -.27), (.1, -.26), (.19, -.17), (.22, -.02), (.18, .14), (.1, .25), (0, .28)], 0xf3ead2, seg=20)
    for i in range(9): a, y = i * 2.4, -.16 + .045 * i; m.ball(.045, [TEAL, ORA][i % 2], (math.sin(a) * .2 * math.cos(y * 2.6), y, math.cos(a) * .2 * math.cos(y * 2.6)), (1, 1, 1), seg=8)
    return m
@prop
def kosc():
    m = M().cyl(.07, .07, .6, 0xf5ecd8, (0, 0, 0), Z90, seg=10)
    for x in (-.32, .32):
        for z in (-.07, .07): m.ball(.1, 0xf5ecd8, (x, 0, z), seg=10)
    return m

# ================================================================ music, spinning, springing
@kit
def bak_olb():
    m = M().lathe([(0, 0), (.12, .02), (.9, .3), (1.5, .46), (1.52, .56), (1.3, .62), (.4, .74), (.2, .9), (0, .92)], [YEL, RED, BLUE, WHITE, YEL, RED, WHITE, YEL], seg=36)
    for i in range(12): a = i * PI / 6; m.ball(.11, [WHITE, YEL][i % 2], (math.sin(a) * 1.15, .63, math.cos(a) * 1.15), (1, .5, 1), seg=8)
    return m.cyl(.09, .11, 1.1, 0xd9b283, (0, 1.35, 0), seg=12).ball(.24, RED, (0, 1.95, 0), seg=16)
@kit
def pozytywka():
    m = M().lathe([(0, 0), (3.1, 0), (3.2, .15), (3.0, .3), (3.0, 1.1), (3.15, 1.25), (3.05, 1.4), (0, 1.4)], [0xc06a8c, 0xe3b23c, 0xe88fb0, 0xe88fb0, 0xe3b23c, 0xe3b23c, 0xfbe6ee], seg=44)
    for i in range(12): a = i * PI / 6; m.ball(.22, GLOW, (math.sin(a) * 3.0, .7, math.cos(a) * 3.0), (1, 1, .5) if i % 6 == 0 else (1, 1, 1), seg=10)
    return m
@kit
def balerina():
    m = M().lathe([(.02, 0), (.05, .02), (.07, .7), (.05, 1.0)], 0xf6d0b1, seg=10).lathe([(.05, 1.0), (.95, .92), (.98, .98), (.5, 1.12), (.17, 1.2), (.15, 1.5), (.2, 1.75), (.08, 1.85), (0, 1.86)], [0xfbd3e0, 0xf7b6cc, 0xfbd3e0, 0xe678a6, 0xe678a6, 0xe678a6, 0xf6d0b1, 0xf6d0b1], seg=26).ball(.24, 0xf6d0b1, (0, 2.1, 0), seg=16).dome(.26, 0x7a4b30, (0, 2.12, -.02), (1, 1, 1), (-.35, 0, 0)).ball(.12, 0x7a4b30, (0, 2.42, -.06), seg=12)
    for q in (1, -1): m.tube([(q * .17, 1.7, 0), (q * .42, 2.05, .05), (q * .14, 2.55, .05)], .05, 0xf6d0b1, sides=7).ball(.03, INK, (q * .08, 2.12, .225), seg=6)
    return m.tube([(-.06, 2.02, .23), (0, 2.0, .24), (.06, 2.02, .23)], .012, RED, sides=5)
@kit
def beben_olb():
    m = M().cyl(2.6, 2.6, 1.4, BLUE, (0, .72, 0), seg=36, bevel=.05).cyl(2.5, 2.5, .08, 0xfaf1dc, (0, 1.46, 0), seg=36, bevel=.02).torus(2.6, .13, RED, (0, .16, 0), seg=40).torus(2.6, .13, RED, (0, 1.42, 0), seg=40)
    for i in range(16): a = i * PI / 8; b = a + PI / 8 * (1 if i % 2 else -1); m.tube([(math.sin(a) * 2.66, 1.35, math.cos(a) * 2.66), (math.sin(a + PI / 8) * 2.66, .22, math.cos(a + PI / 8) * 2.66)], .05, YEL, sides=5, curve=False) if i % 2 else m.tube([(math.sin(a) * 2.66, .22, math.cos(a) * 2.66), (math.sin(a + PI / 8) * 2.66, 1.35, math.cos(a + PI / 8) * 2.66)], .05, YEL, sides=5, curve=False)
    return m
@kit
def paleczka(): return M().cyl(.07, .07, 3.2, 0xd9b283, (0, .3, 0), Z90, seg=8).ball(.32, RED, (1.7, .3, 0), seg=14)
def pajac_box():
    m = M(); w = 1.3
    for x, z, a, b in ((0, w / 2, w, .1), (0, -w / 2, w, .1), (w / 2, 0, .1, w), (-w / 2, 0, .1, w)): m.box(a, 1.1, b, [PUR, TEAL][1 if x else 0], (x, .56, z), bevel=.03)
    m.star(.36, .05, YEL, (0, .56, .72)).box(w, .06, w, dark(PUR), (0, .06, 0), bevel=0); m.cyl(.05, .05, .4, 0xc3c9cd, (.85, .55, 0), Z90, seg=8).ball(.09, RED, (1.05, .72, 0), seg=9).cyl(.03, .03, .24, 0xc3c9cd, (1.05, .6, 0), seg=6); return m
OUT['pajac_pudlo'] = pajac_box(); OUT['pajac_wieko'] = M().box(1.36, .1, 1.36, YEL, (0, .05, .68), bevel=.03)
@kit
def pajac():
    m = M(); pts = [(math.sin(i * .8) * .26, i * .02, math.cos(i * .8) * .26) for i in range(48)]; m.tube(pts, .035, 0xc3c9cd, sides=6, curve=False)
    m.cyl(.42, .3, .24, YEL, (0, 1.05, 0), seg=16).ball(.36, 0xf6d0b1, (0, 1.42, 0), seg=18); eyes(m, .13, 1.48, .31, .045); m.ball(.09, RED, (0, 1.38, .36), seg=12).tube([(-.16, 1.29, .3), (0, 1.2, .34), (.16, 1.29, .3)], .025, RED, sides=6)
    for q in (1, -1): m.ball(.15, ORA, (q * .34, 1.5, -.02), seg=10).tube([(q * .16, 1.68, 0), (q * .4, 2.0, 0), (q * .62, 1.82, .02)], [.2, .13, .04], [RED, BLUE][q > 0], sides=10).ball(.08, YEL, (q * .64, 1.76, .02), seg=8)
    return m

# ================================================================ boxes to travel by
def chest():
    m = M(); w, h, d = 5.2, 2.8, 3.4; c, c2 = 0x6a5bb0, 0x8372cc
    for x, z, a, b in ((0, d / 2, w, .24), (0, -d / 2, w, .24), (w / 2, 0, .24, d), (-w / 2, 0, .24, d)): m.box(a, h, b, c, (x, h / 2, z), bevel=.07)
    m.box(w, .2, d, dark(c), (0, .12, 0), bevel=0).box(w - .3, .06, d - .3, GLOW, (0, .9, 0), bevel=0)
    for x in (-w / 2, w / 2): m.box(.34, h + .1, .34, 0xe3b23c, (x, h / 2, d / 2), bevel=.08).box(.34, h + .1, .34, 0xe3b23c, (x, h / 2, -d / 2), bevel=.08)
    m.box(w + .1, .24, .34, 0xe3b23c, (0, h - .06, d / 2), bevel=.08); m.star(.8, .14, YEL, (0, h * .52, d / 2 + .15), bevel=.04)
    for x, y, s in ((-1.7, 1.9, .3), (1.6, .8, .34), (-1.4, .7, .22), (1.8, 2.0, .2)): m.star(s, .08, WHITE, (x, y, d / 2 + .13), (0, 0, x))
    l = M().prism([(-d / 2 - .1, 0), (d / 2 + .1, 0), (d / 2 - .4, .7), (-d / 2 + .4, .7)], w + .2, c2, (0, 0, 0), (0, PI / 2, 0), bevel=.06).star(.6, .1, YEL, (0, .72, 0), (-PI / 2, 0, 0)); m.put(l, (0, h + 1.35, -d / 2 - .72), r=(-1.95, 0, 0)); return m
OUT['skrzynia'] = chest()
def globe_base(c): return M().lathe([(0, 0), (2.0, 0), (2.1, .15), (1.8, .5), (1.7, .95), (1.75, 1.05), (0, 1.05)], [dark(c), 0xe3b23c, c, c, 0xe3b23c, WHITE], seg=36)
@kit
def kula_nerja():
    m = globe_base(BLUE); m.cyl(1.55, 1.6, .16, 0x4fb0b4, (0, 1.12, 0), seg=30).lathe([(0, 1.15), (1.2, 1.15), (1.05, 1.42), (0, 1.5)], 0xecd9ac, (-.35, 0, -.35), seg=20)
    for x, z, h, c in ((-1.0, -.6, .6, WHITE), (-.35, -.95, .8, WHITE), (.25, -.75, .55, 0xf4d9b4), (-.55, -.25, .45, WHITE)): m.box(.52, h, .46, c, (x, 1.42 + h / 2, z), bevel=.03).prism([(-.32, 0), (.32, 0), (0, .24)], .52, 0xd17a52, (x, 1.42 + h, z)).box(.12, .14, .02, 0x3f7fb8, (x, 1.42 + h * .6, z + .24), bevel=0)
    m.tube([(.45, 1.4, .2), (.5, 1.9, .2), (.42, 2.4, .2)], .05, 0xb58455, sides=6)
    for i in range(6): a = i * 1.05; m.tube([(.42, 2.4, .2), (.42 + math.sin(a) * .28, 2.5, .2 + math.cos(a) * .28), (.42 + math.sin(a) * .5, 2.25, .2 + math.cos(a) * .5)], [.03, .08, .02], GRN, flat=.3, sides=6)
    return m.ball(.24, YEL, (.95, 2.55, -.8), seg=14).prism([(-.3, 0), (.3, 0), (.2, -.14), (-.2, -.14)], .18, RED, (.6, 1.36, 1.0)).prism([(0, 0), (.3, 0), (0, .5)], .03, WHITE, (.58, 1.4, 1.0)).text('NERJA', .32, WHITE, (0, .68, 1.78), depth=.08)
@kit
def kula_pila():
    m = globe_base(RED); m.lathe([(0, 1.05), (1.6, 1.08), (1.4, 1.3), (.6, 1.45), (0, 1.48)], 0xfafcff, seg=28)
    m.box(.9, .55, .7, 0xe8c9a0, (-.4, 1.65, -.5), bevel=.03).prism([(-.55, 0), (.55, 0), (0, .5)], .85, 0xfafcff, (-.4, 1.92, -.5), bevel=.04).box(.16, .3, .02, 0x85593a, (-.4, 1.55, -.14), bevel=0).box(.16, .16, .02, GLOW, (-.68, 1.7, -.14), bevel=0).box(.16, .16, .02, GLOW, (-.12, 1.7, -.14), bevel=0)
    for x, z, s in ((.65, -.6, 1), (1.05, -.1, .7), (-1.15, -.05, .75)):
        for k in range(3): m.cyl(0, (.36 - k * .08) * s, .42 * s, [0x3f7d5a, 0x4a8d66][k % 2], (x, 1.5 + .2 * s + k * .26 * s, z), seg=12)
        m.ball(.05, YEL, (x, 1.5 + 1.05 * s, z), seg=7)
    m.ball(.24, 0xfafcff, (.35, 1.55, .55), seg=14).ball(.17, 0xfafcff, (.35, 1.87, .55), seg=12).cyl(.02, .04, .16, ORA, (.35, 1.87, .76), X90, seg=6); return pila_txt(m, .34, WHITE, (0, .68, 1.78), .08)
OUT['miska'] = M().torus(1, .07, 0x6cb8e6, (0, 0, 0), seg=60, sides=10)

# ================================================================ living toys: body, and one leg to swing
def key(s=1.0): return M().cyl(.03, .03, .2, 0xe3b23c, (0, 0, -.1), X90, seg=8).torus(.075, .025, 0xe3b23c, (-.08, 0, -.24), X90, seg=14, sides=6).torus(.075, .025, 0xe3b23c, (.08, 0, -.24), X90, seg=14, sides=6)
OUT['kluczyk'] = key()
def living(name, m, legs=None, leg=None, back=None, drop=0.0):
    """Centre the body, and remember where the legs and the key go."""
    lo, hi = m.bounds(); y0 = -drop if legs else lo[1]; mid = np.array([0, (y0 + hi[1]) / 2, (lo[2] + hi[2]) / 2]); m.p = [q - mid for q in m.p]
    off = lambda p: [round(float(a - b), 4) for a, b in zip(p, mid)]
    part(name, m, foot=round(float(y0 - mid[1]), 4), **({'legs': [off(p) for p in legs]} if legs else {}), **({'key': off(back)} if back else {}))
    if leg: OUT[name + '_noga'] = leg
def zolnierz():
    m = M(); m.cyl(.2, .19, .1, INK, (0, .42, 0), seg=16).loft([(.44, .2, .15), (.62, .2, .15), (.86, .24, .17), (.98, .16, .13)], RED, seg=18).box(.42, .07, .32, WHITE, (0, .5, 0), bevel=.03).ball(.05, YEL, (0, .5, .16), seg=8)
    for q in (1, -1): m.tube([(q * .03, .94, .16), (q * .16, .56, .16)], .022, WHITE, sides=5, curve=False).tube([(q * .25, .9, 0), (q * .31, .7, .02), (q * .28, .52, .05)], [.075, .065, .055], RED, sides=8).ball(.065, WHITE, (q * .28, .47, .06), seg=9).box(.16, .04, .14, YEL, (q * .24, .95, 0), bevel=.015)
    for y in (.68, .78, .88): m.ball(.022, YEL, (0, y, .19 - (y - .8) * .1), seg=6)
    m.ball(.19, 0xf6d0b1, (0, 1.12, 0), (1, .95, .95), seg=16); eyes(m, .07, 1.14, .16, .028); m.ball(.03, 0xe58f7a, (0, 1.09, .19), seg=7).tube([(-.09, 1.03, .16), (0, 1.055, .19), (.09, 1.03, .16)], .022, 0x5a3a28, sides=5)
    for q in (1, -1): m.ball(.035, 0xf2a08c, (q * .12, 1.07, .13), (1, .8, .4), seg=7)
    m.lathe([(.2, 1.2), (.21, 1.24), (.21, 1.52), (.23, 1.6), (.16, 1.66), (0, 1.66)], INK, seg=20).lathe([(.2, 1.2), (.215, 1.23), (.2, 1.27)], YEL, seg=20).ball(.055, YEL, (0, 1.42, .21), (1, 1, .5), seg=8).cyl(.05, .035, .2, RED, (0, 1.74, .02), seg=8)
    leg = M().cyl(.085, .08, .3, 0x3a4a86, (0, -.15, 0), seg=12).box(.17, .13, .24, INK, (0, -.35, .03), bevel=.04)
    living('zolnierz', m, [(-.1, .41, 0), (.1, .41, 0)], leg, (0, .74, -.17))
zolnierz()
def myszka():
    g, p = 0x9fb0c8, 0xf4a9bf; m = M().loft([(0, .2, .3, 0, 0), (.08, .25, .38), (.24, .24, .36, 0, -.02), (.38, .15, .24, 0, -.04), (.44, .04, .08, 0, -.06)], g, seg=20); m.lathe([(0, 0), (.1, .06), (.17, .2), (.18, .3)], g, (0, .2, .5), (-PI / 2, 0, 0), seg=14); m.ball(.045, p, (0, .2, .51), seg=9)
    for q in (1, -1): m.cyl(.14, .14, .05, g, (q * .17, .46, .1), (PI / 2 - .2, 0, q * .3), seg=18, bevel=.02).cyl(.095, .095, .055, p, (q * .17, .46, .105), (PI / 2 - .2, 0, q * .3), seg=16, bevel=.01)
    eyes(m, .085, .3, .33, .033)
    for q in (1, -1): m.tube([(q * .04, .19, .48), (q * .2, .22, .5)], .008, INK, sides=4, curve=False).tube([(q * .04, .17, .48), (q * .2, .15, .5)], .008, INK, sides=4, curve=False)
    m.tube([(0, .1, -.34), (.06, .1, -.55), (-.05, .18, -.72), (.04, .3, -.8)], [.03, .026, .022, .015], p, sides=6)
    for q in (1, -1): m.cyl(.07, .07, .06, 0x565360, (q * .2, .05, .1), Z90, seg=12).cyl(.07, .07, .06, 0x565360, (q * .2, .05, -.18), Z90, seg=12)
    living('myszka', m, back=(0, .3, -.3))
myszka()
def zabka():
    g, b = 0x63b04f, 0xe9f0b8; m = M().clay([('ball', .24, (0, .24, 0), (1.05, .8, 1)), ('ball', .1, (-.13, .45, .08)), ('ball', .1, (.13, .45, .08)), ('ball', .13, (-.24, .14, -.08), (.8, .8, 1.3)), ('ball', .13, (.24, .14, -.08), (.8, .8, 1.3))], lambda p, n: b if p[2] > .12 and p[1] < .25 else g, voxel=.03, smooth_iter=4)
    for q in (1, -1): m.ball(.062, WHITE, (q * .13, .48, .15), (1, 1, .6), seg=10).ball(.034, INK, (q * .13, .485, .185), seg=8).ball(.09, g, (q * .28, .04, .14), (1.1, .4, 1.3), seg=10).ball(.08, g, (q * .15, .04, .24), (1, .4, 1.2), seg=10)
    m.tube([(-.16, .3, .2), (0, .25, .25), (.16, .3, .2)], .014, 0x3a6a30, sides=5); living('zabka', m, back=(0, .3, -.22))
zabka()
def pingwin():
    k, w = 0x34384a, 0xfaf6ea; m = M().clay([('ball', .28, (0, .36, 0), (1, 1.15, .92)), ('ball', .21, (0, .76, .02))], lambda p, n: w if p[2] > .09 and abs(p[0]) < .19 and p[1] < .84 else k, voxel=.035, smooth_iter=4); eyes(m, .08, .8, .18, .028); m.cyl(.0, .07, .16, ORA, (0, .73, .27), (PI / 2 + .1, 0, 0), seg=8)
    for q in (1, -1): m.ball(.2, k, (q * .29, .42, 0), (.3, 1, .6), (0, 0, q * .35), seg=12)
    m.torus(.2, .05, RED, (0, .6, .01), seg=20, sides=7).box(.1, .22, .05, RED, (.12, .47, .24), (0, 0, .15), bevel=.02)
    leg = M().ball(.11, ORA, (0, -.05, .05), (1, .4, 1.4), seg=10).cyl(.04, .04, .08, ORA, (0, -.0, 0), seg=7); living('pingwin', m, [(-.12, .08, 0), (.12, .08, 0)], leg, (0, .42, -.26), drop=0)
pingwin()
def kurzak():
    """A dust bunny. It really is one."""
    r = random.Random(9); m = M().ball(.24, 0xa9a4b6, (0, .26, 0), seg=16)
    for i in range(46): a, b = r.uniform(0, 6.3), math.acos(r.uniform(-1, 1)); q = (math.sin(b) * math.sin(a), math.cos(b), math.sin(b) * math.cos(a)); m.ball(r.uniform(.05, .1), [0xb8b3c4, 0xa09bae, 0xc6c1d0][i % 3], tuple(.21 * np.array(q) + np.array([0, .26, 0])), seg=7)
    for q in (1, -1): m.tube([(q * .08, .44, -.02), (q * .12, .62, -.04), (q * .16, .74, -.1)], [.05, .06, .03], 0xb8b3c4, sides=7)
    eyes(m, .09, .32, .25, .04); m.ball(.03, PINK, (0, .25, .29), seg=7); living('kurzak', m)
kurzak()
def piesek():
    """A dog twisted out of one long balloon."""
    c = 0xe84f8a; m = M(); hl = light(c, .55)
    def sau(p, q, r): m.tube([p, tuple((np.array(p) + np.array(q)) / 2), q], [r * .82, r, r * .82], c, sides=12)
    sau((0, .42, -.26), (0, .42, .2), .13); sau((0, .5, .24), (0, .74, .32), .09); sau((0, .8, .3), (0, .8, .62), .1); sau((0, .5, -.28), (0, .82, -.42), .055)
    for q in (1, -1): sau((q * .05, .84, .28), (q * .16, 1.06, .2), .07); sau((q * .1, .36, .18), (q * .12, .04, .22), .085); sau((q * .1, .36, -.24), (q * .12, .04, -.28), .085)
    m.ball(.05, INK, (0, .8, .74), seg=8).ball(.03, hl, (-.05, .52, .05), (1, .6, 2.4), seg=7)
    for q in (1, -1): m.ball(.028, INK, (q * .07, .88, .52), seg=7)
    living('piesek', m)
piesek()
def lala():
    skin, hair, dr = 0xf6d0b1, 0xc8743a, 0x4fb0b4; m = M().lathe([(.34, .3), (.36, .34), (.26, .6), (.15, .82), (.16, .98), (.09, 1.06), (0, 1.07)], [dr, WHITE, dr, dr, dr, skin], seg=22).lathe([(0, .34), (.34, .33)], dark(dr), seg=22).ball(.23, skin, (0, 1.26, 0), (1, .96, .95), seg=18)
    m.dome(.255, hair, (0, 1.28, -.03), (1, 1, 1), (-.3, 0, 0), seg=18); eyes(m, .085, 1.27, .19, .034); m.tube([(-.06, 1.17, .2), (0, 1.15, .215), (.06, 1.17, .2)], .014, RED, sides=5)
    for q in (1, -1): m.ball(.04, 0xf29a9a, (q * .14, 1.19, .17), (1, .7, .4), seg=8).tube([(q * .24, 1.28, -.05), (q * .34, 1.08, -.03), (q * .3, .86, 0)], [.08, .085, .04], hair, sides=8).ball(.06, RED, (q * .25, 1.32, -.04), seg=8).tube([(q * .15, .95, 0), (q * .28, .76, .06), (q * .26, .6, .12)], [.06, .05, .045], skin, sides=8)
    leg = M().cyl(.055, .05, .28, WHITE, (0, -.14, 0), seg=10).ball(.08, RED, (0, -.28, .03), (1, .6, 1.4), seg=9); living('lala', m, [(-.11, .34, 0), (.11, .34, 0)], leg)
lala()
def misio():
    f, i = 0xd09a62, 0xf1d8ad; m = M().clay([('ball', .27, (0, .42, 0), (1, 1.05, .9)), ('ball', .23, (0, .83, .02), (1.08, .95, .95)), ('ball', .09, (-.18, 1.03, 0), (1, 1, .6)), ('ball', .09, (.18, 1.03, 0), (1, 1, .6)), ('ball', .1, (0, .78, .21), (1.1, .8, .7)), ('tube', [(-.2, .58, .04), (-.34, .44, .12)], [.09, .085]), ('tube', [(.2, .58, .04), (.34, .44, .12)], [.09, .085])], lambda p, n: i if (p[2] > .15 and p[0] ** 2 + (p[1] - .42) ** 2 < .03) or p[2] > .235 else f, voxel=.035, smooth_iter=4); eyes(m, .08, .88, .22, .028, False); m.ball(.035, INK, (0, .81, .29), (1.3, .9, .7), seg=8)
    for q in (1, -1): m.ball(.1, 0x4d8fd0, (q * .1, .64, .22), (1, .65, .4), (0, 0, q * .3), seg=10)
    leg = M().ball(.12, f, (0, -.08, .02), (.95, 1.1, 1.2), seg=12).ball(.07, i, (0, -.1, .14), (1, 1, .4), seg=9); living('misio', m, [(-.14, .2, .02), (.14, .2, .02)], leg)
misio()
def robocik():
    b, t = 0x8fb7c9, 0xf2b632; m = M().box(.46, .44, .34, b, (0, .52, 0), bevel=.06).box(.3, .2, .03, INK, (0, .55, .175), bevel=.02).box(.36, .3, .3, t, (0, .96, 0), bevel=.06).cyl(.07, .07, .1, 0x848d95, (0, .78, 0), seg=10)
    for k, c in enumerate((RED, GRN, GLOW)): m.ball(.035, c, (-.09 + k * .09, .57, .195), seg=8)
    for q in (1, -1): m.ball(.06, GLOW, (q * .09, 1.0, .15), (1, 1, .6), seg=10).ball(.028, INK, (q * .09, 1.0, .19), seg=7).cyl(.04, .04, .1, 0x848d95, (q * .2, .96, 0), Z90, seg=8).tube([(q * .25, .66, 0), (q * .36, .52, .05), (q * .34, .4, .16)], .045, 0x848d95, sides=8).torus(.06, .025, RED, (q * .34, .4, .22), X90, seg=12, sides=6)
    m.box(.16, .02, .03, INK, (0, .88, .155), bevel=0).cyl(.015, .015, .16, 0x848d95, (0, 1.18, 0), seg=6).ball(.045, RED, (0, 1.28, 0), seg=9)
    leg = M().box(.13, .2, .14, 0x848d95, (0, -.1, 0), bevel=.03).box(.17, .1, .26, RED, (0, -.24, .03), bevel=.03); living('robocik', m, [(-.12, .29, 0), (.12, .29, 0)], leg, (0, .55, -.19))
robocik()
def dinek(name, g, y, leg_c, s=1.0):
    r = random.Random(4); m = M().clay([('ball', .42, (0, .82, -.02), (.82, .9, 1.25)), ('tube', [(0, 1.0, .3), (0, 1.35, .5), (0, 1.55, .6)], [.27, .2, .22]), ('ball', .28, (0, 1.6, .72), (.85, .8, 1.2)), ('tube', [(0, .75, -.35), (0, .6, -.85), (0, .62, -1.3)], [.3, .18, .05])], lambda p, n: y if n[1] < -.25 and p[1] < 1.4 or (p[2] > .28 and p[1] < 1.2 and n[2] > .55) else g, voxel=.06, smooth_iter=5)
    for i in range(8): t = i / 7; z = .62 - t * 1.7; yy = (1.86 - t * 1.1) if t > .15 else 1.86; zz = [.6, .42, .22, -.05, -.32, -.6, -.85, -1.08][i]; yy = [1.83, 1.6, 1.3, 1.24, 1.14, .92, .78, .74][i]; m.prism([(-.12, 0), (.12, 0), (0, .24)], .06, ORA, (0, yy - .03, zz), (0, PI / 2, 0), bevel=.012)
    eyes(m, .16, 1.72, .88, .05); m.tube([(-.16, 1.5, .96), (0, 1.46, 1.04), (.16, 1.5, .96)], .018, 0x2d4a2c, sides=5)
    for q in (1, -1): m.ball(.022, 0x2d4a2c, (q * .06, 1.63, 1.05), seg=6).tube([(q * .26, .98, .3), (q * .34, .82, .46), (q * .28, .78, .56)], [.08, .07, .05], g, sides=8)
    leg = M().ball(.2, leg_c, (0, -.12, 0), (.8, 1.2, 1), seg=12).cyl(.11, .13, .4, leg_c, (0, -.36, 0), seg=12).ball(.16, leg_c, (0, -.52, .08), (1, .5, 1.3), seg=10); living(name, m, [(-.24, .6, -.05), (.24, .6, -.05)], leg, None)
dinek('dinek', 0x6aae5c, 0xf2e39a, 0x5c9c50); dinek('dinek_f', 0x9a74c0, 0xf4d5ea, 0x8862ae)
def kaczka(name, c):
    m = M().clay([('ball', .3, (0, .3, 0), (.9, .8, 1.15)), ('ball', .21, (0, .68, .16)), ('ball', .12, (0, .42, -.34), (.7, .8, 1))], c, voxel=.035, smooth_iter=4); m.ball(.13, ORA, (0, .64, .4), (1, .42, 1), seg=12); eyes(m, .09, .74, .31, .034)
    for q in (1, -1): m.ball(.19, dark(c, .93), (q * .25, .36, -.04), (.35, .7, 1.1), seg=12)
    living(name, m, back=None)
kaczka('kaczka', 0xf7cf3e); kaczka('kaczka_b', 0xfaf6ea)
def samolot():
    m = M().tube([(0, 0, -1.3), (0, .02, -.4), (0, 0, .5), (0, -.02, 1.0)], [.1, .28, .32, .24], RED, sides=14).box(3.4, .07, .62, YEL, (0, -.12, .3), bevel=.03).box(3.4, .07, .62, YEL, (0, .62, .36), bevel=.03).box(1.2, .06, .36, YEL, (0, .06, -1.2), bevel=.025).box(.06, .5, .4, BLUE, (0, .28, -1.24), bevel=.025).cyl(.1, .14, .2, 0x565360, (0, -.02, 1.12), X90, seg=12).ball(.2, INK, (0, .24, -.12), (1, .5, 1.2), seg=12)
    for x in (-1.2, -.45, .45, 1.2): m.cyl(.025, .025, .74, WHITE, (x, .25, .33), seg=6)
    for x in (-.35, .35): m.cyl(.15, .15, .08, INK, (x, -.5, .5), Z90, seg=14).cyl(.03, .03, .34, WHITE, (x, -.3, .46), seg=6)
    for x in (-1.2, 1.2): m.star(.2, .02, WHITE, (x, .67, .36), (-PI / 2, 0, 0))
    return m
OUT['samolot'] = samolot(); OUT['smiglo'] = M().box(1.1, .12, .03, 0xd9b283, (0, 0, 0), bevel=.012).ball(.07, YEL, (0, 0, .03), seg=8)
def osmiornica():
    c, s = 0xf07d64, 0xffc7b4; m = M().clay([('ball', .34, (0, .52, 0), (1, 1.05, 1))] + [('tube', [(math.sin(a) * .16, .3, math.cos(a) * .16), (math.sin(a) * .36, .1, math.cos(a) * .36), (math.sin(a) * .56, .09, math.cos(a) * .56)], [.12, .09, .06]) for a in [i * PI / 4 + .39 for i in range(8)]], c, voxel=.04, smooth_iter=4); eyes(m, .13, .58, .32, .05); m.tube([(-.08, .42, .33), (0, .39, .35), (.08, .42, .33)], .016, 0x9a3a2c, sides=5)
    for q in (1, -1): m.ball(.05, s, (q * .22, .46, .28), (1, .7, .4), seg=8)
    living('osmiornica', m)
osmiornica()

# ================================================================ the wooden railway and the train between the towns
def loko_z():
    m = M().box(1.2, .3, 2.6, BLUE, (0, .52, 0), bevel=.07).cyl(.44, .44, 1.5, RED, (0, 1.08, .5), X90, seg=22, bevel=.06).cyl(.46, .46, .12, YEL, (0, 1.08, .1), X90, seg=22).cyl(.46, .46, .12, YEL, (0, 1.08, 1.1), X90, seg=22).box(1.2, 1.3, .14, BLUE, (0, 1.3, -.34), bevel=.04).box(1.4, .14, 1.2, YEL, (0, 2.12, -.72), bevel=.05).cyl(.2, .14, .6, INK, (0, 1.75, .9), seg=14).torus(.2, .05, YEL, (0, 2.05, .9), seg=16).ball(.16, YEL, (0, 1.55, .4), seg=12)
    for x in (-.52, .52): m.cyl(.05, .05, 1.0, YEL, (x, 1.6, -1.2), seg=8)
    m.cyl(.16, .16, .06, GLOW, (0, 1.1, 1.28), X90, seg=16); m.prism([(-.6, 0), (.6, 0), (.4, .34), (-.4, .34)], .3, YEL, (0, .2, 1.3), (-.4, 0, 0), bevel=.03)
    for x in (-.6, .6): m.box(.12, .5, 1.0, BLUE, (x, .9, -.75), bevel=.04)
    return m
def wagon_z(c, c2):
    m = M().box(1.2, .22, 2.3, c2, (0, .5, 0), bevel=.06).box(1.0, .1, .5, 0xd9b283, (0, .82, .5), bevel=.03).box(1.0, .1, .5, 0xd9b283, (0, .82, -.5), bevel=.03)
    for x in (-.58, .58): m.box(.1, .42, 2.3, c, (x, .78, 0), bevel=.04)
    for z in (-1.12, 1.12): m.box(1.2, .42, .1, c, (0, .78, z), bevel=.04)
    return m
part('loko_z', loko_z(), wheels=[[-.62, .3, .7], [.62, .3, .7], [-.62, .3, -.7], [.62, .3, -.7]], wr=.3); part('wagon_za', wagon_z(YEL, RED), wheels=[[-.62, .3, .7], [.62, .3, .7], [-.62, .3, -.7], [.62, .3, -.7]], wr=.3); part('wagon_zb', wagon_z(GRN, YEL), wheels=[[-.62, .3, .7], [.62, .3, .7], [-.62, .3, -.7], [.62, .3, -.7]], wr=.3)
OUT['kolo_z'] = M().cyl(.3, .3, .12, 0xd9b283, (0, 0, 0), Z90, seg=20).cyl(.1, .1, .16, RED, (0, 0, 0), Z90, seg=12)
for i in range(4): a = i * PI / 2; OUT['kolo_z'].cyl(.04, .04, .14, 0xa9794f, (0, math.sin(a) * .18, math.cos(a) * .18), Z90, seg=8)

# Full-size carriages lie along x, floor at y = 1. The low half stays, the high half melts when a child is inside.
CL, CW, FY = 10.4, 3.4, 1.0
def bogie(m, xs, r=.42):
    for x in xs:
        for z in (-1.0, 1.0): m.cyl(r, r, .14, 0x565360, (x, r, z), X90, seg=22).cyl(r * .55, r * .55, .18, 0x848d95, (x, r, z), X90, seg=16).cyl(.09, .09, .24, 0xb7bdc2, (x, r, z), X90, seg=8)
def carriage(c, c2, roofc, floor=0xc79c69, open_side=True):
    lo, hi = M(), M(); lo.box(CL, .22, CW, 0x565360, (0, FY - .14, 0), bevel=.04).box(CL - .1, .05, CW - .1, floor, (0, FY, 0), bevel=0)
    for i in range(int(CL / .5)): lo.box(.02, .01, CW - .1, dark(floor, .85), (-CL / 2 + .3 + i * .5, FY + .027, 0), bevel=0)
    bogie(lo, (-4, -3, 3, 4)); lo.box(.5, .2, .3, INK, (CL / 2 + .15, .72, 0), bevel=.04).box(.5, .2, .3, INK, (-CL / 2 - .15, .72, 0), bevel=.04)
    lo.box(CL, 1.0, .12, c, (0, FY + .5, -CW / 2 + .06), bevel=.02).box(CL, .09, .18, c2, (0, FY + 1.0, -CW / 2 + .06), bevel=.02)   # north side
    for x0, x1 in ((-CL / 2, -4.1), (-3.0, 3.0), (4.1, CL / 2)): lo.box(x1 - x0, .62, .12, c, ((x0 + x1) / 2, FY + .31, CW / 2 - .06), bevel=.02).box(x1 - x0, .08, .18, c2, ((x0 + x1) / 2, FY + .64, CW / 2 - .06), bevel=.02)
    for q in (1, -1):
        for z in (-1.16, 1.16): lo.box(.12, 1.0, 1.06, c, (q * (CL / 2 - .06), FY + .5, z), bevel=.02); hi.box(.12, 1.5, 1.06, c, (q * (CL / 2 - .06), FY + 1.75, z), bevel=.02)
        hi.box(.14, .4, CW, c, (q * (CL / 2 - .06), FY + 2.4, 0), bevel=.02)
    n = 5
    for i in range(n + 1): x = -CL / 2 + .1 + i * (CL - .2) / n; hi.box(.2, 1.5, .14, c, (x, FY + 1.75, -CW / 2 + .06), bevel=.02)
    for i in range(n): x = -CL / 2 + (i + .5) * CL / n; hi.box(CL / n - .2, .1, .16, WHITE, (x, FY + 2.05, -CW / 2 + .06), bevel=.02)
    hi.box(CL, .42, .12, c, (0, FY + 2.4, -CW / 2 + .06), bevel=.02).box(CL, .42, .12, c, (0, FY + 2.4, CW / 2 - .06), bevel=.02)
    for x in (-CL / 2 + .1, CL / 2 - .1): hi.box(.16, 1.9, .16, c2, (x, FY + 1.6, CW / 2 - .08), bevel=.03)
    prof = [(math.cos(a) * (CW / 2 + .16), math.sin(a) * .42) for a in [PI * i / 12 for i in range(13)]]; hi.prism(prof, CL + .2, roofc, (0, FY + 2.6, 0), (0, PI / 2, 0))
    for x in (-3.4, 0, 3.4): hi.cyl(.2, .2, .22, 0x848d95, (x, FY + 3.08, -.6), seg=12)
    return lo, hi
def seats(m, xs, c):
    for x in xs:
        for z in (-1.05,): m.box(.62, .1, .95, c, (x, FY + .5, z), bevel=.04).box(.1, .75, .95, c, (x - .3, FY + .85, z), bevel=.04).box(.5, .44, .1, 0x565360, (x, FY + .24, z), bevel=.02)
def w_osob():
    lo, hi = carriage(0x2f6d5c, 0xe3b23c, 0xe9dcc0); seats(lo, (-4.0, -2.6, -1.2, .4, 1.8, 3.2), 0xb0403a)
    for x in (-3.3, 1.1): lo.box(.6, .06, .6, 0xb58455, (x + .1, FY + .75, -1.2), bevel=.02) if False else None
    hi.box(CL - .6, .05, .5, 0xb58455, (0, FY + 2.1, -1.4), bevel=.02); return lo, hi
def w_bar():
    lo, hi = carriage(0x8c3a46, 0xe3b23c, 0xe9dcc0, 0x9fb7a6); lo.box(4.2, .95, .6, 0xb58455, (-1.4, FY + .5, -1.0), bevel=.05).box(4.4, .1, .78, WHITE, (-1.4, FY + 1.02, -1.0), bevel=.04)
    for i in range(5): lo.box(.7, .6, .04, 0x9a6d42, (-3.1 + i * .84, FY + .5, -.69), bevel=.02)
    for x in (2.2, 4.0): lo.cyl(.46, .46, .06, WHITE, (x, FY + .76, -.95), seg=22).cyl(.05, .05, .72, 0x565360, (x, FY + .38, -.95), seg=8)
    return lo, hi
def w_bagaz(): return carriage(0x4a6a9a, 0xf4c645, 0xd8cbb4, 0xb58455)
OUT['w_osob_dol'], OUT['w_osob_gora'] = w_osob(); OUT['w_bar_dol'], OUT['w_bar_gora'] = w_bar(); OUT['w_bagaz_dol'], OUT['w_bagaz_gora'] = w_bagaz()
@kit
def w_plaski():
    m = M().box(CL, .22, CW, 0x565360, (0, FY - .14, 0), bevel=.04).box(CL - .1, .05, CW - .1, 0xb58455, (0, FY, 0), bevel=0); bogie(m, (-4, -3, 3, 4))
    for i in range(20): m.box(.03, .012, CW - .1, 0x8f6740, (-CL / 2 + .3 + i * .52, FY + .026, 0), bevel=0)
    for x0, x1 in ((-CL / 2, CL / 2),): m.box(CL, .5, .1, 0xd8483f, (0, FY + .25, -CW / 2 + .06), bevel=.03).box(CL, .3, .1, 0xd8483f, (0, FY + .15, CW / 2 - .06), bevel=.03)
    return m.box(.5, .2, .3, INK, (CL / 2 + .15, .72, 0), bevel=.04).box(.5, .2, .3, INK, (-CL / 2 - .15, .72, 0), bevel=.04)
@kit
def lokomotywa():
    """Points to +x. The cab is at the back, open to the camera."""
    g, r = 0x2f6d5c, 0xc0453e; m = M().box(9.6, .3, 2.7, INK, (0, 1.02, 0), bevel=.05); bogie(m, (3.6, 2.6)); 
    for x in (-3.2, -1.5, .2):
        for z in (-1.05, 1.05): m.cyl(.72, .72, .16, r, (x, .74, z), X90, seg=26).torus(.72, .07, 0x848d95, (x, .74, z), X90, seg=28, sides=6).cyl(.16, .16, .24, 0xb7bdc2, (x, .74, z), X90, seg=10)
    m.box(4.2, .14, .1, 0xb7bdc2, (-1.5, .62, 1.2), bevel=.03); m.cyl(1.02, 1.02, 5.6, g, (1.5, 2.2, 0), Z90, seg=30, bevel=.06)
    for x in (-.8, .9, 2.6, 4.15): m.cyl(1.05, 1.05, .12, 0xe3b23c, (x, 2.2, 0), Z90, seg=30)
    m.cyl(.94, .94, .2, INK, (4.36, 2.2, 0), Z90, seg=28).cyl(.36, .36, .2, GLOW, (4.5, 2.95, 0), Z90, seg=20).torus(.36, .06, 0xe3b23c, (4.58, 2.95, 0), Z90, seg=22).lathe([(.3, 0), (.26, .5), (.46, 1.1), (.5, 1.2), (.34, 1.2)], INK, (3.4, 3.1, 0), seg=20).torus(.48, .06, r, (3.4, 4.25, 0), seg=20)
    m.dome(.42, 0xe3b23c, (1.7, 3.12, 0), (1, 1.2, 1), seg=20).dome(.34, 0xe3b23c, (.1, 3.14, 0), (1, 1, 1), seg=18)
    m.prism([(-1.3, 0), (1.3, 0), (.9, .8), (-.9, .8)], .3, r, (4.95, .3, 0), (0, PI / 2, 0), bevel=.04)
    m.box(.2, 2.6, 2.7, g, (-1.4, 2.45, 0), bevel=.04).box(.24, .6, .6, GLOW, (-1.38, 3.05, .8), bevel=.03).box(.24, .6, .6, GLOW, (-1.38, 3.05, -.8), bevel=.03).cyl(.4, .4, .1, 0xf0682f, (-1.53, 1.75, 0), Z90, seg=20).torus(.42, .07, INK, (-1.54, 1.75, 0), Z90, seg=20)
    m.box(3.2, 1.0, .14, g, (-3.1, 1.6, -1.28), bevel=.03).box(1.0, .5, .14, g, (-4.2, 1.35, 1.28), bevel=.03)
    for x, z in ((-4.6, -1.25), (-4.6, 1.25)): m.cyl(.06, .06, 2.4, 0xe3b23c, (x, 2.5, z), seg=8)
    return m
OUT['loko_dach'] = M().prism([(math.cos(PI * i / 12) * 1.55, math.sin(PI * i / 12) * .36) for i in range(13)], 3.6, 0xc0453e, (-3.0, 3.72, 0), (0, PI / 2, 0))
@kit
def tender():
    m = M().box(4.6, .3, 2.9, INK, (0, .95, 0), bevel=.05); bogie(m, (-1.5, 1.5)); g = 0x2f6d5c
    for z in (-1.36, 1.36): m.box(4.6, 1.2, .14, g, (0, 1.7, z), bevel=.03).box(4.6, .1, .2, 0xe3b23c, (0, 2.3, z), bevel=.03)
    m.box(.14, 1.2, 2.8, g, (-2.26, 1.7, 0), bevel=.03); r = random.Random(6)
    for i in range(46): m.ball(r.uniform(.2, .34), [0x34323c, 0x45424c, 0x2b2932][i % 3], (r.uniform(-2.0, 1.0), 1.25 + r.uniform(0, .5), r.uniform(-1.1, 1.1)), seg=6, r=(r.random() * 3, r.random() * 3, 0))
    return m
@prop
def wegiel():
    m = M().ball(.2, 0x34323c, (0, 0, 0), (1.1, .85, 1), seg=6).ball(.14, 0x45424c, (.1, .06, .06), seg=6).ball(.12, 0x2b2932, (-.1, -.03, .06), seg=6); return m
@kit
def kozly(): return M().box(.3, 1.3, .3, 0x85593a, (-.2, .65, -.7), bevel=.04).box(.3, 1.3, .3, 0x85593a, (-.2, .65, .7), bevel=.04).box(.3, .5, 2.4, RED, (0, 1.1, 0), bevel=.05).box(.32, .5, .4, WHITE, (.01, 1.1, -.6), bevel=.03).box(.32, .5, .4, WHITE, (.01, 1.1, .6), bevel=.03).cyl(.2, .2, .2, INK, (.24, 1.1, .7), Z90).cyl(.2, .2, .2, INK, (.24, 1.1, -.7), Z90)
@kit
def zegar_st():
    m = M().cyl(.2, .26, .2, INK, (0, .1, 0)).cyl(.06, .08, 3, INK, (0, 1.6, 0), seg=10).cyl(.44, .44, .22, INK, (0, 3.3, 0), X90, seg=26).cyl(.38, .38, .24, GLOW, (0, 3.3, 0), X90, seg=26)
    return m.box(.04, .26, .02, INK, (0, 3.4, .13), bevel=0).box(.2, .04, .02, INK, (.08, 3.3, .13), bevel=0)
def tablica(t):
    m = M(); m.cyl(.05, .05, 2.4, INK, (-1.15, 1.2, 0), seg=8).cyl(.05, .05, 2.4, INK, (1.15, 1.2, 0), seg=8).box(2.8, .8, .1, 0x2f5d8c, (0, 2.2, 0), bevel=.03).box(2.66, .66, .11, WHITE, (0, 2.2, 0), bevel=.02); return pila_txt(m, .4, 0x2f5d8c, (0, 2.2, .07), .03) if t == 'PIŁA' else m.text(t, .4, 0x2f5d8c, (0, 2.2, .07), depth=.03)
OUT['tablica_nerja'], OUT['tablica_pila'] = tablica('NERJA'), tablica('PIŁA')

if __name__ == '__main__':
    big = sorted(((m.tris, k) for k, m in OUT.items()), reverse=True)[:14]; print(big)
    save('zabawki', OUT)
