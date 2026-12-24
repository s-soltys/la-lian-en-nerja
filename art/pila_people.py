"""
People of the Polish winter level. Gaia and Elian get warm clothes; everybody else here is new.
  tools/bl.sh art/pila_people.py            (all -> pila_people.pakz)      ... art/pila_people.py dziadek babcia   (some -> people_test.pakz)
"""
import sys, os, inspect
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import people
from people import *

CAST = {}
def cast(f): CAST[f.__name__] = f; return f


def rework(f, *swaps):
    """The same child in other clothes: swap single lines of the summer recipe, so face and hair stay identical."""
    s = inspect.getsource(f).replace('@cast\n', '')
    for a, b in swaps:
        assert a in s, (f.__name__, a); s = s.replace(a, b)
    env = dict(vars(people), knit=knit, boots=boots); exec(s, env); return env[f.__name__]


def knit(p, y, c, c2, n=26, h=.02, lift=.02):
    """A knitted zigzag band round the chest."""
    m = M(); w = p.sh * 1.0; yy = p.L + p.T * y
    for i in range(n):
        x = -w * .72 + i / (n - 1) * w * 1.44; m.box(w * 1.44 / n * 1.05, h, .006, c if i % 2 else c2, (x, (h * .55 if i % 2 else 0), 0), bevel=0)
    q = M()
    for a, b, cc in zip(m.p, m.n, m.c): q.p.append(a); q.n.append(b); q.c.append(cc)
    return p.decal(q, 0, yy, lift)


def boots(p, c, fur=WHITE, sole=0x4a3a34):
    p.shoes(c, sole, high=True, size=1.1); k = p.k * 1.1 * (1.08 if p.kid else 1)
    for q, t in ((1, 'L'), (-1, 'R')):
        x = q * p.hip * 1.03; m = M()
        for i in range(9): a = i / 9 * 2 * PI; m.ball(.022 * k, fur, (x + math.sin(a) * .042 * k, .165 * k, math.cos(a) * .046 * k - .004), seg=7)
        p.skin_on(m, 'shin' + t)
    return p


gaia = rework(people.gaia,
    ('p.legs(None, sock=0xfaf4ea, sock_h=1.0); p.shoes(0xdca65a, WHITE, high=True, lace=WHITE, spots=0x5a3b27)', 'p.legs(None, sock=0xe9628f, sock_h=1.0); boots(p, 0xb06a3c)'),
    ('p.arms(navy, .3, 1.16, cuff=0x5457a0)', 'p.arms(navy, .95, 1.22, cuff=0x5457a0)'),
    ('return p.done(kid=1)', 'scarf(p, 0xf2b632, 0xf7cf66); return p.done(kid=1)'))
elian = rework(people.elian,
    ('p.legs(0xd6483f, .46, 1.12, cuff=WHITE, sock=WHITE, sock_h=.2, stripes=lambda q, x: (0xd6483f if int((math.atan2(q[0] - x, q[2]) + PI) / (2 * PI) * 14) % 2 else WHITE), flare=1.1)', 'p.legs(0xd6483f, .97, 1.12, cuff=0xb83a33)'),
    ('stripes=lambda q: (0xd6483f if int((q[0] + 1) / .021) % 2 else WHITE)', 'stripes=None'),
    ('p.shoes(0x35b5ab, WHITE, lace=WHITE)', 'boots(p, 0x35b5ab)'), ('p.arms(tee, .4, 1.22, cuff=0x46444e)', 'p.arms(tee, .95, 1.24, cuff=0x46444e)'),
    ('return p.done(kid=1)', 'scarf(p, 0x35b5ab, 0x7fd6cc); return p.done(kid=1)'))
CAST.update(gaia=gaia, elian=elian)


