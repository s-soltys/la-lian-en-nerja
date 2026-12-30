"""
Kid-friendly zombie & beach-town crew (8 skinned characters on the shared 21-joint skeleton).
  tools/bl.sh art/zombie_people.py               (all -> zombie_people.pakz)
  tools/bl.sh art/zombie_people.py z_bert z_lola (some -> people_test.pakz)
Warm cartoon palette, zero gore, safe for 7-year-old kids.
"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from people import *

CAST = {}
def cast(f): CAST[f.__name__] = f; return f

CREAM = 0xf5ede0
OFFW = 0xf2ebe0
SOFT_INK = 0x35323e


def mismatch_shoes(p, cL, cR, sole=CREAM, high=False, laceL=None, laceR=None, size=1.0):
    """Build left and right shoes in different colours while reusing Person.shoes geometry."""
    def keep(side, c, lace):
        n0 = len(p.p); jid = I['foot' + side]
        p.shoes(c, sole=sole, high=high, lace=lace, size=size)
        kept = [(p.p[i], p.n[i], p.c[i], p.w[i]) for i in range(n0, len(p.p)) if p.w[i][0][0, 0] == jid]
        for arr in (p.p, p.n, p.c, p.w): del arr[n0:]
        for a, b, cc, ww in kept: p.p.append(a); p.n.append(b); p.c.append(cc); p.w.append(ww)
    keep('L', cL, laceL); keep('R', cR, laceR)
    return p


def patch_box(p, x, y, w, h, c, border=None, lift=.016, rot_z=0.0):
    """Small stitched fabric patch curved onto the torso."""
    m = M(); bc = border if border is not None else dark(c, .76)
    m.box(w, h, .005, c, (0, 0, .001), (0, 0, rot_z), bevel=.004)
    for sx, sy in ((-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1), (0, -1), (0, 1)):
        px, py = sx * (w * .42), sy * (h * .42)
        rx = px * math.cos(rot_z) - py * math.sin(rot_z)
        ry = px * math.sin(rot_z) + py * math.cos(rot_z)
        m.ball(.0028, bc, (rx, ry, .0035), (1, 1, .5), seg=5)
    return p.decal(m, x, y, lift)


def pocket(p, x, y, w=.062, h=.066, c=0xd8d0c0, trim=None, lift=.02):
    """Neat rounded chest pocket curved onto the torso."""
    m = M(); tr = trim if trim is not None else dark(c, .82)
    m.prism([(-w * .5, h * .45), (w * .5, h * .45), (w * .5, -h * .25), (0, -h * .55), (-w * .5, -h * .25)], .006, c, bevel=.002)
    m.box(w * 1.04, .009, .007, tr, (0, h * .42, .002), bevel=.002)
    return p.decal(m, x, y, lift)


def bow_tie(p, c, dot=None, y_frac=.93):
    """Chunky cartoon bow tie resting at the collar."""
    k = p.k; m = M(); y = p.L + p.T * y_frac; z = p.surf(y, 0, .026)
    for q in (1, -1):
        pts = [(0, -.004), (q * .048 * k, .027 * k), (q * .058 * k, 0), (q * .048 * k, -.027 * k)]
        m.prism(pts if q > 0 else pts[::-1], .018 * k, c, (0, y, z), bevel=.005 * k)
        m.ball(.014 * k, dark(c, .82), (q * .02 * k, y, z + .004 * k), (.7, .85, .5), seg=7)
        if dot is not None:
            for dx, dy in ((.032, .01), (.038, -.01), (.024, -.012)):
                m.ball(.0046 * k, dot, (q * dx * k, y + dy * k, z + .01 * k), (1, 1, .45), seg=6)
    m.box(.022 * k, .024 * k, .02 * k, dark(c, .84), (0, y, z + .004 * k), bevel=.006 * k)
    return p.skin_on(m, 'spine')


def wrist_band(p, side, c, c2=None, dy=.028):
    """Fun sporty wristband around left or right wrist."""
    q = 1 if side == 'L' else -1; k = p.k; x = q * p.sh; y = p.wry + dy * k
    m = M().torus(.034 * k, .013 * k, c, (x, y, .003), seg=16, sides=7, s=(1.02, 1.3, 1.0))
    if c2 is not None:
        m.torus(.036 * k, .006 * k, c2, (x, y, .003), seg=16, sides=5)
    return p.skin_on(m, 'fore' + side)


def goofy_tooth(p, x=.065, c=CREAM):
    """One cute friendly buck tooth peeking from the smile (zero gore)."""
    R, y = p.R, p.hc
    m = M().box(.065, .07, .026, c, (x, -.48, .885), (.08, 0, -.06), bevel=.012)
    m.p = [a * R + np.array([0, y, 0]) for a in m.p]
    return p.skin_on(m, 'smile')


# ================================================================ 1. z_bert
@cast
def z_bert():
    """Goofy mint-green street zombie: crooked striped tee, cuffed blue jeans, mismatched sneakers, spiky hair tuft."""
    p = Person(1.68, R=.18, leg=.45, torso=.285, sh=.172, hip=.082, arm=.33, thick=1.0, skin=0x82c97a, belly=.045, jaw=1.05)
    L, T = p.L, p.T
    # Cuffed blue jeans + striped street socks peeking above mismatched sneakers
    p.legs(0x455f8f, .88, 1.08, cuff=0x6b86b5, sock=CREAM, sock_h=.24, flare=1.04)
    p.body(0x455f8f, -.16, .1, .006); belt(p, 0x5c4230, .035, 0xdca842, .017)
    mismatch_shoes(p, 0xd95748, 0xeeb53a, sole=CREAM, laceL=CREAM, laceR=0xd95748)
    # Crooked striped tee (tilted diagonal stripes)
    tee = 0x3b869e
    def crooked(q):
        v = (q[1] - L + q[0] * .44 + math.sin(q[2] * 5) * .004) / .038
        k = int(math.floor(v)) % 4
        return CREAM if k == 0 else (0xf2c14e if k == 2 else None)
    p.body(tee, .075, 1.0, .015, .006, seg=24, dense=24, stripes=crooked)
    p.arms(tee, .38, 1.24, cuff=0x2c6c82)
    patch_box(p, .062, L + T * .42, .048, .046, 0xe58c44, border=CREAM, lift=.019, rot_z=.18)
    wrist_band(p, 'L', 0xd95748, 0xf2c14e)
    # Friendly goofy head: big eyes, slightly silly mismatched brows, wide grin & cute tooth
    p.head(nose=.19, cheeks=1.06, blush=.45)
    p.face(eye=.122, brow=0x3d2f48, brow_w=1.25, mouth=1.32, tall=1.42, gap=.37, eye_c=SOFT_INK, iris=0x467999, lips=0x619960, freckles=False)
    goofy_tooth(p, .055)
    # Subtle silly cheek bandage (cute cartoon touch, zero gore)
    p.on_head(M().box(.22, .085, .022, 0xeec992, (-.54, -.2, .81), (0, -.52, .34), bevel=.012).box(.075, .068, .026, 0xf4e3be, (-.54, -.2, .815), (0, -.52, .34), bevel=.008))
    # Spiky hair tuft in dark plum-brown
    h, h2 = 0x3f304a, 0x574366
    p.cap_hair(h, .52, -.28, 1.05, side=.18)
    spikes = [
        ((-.12, .95, .28), (-.26, 1.38, .48), (-.34, 1.62, .62)),
        ((.04, .98, .22), (.08, 1.46, .32), (.16, 1.72, .44)),
        ((.22, .94, .1), (.38, 1.36, .12), (.54, 1.58, .08)),
        ((-.28, .92, -.02), (-.5, 1.3, -.08), (-.68, 1.48, -.16)),
        ((.02, .94, -.18), (.06, 1.36, -.36), (.1, 1.56, -.54)),
        ((.32, .84, .32), (.56, 1.18, .46), (.72, 1.36, .52)),
        ((-.16, .88, .48), (-.34, 1.18, .72), (-.44, 1.32, .88)),
        ((.18, .86, .54), (.32, 1.12, .82), (.42, 1.24, .98)),
        ((-.36, .8, -.28), (-.62, 1.04, -.52), (-.8, 1.12, -.72)),
        ((.3, .76, -.44), (.54, .98, -.78), (.68, 1.08, -1.0)),
        ((-.08, .58, -.72), (-.12, .74, -1.1), (-.14, .82, -1.28)),
        ((.18, .42, -.82), (.28, .46, -1.16), (.34, .44, -1.3)),
    ]
    for i, (a, b, c) in enumerate(spikes):
        p.lock([a, b, c], [.21, .16, .04], h2 if i % 2 else h, flat=.85, sides=6, steps=2)
    return p.done()


# ================================================================ 2. z_lola
@cast
def z_lola():
    """Disco zombie: big curly afro puffs (bright plum/dark brown), 80s polka-dot jacket & leggings, forehead star shades."""
    p = Person(1.64, R=.174, leg=.462, torso=.276, sh=.15, hip=.074, arm=.33, thick=.92, skin=0x92c48c, girl=True, waist=.88, chest=1.02)
    L, T = p.L, p.T
    # Retro leggings + striped legwarmers/socks + chunky sunny sneakers
    p.legs(0x4a3966, .95, .96, sock=0x3fbab0, sock_h=.28)
    p.body(0x4a3966, -.15, .14, .006)
    p.shoes(0xf5d05a, CREAM, high=True, lace=0xc94d8c, size=1.04)
    # Bright sunny tank under an open retro 80s polka-dot jacket
    tank = 0xf5d05a; jkt = 0xc94d8c; teal = 0x3fbab0
    p.body(tank, .05, 1.0, .01, .003)
    p.body(jkt, .08, .92, .022, .011, seg=24, dense=16, stripes=lambda q: tank if q[2] > .03 and abs(q[0]) < .036 else None)
    p.arms(jkt, .82, 1.32, cuff=teal)
    collar(p, teal, .6)
    # Playful retro polka dots across the jacket
    g = random.Random(21)
    for x, y, c in (
        (-.085, .72, 0xf7db5e), (.085, .74, teal), (-.11, .52, CREAM), (.105, .54, 0xf7db5e),
        (-.07, .32, teal), (.075, .3, CREAM), (-.115, .2, 0xf7db5e), (.115, .22, teal),
        (-.095, .64, CREAM), (.095, .62, CREAM), (-.06, .8, 0xf7db5e), (.062, .81, teal),
    ):
        d1 = M().ball(.0145, c, (0, 0, 0), (1, 1, .35), seg=8)
        p.decal(d1, x, L + T * y, .025)
    # Polka dots on the jacket back too
    bd = M()
    for i in range(10):
        a = g.uniform(2.15, 4.13); y = L + T * g.uniform(.22, .82)
        bd.ball(.0145, [0xf7db5e, teal, CREAM][i % 3], (math.sin(a) * p.sh * .96, y, math.cos(a) * .128 * p.k), (1, 1, .35), (0, a, 0), seg=7)
    p.skin_on(bd, p.wt_torso)
    # Retro neon belt at waist
    belt(p, teal, .14, 0xf5d05a, .022)
    wrist_band(p, 'R', 0xf5d05a, teal)
    # Cheerful disco face
    p.head(nose=.13, cheeks=1.08, blush=.5)
    p.face(eye=.118, brow=0x4a2c3c, brow_w=.9, mouth=1.28, lash=True, tall=1.4, iris=0x6b4585, lips=0xc9527e)
    # Big curly afro puffs (fun bright plum + warm dark brown)
    p1, p2, p3 = 0x7d3b7d, 0x994e98, 0x4c2d3a
    p.cap_hair(p3, .55, -.42, 1.07, side=.34)
    puffs = M()
    for q in (1, -1):
        cx, cy, cz = q * .84, .82, -.16
        # Scrunchie base tying each afro puff
        puffs.torus(.3, .088, teal if q > 0 else 0xf5d05a, (q * .66, .66, -.14), (.15, 0, q * .82), seg=14, sides=6)
        puffs.ball(.49, p1, (cx, cy, cz), (1.04, 1.0, .98), seg=10)
        for i in range(13):
            th = i * 2.39996; y_u = 1 - (i / 12) * 2; rr = math.sqrt(max(0.0, 1 - y_u * y_u))
            dx, dy, dz = math.cos(th) * rr, y_u, math.sin(th) * rr
            puffs.ball(.25 + .035 * (i % 3), [p2, p1, p3][i % 3], (cx + dx * .36, cy + dy * .36, cz + dz * .36), seg=6)
    p.on_head(puffs, 'hair')
    # Curly bangs framing the forehead
    for i in range(7):
        u = i / 6 * 2 - 1
        p.on_head(M().ball(.14, [p2, p1, p3][i % 3], (u * .52, .56 + .08 * (1 - u * u), .84 - abs(u) * .22), (1.0, .9, .85), seg=8))
    # Cute gold hoop earrings
    ears = M()
    for q in (1, -1): ears.torus(.115, .026, 0xf2c54a, (q * .98, -.28, .02), (PI / 2, 0, 0), seg=14, sides=6)
    p.on_head(ears)
    # Retro headband + forehead star shades
    hb = M().tube([(math.cos(a) * 1.08, .38 + math.sin(a) * .06, math.sin(a) * 1.03 - .02) for a in np.linspace(0, 2 * PI, 28)], .068, teal, closed=True, curve=False, sides=7, flat=.55, up=(0, 1, 0))
    hb.tube([(math.cos(a) * 1.095, .38 + math.sin(a) * .06, math.sin(a) * 1.045 - .02) for a in np.linspace(0, 2 * PI, 28)], .028, 0xf5d05a, closed=True, curve=False, sides=5, flat=.6, up=(0, 1, 0))
    sh = M()
    for q in (1, -1):
        sh.star(.29, .05, 0xf2c54a, (q * .39, .54, .96), (-.24, q * .22, q * .08), bevel=.012)
        sh.star(.21, .062, 0xc94d8c, (q * .39, .54, .972), (-.24, q * .22, q * .08), bevel=.006)
        sh.ball(.032, 0xf9e7b2, (q * .39 - .06, .6, 1.005), (1, .7, .4), seg=6)
    sh.tube([(-.16, .56, 1.0), (0, .59, 1.02), (.16, .56, 1.0)], .028, 0xf2c54a, sides=6, steps=1)
    return p.on_head(hb).on_head(sh).done()


# ================================================================ 3. z_chef
@cast
def z_chef():
    """Lime-green chef zombie: tall puffy crooked toque, white chef coat, sauce-spotted apron, whisk & pocket."""
    p = Person(1.74, R=.18, leg=.435, torso=.302, sh=.186, hip=.088, arm=.325, thick=1.12, skin=0x9ad17e, belly=.11, jaw=1.08)
    L, T = p.L, p.T
    # Checkered chef trousers + comfy clogs
    p.legs(0x525764, .96, 1.08, stripes=lambda q, x: 0x7b8291 if (int((q[1] + 5) / .042) + int((q[0] - x + 5) / .042)) % 2 else None)
    p.body(0x525764, -.16, .1, .006)
    p.shoes(0x4b413c, 0xd8cfc0, size=1.04)
    # Warm white double-breasted chef coat + rolled sleeves + red neckerchief
    coat = OFFW
    p.body(coat, -.04, 1.0, .016, .01)
    p.arms(coat, .58, 1.28, cuff=0xdfd7c6)
    collar(p, coat, .4)
    scarf(p, 0xd95346, 0xee7868, tail=True)
    # Double-breasted button rows
    btn = M()
    for q in (1, -1):
        for i in range(4):
            yy = L + T * (.28 + i * .16); bx = q * .044
            btn.cyl(.011, .011, .007, 0x4b4640, (bx, yy, p.surf(yy, bx, .022)), (PI / 2, 0, 0), seg=10, bevel=.002)
    p.skin_on(btn, p.wt_torso)
    # Cream apron trimmed in cheerful teal with bright marinara/mustard food spots (NOT gore!)
    apron(p, 0xf6efe0, True, .45, 0x3a9486)
    # Bright pizza/pasta sauce & mustard splats + tiny green basil leaf right on apron front!
    bib_sp = M()
    for sx, sy, sr, sc in (
        (-.042, .56, .017, 0xe86135), (-.02, .545, .009, 0xe86135),
        (.032, .42, .018, 0xf0bc3c), (.054, .405, .01, 0xf0bc3c),
        (-.052, .32, .015, 0xe86135), (.008, .28, .012, 0xf0bc3c),
    ):
        yy = L + T * sy
        bib_sp.ball(sr, sc, (sx, yy, p.surf(yy, sx, .025)), (1.18, .92, .38), seg=8)
    bib_sp.ball(.009, 0x5c9e4f, (-.036, L + T * .565, p.surf(L + T * .565, -.036, .029)), (1.5, .7, .35), (0, 0, .5), seg=6)
    p.skin_on(bib_sp, p.wt_torso)
    low_sp = M(); az = (.108 * p.k + p.belly * .8 + .022)
    for sx, y_sk, sr, sc in (
        (-.062, L - L * .14, .022, 0xe86135), (-.034, L - L * .17, .012, 0xe86135),
        (.068, L - L * .22, .019, 0xf0bc3c), (.012, L - L * .30, .016, 0xe86135),
    ):
        u = (L + T * .22 - y_sk) / (L * .67)
        zf = az * (1 + .22 * u) + p.belly * .28 * (1 - u) + .004
        low_sp.ball(sr, sc, (sx, y_sk, zf), (1.2, .95, .36), seg=8)
    low_sp.ball(.01, 0x5c9e4f, (-.058, L - L * .135, az * 1.12 + p.belly * .16 + .008), (1.5, .7, .32), (0, 0, .5), seg=6)
    p.skin_on(low_sp, p.wt_skirt(L + T * .22, L - L * .45, .6))
    # Front bib pocket with a mini wire whisk & wooden spoon clearly peeking out!
    px, py = .052, L + T * .55
    pz = p.surf(py, px, .024)
    tool = M()
    tool.prism([(-.03, .024), (.03, .024), (.03, -.016), (0, -.03), (-.03, -.016)], .008, 0xe8dfd0, (px, py, pz), bevel=.002)
    tool.box(.064, .009, .009, 0x3a9486, (px, py + .022, pz + .002), bevel=.002)
    # Mini wire whisk sticking out of pocket
    wx, wy, wz = px - .012, py + .018, pz + .004
    tool.tube([(wx, wy - .01, wz), (wx - .006, wy + .078, wz + .012)], .0065, 0xc87d44, sides=6)
    for a in (0, .785, 1.57, 2.356):
        dx, dz = math.cos(a) * .017, math.sin(a) * .017
        tool.tube([(wx - .006, wy + .076, wz + .012), (wx - .01 + dx, wy + .12, wz + .016 + dz), (wx - .012, wy + .142, wz + .018), (wx - .01 - dx, wy + .12, wz + .016 - dz), (wx - .006, wy + .076, wz + .012)], .0026, 0xbec5ca, sides=5, steps=2)
    # Wooden tasting spoon beside the whisk
    tool.tube([(px + .014, wy - .01, wz), (px + .022, wy + .082, wz + .01)], .0058, 0xb8844c, sides=6)
    tool.ball(.017, 0xc99658, (px + .024, wy + .098, wz + .012), (.85, 1.25, .42), seg=8)
    p.skin_on(tool, p.wt_torso)
    # Jolly chef face with cute twirly moustache
    p.head(nose=.22, cheeks=1.12, blush=.55)
    p.face(eye=.108, brow=0x564234, brow_w=1.45, mouth=1.25, tall=1.32, iris=0x597c46, lips=0x78a862)
    moustache(p, 0x5c4738, 1.15)
    p.cap_hair(0x5c4738, .44, -.26, 1.05, side=.22)
    # Tall puffy crooked chef toque tilted playfully
    toque = M()
    band = M().cyl(1.12, 1.08, .58, 0xf6f0e3, (0, .82, -.04), seg=24, bevel=.04)
    band.torus(1.09, .055, 0xdad1bf, (0, .54, -.04), seg=24, sides=6)
    band.torus(1.12, .04, 0x3a9486, (0, .62, -.04), seg=24, sides=5)
    puff = M().loft([(1.06, 1.08, 1.05), (1.35, 1.32, 1.28), (1.68, 1.22, 1.18)], 0xf8f3e8, (0, 0, -.04), seg=22, steps=2)
    for i in range(9):
        a = i / 9 * 2 * PI
        puff.ball(.56 + .06 * (i % 2), 0xf8f3e8 if i % 2 else 0xeee7d9, (math.sin(a) * .78, 1.56 + .1 * (i % 2), math.cos(a) * .75 - .04), (1.05, 1.12, 1.05), seg=11)
    puff.ball(.72, 0xf8f3e8, (0, 1.72, -.04), (1.15, .95, 1.1), seg=12)
    toque.put(band); toque.put(puff)
    # Tilt the whole toque crookedly around the top of the head
    Rmat = rot(-.08, .05, -.22)
    toque.p = [(q - np.array([0, .55, 0])) @ Rmat.T + np.array([.04, .58, -.02]) for q in toque.p]
    toque.n = [n @ Rmat.T for n in toque.n]
    p.on_head(toque); p.meta['hat'] = round(p.meta['hat'] + p.R * .24, 4)
    return p.done()


# ================================================================ 4. z_pirate
@cast
def z_pirate():
    """Seafoam beach pirate zombie: red pirate bandana, striped sailor tee, rolled trousers, goofy beard/stubble, boots."""
    p = Person(1.76, R=.178, leg=.45, torso=.29, sh=.182, hip=.084, arm=.332, thick=1.06, skin=0x76bfa8, belly=.055, jaw=1.08)
    L, T = p.L, p.T
    # Rolled driftwood trousers + cuffed sturdy pirate boots
    p.legs(0x6b5848, .74, 1.1, cuff=0x947c66, flare=1.06)
    p.body(0x6b5848, -.16, .12, .006)
    p.shoes(0x5a3e2e, 0x3b2c26, high=True, size=1.06)
    # Folded boot cuffs + brass buckles
    for q, t in ((1, 'L'), (-1, 'R')):
        x = q * p.hip * 1.03; k = p.k * 1.06; m = M()
        m.torus(.047 * k, .016 * k, 0x73513d, (x, .168 * k, -.004), seg=18, sides=7, s=(1.02, 1.35, 1.05))
        m.box(.022 * k, .026 * k, .01 * k, 0xe3b23c, (x + q * .048 * k, .14 * k, .015 * k), bevel=.003 * k)
        p.skin_on(m, 'shin' + t)
    # Classic navy & cream striped sailor tee
    navy = 0x344c74
    p.body(CREAM, .02, 1.0, .014, .006, seg=24, dense=22, stripes=lambda q: navy if int((q[1] - L) / (T / 10)) % 2 else None)
    p.arms(CREAM, .42, 1.24, cuff=navy)
    collar(p, navy, .5)
    # Sunny gold waist sash with side knot + brown cross-strap
    sash = M(); yy = L + T * .07; w = p.sh * .88 + .024; d = .118 * p.k + .026 + p.belly * .45
    sash.loft([(yy - .036, w, d, 0, p.belly * .35), (yy, w + .006, d + .006, 0, p.belly * .35), (yy + .034, w, d, 0, p.belly * .35)], 0xe3a438, seg=26, curve=False, power=2.3)
    sash.ball(.032, 0xc98a28, (.14, yy - .005, .072), (1, 1, .7), seg=9)
    sash.tube([(.14, yy - .01, .07), (.165, yy - .09, .072), (.172, yy - .16, .062)], [.02, .026, .03], 0xe3a438, sides=6, steps=2, flat=.42, up=(0, 0, 1))
    sash.tube([(.13, yy - .015, .07), (.142, yy - .08, .08), (.138, yy - .14, .074)], [.018, .022, .026], 0xd49630, sides=6, steps=2, flat=.42, up=(0, 0, 1))
    # Cross-chest leather belt (hug torso surface clearly)
    cb_pts = []
    for i in range(7):
        u = i / 6; xx = .105 - u * .19; yy = L + T * (.93 - u * .79)
        cb_pts.append((xx, yy, p.surf(yy, xx, .022)))
    cb_pts += [(-.135, L + T * .1, -.01), (-.06, L + T * .56, -.126), (.075, L + T * .92, -.1)]
    sash.tube(cb_pts, .016, 0x7a5032, sides=6, steps=2, flat=.45)
    by_b = L + T * .58; bx_b = .02
    sash.box(.046, .046, .016, 0xe3b23c, (bx_b, by_b, p.surf(by_b, bx_b, .031)), (0, .1, -.36), bevel=.005)
    p.skin_on(sash, p.wt_torso)
    # Cheerful goofy pirate face + scruffy beard/stubble
    p.head(nose=.21, cheeks=1.06, blush=.4)
    p.face(eye=.112, brow=0x4a3a35, brow_w=1.5, mouth=1.28, tall=1.35, iris=0x3c6976, lips=0x5e9b8a)
    beard(p, 0x4f3d38, .85, 0x6b554e, stubble=True)
    moustache(p, 0x4f3d38, 1.05)
    p.cap_hair(0x4f3d38, .44, -.32, 1.05, side=.25)
    # Red polka-dot pirate bandana wrapped snug with knotted bow & tails
    red = 0xc9423a; bd = M()
    bd.dome(1.09, red, (0, .38, -.03), (1.03, .88, 1.06), (-.04, 0, 0), seg=24, cut=.52)
    bd.torus(1.07, .11, dark(red, .88), (0, .42, -.03), (-.05, 0, 0), seg=26, sides=7, s=(1.02, 1.25, 1.06))
    # Cream polka dots lying visibly on the outer dome surface
    for th, el in ((0, .58), (-.52, .48), (.52, .48), (-1.05, .36), (1.05, .36), (0, 1.08), (-.9, .86), (.9, .86), (PI, .52), (PI - .65, .44), (PI + .65, .44)):
        nx, ny, nz = math.sin(th) * math.cos(el), math.sin(el), math.cos(th) * math.cos(el)
        px_, py_, pz_ = nx * 1.135, .38 + ny * .975, nz * 1.17 - .03
        bd.ball(.088, CREAM, (px_, py_, pz_), (1.0, 1.0, .45), (-el, th, 0), seg=7)
    # Big chunky bandana knot and flowing tails on back-right
    bd.ball(.18, dark(red, .9), (-.62, .24, -.92), (1.0, .95, .8), seg=9)
    bd.tube([(-.66, .22, -.94), (-.84, .06, -1.2), (-.9, -.34, -1.28), (-.82, -.62, -1.16)], [.1, .16, .18, .08], red, sides=6, steps=2, flat=.38)
    bd.tube([(-.56, .2, -.95), (-.6, -.02, -1.22), (-.54, -.44, -1.32), (-.48, -.7, -1.2)], [.09, .14, .16, .07], dark(red, .9), sides=6, steps=2, flat=.38)
    # Brass pirate hoop earring
    bd.torus(.13, .03, 0xe3b23c, (.98, -.28, .02), (PI / 2, 0, 0), seg=14, sides=6)
    p.on_head(bd); p.meta['hat'] = round(p.meta['hat'] + p.R * .08, 4)
    return p.done()


# ================================================================ 5. z_punk
@cast
def z_punk():
    """Mint-teal skater zombie: bright magenta mohawk, patched hoodie, cargo shorts, high-tops."""
    p = Person(1.70, R=.174, leg=.455, torso=.284, sh=.172, hip=.08, arm=.332, thick=.96, skin=0x7cc8b2, waist=.95)
    L, T = p.L, p.T
    # Olive cargo shorts with sculpted thigh pockets + striped skater socks + high-top sneakers
    cargo = 0x7d855c
    p.legs(cargo, .52, 1.14, cuff=0x656c49, sock=CREAM, sock_h=.42, flare=1.08)
    p.body(cargo, -.16, .1, .006)
    for q, t in ((1, 'L'), (-1, 'R')):
        x = q * p.hip; k = p.k
        pk = M().box(.032 * k, .095 * k, .092 * k, 0x6b724d, (x + q * .086 * k, L * .66, .005), bevel=.009 * k)
        pk.box(.036 * k, .028 * k, .094 * k, 0x5d6442, (x + q * .087 * k, L * .70, .005), bevel=.006 * k)
        pk.torus(.043 * k, .007 * k, 0xd93f8f, (x, L * .39, 0), seg=16, sides=5)
        pk.torus(.044 * k, .007 * k, 0x45bfb8, (x, L * .345, 0), seg=16, sides=5)
        p.skin_on(pk, 'leg' + t)
    p.shoes(0xd93f8f, CREAM, high=True, lace=CREAM, size=1.08)
    # Patched indigo skater hoodie + kangaroo pocket + drawstrings + hood behind neck
    hd = 0x454a60; teal = 0x45bfb8; mag = 0xd93f8f; yel = 0xf2c84b
    p.body(hd, -.02, 1.0, .02, .008)
    p.arms(hd, .92, 1.24, cuff=teal)
    hm = M(); y = L + T * .2
    hm.prism([(-.088, -.042), (.088, -.042), (.088, 0), (.056, .052), (-.056, .052), (-.088, 0)], .009, 0x393e52, bevel=.003)
    p.decal(hm, 0, y, .022)
    hood = M()
    for q in (1, -1):
        hood.tube([(q * .034, L + T * .92, p.surf(L + T * .92, .034, .024)), (q * .04, L + T * .79, p.surf(L + T * .79, .04, .026)), (q * .038, L + T * .69, p.surf(L + T * .69, .038, .028))], .0055, CREAM, sides=6)
        hood.ball(.0095, yel, (q * .038, L + T * .68, p.surf(L + T * .68, .038, .028)), seg=6)
    hood.torus(.082, .034, hd, (0, L + T * .985, -.012), (-.2, 0, 0), seg=20, sides=8, s=(1.08, 1, 1.15))
    hood.ball(.095, 0x393e52, (0, L + T * .9, -.118), (1.15, .95, .6), seg=14)
    p.skin_on(hood, 'spine')
    # Fun colourful sewn-on skater patches
    patch_box(p, .076, L + T * .68, .052, .05, teal, border=CREAM, lift=.023, rot_z=.14)
    p.decal(M().star(.024, .005, yel), -.068, L + T * .58, .024)
    patch_box(p, .052, L + T * .22, .042, .038, mag, border=yel, lift=.029, rot_z=-.2)
    wrist_band(p, 'R', yel, mag)
    # Cool friendly skater face
    p.head(nose=.16, cheeks=.98, blush=.4, long=1.02)
    p.face(eye=.114, brow=0x8f2964, brow_w=1.35, mouth=1.24, tall=1.38, iris=0x45808a, lips=0x609e8c)
    # Shaved slate fuzz base + bold towering bright magenta mohawk (forehead hairline -> crown -> nape)!
    p.cap_hair(0x3a4950, .54, -.26, 1.03, side=.08)
    for i in range(8):
        u = i / 7
        ang = .58 - u * 2.18  # +z = forehead, 0 = crown, -z = back nape
        h_spike = 1.62 + .28 * math.sin(PI * u)
        by0, bz0 = math.cos(ang - .08) * .95, math.sin(ang - .08) * .95 - .04
        by1, bz1 = math.cos(ang) * 1.34, math.sin(ang) * 1.34 - .05
        by2, bz2 = math.cos(ang) * h_spike, math.sin(ang) * h_spike - .06
        p.lock([(0, by0, bz0), (0, by1, bz1), (0, by2, bz2)], [.22, .185, .05], 0xed62ab if i % 2 else mag, flat=.5, sides=6, steps=2)
    # Subtle side cuff studs on ears (friendly)
    ear = M().ball(.045, 0xe3b23c, (.98, -.22, .05), seg=7).ball(.045, teal, (-.98, -.22, .05), seg=7)
    p.on_head(ear)
    return p.done()


# ================================================================ 6. z_grandpa
@cast
def z_grandpa():
    """Sleepy sage-green pajama zombie: striped pastel pajamas, crooked pom-pom nightcap, fluffy slippers, cozy moustache."""
    p = Person(1.64, R=.18, leg=.43, torso=.295, sh=.172, hip=.084, arm=.325, thick=1.08, skin=0x96bf8a, belly=.095, jaw=1.08)
    L, T = p.L, p.T
    # Vertically striped pastel sky-blue & butter-cream pajamas (radial stripes = zero triangle sawtooth!)
    pj, pj2 = 0x8cb8d9, 0xf6eed8
    p.legs(pj, .94, 1.12, cuff=0x739fc2, stripes=lambda q, x: pj2 if int((math.atan2(q[0] - x, q[2]) + PI) / (2 * PI) * 12) % 2 else None)
    p.body(pj, -.16, .1, .006)
    p.body(pj, -.03, 1.0, .016, .008, seg=28, dense=18, stripes=lambda q: pj2 if int((math.atan2(q[0], q[2]) + PI) / (2 * PI) * 16) % 2 else None)
    p.arms(pj, .92, 1.26, cuff=0x739fc2)
    collar(p, pj2, .45)
    buttons(p, 0xc9a06b, 4, .12, .72)
    pocket(p, .088, L + T * .62, .058, .056, 0x7da9cc, trim=pj2, lift=.02)
    # Cute peeking hankie inside pocket
    p.decal(M().prism([(-.018, 0), (.018, 0), (.012, .028), (-.004, .016), (-.018, .03)], .004, 0xf7e078), .088, L + T * .66, .024)
    # Fluffy oversized peach-coral slippers with cream fleece puffs
    p.shoes(0xe69a78, 0xd8c3aa, size=1.14)
    for q, t in ((1, 'L'), (-1, 'R')):
        x = q * p.hip * 1.03; k = p.k * 1.14; fl = M()
        for i in range(9):
            a = i / 9 * 2 * PI
            fl.ball(.024 * k, CREAM, (x + math.sin(a) * .044 * k, .118 * k, math.cos(a) * .046 * k - .004), seg=7)
        fl.ball(.032 * k, CREAM, (x, .056 * k, .102 * k), (1.1, .9, .95), seg=8)
        for sd in (1, -1):
            fl.ball(.014 * k, CREAM, (x + sd * .02 * k, .076 * k, .086 * k), (.8, 1.6, .55), (0, 0, -sd * .2), seg=6)
        p.skin_on(fl, 'foot' + t)
    # Sleepy friendly grandpa face: gentle half-lids + soft rosy cheeks + fluffy silver moustache
    p.head(nose=.23, cheeks=1.12, blush=.55)
    p.face(eye=.102, brow=0xdedad0, brow_w=1.65, mouth=1.08, tall=1.18, iris=0x567066, lips=0x739c68, brow_tilt=-.06)
    # Cute sleepy drooping upper eyelids
    lids = M()
    for q in (1, -1):
        lids.dome(.112, 0x88b37c, (q * .36, .08, .855), (1.05, .65, .58), (.35, q * .32, 0), seg=12, cut=.42)
    p.on_head(lids)
    moustache(p, 0xe8e3d8, 1.25)
    # Fluffy silver-white hair tufts peeking below the nightcap
    for q in (1, -1):
        for i in range(4):
            p.on_head(M().ball(.2, 0xe8e3d8 if i % 2 else 0xd6d1c6, (q * .96, .16 - i * .12, -.02 - i * .22), (.85, 1.0, .95), seg=9))
    # Crooked striped pastel nightcap: smooth continuous curved cone with pastel stripes + fluffy pom-pom!
    nc, nc2 = 0x7f8ec4, CREAM
    cap = M()
    cap.torus(1.09, .145, CREAM, (0, .44, -.02), (-.06, 0, -.1), seg=26, sides=8, s=(1.02, 1.2, 1.05))
    cone = M().tube(
        [(0.02, .48, -.02), (.12, .96, -.06), (.34, 1.46, -.22), (.74, 1.56, -.46), (1.08, 1.24, -.64), (1.2, .88, -.72)],
        [1.06, .88, .62, .4, .24, .11],
        nc, sides=20, curve=True, steps=4, caps=True)
    tint(cone, lambda q: nc2 if int((math.atan2(q[0] - .6, q[1] - .35) + 4) / .38) % 2 else nc)
    cap.put(cone)
    # Big fluffy cream pom-pom on the drooping tip
    cap.ball(.28, CREAM, (1.22, .84, -.74), seg=12)
    for i in range(8):
        a = i / 8 * 2 * PI
        cap.ball(.12, 0xf7f1e4, (1.22 + math.sin(a) * .2, .84 + math.cos(a) * .18, -.74 + math.sin(a * 2) * .1), seg=7)
    p.on_head(cap); p.meta['hat'] = round(p.meta['hat'] + p.R * .18, 4)
    return p.done()


# ================================================================ 7. prof_z
@cast
def prof_z():
    """Eccentric friendly Professor Z: warm human skin, turquoise/brass goggles, frizzy white hair, mint lab coat, bow tie & pocket pens."""
    p = Person(1.76, R=.174, leg=.455, torso=.288, sh=.172, hip=.08, arm=.332, thick=.98, skin=0xf1be98, belly=.035, jaw=1.02)
    L, T = p.L, p.T
    # Warm brown trousers + classic leather oxfords
    p.legs(0x695446, .97, 1.02, cuff=0x564438)
    p.body(0x695446, -.16, .1, .006)
    p.shoes(0x5c3e2c, 0x3b2c24, lace=0x825a40)
    # Warm cream dress shirt underneath + cheerful mint lab coat with crisp flared lower coat skirt
    shirt = 0xf5ebd6; mint = 0xc6e8dc; mint_d = 0xa2cec0
    p.body(shirt, .1, 1.0, .01)
    p.body(mint, .0, .95, .022, .006, seg=24, dense=20, stripes=lambda q: shirt if q[2] > .03 and abs(q[0]) < max(0, (q[1] - L - T * .52)) * .42 else None)
    p.skirt(mint, .14, .34, 1.24, .015, 4, hem=mint_d, seg=20, trim=mint, stiff=.6, grow=.022)
    p.arms(mint, .94, 1.24, cuff=mint_d)
    collar(p, shirt, .35)
    # Lab coat lapels + cute buttons
    lap = M()
    for q in (1, -1):
        lap.tube([(q * .018, L + T * .54, p.surf(L + T * .54, .02, .028)), (q * .072, L + T * .84, p.surf(L + T * .84, .072, .028)), (q * .055, L + T * .98, .015)], .015, mint_d, sides=6, steps=2, flat=.45)
    p.skin_on(lap, p.wt_torso)
    buttons(p, 0x3a9486, 3, .14, .46)
    # Cute bright coral polka-dot bow tie!
    bow_tie(p, 0xd95645, dot=CREAM, y_frac=.915)
    # Chest pocket with 3 bright pens sticking out!
    pocket(p, .088, L + T * .63, .058, .058, mint_d, trim=0x82b3a4, lift=.026)
    pens = M(); px0, py0 = .088, L + T * .68
    for dx, c in ((-.016, 0xd95645), (0.0, 0xf2c14e), (.016, 0x3f7fb8)):
        pz = p.surf(py0, px0 + dx, .031)
        pens.tube([(px0 + dx, py0 - .015, pz), (px0 + dx * 1.15, py0 + .055, pz + .004)], .0048, c, sides=6)
        pens.ball(.0055, CREAM, (px0 + dx * 1.15, py0 + .058, pz + .004), seg=5)
    p.skin_on(pens, p.wt_torso)
    # Lower coat hip pocket
    pocket(p, -.098, L + T * .06, .062, .064, mint_d, trim=0x82b3a4, lift=.026)
    # Warm friendly eccentric face + big bushy white brows
    p.head(nose=.2, cheeks=1.02, blush=.65, long=1.04)
    p.face(eye=.112, brow=0xded8cc, brow_w=1.8, mouth=1.22, tall=1.36, iris=0x44858a, lips=0xb26058)
    # Frizzy ivory-white Einstein hair puffs snugly framing sides & back
    w1, w2, w3 = 0xf2ece0, 0xe2dcd0, 0xd4cdbf
    p.cap_hair(w2, .64, -.35, 1.05, side=.34)
    friz = M(); g = random.Random(77)
    for q in (1, -1):
        friz.ball(.44, w1, (q * 1.04, .34, -.08), (.92, 1.08, 1.05), seg=9)
        friz.ball(.38, w2, (q * 1.06, .02, -.2), (.88, 1.0, 1.0), seg=8)
    friz.ball(.5, w1, (0, .18, -.92), (1.35, 1.02, .78), seg=10)
    for i in range(20):
        a = g.uniform(.92, 2 * PI - .92); el = g.uniform(-.35, .62)
        if abs(math.sin(a)) < .34 and math.cos(a) > .45 and el < .45: continue
        rr = 1.02 + g.uniform(.0, .14)
        cx = math.sin(a) * math.cos(el) * rr * 1.12
        cy = .2 + math.sin(el) * rr * .85
        cz = math.cos(a) * math.cos(el) * rr - .1
        friz.ball(g.uniform(.2, .3), [w1, w2, w3][i % 3], (cx, cy, cz), (1.05, .95, 1.0), seg=6)
    p.on_head(friz)
    # Big round turquoise/brass inventor goggles resting on forehead!
    gg = M(); brass = 0xc99636; brass_d = 0x997022; turq = 0x4cc9c0
    gg.tube([(math.cos(a) * 1.08, .5 + math.sin(a) * .04, math.sin(a) * 1.03 - .03) for a in np.linspace(0, 2 * PI, 28)], .085, 0x6b4c35, closed=True, curve=False, sides=7, flat=.55, up=(0, 1, 0))
    for q in (1, -1):
        gm = M()
        gm.cyl(.3, .3, .22, brass, (0, 0, 0), (PI / 2, 0, 0), seg=20, bevel=.02)
        gm.torus(.3, .052, brass_d, (0, 0, .09), (PI / 2, 0, 0), seg=20, sides=7)
        gm.cyl(.245, .245, .04, turq, (0, 0, .115), (PI / 2, 0, 0), seg=18, bevel=.005)
        gm.tube([(-.1, .1, .142), (.06, .16, .142)], [.028, .01], 0xbff5ef, sides=5, steps=1, flat=.4)
        for rv in range(4):
            ang = rv * 1.57 + .4
            gm.ball(.032, 0xe8c468, (math.cos(ang) * .28, math.sin(ang) * .28, .125), seg=6)
        gg.put(gm, (q * .42, .54, .95), r=(-.24, q * .22, 0))
    gg.box(.24, .09, .08, brass_d, (0, .54, 1.02), (-.2, 0, 0), bevel=.02)
    return p.on_head(gg).done()


# ================================================================ 8. capitana
@cast
def capitana():
    """Cheerful female beach captain/lifeguard: red-white visor cap, bright orange/red life vest over navy/striped shirt, shorts, whistle lanyard."""
    p = Person(1.68, R=.172, leg=.462, torso=.278, sh=.156, hip=.076, arm=.33, thick=.96, skin=0xe2a87f, girl=True, waist=.88, chest=1.04)
    L, T = p.L, p.T
    navy = 0x344670; red = 0xd9453b; vest_o = 0xed6435; yel = 0xf4d24e
    # Tailored navy captain shorts + sporty deck sneakers
    p.legs(navy, .44, 1.12, cuff=CREAM, sock=CREAM, sock_h=.2, flare=1.08)
    p.body(navy, -.16, .12, .006)
    belt(p, red, .09, 0xe3b23c, .015)
    p.shoes(red, CREAM, lace=CREAM, size=1.04)
    # Navy & cream striped sailor shirt underneath
    p.body(CREAM, .06, 1.0, .012, .004, seg=24, dense=20, stripes=lambda q: navy if int((q[1] - L) / (T / 10)) % 2 else None)
    p.arms(CREAM, .38, 1.2, cuff=navy)
    # Puffy bright orange-red life vest with yellow reflective bands & front straps
    vest = M(); vy0, vy1 = L + T * .22, L + T * .84
    for q in (1, -1):
        # Two front buoyant chest panels
        vest.box(.096, T * .56, .066, vest_o, (q * .068, L + T * .52, .092), (0, q * .26, 0), bevel=.022)
        vest.box(.098, .022, .07, yel, (q * .068, L + T * .64, .095), (0, q * .26, 0), bevel=.005)
        vest.box(.098, .022, .07, yel, (q * .068, L + T * .38, .095), (0, q * .26, 0), bevel=.005)
        # Shoulder arch over collarbone
        vest.tube([(q * .09, L + T * .8, .065), (q * .096, L + T * .97, .005), (q * .09, L + T * .82, -.095)], .036, vest_o, sides=8, steps=2, flat=.52, up=(1, 0, 0))
    # Rear buoyant back pillow + yellow stripe
    vest.box(.23, T * .56, .068, vest_o, (0, L + T * .52, -.104), bevel=.024)
    vest.box(.232, .026, .072, yel, (0, L + T * .64, -.106), bevel=.006)
    # Front buckle straps across vest
    for yf in (.34, .56):
        sy = L + T * yf
        vest.box(.24, .02, .016, SOFT_INK, (0, sy, .135), bevel=.004)
        vest.box(.036, .03, .02, 0x4b4a56, (0, sy, .14), bevel=.005)
    p.skin_on(vest, p.wt_torso)
    # Whistle lanyard around neck with shiny silver/gold whistle!
    lan = M(); wy = L + T * .46; wz = .162
    lan.tube([(-.055, L + T * .96, .048), (-.04, L + T * .7, .148), (0, wy + .02, wz), (.04, L + T * .7, .148), (.055, L + T * .96, .048)], .0062, red, sides=6, steps=2)
    lan.cyl(.017, .017, .036, 0xe3b23c, (0, wy - .008, wz + .006), (0, 0, PI / 2), seg=12, bevel=.004)
    lan.box(.026, .016, .018, 0xc8ced2, (.024, wy - .002, wz + .006), bevel=.003)
    lan.torus(.01, .003, 0xc8ced2, (0, wy + .012, wz + .006), (PI / 2, 0, 0), seg=10, sides=5)
    p.skin_on(lan, 'spine')
    wrist_band(p, 'L', red, yel)
    # Cheerful sunlit captain face
    p.head(nose=.13, cheeks=1.02, blush=.72)
    p.face(eye=.112, brow=0x523322, brow_w=.95, mouth=1.28, lash=True, tall=1.38, iris=0x466d7a, lips=0xc45452)
    # Breezy chestnut ponytail & tucked side wisps peeking neatly under visor cap
    hc, hc2 = 0x6a432c, 0x85583a
    p.cap_hair(hc, .54, -.4, 1.05, side=.26)
    ponytail(p, hc, hc2, at=(0, .54, -1.0), length=1.22, tie=red)
    for q in (1, -1):
        p.lock([(q * .78, .48, .58), (q * .9, .24, .56), (q * .94, -.04, .46)], [.1, .12, .04], hc2 if q > 0 else hc)
    # Crisp red & cream beach captain visor/cap with gold star emblem!
    cap = M()
    cap.dome(1.13, CREAM, (0, .48, -.01), (1.03, .58, 1.08), (.03, 0, 0), seg=24, cut=.5)
    cap.torus(1.11, .068, red, (0, .5, -.01), (.03, 0, 0), seg=26, sides=7, s=(1.02, 1.0, 1.06))
    # Bright red curved cap visor/bill
    cap.prism([(-.82, 0), (.82, 0), (.66, .48), (0, .7), (-.66, .48)], .08, red, (0, .52, .88), (PI / 2 + .2, 0, 0), bevel=.018)
    cap.star(.19, .048, 0xe8bc42, (0, .78, 1.13), (-.16, 0, 0), bevel=.009)
    cap.ball(.085, red, (0, 1.13, -.01), (1, .52, 1), seg=8)
    p.on_head(cap)
    # Tiny gold stud earrings
    er = M()
    for q in (1, -1): er.ball(.052, 0xe8bc42, (q * .97, -.24, .03), seg=7)
    p.on_head(er); p.meta['hat'] = round(p.meta['hat'] + p.R * .08, 4)
    return p.done()


if __name__ == '__main__':
    reset(); a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []; out = {}
    for k, f in CAST.items():
        if a and k not in a: continue
        out[k] = f(); print(k, out[k].tris)
    save('people_test' if a else 'zombie_people', out, dict(joints=J))