@cast
def dziadek():
    """Older, a full head of silver hair, a checked shirt under a moss-green cardigan with leather buttons."""
    p = Person(1.74, R=.174, leg=.445, torso=.292, sh=.178, hip=.083, arm=.33, thick=1.03, skin=0xf0bd9a, belly=.05, jaw=1.06); h, h2 = 0xc9c8c6, 0xadacab; sh = 0xe8e2d4
    p.legs(0x5b5f6e, .98, 1.05); p.body(0x5b5f6e, -.16, .1, .006); p.shoes(0x7a5238, 0x5a3a28); slip = 0x8f6b45
    p.body(sh, .3, 1.0, .010, dense=22, stripes=lambda q: 0xb4543f if int((q[1] + 9) / .022) % 3 == 0 or int((q[0] + 9) / .03) % 3 == 0 else None); collar(p, 0xb4543f, .5)
    k = 0x6f8456; p.body(k, -.04, .9, .021, .008, stripes=lambda q: sh if q[2] > .05 and abs(q[0]) < max(0, (q[1] - p.L - p.T * .5)) * .42 else None); p.arms(k, .95, 1.25, cuff=0x56683f); buttons(p, slip, 4, .05, .46)
    m = M()
    for q in (1, -1): m.box(.075, .06, .01, 0x5f7349, (q * .098, p.L + p.T * .16, p.surf(p.L + p.T * .16, .098, .022)), (0, q * .55, 0), bevel=.004)
    p.skin_on(m, p.wt_torso); p.head(nose=.2, cheeks=1.05, blush=.7, long=1.03); p.face(eye=.095, brow=0xb4b2af, brow_w=1.55, mouth=1.15, tall=1.25)
    p.cap_hair(h, .54, -.32, 1.06, side=.22)
    for i in range(9): u = i / 8 * 2 - 1; p.lock([(u * .5 - .16, 1.0 - abs(u) * .2, -.3), (u * .62 - .02, 1.17 - abs(u) * .24, .3), (u * .74 + .2, .82 - abs(u) * .16, .84 - abs(u) * .2)], [.16, .19, .06], h2 if i % 3 == 1 else h)
    for q in (1, -1):
        for i in range(3): p.lock([(q * .93, .5 - i * .1, .22 - i * .24), (q * 1.02, .2 - i * .06, .2 - i * .26), (q * .98, -.12 - i * .05, .14 - i * .27)], [.11, .14, .06], h2 if i % 2 else h)
    e = M()  # laugh lines
    for q in (1, -1): e.tube([(q * .34, -.2, .985), (q * .45, -.36, .93), (q * .44, -.5, .86)], .014, 0xd59a78, sides=5, steps=2)
    return p.on_head(e).done()


@cast
def babcia():
    """Fairly short, short dark blonde hair, waved, just over the ears, a raspberry jumper and an apron with hearts."""
    p = Person(1.5, R=.17, leg=.42, torso=.298, sh=.152, hip=.075, arm=.33, thick=1.0, skin=0xf4c6a4, girl=True, belly=.03, jaw=1.03); c = [0xa07d4c, 0xb48f5a, 0x8c6c40]; j = 0xb8456a
    p.legs(None, sock=0x6b5a72, sock_h=1.0); p.shoes(0x8a4a5c, 0xf2dfe0); p.body(j, -.05, 1.0, .014); p.arms(j, .9, 1.3, cuff=0x963555); p.skirt(0x5d5470, .24, .68, 1.42, .04, 8, hem=0x4a4259); apron(p, 0xfaf1df, True, .5, 0xd64a40, (.24, .68, 1.42))
    for x, y, s in ((-.045, .56, 1), (.045, .5, .8), (0, .36, 1.1)):
        d = M(); r = .017 * s; d.ball(r * .72, 'red', (-r * .5, r * .35, 0), (1, 1, .3), seg=8).ball(r * .72, 'red', (r * .5, r * .35, 0), (1, 1, .3), seg=8).prism([(-r * 1.12, r * .2), (r * 1.12, r * .2), (0, -r * 1.35)], .006, 'red'); p.decal(d, x, p.L + p.T * y, .028)
    p.head(nose=.14, cheeks=1.1, blush=.75); p.face(eye=.1, brow=0x7d6140, brow_w=.85, mouth=1.15, lash=True, lips=0xc04a56); p.cap_hair(c[0], .52, -.5, 1.07, side=.35)
    for i in range(17): a = .82 + i / 16 * (2 * PI - 1.64); s_, k_ = math.sin(a), math.cos(a); p.lock([(s_ * .5, .96, k_ * .48 - .05), (s_ * 1.02, .45, k_ * .98 - .04), (s_ * 1.14, .1, k_ * 1.08 - .05), (s_ * 1.1, -.16, k_ * 1.04 - .04), (s_ * .97, -.34 - .05 * (i % 2), k_ * .93)], [.14, .2, .23, .18, .07], c[i % 3])
    for i in range(8): u = i / 7 * 2 - 1; p.lock([(-.22 + u * .1, 1.1, .05), (u * .48 - .05, 1.02, .6), (u * .78 + .08, .6, .86 - abs(u) * .2), (u * .98 + .05, .28, .72 - abs(u) * .3)], [.12, .17, .15, .05], c[(i + 1) % 3])
    e = M()
    for q in (1, -1): e.ball(.055, 'gold', (q * .97, -.24, .02), seg=8)
    n = M()
    for i in range(11): a = (i / 10 - .5) * 2.2; y = p.L + p.T * (.95 - .1 * math.cos(a)); n.ball(.0105, 0xf7f1e4, (math.sin(a) * .06, y, p.surf(y, math.sin(a) * .06, .02)), seg=7)
    p.skin_on(n, 'spine'); return p.on_head(e).done()


@cast
def szymon():
    """The young uncle: dark blond hair tied in a small ponytail, a blue hoodie, jeans."""
    p = Person(1.82, R=.17, leg=.462, torso=.282, sh=.174, hip=.08, arm=.335, thick=.97, skin=0xf2c09c, waist=.95); c = [0x94733f, 0xa9864e, 0x806236]; hd = 0x3f6f9e; L, T = p.L, p.T
    p.legs(0x3f4a5e, .98, 1.02, cuff=0x556178); p.body(0x3f4a5e, -.16, .1, .006); p.shoes(0xf0ece2, 0xf08a35, lace=0xf08a35); p.body(hd, -.03, 1.0, .019, .006); p.arms(hd, .97, 1.24, cuff=0x315a83)
    m = M(); y = L + T * .2  # pocket, strings and hood
    m.prism([(-.085, -.04), (.085, -.04), (.085, 0), (.055, .05), (-.055, .05), (-.085, 0)], .008, 0x376591, bevel=.002); p.decal(m, 0, y, .02)
    s = M()
    for q in (1, -1): s.tube([(q * .035, L + T * .92, p.surf(L + T * .92, .035, .022)), (q * .04, L + T * .8, p.surf(L + T * .8, .04, .024)), (q * .038, L + T * .7, p.surf(L + T * .7, .038, .026))], .0055, WHITE, sides=6).ball(.009, 'orange', (q * .038, L + T * .69, p.surf(L + T * .69, .038, .026)), seg=6)
    s.torus(.082, .034, hd, (0, L + T * .985, -.012), (-.2, 0, 0), seg=20, sides=8, s=(1.08, 1, 1.15)).ball(.09, 0x376591, (0, L + T * .9, -.115), (1.15, .95, .6), seg=14); p.skin_on(s, 'spine')
    p.head(nose=.16, cheeks=.94, blush=.4, long=1.05); p.face(eye=.1, brow=0x6f552f, brow_w=1.15, mouth=1.2, lips=0x9a4c44); p.cap_hair(c[0], .56, -.36, 1.05, side=.22)
    for i in range(18): a = .5 + i / 17 * (2 * PI - 1.0); s_, k_ = math.sin(a), math.cos(a); p.lock([(s_ * .96, .52 if k_ > .3 else .02, k_ * .96 - .02), (s_ * .84, .86 if k_ > 0 else .5, k_ * .74 - .3), (s_ * .14, .62, -.98)], [.1, .15, .1], c[i % 3])
    for i in range(5): u = i / 4 * 2 - 1; p.lock([(u * .42, .62, .92 - abs(u) * .14), (u * .4, .98, .56), (u * .3, 1.1, -.1), (u * .1, .74, -.9)], [.08, .15, .16, .1], c[(i + 1) % 3])
    p.on_head(M().torus(.12, .06, 0x33303a, (0, .6, -1.02), (1.15, 0, 0), seg=14), 'hair')  # a small one
    for i in range(5): a = i * 1.257; p.lock([(math.cos(a) * .05, .6, -1.03), (math.cos(a) * .13, .52, -1.26), (math.cos(a) * .12, .22, -1.36 + math.sin(a) * .06), (math.cos(a) * .05, -.02 - .05 * (i % 2), -1.26)], [.09, .13, .11, .03], c[i % 3], 'hair')
    return p.done()


# ================================================================ the family who came to visit
@cast
def tomek():
    """Tall and quite bald, a bordeaux jumper with a snowflake band, a grey scarf."""
    p = Person(1.96, R=.166, leg=.475, torso=.285, sh=.18, hip=.081, arm=.338, thick=1.0, skin=0xf0bd9a, jaw=1.08); j = 0x8c2f3f
    p.legs(0x5a4c40, .98, 1.03); p.body(0x5a4c40, -.16, .1, .006); p.shoes(0x4a3426, 0x33261e); p.body(j, -.05, 1.0, .017, .005); p.arms(j, .96, 1.24, cuff=0x74253a); knit(p, .6, WHITE, 0xe9c9c0); knit(p, .52, WHITE, 0xe9c9c0); scarf(p, 0x8a9099, 0xa7adb5)
    p.head(nose=.2, cheeks=.98, blush=.55, long=1.06); p.face(eye=.1, brow=0x5a4230, brow_w=1.5, mouth=1.3); return p.done()

@cast
def sylwia():
    """Tomek's wife: shorter, black hair to the shoulders, a teal coat dress and a yellow scarf."""
    p = Person(1.58, R=.168, leg=.435, torso=.29, sh=.147, hip=.073, arm=.33, thick=.94, girl=True, waist=.9); c = [0x24222b, 0x302d39, 0x1b1a21]; j = 0x24908a
    p.legs(None, sock=0x33324a, sock_h=1.0); boots(p, 0x5a3426); p.body(j, -.05, 1.0, .015); p.arms(j, .96, 1.24, cuff=0x1b746f); p.skirt(j, .24, .5, 1.3, .03, 8, hem=0x1b746f); buttons(p, 'gold', 4, .1, .8); scarf(p, 0xf2b632, 0xf7cf66)
    p.head(nose=.13, cheeks=1.0, blush=.8); p.face(eye=.105, brow=0x24222b, lash=True, mouth=1.2, lips=0xc93a4a); p.cap_hair(c[0], .53, -.5, 1.06, side=.3)
    for i in range(18): a = .84 + i / 17 * (2 * PI - 1.68); s_, k_ = math.sin(a), math.cos(a); p.lock([(s_ * .5, .97, k_ * .48 - .05), (s_ * 1.03, .4, k_ * .98 - .05), (s_ * 1.12, -.3, k_ * 1.04 - .08), (s_ * 1.1, -.85, k_ * 1.0 - .08), (s_ * 1.0, -1.12, k_ * .92 - .06)], [.14, .19, .2, .17, .06], c[i % 3])
    for i in range(7): u = i / 6 * 2 - 1; p.lock([(.2 + u * .1, 1.1, .05), (u * .5 + .05, 1.02, .58), (u * .8 - .05, .6, .86 - abs(u) * .2), (u * 1.0, .2, .66 - abs(u) * .3)], [.12, .16, .14, .05], c[(i + 1) % 3])
    e = M(); [e.ball(.055, 'gold', (q * 1.0, -.3, .3), seg=8) for q in (1, -1)]; return p.on_head(e).done()

@cast
def natalia():
    """Their grown-up daughter, very tall, long blonde hair, a cream jumper and mustard trousers."""
    p = Person(1.9, R=.158, leg=.49, torso=.268, sh=.148, hip=.071, arm=.337, thick=.87, girl=True, waist=.88); c = [0xecc873, 0xf5da94, 0xddb55c]; j = 0xf3e6cf
    p.legs(0x4f6d9c, .97, .96); p.body(0x4f6d9c, -.16, .1, .006); boots(p, 0xc98a4a); p.body(j, -.06, 1.0, .017, .005); p.arms(j, .97, 1.26, cuff=0xe0cfae); knit(p, .62, 0x9a6cc8, 0xc6a6e4); knit(p, .54, 0x9a6cc8, 0xc6a6e4)
    p.head(nose=.12, cheeks=.97, blush=.85, long=1.03); p.face(eye=.11, brow=0xb08a45, lash=True, mouth=1.25, lips=0xd9606c); p.cap_hair(c[0], .54, -.5, 1.05, side=.25)
    for i in range(18): a = .86 + i / 17 * (2 * PI - 1.72); s_, k_ = math.sin(a), math.cos(a); p.lock([(s_ * .5, .97, k_ * .48 - .05), (s_ * 1.02, .4, k_ * .98 - .06), (s_ * 1.08, -.4, k_ * 1.02 - .1), (s_ * 1.1, -1.15, k_ * .96 - .16), (s_ * .95, -1.9 - .1 * (i % 2), k_ * .8 - .22)], [.14, .18, .19, .18, .05], c[i % 3], 'hair' if k_ < -.2 else 'head')
    for q in (1, -1):
        for i in range(3): p.lock([(q * .02, 1.1, -.05 + i * .1), (q * (.4 + i * .06), .98, .55), (q * (.82 + i * .04), .5, .66), (q * 1.0, -.1, .4)], [.1, .15, .14, .05], c[(i + 1) % 3])
    return p.done()


# ================================================================ neighbours, wrapped up warm
def warm(p, coat, trim, trousers, boot, sc=None, long=.0, sleeve=1.42, zipc=None, quilt=True):
    """Winter coat, boots and scarf."""
    d = dark(coat, .9); p.legs(trousers, .96, 1.12); boots(p, boot); p.body(coat, -.18 - long, 1.0, .03, .012, seg=26, dense=20, stripes=(lambda q: d if int((q[1] + 9) / .052) % 2 else None) if quilt else None); p.arms(coat, .98, sleeve, cuff=trim, glove=trim)
    m = M(); y0, y1 = p.L - p.T * .14, p.L + p.T * .9
    m.tube([(0, y0 + (y1 - y0) * i / 8, p.surf(max(y0 + (y1 - y0) * i / 8, p.L), 0, .033)) for i in range(9)], .008, zipc or trim, sides=6, curve=False); p.skin_on(m, p.wt_torso)
    if sc: scarf(p, *sc)
    return p

def bobble(p, c, c2, pom=WHITE):
    """Knitted hat with a pompom, part of the model."""
    k = 1.2 if p.kid else 1.15; m = M().dome(k, c, (0, .3, -.04), (1, 1.0, 1), seg=22, cut=.5, closed=False).torus(k - .03, .13, c2, (0, .34, -.04), seg=24, sides=8, s=(1, 1.3, 1))
    for i in range(14): a = i / 14 * 2 * PI; m.tube([(math.sin(a) * k * .985, .5, math.cos(a) * k * .985 - .04), (math.sin(a) * k * .87, .3 + k * .5, math.cos(a) * k * .87 - .04), (math.sin(a) * k * .4, .3 + k * .925, math.cos(a) * k * .4 - .04)], .03, c2, sides=5, steps=2)
    m.ball(.27, pom, (0, .42 + k, -.04), seg=12); up = .2 if p.kid else .06; m.p = [a + np.array((0, up, -up * .3)) for a in m.p]; p.on_head(m); p.meta['hat'] = round(p.meta['hat'] + p.R * .22, 4); return p

@cast
def halina():
    p = Person(1.6, R=.17, leg=.43, torso=.295, sh=.156, hip=.076, arm=.33, thick=1.0, girl=True, belly=.03); warm(p, 0x8a5aa0, 0xe9d8f0, 0x4b4458, 0x6b3f52, (0xf4c645, 0xe0ae2c), .12)
    p.head(nose=.17, cheeks=1.08, blush=.9); p.face(brow=0x8d8a86, lash=True, mouth=1.1, lips=0xb8354f); glasses(p, 0x3cb3a6, .23); p.cap_hair(0xb5532f, .5, -.4, 1.06, side=.3)
    for i in range(14): a = .8 + i / 13 * (2 * PI - 1.6); p.curl(a, .4, -.45, 1.0, [0xb5532f, 0xcb6a3f][i % 2], thick=.15, coil=.12, turns=1.3, phase=i)
    m = M().dome(1.12, 0xe9d8f0, (0, .36, -.06), (1, .85, 1), seg=20, cut=.5).torus(1.08, .14, 0xf7f1fa, (0, .4, -.06), seg=22, sides=8); return p.on_head(m).done()

@cast
def zbyszek():
    p = Person(1.78, R=.176, leg=.44, torso=.3, sh=.188, hip=.086, arm=.325, thick=1.1, skin=0xf0b794, belly=.09, jaw=1.12); warm(p, 0xd8653a, 0x3a3b46, 0x3d4252, 0x3a3b46, None, .04)
    m = M()
    for q in (.28, .62): yy = p.L + p.T * q; m.torus(1, .012, 0xf4e067, (0, yy, p.belly * .3), s=(p.sh * .98 + .03, 1, .15 + p.belly * .5), seg=24, sides=6)
    p.skin_on(m, p.wt_torso); p.head(nose=.24, cheeks=1.1, blush=.9); p.face(brow=0x6b4a30, brow_w=1.6, mouth=1.1); short_hair(p, 0x6b4a30, .5, -.3, top=False); moustache(p, 0x6b4a30, 1.25); u = M()  # a furry hat with ear flaps
    u.dome(1.14, 0x7a5a44, (0, .34, -.06), (1, .95, 1), seg=20, cut=.5).box(1.35, .5, .2, 0x5a4030, (0, .68, .98), (-.15, 0, 0), bevel=.09)
    for q in (1, -1): u.box(.22, .95, .62, 0x5a4030, (q * 1.06, .02, -.08), (0, 0, q * .1), bevel=.1)
    return p.on_head(u).done()

@cast
def trener():
    p = Person(1.8, R=.172, leg=.462, torso=.284, sh=.18, hip=.08, arm=.335, thick=1.0, skin='skin'); warm(p, 0x2f6b57, WHITE, 0x2f6b57, 0xe9e6de, None, quilt=False)
    m = M()
    for x in (-1, 1): m.box(.012, p.T * .9, .006, WHITE, (x * .1, p.L + p.T * .42, p.surf(p.L + p.T * .42, .1, .034)), (0, x * .5, 0), bevel=0)
    m.tube([(-.05, p.L + p.T * .95, .08), (0, p.L + p.T * .62, p.surf(p.L + p.T * .62, 0, .045)), (.05, p.L + p.T * .95, .08)], .005, 'red', sides=5).ball(.02, 'gold', (0, p.L + p.T * .59, p.surf(p.L + p.T * .59, 0, .05)), (1, .8, .8)); p.skin_on(m, p.wt_torso)
    p.head(nose=.18, cheeks=.95, blush=.6); p.face(brow=0x3a2c26, brow_w=1.4, mouth=1.15); short_hair(p, 0x3a2c26, .5, -.25); beard(p, 0x4a3830, .8, stubble=True); return bobble(p, 0x2f6b57, WHITE, 0xf4c645).done()

@cast
def kasia():
    p = Person(1.7, R=.166, leg=.475, torso=.27, sh=.148, hip=.072, arm=.33, thick=.88, girl=True, waist=.86); p.legs(0x33324a, .97, .92, cuff=0xf0589a); p.body(0x33324a, -.16, .1, .006); p.shoes(0xf0589a, WHITE, lace=WHITE); p.body(0xf0589a, .0, 1.0, .013, .004); p.arms(0xf0589a, .97, 1.12, cuff=0x33324a, glove=0x33324a)
    p.decal(M().prism([(-.1, 0), (.02, .0), (.1, .05), (.1, .075), (.0, .028), (-.1, .028)], .004, 0xf7e067), 0, p.L + p.T * .55, .016); p.head(nose=.13, cheeks=1.0, blush=1.0); p.face(brow=0x4a2f22, lash=True, mouth=1.15); p.cap_hair(0x5a3826, .54, -.4, 1.05, side=.25); ponytail(p, 0x5a3826, 0x70492f, length=1.3, tie=0xf7e067)
    h = M().torus(1.09, .13, 0xf7e067, (0, .42, -.02), (-.12, 0, 0), seg=24, sides=8, s=(1, 1.7, 1)); return p.on_head(h).done()

@cast
def lesniczy():
    p = Person(1.82, R=.174, leg=.455, torso=.29, sh=.182, hip=.083, arm=.33, thick=1.04, skin=0xe9b08c); warm(p, 0x4f6b44, 0x3a5033, 0x5a4a3a, 0x4a3426, (0xa8462f, 0x8c3826), .1, quilt=False); buttons(p, 'gold', 4, .1, .7)
    p.head(nose=.2, cheeks=1.0, blush=.6, long=1.04); p.face(brow=0x7a4a2a, brow_w=1.5); p.cap_hair(0x8a5530, .5, -.3, 1.05); beard(p, 0x9a6238, 1.0, 0x844f2b, .2)
    h = M().cyl(1.62, 1.68, .09, 0x3f5836, (0, .56, -.02), seg=26).cyl(.86, 1.08, .8, 0x4f6b44, (0, .98, -.04), seg=22).torus(1.06, .07, 0xa8462f, (0, .66, -.04), seg=22).tube([(.98, .7, -.1), (1.12, 1.15, -.3), (1.02, 1.55, -.55)], [.03, .1, .02], WHITE, sides=6, flat=.3); return p.on_head(h).done()

@cast
def grazyna():
    p = Person(1.62, R=.17, leg=.44, torso=.29, sh=.158, hip=.078, arm=.33, thick=1.04, girl=True, belly=.045); p.legs(0x3f4a6a, .97); p.body(0x3f4a6a, -.16, .1, .006); boots(p, 0x5a4450); p.body(0xf0a83c, .0, 1.0, .013); p.arms(0xf0a83c, .95, 1.25, cuff=0xd28c28); p.body(0xc8453f, -.1, .86, .028, .008); apron(p, 0x3b7a5a, True, .3, 0xf4c645)
    p.head(nose=.15, cheeks=1.12, blush=.85); p.face(brow=0x8a5a2a, lash=True, mouth=1.25, lips=0xd03a4a); bun(p, 0xe9c36a, 0xd6ab4e, (0, 1.1, -.3), .4); fringe(p, 0xe9c36a, 6, .98, .5, .62, c2=0xd6ab4e); return p.done()

@cast
def listonosz():
    p = Person(1.76, R=.17, leg=.46, torso=.284, sh=.172, hip=.08, arm=.332, thick=.98); warm(p, 0x2f4f86, 0xf4c645, 0x2b3550, 0x3a3b46, (0xd64a40, 0xb83a33), quilt=False); m = M(); y = p.L + p.T * .05
    m.box(.24, .2, .1, 0xa8703f, (-.24, y - .03, .02), (0, .2, .08), bevel=.02).box(.25, .1, .02, 0x8a5a30, (-.242, y + .03, .078), (.08, .2, .08), bevel=.01).box(.1, .07, .02, WHITE, (-.2, y + .1, .02), (0, .2, .3), bevel=.004); p.skin_on(m, 'hips')
    p.head(nose=.19, cheeks=.96, blush=.8); p.face(brow=0x4a3526, brow_w=1.2, mouth=1.15); short_hair(p, 0x4a3526, .5, -.3, top=False)
    h = M().cyl(1.16, 1.12, .66, 0x2f4f86, (0, .84, -.04), seg=24).cyl(1.0, 1.0, .06, 0xf4c645, (0, .52, -.04)).prism([(-.8, 0), (.8, 0), (.62, .42), (0, .62), (-.62, .42)], .07, 0x243d68, (0, .5, .86), (PI / 2 + .22, 0, 0)).torus(1.11, .05, 'gold', (0, .55, -.04), seg=24); return p.on_head(h).done()

@cast
def traktorzysta():
    p = Person(1.74, R=.178, leg=.44, torso=.295, sh=.186, hip=.085, arm=.325, thick=1.08, skin=0xe9a884, belly=.06); warm(p, 0x7a4f34, 0xf1e3c8, 0x3f5a86, 0x3a3b46, (0x4f8f5a, 0x3b7146), quilt=False)
    p.head(nose=.23, cheeks=1.1, blush=1.0); p.face(brow=0x3b2a20, brow_w=1.5, mouth=1.2); short_hair(p, 0x3b2a20, .5, -.3, top=False); beard(p, 0x4a3426, .9); return bobble(p, 0x4f8f5a, 0xf4c645, 0xd64a40).done()

@cast
def kuba():
    p = Person(1.16, R=.183, leg=.36, torso=.265, sh=.12, hip=.058, arm=.32, thick=1.0, skin=0xf4c3a0, kid=True); warm(p, 0x3f73a8, 0xeebf45, 0x34406b, 0xd64a40, (0xd64a40, 0xb83a33), .05)
    p.head(nose=.13, cheeks=1.15, blush=1.1); p.face(eye=.125, brow=0x8a5a30, mouth=1.25, eye_y=.03, freckles=True); p.cap_hair(0xb8702f, .5, -.35, 1.05, side=.3); fringe(p, 0xb8702f, 6, .9, .38, .6, c2=0xcf8842); return bobble(p, 0xd64a40, WHITE, 0xeebf45).done(kid=1)

@cast
def zuzia():
    p = Person(1.1, R=.182, leg=.355, torso=.265, sh=.114, hip=.056, arm=.32, thick=.95, skin=0xf6cdb0, girl=True, kid=True); warm(p, 0xe9628f, WHITE, 0x7a5fa8, 0xfaf3e6, (0x9a6cc8, 0xb58ad8), .14)
    p.head(nose=.11, cheeks=1.15, blush=1.2); p.face(eye=.125, brow=0xa8844a, lash=True, mouth=1.2, eye_y=.03); p.cap_hair(0xe6c069, .52, -.4, 1.05, side=.3); fringe(p, 0xe6c069, 6, .9, .36, .6, c2=0xf2d68c)
    for q in (1, -1):  # plaits
        for i in range(5): p.on_head(M().ball(.17 - i * .012, 0xe6c069 if i % 2 else 0xf2d68c, (q * (.92 + .04 * i), -.35 - i * .24, .1 + .05 * i), (1, .85, 1), seg=9), 'hair')
        p.on_head(M().ball(.12, 0x9a6cc8, (q * 1.1, -1.5, .32), seg=8), 'hair')
    return bobble(p, 0x9a6cc8, WHITE, 0xf2aac2).done(kid=1)

@cast
def stas():
    p = Person(1.0, R=.184, leg=.345, torso=.265, sh=.112, hip=.056, arm=.31, thick=1.02, skin=0xf2c09c, kid=True, jaw=1.08); warm(p, 0x6fae4f, 0xf08a35, 0x5a4a3a, 0xf08a35, (0xf08a35, 0xd97526), .04)
    p.head(nose=.12, cheeks=1.25, blush=1.3); p.face(eye=.13, brow=0x4a3426, mouth=1.2, eye_y=.02); p.cap_hair(0x5a3f2c, .5, -.3, 1.04); fringe(p, 0x5a3f2c, 5, .9, .4, .55)
    p = bobble(p, 0x6fae4f, 0x4f8a38, 0xf08a35); e = M()
    for q in (1, -1): e.ball(.24, 0x4f8a38, (q * .82, 1.05, -.05), (.55, 1, 1), seg=10).ball(.12, 0xf2aac2, (q * .9, 1.05, .0), (.5, 1, 1), seg=8)
    return p.on_head(e).done(kid=1)


# ================================================================ more of the neighbourhood: one recipe, many people
def ktos(name, h, coat, trim, trousers, boot, hair, hat=None, sc=None, girl=False, kid=False, long=.04, style='short', skin=0xf2c09c, thick=1.0, belly=0, face=(), hipster=None, specs=None):
    """A neighbour in winter clothes. style: short, tail, curls, long; face: beard, stubble, moustache."""
    def f():
        k = dict(R=.183, leg=.355, torso=.265, sh=.117, hip=.057, arm=.32) if kid else dict(R=.17, leg=.45, torso=.288, sh=.152 if girl else .178, hip=.075 if girl else .082, arm=.332)
        p = Person(h, thick=thick, skin=skin, girl=girl, kid=kid, belly=belly, **k); warm(p, coat, trim, trousers, boot, sc, long, quilt=hipster is None); h2 = light(hair, .12) if hair != 0xffffff else hair
        p.head(nose=.12 if kid else .15 if girl else .19, cheeks=1.15 if kid else 1.0, blush=1.1 if kid else .8); p.face(brow=dark(hair, .8), lash=girl, mouth=1.2, **(dict(eye=.125, eye_y=.03) if kid else dict(brow_w=1.0 if girl else 1.4)), **(dict(lips=0xc94a55) if girl and not kid else {}))
        if specs: glasses(p, specs, .23)
        if style == 'short': short_hair(p, hair, .5, -.3, top=not hat)
        else: p.cap_hair(hair, .53, -.45, 1.05, side=.28); fringe(p, hair, 6, .92, .4, .6, c2=h2)
        if style == 'tail': ponytail(p, hair, h2, length=1.2, tie=trim)
        if style == 'curls':
            for i in range(14): p.curl(.8 + i / 13 * (2 * PI - 1.6), .4, -.6, 1.0, [hair, h2][i % 2], thick=.15, coil=.12, turns=1.4, phase=i)
        if style == 'long':
            for i in range(16): a = .86 + i / 15 * (2 * PI - 1.72); s_, k_ = math.sin(a), math.cos(a); p.lock([(s_ * .5, .97, k_ * .48 - .05), (s_ * 1.03, .4, k_ * .98 - .05), (s_ * 1.1, -.35, k_ * 1.03 - .1), (s_ * 1.0, -1.15, k_ * .92 - .1)], [.14, .19, .2, .06], [hair, h2][i % 2])
        if 'beard' in face: beard(p, hair, .9)
        if 'stubble' in face: beard(p, hair, .8, stubble=True)
        if 'moustache' in face: moustache(p, hair, 1.15)
        if hat: bobble(p, *hat)
        return p.done(kid=1) if kid else p.done()
    f.__name__ = name; CAST[name] = f

RW = (0xd64a40, 0xfaf4ea)      # fans wear red and white
ktos('bartek', 1.84, 0x3a4470, 0xd64a40, 0x3f4a5e, 0x3a3b46, 0x5a3f2c, (0xd64a40, WHITE, WHITE), RW, belly=.05, thick=1.06, face=('stubble',))
ktos('ola', 1.68, 0xfaf4ea, 0xd64a40, 0x4f6d9c, 0xb06a3c, 0x7a4a2a, (WHITE, 0xd64a40, 0xd64a40), RW, girl=True, style='tail', thick=.92)
ktos('pawel', 1.79, 0xf4d03f, 0x33324a, 0x33324a, 0xf08a35, 0x3a2c26, (0x33324a, 0xf4d03f, 0xf4d03f), None, thick=.9, hipster=1)
ktos('igor', 1.2, 0x4f8f5a, 0xf4c645, 0x33324a, 0x3a3b46, 0x3a2c26, (0x4f8f5a, 0xf4c645, WHITE), None, kid=True, skin=0xeab893)
ktos('roman', 1.75, 0x4a6f8a, 0xf08a35, 0x5a4a3a, 0x4a3426, 0x9a9794, (0xf08a35, 0x4a6f8a, 0x4a6f8a), None, belly=.07, thick=1.08, face=('moustache',))
ktos('krystyna', 1.63, 0xb33a55, 0xf1e3c8, 0x4b4458, 0x5a3426, 0xb9b4ae, None, (0xf1e3c8, 0xd9c7a4), girl=True, long=.2, style='curls', specs=0x7a3f8c)
ktos('kamil', 1.8, 0xf08a35, 0x3a3b46, 0x3a3b46, 0xe9e6de, 0x2b2422, (0x3a3b46, 0xf08a35, 0xf08a35), None, thick=.96, hipster=1)
ktos('adam', 1.83, 0x6b5a4a, 0x3a3530, 0x3a4058, 0x3a3026, 0x6b4a30, None, (0x3f7fb8, 0x9cc4e0), long=.18, face=('beard',), specs=0x33303a, hipster=1)
ktos('jadwiga', 1.55, 0x5f7f6a, 0xe9d8a6, 0x4b4458, 0x6b3f52, 0xd8d5d0, (0xe9d8a6, 0xc98a4a, 0xc98a4a), (0xc98a4a, 0xe0b27a), girl=True, long=.18, style='curls', belly=.04, thick=1.05, specs=0xc98a4a)
ktos('henryk', 1.7, 0x5a5f78, 0x8f5a3c, 0x4a4640, 0x3a3026, 0xd0cdca, (0x8f5a3c, 0x5a5f78, 0x5a5f78), (0x8f5a3c, 0xb47a55), long=.1, face=('moustache',), belly=.05)
ktos('magda', 1.69, 0x9adfd2, WHITE, 0x7a5fa8, WHITE, 0xd9a45a, (WHITE, 0x7a5fa8, 0x9adfd2), (0x7a5fa8, 0xa58ad0), girl=True, style='long', thick=.88)
ktos('michal', 1.81, 0x7a5fa8, 0x9adfd2, 0x33324a, 0x3a3b46, 0xa9864e, (0x7a5fa8, 0x9adfd2, WHITE), (0x9adfd2, 0x6fc4b4), thick=.96)
ktos('leszek', 1.77, 0x8c3f35, 0x3a5033, 0x4a5a3a, 0x4a3426, 0x7a4a2a, (0x3a5033, 0x8c3f35, WHITE), (0x3a5033, 0x5b7a50), belly=.06, thick=1.1, face=('beard',))
ktos('hania', 1.12, 0xf4c645, 0xe9628f, 0x5457a0, 0xe9628f, 0x5a3826, (0xe9628f, 0xf4c645, 0xf4c645), (0xe9628f, 0xf7a8c4), girl=True, kid=True, long=.12, style='tail')
ktos('tymek', 1.24, 0x7d8a4f, 0xc98a4a, 0x5a4a3a, 0x4a3426, 0xcf8842, (0x7d8a4f, 0xc98a4a, 0xc98a4a), (0xd64a40, 0xf4c645), kid=True, hipster=1)
ktos('lena', 1.26, 0x7d8a4f, 0xd64a40, 0x5a4a3a, 0x4a3426, 0x2b2422, (0xd64a40, 0x7d8a4f, WHITE), (0xf4c645, 0xd64a40), girl=True, kid=True, style='tail', skin=0xeab893, hipster=1)
ktos('ewa', 1.66, 0x3f8fa8, 0xf7e067, 0x3f4a5e, 0xc98a4a, 0xb5532f, (0xf7e067, 0x3f8fa8, WHITE), (0xf7e067, 0xe0c030), girl=True, style='long')
ktos('iga', 1.86, 0xd64a40, WHITE, 0x33324a, WHITE, 0xe6c069, None, None, girl=True, style='tail', thick=.88, hipster=1)


if __name__ == '__main__':
    reset(); a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []; out = {}
    for k, f in CAST.items():
        if a and k not in a: continue
        out[k] = f(); print(k, out[k].tris)
    save('people_test' if a else 'pila_people', out, dict(joints=J))
