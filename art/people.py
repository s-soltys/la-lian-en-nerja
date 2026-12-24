"""
All the people. Each is ONE skinned mesh on a shared skeleton; the game moves the joints.
  Blender -b --factory-startup -P art/people.py            (all)      ... -- gaia elian   (only some, for quick looks -> people_test.pak)
They face +z; their left hand is at +x. Arms hang straight down in the bind pose.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

J = ['hips', 'spine', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR', 'hair', 'eyes', 'browL', 'browR', 'smile', 'open']
I = {k: i for i, k in enumerate(J)}
INK, WHITE = 0x33303a, 0xfdf8ee


def tint(m, fn):
    """Colour whole triangles from their centre: crisp stripes and hems."""
    for i, p in enumerate(m.p):
        t = p.reshape(-1, 3, 3).mean(1); c = m.c[i].reshape(-1, 3, 3)
        for k, q in enumerate(t):
            r = fn(q)
            if r is not None: c[k] = rgb(r)
        m.c[i] = c.reshape(-1, 3)
    return m


def split(m, lim):
    """Cut big flat triangles into small ones so they can bend."""
    for i in range(len(m.p)):
        for _ in range(4):
            p, n, c = [a.reshape(-1, 3, 3) for a in (m.p[i], m.n[i], m.c[i])]
            if np.linalg.norm(p - np.roll(p, 1, 1), axis=2).max() < lim: break
            q = [(a, (a + np.roll(a, -1, 1)) / 2) for a in (p, n, c)]; out = [np.concatenate([np.stack([a[:, 0], b[:, 0], b[:, 2]], 1), np.stack([b[:, 0], a[:, 1], b[:, 1]], 1), np.stack([b[:, 2], b[:, 1], a[:, 2]], 1), b]) for a, b in q]
            m.p[i], m.n[i], m.c[i] = [o.reshape(-1, 3) for o in out]
    return m


def _cl(x): return 0.0 if x < 0 else 1.0 if x > 1 else x


def hair_tone(s, c, out=None, seed=0.0, hi=.44, lo=.55, streak=.12):
    """Per-corner hair colour: warm sheen on top, deeper roots and shadow underneath, subtle strand streaks."""
    base = rgb(c); high = light(mix(base, 0xfff2d8, .42), .26); low = dark(mix(base, 0x2b1c1c, .34), .76)
    def f(q, n):
        x, y, z = q[0] / max(s.R, .05), (q[1] - s.hc) / max(s.R, .05), q[2] / max(s.R, .05)
        dot = n[1] * .82 + .08
        if out is not None: dot += .3 * (n[0] * out[0] + n[2] * out[2])
        st = math.sin(x * 3.3 + z * 2.7 + y * 4.9 + seed) * .8
        v = dot * .78 + st * streak
        return mix(base, high, _cl(v * hi)) if v > 0 else mix(base, low, _cl(-v * lo))
    return f


def cloth_shade(m, fn):
    """Multiply each corner colour by a small factor from (position, normal)."""
    for i in range(len(m.p)):
        c = m.c[i].copy()
        for k in range(len(c)):
            c[k] = np.clip(c[k] * fn(m.p[i][k], m.n[i][k]), 0, 1)
        m.c[i] = c
    return m


def ring_pts(rx, rz, n=24, z=0.0, y=0.0):
    return [(math.sin(i / n * 2 * PI) * rx, y, math.cos(i / n * 2 * PI) * rz + z) for i in range(n)]


class Person(M):
    def __init__(s, h=1.75, R=.178, leg=.455, torso=.285, sh=.172, hip=.082, arm=.33, thick=1.0, skin='skin', girl=False, belly=0.0, chest=1.0, waist=1.0, jaw=1.0, kid=False, depth=1.0):
        super().__init__(); R = R if kid else R * 1.09; s.h, s.R, s.skin, s.kid, s.girl = h, R, rgb(skin), kid, girl; s.plain = False
        s.L, s.T = h * leg, h * torso; s.sh, s.hip, s.k = sh, hip, thick * h / 1.75 if not kid else thick * .8
        s.arm = h * arm; s.belly, s.jaw = belly, jaw; k = s.k
        s.neck = s.L + s.T; s.hc = s.neck + R * (.93 if kid else .98)       # head centre height
        s.sh = sh * .94; s.shy = s.L + s.T * .815; s.ely = s.shy - s.arm * .47; s.wry = s.shy - s.arm * .9
        s.kny, s.any = s.L * .53, .075 * (.8 if kid else 1)
        w = sh * .98; d = .108 * k * depth; T, L = s.T, s.L; b = belly
        # Torso outline: (y, half width, half depth, x offset, z offset)
        s.rings = [(L - .085 * k, .085 * k, .07 * k), (L - .03 * k, w * .84, d * .98, 0, 0), (L + T * .14, w * .84 + b * .3, d * 1.02 + b * .45, 0, b * .35), (L + T * .34, w * .8 * waist + b * .42, d * .98 * waist + b * .62, 0, b * .55),
                   (L + T * .56, w * .88 * chest + b * .2, d * 1.04 * chest + b * .3, 0, b * .25 + .004), (L + T * .74, w * .98, d * 1.02 * chest, 0, .003), (L + T * .87, w * .93, d * .86), (L + T * .945, w * .62, d * .7), (L + T * 1.02, .052 * k, .052 * k)]
        s.joints = {'hips': (0, L, 0), 'spine': (0, L + T * .3, 0), 'head': (0, s.neck, 0), 'hair': (0, s.hc + R * .5, -R * .7), 'eyes': (0, s.hc + R * .06, R * .8), 'browL': (R * .36, s.hc + R * .38, R * .86), 'browR': (-R * .36, s.hc + R * .38, R * .86),
                    'smile': (0, s.hc - R * .42, R * .88), 'open': (0, s.hc - R * .42, R * .86)}
        for q, t in ((1, 'L'), (-1, 'R')):
            s.joints.update({'arm' + t: (q * s.sh, s.shy, 0), 'fore' + t: (q * s.sh, s.ely, 0), 'hand' + t: (q * s.sh, s.wry, 0), 'leg' + t: (q * s.hip, L - .02 * k, 0), 'shin' + t: (q * s.hip, s.kny, 0), 'foot' + t: (q * s.hip, s.any, 0)})
        s.meta = {}

    # ---- skinning
    def skin_on(s, m, w):
        """w: joint name, or fn(points (n,3)) -> list of (joint, weight array)."""
        for p, n, c in zip(m.p, m.n, m.c):
            k = len(p); ws = [(w, np.ones(k))] if isinstance(w, str) else w(p); W = np.zeros((k, len(J)))
            for j, a in ws: W[:, I[j]] += a
            top = np.argsort(-W, 1)[:, :4]; ww = np.take_along_axis(W, top, 1); ww /= np.maximum(ww.sum(1, keepdims=True), 1e-9)
            s.p.append(p); s.n.append(n); s.c.append(c); s.w.append((top, ww))
        return s

    def wt_torso(s, p):
        t = np.clip((p[:, 1] - (s.L + s.T * .1)) / (s.T * .42), 0, 1); t = t * t * (3 - 2 * t); return [('hips', 1 - t), ('spine', t)]
    def wt_limb(s, a, b, y, r):
        def f(p): t = np.clip((y + r - p[:, 1]) / (2 * r), 0, 1); t = t * t * (3 - 2 * t); return [(a, 1 - t), (b, t)]
        return f
    def wt_skirt(s, top, bottom, k=.75):
        def f(p):
            t = np.clip((top - p[:, 1]) / (top - bottom), 0, 1) ** 1.2 * k; l = np.clip(p[:, 0] / (s.hip * 2.2) + .5, 0, 1); return [('hips', 1 - t), ('legL', t * l), ('legR', t * (1 - l))]
        return f

    # ---- body parts
    def surf(s, y, x=0.0, grow=0.0):
        """z of the front of the torso at (x, y)."""
        r = [tuple(q) + (0,) * (5 - len(q)) for q in s.rings]
        for a, b in zip(r, r[1:]):
            if a[0] <= y <= b[0]:
                t = (y - a[0]) / (b[0] - a[0]); hx, hz, oz = [a[i] + (b[i] - a[i]) * t for i in (1, 2, 4)]; q = min(.98, abs(x) / (hx + grow)); return oz + (hz + grow) * math.sqrt(1 - q * q)
        return r[-1][2]

    def body(s, c, lo=0.0, hi=1.02, grow=0.0, hem=0.0, seg=22, stripes=None, dense=0):
        """Part of the torso as cloth, from fraction lo to hi of its height (0 = hip joint)."""
        y0, y1 = s.L + s.T * lo, s.L + s.T * hi; r = [tuple(q) + (0,) * (5 - len(q)) for q in s.rings]
        def at(y):
            for a, b in zip(r, r[1:]):
                if a[0] <= y <= b[0]: t = (y - a[0]) / (b[0] - a[0]); t = t * t * (3 - 2 * t) * .5 + t * .5; return [a[i] + (b[i] - a[i]) * t for i in range(5)]
            return list(r[0] if y < r[0][0] else r[-1])
        n = dense or max(5, int((y1 - y0) / .042)); out = []
        for i in range(n + 1):
            y = y0 + (y1 - y0) * i / n; q = at(y); out.append((y, q[1] + grow + (hem if i == 0 else hem * .4 if i == 1 else 0), q[2] + grow + (hem if i == 0 else hem * .4 if i == 1 else 0), q[3], q[4]))
        m = M().loft(out, c, seg=seg, curve=False, power=2.3)
        if not s.plain:
            cloth_shade(m, lambda p, n: (0.95 + 0.05 * _cl(n[1] * .5 + .5)) * (1 - .045 * _cl((math.hypot(p[0], p[2]) / max(s.sh * 1.02, .01)) - .55)))
            if hi >= .94:
                nr = .058 * s.k * (1.02 if s.girl else 1.0); skin_clear = s.neck + .004
                m.torus(nr, .0085 * s.k, dark(c, .86), (0, s.neck + .004, 0), seg=22, sides=6, s=(1, 1, .96))
                if stripes: tint(m, stripes)
                return s.skin_on(m, s.wt_torso)
        if stripes: tint(m, stripes)
        return s.skin_on(m, s.wt_torso)

    def decal(s, m, x, y, lift=.003):
        """Lay a thin flat model (made around the origin, facing +z) onto the chest at (x, y)."""
        split(m, .032)
        def f(p):
            for q in p: q[0] += x; q[1] += y; q[2] = s.surf(q[1], q[0], lift) + max(q[2], -.002)
            return p
        return s.skin_on(m.warp(f), s.wt_torso)

    def arms(s, sleeve=None, length=1.0, puff=1.0, cuff=None, skin=True, hand=None, glove=None, r=1.0):
        """sleeve colour, length as a fraction of the whole arm; shaped sleeves, cuffs and articulated hands."""
        k = s.k * r; r0, r1, r2 = .05 * k, .042 * k, .036 * k; hc = hand if hand is not None else s.skin
        for q, t in ((1, 'L'), (-1, 'R')):
            x = q * s.sh; w = s.wt_limb('arm' + t, 'fore' + t, s.ely, .055 * k)
            path = [(x, s.shy, 0), (x, s.shy - (s.shy - s.ely) * .5, 0), (x, s.ely + .03 * k, 0), (x, s.ely, -.002), (x, s.ely - .03 * k, 0), (x, s.ely - (s.ely - s.wry) * .5, .002), (x, s.wry, .004)]
            if skin and not (sleeve is not None and length >= .98): s.skin_on(M().tube(path, [r0 * 1.02, r0 * .98, r1 * 1.04, r1, r1 * 1.01, r1 * .94, r2], s.skin, sides=10, steps=2, up=(0, 0, 1)), w)
            if sleeve is not None:
                y1 = s.shy - (s.shy - s.wry) * length; a = r0 * 1.2 * puff ** .5; e = r2 * 1.42 * puff if length > .6 else r0 * 1.36 * puff; n = 10; pts, rad = [], []
                for i in range(n + 1):
                    u = i / n; y = s.shy + (y1 - s.shy) * u; pts.append((x, y, 0))
                    shp = a * (1 - u ** .8) + e * u ** .8; shp *= 1 + .045 * math.sin(PI * u) if length > .6 else 1
                    rad.append(shp)
                sl = M().tube(pts, rad, sleeve, sides=12, curve=False, up=(0, 0, 1), caps=False); sl.ball(a * 1.03, sleeve, (x, s.shy, 0), (1, 1, 1), seg=10)
                cc = cuff if cuff is not None else sleeve; rb = rad[-1]
                # Ribbed cuff band at the sleeve end with a soft shadow seam above it.
                band = [(x, y1 + .025 * k, 0), (x, y1 + .019 * k, 0), (x, y1 + .006 * k, 0), (x, y1 - .002 * k, 0)]
                sl.tube(band, [rb * 1.025, rb * 1.075, rb * 1.075, rb * 1.01], cc, sides=12, curve=False, up=(0, 0, 1), caps=False)
                sl.torus(rb * 1.012, .0055 * s.k, dark(sleeve, .86), (x, y1 + .026 * k, 0), seg=12, sides=5)
                if not s.plain: cloth_shade(sl, lambda p, n: 0.95 + 0.05 * _cl(n[1] * .5 + .5))
                s.skin_on(sl, w)
            # Stylised hand: palm, four slightly curled fingers and a thumb.
            hm = M(); g = glove if glove is not None else hc; hy = s.wry - .034 * k
            palm = [('ball', .041 * k, (x, hy, .004 * k), (.64, 1.15, .98)), ('ball', .034 * k, (x, s.wry + .002 * k, .003 * k), (.84, .9, .9)), ('ball', .03 * k, (x - q * .004 * k, hy - .045 * k, .006 * k), (.8, 1.7, .95))]
            hm.clay(palm, g, voxel=.0085 * k, smooth_iter=3, keep=.16)
            hm.tube([(x - q * .003 * k, hy + .006 * k, .032 * k), (x - q * .010 * k, hy - .014 * k, .052 * k), (x - q * .016 * k, hy - .038 * k, .06 * k)], [.0155 * k, .0135 * k, .0094 * k], g, sides=6, steps=2)
            s.skin_on(hm, 'hand' + t)
        return s

    def legs(s, c=None, length=1.0, wide=1.0, cuff=None, sock=None, sock_h=.0, r=1.0, stripes=None, flare=1.0):
        """c = trouser colour (None = bare legs). length 1 reaches the ankle."""
        k = s.k * r; top = s.L - .02 * k; r0, r1, r2 = .074 * k, .053 * k, .041 * k
        for q, t in ((1, 'L'), (-1, 'R')):
            x = q * s.hip; w = s.wt_limb('leg' + t, 'shin' + t, s.kny, .06 * k)
            # Shaped bare leg: thigh, kneecap, calf and ankle.
            ys = [top, top - (top - s.kny) * .55, s.kny + .045 * k, s.kny + .012 * k, s.kny - .012 * k, s.kny - (s.kny - s.any) * .34, s.kny - (s.kny - s.any) * .68, s.any]
            if c is None or length < .98: s.skin_on(M().tube([(x, y, .004 if i == 4 else 0) for i, y in enumerate(ys)], [r0, r0 * .94, r1 * 1.05, r1 * 1.02, r1, r1 * 1.09, r1 * .94, r2], s.skin, sides=12, steps=2, up=(0, 0, 1)), w)
            if sock is not None and sock_h > 0:
                nn = 7; sp, sr = [], []
                for i in range(nn):
                    u = i / (nn - 1); y = s.any + sock_h * (s.L - s.any) * (1 - u)
                    rr = r2 * (1.06 - .08 * u) + (r1 * 1.09 - r2) * min(1, u / max(.35, min(1, sock_h * 1.25))) ** 1.1
                    if sock_h > .8: rr = rr * (1 - u) + (r0 * 1.08) * u
                    sp.append((x, y, 0)); sr.append(rr)
                sm = M().tube(sp, sr, sock, sides=14, curve=False, up=(0, 0, 1))
                if sock_h < .75: sm.torus(sr[-1] * .99, .0065 * s.k, dark(sock, .86), (x, sp[-1][1], 0), seg=16, sides=5)
                s.skin_on(sm, w)
            if c is not None:
                y1 = top - (top - s.any * .9) * length; n = 12; pts, rad = [], []
                bot = r2 * 1.55 * flare if length > .7 else r0 * 1.22 * flare
                for i in range(n + 1):
                    u = i / n; y = top + .01 + (y1 - top - .01) * u; pts.append((x, y, 0))
                    base = r0 * 1.17 * (1 - u) + bot * u
                    if length > .7: base *= 1 + .035 * math.sin(PI * u * 1.6) * (1 - .7 * u)   # gentle knee fullness
                    rad.append(base * wide)
                m = M().tube(pts, rad, c, sides=12, curve=False, up=(0, 0, 1), caps=False).ball(rad[0], c, (x, top + .01, 0), seg=12)
                cc = cuff if cuff is not None else c
                rb = rad[-1]
                m.tube([(x, y1 + .026 * s.k, 0), (x, y1 + .019 * s.k, 0), (x, y1 + .005 * s.k, 0), (x, y1 - .003 * s.k, 0)], [rb * 1.015, rb * 1.07, rb * 1.07, rb * 1.01], cc, sides=12, curve=False, up=(0, 0, 1), caps=False)
                m.torus(rb * 1.012, .006 * s.k, dark(c, .84), (x, y1 + .027 * s.k, 0), seg=16, sides=5)
                if not s.plain:
                    cloth_shade(m, lambda p, n, q=q, x=x: (0.95 + 0.05 * _cl(n[1] * .5 + .5)) * (1 - .055 * _cl(((x - q * p[0]) * q + .0) / max(r0, .01) * .5)))
                if stripes: tint(m, lambda p, x=x: stripes(p, x))
                s.skin_on(m, w)
        return s

    def shoes(s, c, sole=WHITE, high=False, open_=False, lace=None, spots=None, size=1.0):
        k = s.k * size * (1.08 if s.kid else 1)
        def uinfo(y):
            """Half width/depth/offset of the shoe upper at height y (for placing spots)."""
            R = [(.020, .045, .104, .033), (.040, .046, .100, .029), (.060, .043, .082, .017), (.080, .041, .060, .002), (.100, .040, .048, -.004), (.118 + (.04 if high else 0), .040, .043, -.005)]
            for a_, b_ in zip(R, R[1:]):
                if a_[0] <= y <= b_[0]:
                    t_ = (y - a_[0]) / (b_[0] - a_[0]); return [a_[i] + (b_[i] - a_[i]) * t_ for i in (1, 2, 3)]
            return list(R[-1][1:]) if y > R[-1][0] else list(R[0][1:])
        for q, t in ((1, 'L'), (-1, 'R')):
            x = q * s.hip * 1.03; m = M()
            # Outsole and midsole with a little toe spring.
            m.loft([(0, .039 * k, .100 * k, 0, .035 * k), (.006 * k, .045 * k, .109 * k, 0, .036 * k), (.014 * k, .047 * k, .112 * k, 0, .036 * k)], dark(sole, .76), at=(x, 0, 0), seg=20, curve=False, power=2.5)
            m.loft([(.008 * k, .046 * k, .111 * k, 0, .035 * k), (.020 * k, .049 * k, .116 * k, 0, .035 * k), (.029 * k, .047 * k, .112 * k, 0, .034 * k)], sole, at=(x, 0, 0), seg=20, curve=False, power=2.4)
            if open_:  # sandals: shaped foot, toes, straps and a buckle
                m.loft([(.024 * k, .039 * k, .099 * k, 0, .035 * k), (.036 * k, .041 * k, .103 * k, 0, .037 * k), (.048 * k, .039 * k, .088 * k, 0, .026 * k), (.064 * k, .035 * k, .060 * k, 0, .012 * k), (.086 * k, .034 * k, .043 * k, 0, .002 * k), (.112 * k, .035 * k, .039 * k, 0, -.002 * k)], s.skin, at=(x, 0, 0), seg=18, steps=2)
                for off, rr, zz in ((.026, .0108, .131), (.014, .0092, .137), (.003, .0082, .139), (-.008, .0072, .137), (-.018, .0062, .133)):
                    m.ball(rr * k, s.skin, (x - q * off * k, .032 * k, zz * k), (1, .82, 1.35), seg=8)
                st = M().tube([(x - .043 * k, .034 * k, .073 * k), (x - .036 * k, .055 * k, .076 * k), (x, .066 * k, .078 * k), (x + .036 * k, .055 * k, .076 * k), (x + .043 * k, .034 * k, .073 * k)], [.007 * k, .009 * k, .011 * k, .009 * k, .007 * k], c, sides=8, steps=2, flat=.75, up=(0, 1, 0))
                st.tube([(x - .041 * k, .033 * k, .108 * k), (x, .052 * k, .112 * k), (x + .041 * k, .033 * k, .108 * k)], [.008 * k, .010 * k, .008 * k], c, sides=8, steps=2, flat=.75, up=(0, 1, 0))
                st.tube([(x + math.sin(a) * .037 * k, .088 * k + .003 * k * math.cos(a), .004 * k + math.cos(a) * .044 * k) for a in np.linspace(0, 2 * PI, 16)], .008 * k, c, closed=True, curve=False, sides=7)
                st.tube([(x, .026 * k, -.052 * k), (x, .052 * k, -.05 * k), (x, .086 * k, -.042 * k)], .009 * k, c, sides=7, steps=2, flat=.8, up=(0, 0, -1))
                st.box(.014 * k, .019 * k, .008 * k, 'gold', (x + q * .039 * k, .089 * k, .004 * k), bevel=.003 * k); m.put(st); s.skin_on(m, 'foot' + t); continue
            # Upper: vamp, instep and ankle shaft.
            top = .118 * k + (.04 * k if high else 0)
            m.loft([(.020 * k, .045 * k, .104 * k, 0, .033 * k), (.040 * k, .046 * k, .100 * k, 0, .029 * k), (.060 * k, .043 * k, .082 * k, 0, .017 * k), (.080 * k, .041 * k, .060 * k, 0, .002 * k), (.100 * k, .040 * k, .048 * k, 0, -.004 * k), (top, .040 * k, .043 * k, 0, -.005 * k)], c, at=(x, 0, 0), seg=14, steps=2)
            # Toe cap and heel counter.
            m.dome(.045 * k, sole if lace is not None else dark(c, .9), (x, .022 * k, .094 * k), (1.0, .75, 1.05), seg=14)
            m.ball(.041 * k, dark(c, .82), (x, .062 * k, -.032 * k), (.96, 1.0, .56), seg=10)
            if not s.plain: cloth_shade(m, lambda p, n: 0.95 + 0.05 * _cl(n[1] * .5 + .5))
            # Tongue rising in front of the laces.
            ty = (.098 if not high else .132) * k; tz = (.031 if not high else .024) * k
            tongue = M().box(.048 * k, (.06 if not high else .08) * k, .014 * k, dark(c, .86), (x, ty, tz), (-.32 if not high else -.16, 0, 0), bevel=.006 * k)
            m.put(tongue)
            if lace is not None:
                rows = 5 if high else 4
                y_a, z_a = .058 * k, .086 * k; y_b, z_b = ((.142 if high else .097) * k), ((.038 if high else .036) * k)
                for i in range(rows):
                    u = i / max(1, rows - 1); yy = y_a + (y_b - y_a) * u; zz = z_a + (z_b - z_a) * u
                    m.tube([(x - .023 * k, yy, zz + .004 * k), (x, yy + .004 * k, zz + .001 * k), (x + .023 * k, yy + .002 * k, zz - .006 * k)], .0048 * k, lace, sides=5, steps=1)
                    m.tube([(x + .023 * k, yy + .003 * k, zz + .004 * k), (x, yy + .007 * k, zz + .001 * k), (x - .023 * k, yy + .005 * k, zz - .006 * k)], .0048 * k, lace, sides=5, steps=1)
                kx, ky, kz = x, y_b + .008 * k, z_b + .001 * k
                m.ball(.009 * k, lace, (kx, ky, kz), seg=7)
                for sd in (1, -1):
                    m.tube([(kx, ky, kz), (kx + sd * .024 * k, ky + .022 * k, kz - .004 * k), (kx + sd * .036 * k, ky + .012 * k, kz - .014 * k), (kx + sd * .016 * k, ky + .004 * k, kz - .014 * k)], .0042 * k, lace, sides=5, steps=2)
                    m.tube([(kx + sd * .004 * k, ky - .002 * k, kz), (kx + sd * .014 * k, ky - .014 * k, kz - .006 * k), (kx + sd * .02 * k, ky - .026 * k, kz - .012 * k)], .0038 * k, lace, sides=5, steps=1)
            else:
                # A simple stitched vamp seam for slip-ons and smart shoes.
                m.tube([(x - .03 * k, .07 * k, .056 * k), (x, .08 * k, .062 * k), (x + .03 * k, .07 * k, .056 * k)], .004 * k, dark(c, .76), sides=5, steps=2)
            # Padded collar and, on high tops, a strap.
            m.torus(.04 * k, .0105 * k, sole if high else dark(c, .86), (x, top - .002 * k, -.004 * k), seg=14, sides=6)
            if high: m.torus(.041 * k, .0075 * k, (lace or sole) if lace is not None else dark(c, .8), (x, .128 * k, -.006 * k), (-.05, 0, 0), seg=18, sides=6)
            if spots:
                import random; g = random.Random(5 + q)
                for i in range(15):
                    yy = g.uniform(.045, .135) * k; th = g.uniform(-1.55, 1.55) if i % 4 else g.uniform(1.7, 4.5)
                    hx_, hz_, oz_ = uinfo(yy / k); rr = .0085 * k
                    m.ball(rr, spots, (x + math.sin(th) * hx_ * .96 * k, yy, (oz_ + math.cos(th) * hz_ * .96) * k), (1.25, .85, .8), (0, th, 0), seg=5)
            s.skin_on(m, 'foot' + t)
        return s

    def skirt(s, c, top=.2, length=.5, flare=1.6, wave=.05, folds=9, hem=None, seg=36, trim=None, pattern=None, stiff=.75, grow=.008):
        """top: fraction of the torso where it starts; length in fractions of leg length; flare = hem width / hip width."""
        y0 = s.L + s.T * top; y1 = s.L - s.L * length; n = 10; w = s.sh * .84 + grow; d = .108 * s.k + grow + s.belly * .5; v, f = [], []
        hc_ = hem if hem is not None else c
        for i in range(n + 1):
            u = i / n; e = 1 + (flare - 1) * (u ** .8); y = y0 + (y1 - y0) * u
            for j in range(seg): a = j / seg * 2 * PI; q = 1 + math.cos(a * folds) * wave * u; v.append((math.sin(a) * w * e * q, y, math.cos(a) * d * (1 + (flare - 1) * 1.25 * (u ** .8)) * q + s.belly * .3 * (1 - u)))
        for i in range(n):
            for j in range(seg): l = (j + 1) % seg; f.append(((i + 1) * seg + j, (i + 1) * seg + l, i * seg + l, i * seg + j))
        if s.plain: cols = c
        else:
            cols = []
            for i in range(n):
                for j in range(3 + 0): pass
            for _ in range(0): pass
            cols = []
            for i in range(n):
                for j in range(seg):
                    a = (j + .5) / seg * 2 * PI; u = (i + .5) / n; fold = math.cos(a * folds)
                    if fold > 0: col = mix(c, light(c, .18), _cl(fold * wave * 2.4 * u))
                    else: col = mix(c, dark(c, .78), _cl(-fold * wave * 3.4 * (.25 + .75 * u)))
                    cols.append(col)
        m = M().raw(v, f, cols, 70)
        inner = [tuple(np.array(q) * (.97, 1, .97)) for q in v]; m.raw(inner, [t[::-1] for t in f], dark(c, .70), 70)
        rim = [v[n * seg + j] for j in range(seg)]; m.tube(rim, .0095, hc_, closed=True, curve=False, sides=7)
        wb = trim if trim is not None else (hem if (s.plain and hem is not None) else (c if s.plain else dark(c, .88)))
        m.loft([(y0 - .014, w * 1.015, d * 1.025, 0, s.belly * .45), (y0 + .016, w * 1.015, d * 1.025, 0, s.belly * .45)], wb, seg=seg, curve=False, power=2.3)
        if pattern: tint(m, pattern)
        return s.skin_on(m, s.wt_skirt(y0, y1, stiff))

    # ---- head
    def head(s, nose=.17, nose_c=None, ears=True, blush=.5, chin=0.0, cheeks=1.0, wide=1.0, nose_len=1.0, long=1.0):
        """Sculpted head: soft jaw, cheekbones, shaped nose, ears with an inner fold, painted warmth and shading."""
        R, y, c = s.R, s.hc, s.skin; sk = tuple(c); bl = mix(sk, 0xec5a50, .42); nc = rgb(nose_c) if nose_c else rgb(mix(sk, 0xe0745c, .22)); shd = mix(sk, 0x984838, .25); hi = mix(sk, 0xfff1dd, .2)
        long = long; k = s.kid
        parts = [('ball', R, (0, y + R * .05, -R * .02), (.95 * wide, 1.0, .96)),
                 ('ball', R * .76 * s.jaw, (0, y - R * .33 * long, R * .12), (1.0 * wide, .9, .94)),
                 ('ball', R * .35, (0, y - R * (.70 + chin) * long, R * .36), (1.06, .82, .9))]
        for q in (1, -1):
            parts += [('ball', R * .41 * cheeks, (q * R * .44, y - R * .23, R * .45), (1, .88, .9)),
                      ('ball', R * .17 * cheeks, (q * R * .39, y + R * .015, R * .62), (1, .78, .72))]
            if ears: parts += [('ball', R * .23, (q * R * .96 * wide, y - R * .02, -R * .05), (.45, 1.12, .8), (0, q * .28, 0)),
                               ('ball', R * .115, (q * R * 1.0 * wide, y - R * .055, -R * .015), (.35, 1.0, .72))]
        parts += [('tube', [(0, s.neck - .06, -.004), (0, s.neck + R * .42, -.008), (0, s.neck + R * .72, -.01)], [.055 * s.k * (.82 if s.girl else 1), .058 * s.k * (.86 if s.girl else 1), .061 * s.k])]
        # Nose: a soft bridge, a rounded tip and small wings, so it reads from the side as well as the front.
        nb = R * nose * .72
        parts += [('tube', [(0, y + R * .18, R * .835), (0, y + R * .04, R * (.885 + nose * .10)), (0, y - R * .09, R * (.90 + nose * .26 * nose_len))], [R * .05 * nose_len, R * .068 * nose_len, nb * .88]),
                  ('ball', nb, (0, y - R * .11, R * (.90 + nose * .35 * nose_len)), (1.06, .86, .94 * nose_len)),
                  ('ball', nb * .44, (R * .052 * nose, y - R * .14, R * (.88 + nose * .18)), (1, .9, .9)),
                  ('ball', nb * .44, (-R * .052 * nose, y - R * .14, R * (.88 + nose * .18)), (1, .9, .9))]
        def paint(p, n):
            qx, qy, qz = p[0] / R, (p[1] - y) / R, p[2] / R; col = sk
            if n[2] > -.25:
                for sd in (1, -1):
                    d = math.hypot((qx - sd * .53 * wide) / .34, (qy + .23) / .28)
                    if d < 1: col = mix(col, bl, blush * (1 - d * d) ** 1.25 * 1.18)
            if ears and abs(qx) > .82 * wide and abs(qy + .03) < .24 and qz < .2:
                d = math.hypot((abs(qx) - .98 * wide) / .15, (qy + .035) / .17)
                if d < 1: col = mix(col, shd, .55 * (1 - d * d))
            if qy < -.5 and qz < .4: col = mix(col, shd, .3 * _cl((-qy - .5) / .45))
            if abs(qx) > .66 and qz < .35: col = mix(col, shd, .2 * _cl((abs(qx) - .66) / .36))
            dn = math.hypot(qx / (.085 + nose * .42), (qy + .10) / (.09 + nose * .28))
            if qz > .78 and dn < 1: col = mix(col, nc, .5 * (1 - dn * dn) ** .7)
            if qy > .32 and qz > .32: col = mix(col, hi, .34 * _cl((qy - .32) / .55))
            if -.12 < qy < .1 and .18 < abs(qx) < .72 and n[2] > .25: col = mix(col, hi, .22)
            return col
        m = M().clay(parts, paint, voxel=R * .054, smooth_iter=5, keep=.19); s.skin_on(m, lambda p: [('head', np.clip((p[:, 1] - (s.neck - .02)) / (R * .3), 0, 1)), ('spine', 1 - np.clip((p[:, 1] - (s.neck - .02)) / (R * .3), 0, 1))])
        s.meta.update(hat=round(y + R * .56 - s.neck, 4)); return s

    def face(s, eye=.1, brow=INK, brow_w=1.0, mouth=1.0, lids=None, lash=False, tall=1.35, gap=.36, eye_c=INK, eye_y=.06, brow_tilt=.0, lips=0xa84f48, freckles=False, iris=None):
        """Expressive eyes with sclera, iris, pupil and catchlights; shaped brows; soft lips and an open mouth."""
        R, y = s.R, s.hc; ey = y + R * eye_y; ez = R * .862; s.joints['eyes'] = (0, ey, ez)
        ec = rgb(eye_c); ir = rgb(iris) if iris is not None else mix(ec, 0x8a5a38, .4); pu = dark(ec, .46)
        lip = rgb(lips); lip_l = mix(lip, 0xf4b2a2, .38); lip_d = dark(lip, .66)
        m = M()
        for q in (1, -1):
            x = q * R * gap; zz = ez - R * .012; a = q * .32; fw = (math.sin(a), 0, math.cos(a)); rv = (math.cos(a), 0, -math.sin(a)); re = R * eye
            def pt(lx, ly, lz, x=x, zz=zz, rv=rv, fw=fw): return (x + rv[0] * lx + fw[0] * lz, ey + ly, zz + rv[2] * lx + fw[2] * lz)
            # Sclera, iris, pupil and two catchlights, all turning out slightly with the curve of the face.
            m.ball(re, 0xfff5e8, (x, ey, zz), (.95, tall, .46), (0, a, 0), seg=12)
            ix, iy, iz = pt(-q * re * .06, -re * .02, re * .27); m.ball(re * .73, ir, (ix, iy, iz), (.88, tall * 1.02, .42), (0, a, 0), seg=10)
            px, py, pz = pt(-q * re * .06, -re * .02, re * .39); m.ball(re * .41, pu, (px, py, pz), (.92, tall * .96, .34), (0, a, 0), seg=8)
            hx, hy, hz = pt(-re * .25, re * tall * .4, re * .46); m.ball(re * .23, WHITE, (hx, hy, hz), (1, 1.12, .5), (0, a, 0), seg=8)
            hx, hy, hz = pt(re * .25, -re * tall * .35, re * .43); m.ball(re * .10, WHITE, (hx, hy, hz), (1, 1, .5), (0, a, 0), seg=6)
            # Upper lid line; lashes sweep out at the corner.
            lash_pts, lrad = [], []
            for t in np.linspace(-1, 1, 7):
                lx = q * t * re * .93; ly = re * tall * math.sqrt(max(0.0, 1 - t * t)) * .95 + re * .035
                lash_pts.append(pt(lx, ly, re * (.34 + .25 * math.sqrt(max(0.0, 1 - t * t))))); lrad.append(R * (.009 + .004 * math.sqrt(max(0.0, 1 - t * t))))
            if lash:
                lash_pts += [pt(q * re * 1.12, re * tall * .62, re * .42), pt(q * re * 1.38, re * tall * .92, re * .2)]
                lrad += [R * .016, R * .007]; m.tube(lash_pts, lrad, ec, sides=6, steps=2, caps=False)
                lx0 = q * re * .72; m.tube([pt(lx0, re * tall * .66, re * .44), pt(lx0 + q * re * .36, re * tall * .8, re * .32)], [R * .011, R * .004], ec, sides=5, steps=1)
            else: m.tube(lash_pts, lrad, ec, sides=5, steps=2, caps=False)
        s.skin_on(m, 'eyes')
        for q, t in ((1, 'L'), (-1, 'R')):
            bp = [(q * R * (gap - .17), y + R * (.325 + brow_tilt), R * .885), (q * R * (gap - .05), y + R * (.363 + brow_tilt * .75), R * .905),
                  (q * R * (gap + .08), y + R * (.372 + brow_tilt * .45), R * .885), (q * R * (gap + .20), y + R * (.34 + brow_tilt * .2), R * .825),
                  (q * R * (gap + .28), y + R * (.295 + brow_tilt * .15), R * .75)]
            b = M().tube(bp, [R * .016 * brow_w, R * .031 * brow_w, R * .036 * brow_w, R * .026 * brow_w, R * .009 * brow_w], brow, sides=7, steps=2)
            s.joints['brow' + t] = (q * R * gap, y + R * .355, R * .885); s.skin_on(b, 'brow' + t)
        my, mz = y - R * .47, R * .862; w = R * .25 * mouth; s.joints['smile'] = (0, my, mz); s.joints['open'] = (0, my, mz - R * .02)
        # Lips: a crease line, a soft upper lip and a fuller lower lip.
        sm = M()
        line = [(-w, my + R * .05, mz - R * .082), (-w * .62, my + R * .01, mz - R * .038), (0, my - R * .025, mz + R * .016), (w * .62, my + R * .01, mz - R * .038), (w, my + R * .05, mz - R * .082)]
        sm.tube(line, [R * .009, R * .014, R * .017, R * .014, R * .009], lip_d, sides=6, steps=3)
        ul = [(-w * .9, my + R * .056, mz - R * .072), (-w * .5, my + R * .034, mz - R * .024), (-w * .14, my + R * .02, mz + R * .002), (0, my + R * .012, mz + R * .008), (w * .14, my + R * .02, mz + R * .002), (w * .5, my + R * .034, mz - R * .024), (w * .9, my + R * .056, mz - R * .072)]
        sm.tube(ul, [R * .007, R * .013, R * .019, R * .02, R * .019, R * .013, R * .007], lip, sides=6, steps=2)
        ll = [(-w * .76, my + R * .032, mz - R * .058), (-w * .4, my - R * .012, mz - R * .004), (0, my - R * .032, mz + R * .022), (w * .4, my - R * .012, mz - R * .004), (w * .76, my + R * .032, mz - R * .058)]
        sm.tube(ll, [R * .006, R * .015, R * .025, R * .015, R * .006], lip_l, sides=6, steps=2)
        s.skin_on(sm, 'smile')
        # Open mouth: dark interior, upper teeth, tongue and a lip rim, all scaling from its little joint.
        o = M(); rx, ry = R * .245 * mouth, R * .18 * mouth; cy = my - R * .018; cz = mz - R * .022
        lip_ring = []
        for k in range(14):
            a = k / 14 * 2 * PI; lip_ring.append((math.cos(a) * rx * 1.02, cy + math.sin(a) * ry * 1.06, cz + R * .014 + math.cos(a) * R * .008 - abs(math.sin(a)) * 0))
        o.tube(lip_ring, [R * .016 * mouth * (.8 if k in (0, 13) else .95) for k in range(14)], lip, closed=True, curve=False, sides=6)
        o.ball(rx, 0x6e282f, (0, cy, cz), (1, .94, .42), seg=10)
        o.ball(rx * .84, 0xe27b77, (0, cy - ry * .38, cz + R * .016), (1, .52, .3), seg=10)
        o.tube([(-rx * .76, cy + ry * .5, cz + R * .028), (-rx * .38, cy + ry * .64, cz + R * .036), (0, cy + ry * .68, cz + R * .038), (rx * .38, cy + ry * .64, cz + R * .036), (rx * .76, cy + ry * .5, cz + R * .028)], [R * .008, R * .013, R * .016, R * .013, R * .008], 0xfffbf2, sides=6, steps=2, flat=.5)
        s.skin_on(o, 'open')
        if freckles:
            f = M()
            for q in (1, -1):
                for a, b in ((.4, -.16), (.5, -.225), (.59, -.145), (.46, -.29)):
                    zz = R * (.905 - (a - .34) ** 2 * .55 - (b + .2) ** 2 * .35)
                    f.ball(R * .018, mix(s.skin, 0xa65a35, .55), (q * R * a, y + R * b, zz), (1, 1, .42), seg=6)
            s.skin_on(f, 'head')
        return s

    def cap_hair(s, c, front=.42, low=-.25, grow=1.06, back=1.0, side=.0, tone=None, voxel=.075):
        """Close-fitting hair: a shell that leaves the face free, with a soft rolled hairline and subtle strand sheen."""
        R, y = s.R, s.hc
        tf = tone if callable(tone) else (hair_tone(s, tone, seed=front * 2.1 + low) if tone is not None else hair_tone(s, c, seed=front * 2.1 + low))
        def keep(p):
            q = (p - np.array([0, y, 0])) / R; line = front - (1 - np.clip((q[:, 2] + .25) / 1.0, 0, 1)) * (front - low) - side * np.clip(np.abs(q[:, 0]) - .5, 0, 1) * np.clip(q[:, 2] + .4, 0, 1); return q[:, 1] > line
        n, m2 = 32, 20; v, f = [], []; h = M()
        for j in range(m2 + 1):
            for i in range(n):
                a, b = i / n * 2 * PI, j / m2 * PI; v.append((math.sin(b) * math.sin(a) * .97, math.cos(b) * 1.03 + .05, math.sin(b) * math.cos(a) * (.97 if math.cos(a) > 0 else .99 * back) - .03))
        v = np.array(v) * R * grow + np.array([0, y, 0])
        for j in range(m2):
            for i in range(n):
                k = (i + 1) % n; q = (j * n + i, (j + 1) * n + i, (j + 1) * n + k, j * n + k)
                if keep(v[list(q)].mean(0)[None])[0]: f.append(q)
        h.raw(v, f, tf, 80)
        # Round off the hairline with a soft rolled edge.
        edges = {}
        for q in f:
            for a, b in zip(q, q[1:] + q[:1]): edges[(min(a, b), max(a, b))] = edges.get((min(a, b), max(a, b)), 0) + 1
        rim = [e for e, k in edges.items() if k == 1]
        for a, b in rim:
            pa, pb = v[a] * .963 + np.array([0, y, 0]) * .037, v[b] * .963 + np.array([0, y, 0]) * .037
            if np.linalg.norm(pa - pb) > 1e-4: h.tube([pa, pb], R * .046, tf, sides=4, curve=False, caps=False)
        s.skin_on(h, 'head'); return s

    def lock(s, pts, r, c, joint='head', flat=.6, sides=6, steps=2):
        """A strand of hair through points given in head units (R, from the head centre), shaded root to tip."""
        P = [(a * s.R, s.hc + b * s.R, d * s.R) for a, b, d in pts]; n = len(P)
        r = list(r[:-1]) + [r[-1] * .45] if hasattr(r, '__len__') else r; rad = [q * s.R for q in r] if hasattr(r, '__len__') else [r * s.R * q for q in ([.75, 1.0, .35] if n == 3 else [.7, 1.0, .9, .3] if n == 4 else np.interp(np.linspace(0, 1, n), [0, .35, .7, 1], [.7, 1, .85, .25]))]
        out = np.array([P[n // 2][0], 0, P[n // 2][2]]); out = out / (np.linalg.norm(out) or 1)
        col = c if callable(c) else hair_tone(s, c, out=out, seed=math.sin(pts[0][0] * 3.1 + pts[-1][2] * 2.7 + float(np.sum(rad)) * 9.0) * 4.0)
        s.skin_on(M().tube(P, rad, col, sides=sides, steps=steps, flat=flat, up=out, caps=False), joint); return s

    def curl(s, a, top, bottom, rad, c, thick=.12, turns=2.4, coil=.13, joint='head', phase=0.0, tilt=1.12, lift=0.0):
        """A corkscrew curl hanging at angle a (0 = front, positive = her left) at distance rad from the head axis."""
        n = max(6, int(turns * 7)); pts, r = [], []
        for i in range(n + 1):
            u = i / n; q = rad * (1 + (tilt - 1) * u); w = coil * (.6 + .5 * math.sin(PI * min(1, u * 1.1))); t = phase + u * turns * 2 * PI
            cx, cz = math.sin(a) * q, math.cos(a) * q; pts.append((cx + math.cos(t) * w * math.cos(a), top + (bottom - top) * u + lift * math.sin(PI * u), cz - math.cos(t) * w * math.sin(a) * 1.0 + math.sin(t) * w * math.cos(a) * .9 - .04)); r.append(thick * (.7 + .45 * math.sin(PI * min(1, .15 + u))) * (1 if u < .8 else .6 if u < .97 else .15))
        P = [(x * s.R, s.hc + y * s.R, z * s.R) for x, y, z in pts]
        col = c if callable(c) else hair_tone(s, c, seed=math.sin(a * 2.3 + phase * .7 + rad * 5) * 4)
        s.skin_on(M().tube(P, [q * s.R for q in r], col, sides=6, steps=1, caps=False), joint); return s

    def on_head(s, m, joint='head'):
        """Accessory modelled in head units around the head centre."""
        m.p = [p * s.R + np.array([0, s.hc, 0]) for p in m.p]; return s.skin_on(m, joint)

    def done(s, **meta):
        s.meta.update(joints=[[round(v, 4) for v in s.joints[k]] for k in J], h=round(s.h, 3), R=round(s.R, 4), L=round(s.L, 4), arm=round(s.arm, 4), sh=round(s.sh, 4), hold=[0, round(s.L + s.T * .5, 4), round(s.arm * .82, 4)], **meta); return s


# ================================================================ shared bits
def glasses(p, c=INK, r=.215, sun=None):
    """Frames with hinges, nose pads, a twin bridge and (for sunglasses) tinted lenses with a glint."""
    m = M(); cc = rgb(c); hi = light(cc, .34); dk = dark(cc, .72)
    for q in (1, -1):
        m.torus(r, .03, c, (q * .36, .06, .97), (PI / 2, 0, -q * .28), seg=22, sides=6)
        m.box(.055, .05, .034, dk, (q * (.36 + r * .99), .065, .955), (0, -q * .28, 0), bevel=.012)
        m.ball(.03, 0xf2ddc8, (q * .155, .012, .995), (.72, 1.05, .55), seg=8)
        if sun is not None:
            m.cyl(r * .965, r * .965, .026, sun, (q * .36, .06, .96), (PI / 2, 0, -q * .28), seg=20, bevel=0)
            m.tube([(q * .36 - r * .5, .06 + r * .28, .984), (q * .36 - r * .02, .06 + r * .6, .966)], [.013, .004], light(sun, .42), sides=5, steps=1, flat=.5)
            m.tube([(q * .36 - r * .36, .06 + r * .08, .988), (q * .36 + r * .12, .06 + r * .42, .972)], [.008, .003], light(sun, .32), sides=5, steps=1, flat=.5)
        else:
            m.tube([(q * .36 - r * .62, .06 + r * .58, 1.012), (q * .36 - r * .34, .06 + r * .84, 1.008)], [.008, .003], hi, sides=5, steps=1, flat=.5)
        m.tube([(q * .56, .075, .93), (q * .72, .085, .66), (q * .9, .08, .34), (q * .955, .05, .02), (q * .94, -.02, -.14)], [.024, .022, .021, .021, .028], c, sides=5, steps=2)
    m.tube([(-.16, .08, 1.025), (0, .115, 1.055), (.16, .08, 1.025)], .026, c, sides=6, steps=2)
    m.tube([(-.13, .025, 1.005), (0, .045, 1.028), (.13, .025, 1.005)], .018, dk, sides=5, steps=2)
    return p.on_head(m)


def moustache(p, c, w=1.0):
    """Full waxed moustache: clay-sculpted with swept tips and strand shading."""
    cm = rgb(c); hi = mix(cm, 0xfff3df, .42); lo = dark(cm, .68); parts = []
    for q in (1, -1):
        parts += [('tube', [(0, -.255, 1.045), (q * .11 * w, -.262, 1.035), (q * .25 * w, -.285, .985), (q * .37 * w, -.33, .90), (q * .455 * w, -.33, .80), (q * .505 * w, -.275, .73)], [.042, .06, .068, .058, .038, .012]),
                  ('ball', .06, (q * .08 * w, -.255, .995), (1.25, .78, .72))]
    def col(q, n):
        st = math.sin(q[0] * 58 + q[1] * 17) * .55 + math.sin(q[2] * 47 - q[1] * 29 + 1.2) * .45
        return mix(cm, hi, .4 * _cl(st)) if st > .08 else mix(cm, lo, .46 * _cl(-st * 1.6))
    return p.on_head(M().clay(parts, col, voxel=.026, smooth_iter=2, keep=.2))


def beard(p, c, full=1.0, c2=None, long=0.0, stubble=False):
    """Clay beard along the jaw with a free mouth; stubble adds a shadowed jaw and sideburns."""
    cc = rgb(c); c22 = rgb(c2) if c2 is not None else light(cc, .18)
    if stubble:
        m = M()
        for i in range(23):
            a = -1.35 + i / 22 * 2.7; t = abs(a) / 1.35; col = c22 if c2 is not None and i % 3 == 1 else mix(cc, dark(cc, .7), .22 * (i % 2))
            pts = [(math.sin(a) * .93 * p.jaw ** .5, -.36 + .3 * t ** 2, math.cos(a) * .82 + .12), (math.sin(a) * .83, -.66 + .22 * t ** 2, math.cos(a) * .78 + .13), (math.sin(a) * .55, -.93 + .2 * t ** 2, math.cos(a) * .56 + .15)] if t > .3 else [(math.sin(a) * .8, -.72, math.cos(a) * .8 + .15), (math.sin(a) * .72, -.86, math.cos(a) * .72 + .16), (math.sin(a) * .5, -1.0, math.cos(a) * .52 + .15)]
            m.tube(pts, [.078, .102, .064], col, sides=6, steps=2, flat=.65)
        for q in (1, -1):
            m.tube([(0, -.285, 1.0), (q * .2, -.3, .97), (q * .36, -.42, .87), (q * .4, -.62, .8)], [.035, .05, .055, .06], cc, sides=6, steps=2)
            m.tube([(q * .86, -.08, .1), (q * .88, -.34, .27), (q * .78, -.58, .55)], [.072, .098, .108], mix(cc, c22, .3), sides=6, steps=2, flat=.7)
        return p.on_head(m)
    g = .07; b = []
    for i in range(13):
        a = -1.5 + i / 12 * 3.0; t = abs(a) / 1.5; r = (.2 + .1 * (1 - t)) * full
        b.append(('ball', r, (math.sin(a) * (.80 + g) * p.jaw ** .5, -.62 + .52 * t ** 1.7 - long * (1 - t) * .3, math.cos(a) * (.72 + g) + .1), (1, 1.05 + long * (1 - t), .8)))
        if t < .55: b.append(('ball', r * .95, (math.sin(a) * .62, -.82 - long * .55 * (1 - t), math.cos(a) * .52 + .22), (1, 1 + long, .9)))
    for q in (1, -1):
        b += [('tube', [(0, -.27, 1.0), (q * .2, -.29, .97), (q * .36, -.42, .85), (q * .42, -.6, .72)], [.05, .075, .08, .1]),
              ('tube', [(q * .84, -.1, .08), (q * .88, -.36, .26), (q * .8, -.6, .52), (q * .66, -.7, .6)], [.075, .11, .14, .13])]
    def col(q, n):
        st = math.sin(q[0] * 12 + q[1] * 4 + q[2] * 3) * .6 + math.sin(q[0] * 7 - q[1] * 9 + q[2] * 8 + .7) * .4
        base = mix(cc, c22, _cl(st * .45 + .2))
        return mix(base, light(base, .25), .32 * _cl((n[1] + .2) * .7)) if n[1] > 0 else mix(base, dark(base, .74), .38 * _cl(-n[1]))
    return p.on_head(M().clay(b, col, voxel=.055, smooth_iter=3, keep=.26))


def fringe(p, c, n=6, y=.95, low=.42, w=.62, r=.16, part=0.0, c2=None):
    """Layered bangs: a main row, a shorter under-layer and two face-framing wisps."""
    def cc(i): return c2 if c2 is not None and i % 2 else c
    for i in range(n):
        u = i / (n - 1) * 2 - 1; x = u * w; xr = part + (x - part) * .3; xm = part + (x - part) * .72
        jit = [0, .06, .03, .09, .045][i % 5]
        p.lock([(xr, y + .07, .22), (xm, y + .05, .66), (x * .95, low + .3 + abs(u) * .06, .95 - abs(u) * .2), (x * 1.03, low + abs(u) * .06 + jit, .97 - abs(u) * .24)], [r * .55, r * .85, r * .78, r * .3], cc(i))
    for i in range(max(3, n - 1)):
        u = (i + .5) / (n - 1) * 2 - 1; x = u * w; xr = part + (x - part) * .32; xm = part + (x - part) * .76
        p.lock([(xr, y + .04, .3), (xm, y, .72), (x * .97, low + .15 + abs(u) * .06 + ((i + 1) % 2) * .04, .94 - abs(u) * .2)], [r * .46, r * .66, r * .16], cc(i + 1))
    for q in (1, -1):
        p.lock([(q * w * .76, y + .02, .22), (q * w * 1.0, y * .74, .58), (q * w * 1.12, low + .34, .62), (q * w * 1.06, low - .16, .54)], [r * .44, r * .62, r * .54, r * .14], cc(0 if q > 0 else 1), flat=.45)
    return p


def short_hair(p, c, front=.5, low=-.2, top=True, c2=None, swirl=1, side=.12):
    """Close-cropped hair, sideburns and a layered side-swept quiff."""
    p.cap_hair(c, front, low, side=side)
    def cc(i): return c2 if c2 is not None and i % 2 else c
    for q in (1, -1):
        p.lock([(q * .93, .3, .16), (q * 1.0, .07, .19), (q * .96, -.14, .2)], [.085, .07, .028], cc(0), flat=.5)
    if top:
        sw = swirl
        for i in range(7):
            u = i / 6 * 2 - 1
            p.lock([(u * .42 - .16 * sw, .96 - abs(u) * .15, -.3), (u * .58 - .02 * sw, 1.12 - abs(u) * .2, .16), (u * .7 + .1 * sw, 1.0 - abs(u) * .16, .6 - abs(u) * .12), (u * .78 + .2 * sw, .76 - abs(u) * .1, .86 - abs(u) * .18)], [.11, .17, .16, .055], cc(i))
        for i in range(4):
            u = (i + .5) / 4 * 2 - 1
            p.lock([(u * .34, 1.0, -.08), (u * .56 + .04 * sw, .96, .38), (u * .68 + .08 * sw, .78, .78 - abs(u) * .12)], [.1, .145, .05], cc(i + 1))
        for i in range(5):
            u = i / 4 * 2 - 1; x = u * .66 + .04 * sw
            p.lock([(u * .3 + .03 * sw, 1.0 - abs(u) * .08, .12), (u * .52 + .05 * sw, .9 - abs(u) * .1, .56), (x * .92, .62 - abs(u) * .07 + (i % 2) * .03, .89 - abs(u) * .12), (x * 1.03, .47 + abs(u) * .06 + (i % 2) * .04, .92 - abs(u) * .22)], [.1, .14, .115, .032], cc(i))
    return p


def bun(p, c, c2=None, at=(0, 1.02, -.62), r=.42):
    """A full coiled bun with a wrapped band and loose wisps."""
    p.cap_hair(c, .52, -.35, side=.2); x, y, z = at; c2 = c2 if c2 is not None else light(c, .16); m = M()
    m.ball(r, c, at, (1.0, .92, .98))
    for i in range(3):
        pts, rad = [], []
        for k in range(17):
            u = k / 16; th = i * 2.1 + u * 3.6; ph = -.95 + u * 1.9
            pts.append((x + math.cos(ph) * math.sin(th) * r * .97, y + math.sin(ph) * r * .86, z + math.cos(ph) * math.cos(th) * r * .95))
            rad.append(r * .24 * (.62 + .46 * math.sin(PI * u)))
        m.tube(pts, rad, c2 if i % 2 else c, sides=6, steps=1)
    m.torus(r * .55, r * .13, dark(c, .74), (x, y - r * .34, z + r * .46), (.9, 0, 0), seg=16, sides=6)
    p.on_head(m, 'hair')
    for q in (1, -1):
        p.lock([(q * .9, .18, .04), (q * .99, -.08, -.02), (q * .94, -.34 - .04 * q, -.06)], [.08, .07, .028], c2, flat=.5)
    return p


def ponytail(p, c, c2=None, at=(0, .55, -1.0), length=1.2, tie='pink'):
    """Gathered ponytail: a wrapped tie, fan of layered locks and face-framing wisps."""
    x, y, z = at; c2 = c2 if c2 is not None else light(c, .16); sw = M()
    sw.torus(.155, .07, tie, at, (1.1, 0, 0), seg=18, sides=7)
    sw.ball(.1, tie, (x, y, z), (1.25, .85, 1.0))
    for i in range(5):
        u = (i - 2) / 2
        sw.tube([(u * .22, 1.02 - abs(u) * .1, -.26), (u * .3, .8, -.7), (x + u * .06, y + .03, z - .04)], [.13, .16, .085], c2 if i % 2 else c, sides=6, steps=2, flat=.7)
    p.on_head(sw, 'hair')
    for i in range(9):
        u = (i - 4) / 4; w = 1 - .24 * abs(u)
        p.lock([(x + u * .05, y + .02, z - .02), (x + u * .17, y - length * .16, z - .24), (x + u * .27 + .045 * math.sin(i * 1.7), y - length * .46, z - .38), (x + u * .22 - .04 * math.sin(i * 1.3), y - length * .78, z - .27), (x + u * .1 + .055 * math.sin(i * 2.1), y - length * (1 - .07 * abs(u)), z - .06)], [.125 * w, .2 * w, .215 * w, .16 * w, .045], c2 if i % 2 else c, 'hair')
    for q in (1, -1):
        p.lock([(q * .86, .3, .26), (q * .98, .04, .28), (q * .96, -.22, .24), (q * .88, -.44, .16)], [.07, .088, .075, .028], c2, flat=.45)
    return p


def apron(p, c, bib=True, length=.42, trim=None, skirt=None):
    """Apron with a shaded, softly folded skirt, tucked pocket, trimmed bib and a bow at the back."""
    k = p.k; m = M(); y0 = p.L + p.T * .22; y1 = p.L - p.L * length; n, sg = 10, 14; v, f = [], []; tr = trim if trim is not None else dark(c, .84)
    def sheet_pt(a, u, lift=0.0):
        if skirt:
            top, ln, fl = skirt; ya_, yb_ = p.L + p.T * top, p.L - p.L * ln; t = max(0, (ya_ - (y0 + (y1 - y0) * u)) / (ya_ - yb_)) ** .8
            w = (p.sh / .94 * .84 + .008) * (1 + (fl - 1) * t) * 1.045 + .014
            d = (.108 * k + .008 + p.belly * .5) * (1 + (fl - 1) * 1.25 * t) * 1.045 + .014
            o_ = p.belly * .3 * (1 - t)
        else:
            w = (p.sh * .9 + .02) * (1 + .14 * u); d = (.108 * k + p.belly * .8 + .022) * (1 + .22 * u); o_ = p.belly * .28 * (1 - u)
        fold = 1 + .016 * math.cos(a * 6.0 + u * .7) * (.35 + .65 * u)
        return (math.sin(a) * (w * fold + lift), y0 + (y1 - y0) * u, (math.cos(a) * d * fold + o_) + lift * max(0.0, math.cos(a)))
    for i in range(n + 1):
        u = i / n
        for j in range(sg + 1):
            a = (j / sg - .5) * 2.35; v.append(sheet_pt(a, u))
    for i in range(n):
        for j in range(sg): q = i * (sg + 1) + j; f.append((q + sg + 1, q + sg + 2, q + 1, q))
    m.raw(v, f, c, 70); m.raw([(a * .97, b, d * .96) for a, b, d in v], [t[::-1] for t in f], dark(c, .76), 70)
    if not p.plain:
        cloth_shade(m, lambda q, nn: 0.93 + 0.07 * _cl(nn[1] * .45 + .55) * (0.95 + .05 * _cl((q[1] - y1) / max(y0 - y1, .01))))
    m.tube([v[n * (sg + 1) + j] for j in range(sg + 1)], (.0085 if trim is not None else .007) * k, tr, curve=False, sides=6)
    # Curved patch pocket on the front of the skirt.
    pw0, pw1, pu0, pu1 = -.42, .42, .27, .64; pr, pc = 4, 5; pv = []
    for i in range(pr):
        u = pu0 + (pu1 - pu0) * i / (pr - 1)
        for j in range(pc):
            a = pw0 + (pw1 - pw0) * j / (pc - 1); pv.append(sheet_pt(a, u, .007))
    pf = [((i + 1) * pc + j, (i + 1) * pc + j + 1, i * pc + j + 1, i * pc + j) for i in range(pr - 1) for j in range(pc - 1)]
    m.raw(pv, pf, light(c, .06), 75)
    m.tube([pv[(pr - 1) * pc + j] for j in range(pc)], .006 * k, tr, sides=6, steps=1)
    p.skin_on(m, p.wt_skirt(y0, y1, .6))
    if bib:
        b = M(); w = p.sh * .5; ya, yb = p.L + p.T * .2, p.L + p.T * .74; g = []; r = 8
        for i in range(r + 1):
            for j in range(r + 1):
                y = ya + (yb - ya) * i / r; x = (j / r * 2 - 1) * w * (1.25 - .25 * i / r); g.append((x, y, p.surf(y, x, .02)))
        bf = [(i * (r + 1) + j, i * (r + 1) + j + 1, (i + 1) * (r + 1) + j + 1, (i + 1) * (r + 1) + j) for i in range(r) for j in range(r)]
        b.raw(g, bf, c, 70)
        if not p.plain:
            cloth_shade(b, lambda q, nn: 0.94 + 0.06 * _cl(nn[1] * .45 + .55))
        b.tube([g[r * (r + 1) + j] for j in range(r + 1)], .0075 * k, tr, curve=False, sides=6)
        for q in (1, -1):
            b.tube([(q * w, yb, p.surf(yb, w, .018)), (q * w * .95, p.L + p.T * .93, .06 * k), (q * w * .75, p.L + p.T * .98, -.03 * k)], .014 * k, c, sides=6, steps=2)
            bx, by = q * w * .86, yb - .018 * k
            b.cyl(.011 * k, .011 * k, .007 * k, tr, (bx, by, p.surf(by, bx, .028)), (PI / 2, 0, 0), seg=10, bevel=.002 * k)
        p.skin_on(b, p.wt_torso)
    bw = p.sh * .82 + .022 + p.belly * .36; bd = .108 * k + .022 + p.belly * .55
    wb = M().loft([(y0 - .017 * k, bw, bd, 0, p.belly * .4), (y0, bw + .002, bd + .002, 0, p.belly * .4), (y0 + .017 * k, bw, bd, 0, p.belly * .4)], c, seg=28, curve=False, power=2.3)
    zb = p.belly * .4 - bd - .012; tie_c = trim if trim is not None else dark(c, .88)
    wb.ball(.03 * k, tie_c, (0, y0, zb), (.9, 1.0, .62), seg=10)
    for q in (1, -1):
        wb.tube([(q * .022 * k, y0, zb), (q * .085 * k, y0 + .048 * k, zb - .022), (q * .125 * k, y0 + .012 * k, zb - .026), (q * .105 * k, y0 - .028 * k, zb - .02), (q * .032 * k, y0 - .012 * k, zb)], [.016 * k, .026 * k, .03 * k, .024 * k, .012 * k], tie_c, sides=7, steps=2, flat=.42, up=(0, 0, -1))
        wb.tube([(q * .012 * k, y0 - .018 * k, zb - .004), (q * .04 * k, y0 - .095 * k, zb - .014), (q * .058 * k, y0 - .17 * k, zb - .022)], [.016 * k, .022 * k, .028 * k], tie_c, sides=6, steps=2, flat=.4, up=(0, 0, -1))
        wb.tube([(q * .018 * k, y0, zb - .008), (q * .07 * k, y0 + .014 * k, zb - .016), (q * .115 * k, y0, zb - .022)], [.006 * k, .005 * k, .003 * k], light(tie_c, .25), sides=5, steps=1)
    return p.skin_on(wb, p.wt_torso)


def collar(p, c, open_=.5):
    """Soft neckband with folded collar points, edge highlight and a button on each tip."""
    k = p.k; m = M(); y = p.L + p.T * .965; cc = rgb(c); hi = light(cc, .24)
    m.torus(.06 * k, .012 * k, dark(cc, .86), (0, y + .022 * k, .002), seg=22, sides=6, s=(1.06, 1, .98))
    for q in (1, -1):
        yf = y - .05 * k * open_ - .02 * k
        pts = [(q * .006, yf, p.surf(yf, 0, .012)), (q * .048 * k, y - .008 * k, .062 * k), (q * .068 * k, y + .02 * k, .012 * k), (q * .012 * k, y + .028 * k, -.064 * k)]
        m.tube(pts, [.011 * k, .021 * k, .019 * k, .014 * k], c, sides=8, steps=3, flat=.5)
        m.tube([(q * .008, yf + .006 * k, p.surf(yf, 0, .018)), (q * .038 * k, y - .013 * k, .062 * k + .012 * k), (q * .052 * k, y + .008 * k, .022 * k)], [.004 * k, .006 * k, .004 * k], hi, sides=5, steps=2, flat=.5)
        m.ball(.0085 * k, hi, (q * .052 * k, y - .004 * k, .068 * k), (1, 1, .55), seg=7)
    return p.skin_on(m, 'spine')


def buttons(p, c, n=4, lo=.2, hi=.8):
    """Rimmed buttons with a recessed ring and a little glint."""
    m = M(); cc = rgb(c)
    for i in range(n):
        y = p.L + p.T * (lo + (hi - lo) * i / max(1, n - 1)); z = p.surf(y, 0, 0) + .0115; r = .0105 * p.k
        m.cyl(r, r * 1.04, .007, c, (0, y, z), (PI / 2, 0, 0), seg=12, bevel=.002)
        m.torus(r * .6, .0026 * p.k, dark(cc, .78), (0, y, z + .0042), (PI / 2, 0, 0), seg=12, sides=5)
        m.ball(.0028 * p.k, light(cc, .3), (0, y, z + .0046), seg=6)
    return p.skin_on(m, p.wt_torso)


def belt(p, c, y=.1, buckle='gold', grow=.012):
    """Leather belt with piped edges, loops, a framed buckle, prong and tip."""
    yy = p.L + p.T * y; k = p.k; w = p.sh * .84 + p.belly * .3 + grow; d = .108 * k * 1.02 + p.belly * .45 + grow; cc = rgb(c); dk = dark(cc, .8)
    m = M().loft([(yy - .019 * k, w, d, 0, p.belly * .35), (yy, w + .0015, d + .0015, 0, p.belly * .35), (yy + .019 * k, w, d, 0, p.belly * .35)], c, seg=26, curve=False, power=2.3)
    for dy in (-.014 * k, .014 * k):
        ring = [(math.sin(a) * w * 1.006, yy + dy, math.cos(a) * d * 1.006 + p.belly * .35) for a in np.linspace(0, 2 * PI, 30)[:-1]]
        m.tube(ring, .0036 * k, dk, closed=True, curve=False, sides=5)
    for a in (-1.3, -.78, -.3, .3, .78, 1.3, 2.45, -2.45):
        x = math.sin(a) * (w + .003); z = math.cos(a) * (d + .003) + p.belly * .35
        m.box(.016 * k, .056 * k, .011, dark(cc, .84), (x, yy, z), (0, a, 0), bevel=.003 * k)
    if buckle:
        zf = d + p.belly * .35 + .006; bw, bh = .058 * k, .05 * k
        m.box(bw, bh, .015, buckle, (0, yy, zf), bevel=.006 * k)
        m.box(bw * .6, bh * .56, .008, c, (0, yy, zf + .007), bevel=.0025 * k)
        m.box(bw * .12, bh * .74, .010, light(buckle, .2), (.006 * k, yy, zf + .013), bevel=.002 * k)
        m.box(.052 * k, .026 * k, .009, c, (.062 * k, yy - .001 * k, zf - .004), (0, 0, -.06), bevel=.003 * k)
        m.box(.014 * k, .026 * k, .01, buckle, (.09 * k, yy - .003 * k, zf - .004), (0, 0, -.06), bevel=.0025 * k)
    return p.skin_on(m, p.wt_torso)


def scarf(p, c, c2, tail=True):
    """Chunky knitted scarf with two wraps, a knot, fringed tails and knit ribbing."""
    k = p.k; y = p.L + p.T * .97; m = M(); cc = rgb(c); cc2 = rgb(c2)
    m.torus(.078 * k, .038 * k, c, (0, y + .008 * k, .006), (.12, 0, .03), seg=20, sides=8, s=(1.05, 1, .96))
    m.torus(.084 * k, .034 * k, c, (0, y - .026 * k, .008), (-.06, 0, -.04), seg=20, sides=8, s=(1.04, 1, .92))
    kx, ky, kz = .03 * k, y - .034 * k, .09 * k
    m.ball(.04 * k, c, (kx, ky, kz), (1.0, .95, .82), seg=12)
    if tail:
        for q, l, wid in ((.62, .21, 1.0), (-.3, .16, .88)):
            x0 = kx + q * .026 * k; endy = ky - l * k; pts, rad = [], []
            for i in range(5):
                u = i / 4; yy_ = ky + (endy - ky) * u; xx = x0 + q * .03 * k * u + .006 * k * math.sin(u * 4.2 + q)
                zz = max(p.surf(yy_, min(abs(xx), p.sh * .6), .016 + .014 * u), .02); pts.append((xx, yy_, zz))
            m.tube(pts, [.03 * k * wid, .036 * k * wid, .038 * k * wid, .04 * k * wid, .036 * k * wid], c2, sides=8, steps=2, flat=.42, up=(0, 0, 1))
            ex, ey, ez = pts[-1]
            for f in range(5):
                fx = ex + (f - 2) * .015 * k * wid; fz = ez - abs(f - 2) * .006 * k
                m.tube([(fx, ey, fz), (fx + .004 * k * (f - 2), ey - .028 * k, fz - .004 * k)], [.0045 * k, .002 * k], cc2 if f % 2 else cc, sides=5, steps=1)
    def knit(q, n, col):
        base = rgb(col); a = math.atan2(q[0], q[2] - .006); w = math.sin(a * 30 + q[1] * 46)
        if w > .35: return mix(base, mix(base, 0xfff6e6, .32), .5)
        if w < -.35: return mix(base, dark(base, .74), .48)
        return col
    m.paint(knit)
    return p.skin_on(m, 'spine')


# ================================================================ the cast
CAST = {}
def cast(f): CAST[f.__name__] = f; return f


@cast
def gaia():
    """Honey curls, star headband, navy dress full of little stars, pink watch, white tights, leopard high-tops."""
    p = Person(1.24, R=.183, leg=.37, torso=.262, sh=.116, hip=.056, arm=.325, thick=.94, skin=0xf0ba92, girl=True, kid=True, jaw=1.03); p.plain = True; navy = 0x3a3c74; c = [0xc98f49, 0xdba75d, 0xb87c3a, 0xe6b96f]; R, L, T = p.R, p.L, p.T
    p.legs(None, sock=0xfaf4ea, sock_h=1.0); p.shoes(0xdca65a, WHITE, high=True, lace=WHITE, spots=0x5a3b27)
    p.body(navy, -.12, 1.0, .006); p.skirt(navy, .24, .5, 1.85, .06, 9, hem=0x5457a0, trim=dark(navy, .88)); p.arms(navy, .3, 1.16, cuff=0x5457a0)
    import random; g = random.Random(3)
    for i in range(15): y = L + T * g.uniform(.2, .86); x = g.uniform(-.078, .078); p.decal(M().star(g.uniform(.0085, .0145), .004, 0xf7dd62 if i % 3 else WHITE), x, y, .0105)
    st = M()
    for i in range(34):
        a = g.uniform(0, 6.28); u = g.uniform(.25, .95); e = 1 + .85 * u ** .8; q = 1 + math.cos(a * 9) * .06 * u; w = (.116 * .84 + .008) * e * q; d = (.108 * p.k + .008) * (1 + .85 * 1.25 * u ** .8) * q; y0, y1 = L + T * .24, L - L * .5
        st.star(g.uniform(.01, .017), .004, 0xf7dd62 if i % 3 else WHITE, (math.sin(a) * (w + .002), y0 + (y1 - y0) * u, math.cos(a) * (d + .002)), (0, a, 0))
    p.skin_on(st, p.wt_skirt(L + T * .24, L - L * .5))
    x = -p.sh; y = p.wry + .02; p.skin_on(M().torus(.034 * p.k, .011, 0xee5ea2, (x, y, .003), seg=16).box(.012, .03, .034, 0xee5ea2, (x - .037 * p.k, y, .003)).box(.006, .02, .024, WHITE, (x - .044 * p.k, y, .003)), 'foreR')
    p.head(nose=.12, cheeks=1.1, blush=.75); p.face(eye=.125, brow=0x9a6a35, brow_w=.85, mouth=1.05, lash=True, lips=0xb4524d, eye_y=.03)
    # Hair: a full base, then corkscrew curls all round.
    p.cap_hair(c[0], .56, -.5, 1.07, side=.35)
    for i in range(17): a = .72 + i / 16 * (2 * PI - 1.44); p.curl(a, .62 + .12 * math.sin(i * 2), -.72 - .2 * abs(math.sin(i * 1.7)), .98, c[i % 4], thick=.125, coil=.14, turns=2.3, phase=i * 1.3, tilt=1.16)
    for i in range(13): a = 1.0 + i / 12 * (2 * PI - 2.0); p.curl(a, .3, -1.0 - .12 * (i % 3), .82, c[(i + 2) % 4], thick=.125, coil=.13, turns=2.2, phase=i * 2.1, tilt=1.25)
    for i in range(12): a = i / 12 * 2 * PI + .2; q = .62; p.curl(a, 1.16, .55, q, c[(i + 1) % 4], thick=.13, coil=.13, turns=1.5, phase=i, tilt=1.5, lift=.12)
    for i in range(7): a = i / 7 * 2 * PI; p.curl(a, 1.26, .95, .28, c[i % 4], thick=.14, coil=.12, turns=1.2, phase=i * 1.9, tilt=2.0, lift=.1)
    for q in (1, -1): p.curl(q * .62, .86, .2, .9, c[1], thick=.095, coil=.09, turns=1.7, phase=q, tilt=1.05)
    p.on_head(M().torus(1.12, .075, 0x2f2d45, (0, .12, .06), (0, 0, 0), arc=PI, seg=26, sides=8, s=(1, 1, 1)).p and M().tube([(math.cos(a) * 1.13, .1 + math.sin(a) * 1.16, .17 - .1 * math.sin(a)) for a in np.linspace(-.05, PI + .05, 18)], .075, 0x2f2d45, sides=8, curve=False))
    p.on_head(M().star(.3, .13, 0xf7c93f, (.52, 1.2, .3), (-.35, .5, -.25), bevel=.035)); return p.done(kid=1)


@cast
def elian():
    """Pale blond hair down to the shoulders with a fringe, wave t-shirt, red and white striped shorts, turquoise trainers."""
    p = Person(1.12, R=.184, leg=.355, torso=.262, sh=.116, hip=.056, arm=.32, thick=.95, skin=0xf4c4a0, kid=True, jaw=1.05); p.plain = True; tee, c = 0x57555f, [0xf0d58c, 0xf8e4a8, 0xe3c274]; L, T = p.L, p.T
    p.legs(0xd6483f, .46, 1.12, cuff=WHITE, sock=WHITE, sock_h=.2, stripes=lambda q, x: (0xd6483f if int((math.atan2(q[0] - x, q[2]) + PI) / (2 * PI) * 14) % 2 else WHITE), flare=1.1)
    p.body(0xd6483f, -.14, .12, .006, seg=28, stripes=lambda q: (0xd6483f if int((q[0] + 1) / .021) % 2 else WHITE)); p.shoes(0x35b5ab, WHITE, lace=WHITE); p.body(tee, .04, 1.0, .011, .007); p.arms(tee, .4, 1.22, cuff=0x46444e)
    # A big turquoise wave on the chest.
    pts = [(-.075, -.03), (-.06, -.004), (-.03, .028), (.004, .043), (.036, .036), (.052, .014), (.044, -.004), (.026, -.002), (.03, .012), (.018, .018), (.002, .008), (-.004, -.014), (.012, -.028), (.045, -.03), (.078, -.02), (.078, -.043), (-.075, -.043)]
    p.decal(M().prism(pts, .004, 0x3fc4b8), 0, L + T * .55, .0125); p.decal(M().prism([(a * .8, b * .5 - .035) for a, b in [(-.09, .0), (-.045, .022), (0, 0), (.045, .022), (.09, 0), (.09, -.018), (0, -.018), (-.09, -.018)]], .004, WHITE), 0, L + T * .5, .0145)
    p.head(nose=.12, cheeks=1.12, blush=.7); p.face(eye=.125, brow=0xc9a456, brow_w=.85, mouth=1.15, eye_y=.03, lips=0xb4524d)
    p.cap_hair(c[0], .5, -.6, 1.08, side=.45)
    for i in range(19): a = .85 + i / 18 * (2 * PI - 1.7); q = 1.0; s_, k_ = math.sin(a), math.cos(a); p.lock([(s_ * .55, .92, k_ * .5 - .05), (s_ * 1.02, .42, k_ * .98 - .04), (s_ * 1.1, -.25, k_ * 1.04 - .06), (s_ * 1.06, -.72, k_ * .98 - .04), (s_ * 1.16, -.98 - .08 * (i % 3), k_ * 1.08 - .04)], [.14, .2, .2, .16, .05], c[i % 3])
    for i in range(9): u = i / 8 * 2 - 1; p.lock([(u * .22 + .12, 1.08, .1), (u * .5, .94, .66), (u * .72, .55, .93 - abs(u) * .22), (u * .82 - .05, .28 + abs(u) * .04 + .05 * (i % 2), .98 - abs(u) * .3)], [.13, .17, .15, .05], c[(i + 1) % 3])
    for i in range(9): a = i / 9 * 2 * PI; p.lock([(.1, 1.12, -.05), (math.sin(a) * .55 + .03, 1.02, math.cos(a) * .55 - .05), (math.sin(a) * .95, .6, math.cos(a) * .9 - .05)], [.15, .19, .1], c[i % 3])
    return p.done(kid=1)


@cast
def hektor():
    """Tall and lean, very long greying dreadlocks with a knot on top, short salt-and-pepper beard, a sweatshirt with an orange sun."""
    p = Person(1.86, R=.172, leg=.462, torso=.282, sh=.176, hip=.08, arm=.335, thick=.96, skin=0xcf9a72, jaw=1.0, waist=.95); L, T = p.L, p.T; c, c2 = 0x3d3633, 0x8f8a86
    p.legs(0x4a6a94, .98, 1.0, cuff=0x6d8cb4); p.body(0x4a6a94, -.16, .1, .006); p.shoes(0xf08a35, WHITE, lace=WHITE); p.body(0xe4e4e2, .02, 1.0, .013, .004); p.arms(0xe4e4e2, .96, 1.12, cuff=0xcfcfce); belt(p, 0xcfcfce, .03, None, .016)
    y = L + T * .6; sun = M().cyl(.05, .05, .004, 0xf08a35, r=(PI / 2, 0, 0), seg=22, bevel=0)
    for i in range(12): a = i / 12 * 2 * PI; sun.prism([(-.0075, .058), (.0075, .058), (0, .086)], .004, 0xf08a35, r=(0, 0, a))
    p.decal(sun, 0, y, .016); p.head(nose=.17, cheeks=.9, blush=.25, long=1.08); p.face(eye=.095, brow=c, brow_w=1.25, mouth=1.1, lips=0x8a4a42)
    beard(p, 0x4d4541, .8, 0x9d9690, stubble=True); p.cap_hair(c, .58, -.3, 1.05, side=.2)
    sway = lambda q: [('head', np.clip((q[:, 1] - (p.hc - .15)) / .3, 0, 1)), ('hair', 1 - np.clip((q[:, 1] - (p.hc - .15)) / .3, 0, 1))]
    for i in range(18): a = i / 18 * 2 * PI; f = math.cos(a); p.lock([(math.sin(a) * 1.0, .46 if f > 0 else 0, f * .96 - .03), (math.sin(a) * .82, .9, f * .78 - .08), (math.sin(a) * .2, 1.18, f * .2 - .3)], [.085, .1, .09], c2 if i % 3 == 0 else c, flat=.9)
    # Very long locks: some gathered in a knot on top, the rest falling down his back to the waist.
    for i in range(23):
        a = PI + (i / 22 - .5) * 3.5; x, z = math.sin(a), math.cos(a); l = 3.55 + .5 * math.sin(i * 2.3) - abs(i / 22 - .5) * 1.2; b_ = max(0, -z); o_ = .16 * math.sin(i * 3.1)
        p.lock([(x * .8, .75, z * .72 - .06), (x * 1.06, .2, z * 1.05 - .06), (x * 1.16 + o_ * .3, -.7, z * 1.02 - .14 - .1 * b_), (x * 1.08 + o_, -l * .62, z * .62 - .42 - .12 * b_), (x * .98 + o_ * 1.4, -l, z * .5 - .5 - .1 * b_)], [.09, .115, .11, .1, .06], c2 if i % 4 == 1 else 0x4b423e if i % 4 == 3 else c, sway, flat=.92)
        if i % 5 == 2: p.on_head(M().cyl(.125, .125, .14, ['gold', 'teal', 'orange'][i % 3], (x * 1.12 + o_ * .6, -1.45, z * .85 - .3 - .1 * b_), seg=10), 'hair')
    b = M(); o = (0, 1.42, -.42); b.ball(.32, c, o, (1.05, .85, 1.05))
    for i in range(8): b.tube([(o[0] + math.sin(t) * .35 * math.cos(i * .7), o[1] + math.sin(t + i) * .25, o[2] + math.cos(t) * .37) for t in np.linspace(0, 4.6, 8)], .09, c2 if i % 3 == 0 else c, sides=6, steps=2)
    b.torus(.22, .075, 0xc9543f, (0, 1.16, -.36), (-.2, 0, 0), seg=14); p.on_head(b); e = M()
    for q in (1, -1): e.torus(.075, .032, INK, (q * 1.0, -.2, 0), (0, 0, PI / 2), seg=12, sides=6)
    return p.on_head(e).done()


@cast
def marta():
    """Dark blonde ponytail, not too long, linen blouse and wide summer trousers. She carries the baby on her left arm."""
    p = Person(1.68, R=.168, leg=.468, torso=.275, sh=.15, hip=.074, arm=.325, thick=.9, skin=0xf0bd98, girl=True, waist=.86, chest=1.04); c = [0xb08a55, 0xc39d64, 0x9c7747]; L, T = p.L, p.T; tr = 0xd7694a
    p.legs(tr, .96, 1.12, cuff=0xf4c645, flare=1.35); p.body(tr, -.17, .3, .009); p.shoes(0xc98f52, 0xe7d3ae, open_=True); p.body(0xfaf3e6, .2, .97, .013, .012); p.arms(0xfaf3e6, .52, 1.3, cuff=0xf0c465); belt(p, 0x3cb3a6, .2, None, .02); n = M()
    for i in range(9): a = (i / 8 - .5) * 2.0; y = L + T * (.93 - .16 * math.cos(a)); n.ball(.0115, ['teal', 'yellow', 'magenta'][i % 3], (math.sin(a) * .066, y, p.surf(y, math.sin(a) * .066, .018)), seg=8)
    p.skin_on(n, 'spine'); p.head(nose=.12, cheeks=.98, blush=.55, long=1.02); p.face(eye=.105, brow=0x8d6a3d, brow_w=.8, mouth=1.15, lash=True, lips=0xc4504f); p.cap_hair(c[0], .54, -.4, 1.06, side=.25)
    for i in range(16): a = .55 + i / 15 * (2 * PI - 1.1); s_, k_ = math.sin(a), math.cos(a); p.lock([(s_ * .97, .5 if k_ > .3 else .1, k_ * .97 - .02), (s_ * .84, .84 if k_ > 0 else .5, k_ * .75 - .3), (s_ * .16, .66, -.98)], [.1, .15, .1], c[i % 3])
    p.on_head(M().torus(.15, .07, 'teal', (0, .62, -1.02), (1.15, 0, 0), seg=14), 'hair')
    for i in range(8): a = i * .785; x, z = math.cos(a) * .13, math.sin(a) * .1; p.lock([(x * .5, .64, -1.02), (x * 1.6, .5, -1.4 + z), (x * 1.9 + .05 * math.sin(i * 2), -.1, -1.46 + z), (x * 1.4, -.66 - .06 * (i % 3), -1.24 + z)], [.1, .17, .15, .04], c[i % 3], 'hair')
    for q in (1, -1):  # soft strands left loose around the face
        for i in range(3): u = i / 2; p.lock([(.14, 1.1, .3), (.14 + q * (.34 + .1 * u), .98 - .08 * u, .7 - .22 * u), (q * (.72 + .1 * u) + .03, .56 - .06 * u, .72 - .3 * u), (q * (.92 + .05 * u), .1 - .35 * (1 - u), .52 - .3 * u)], [.1, .16, .14, .04], c[i % 3])
    e = M()
    for q in (1, -1): e.torus(.1, .022, 'gold', (q * .98, -.34, .02), (PI / 2, 0, 0), seg=14, sides=6)
    return p.on_head(e).done()


@cast
def dafne():
    """The baby: a little sun suit, amber curls and a turquoise bow."""
    p = Person(.62, R=.13, leg=.25, torso=.31, sh=.072, hip=.04, arm=.27, thick=.62, skin=0xf6cdb0, girl=True, kid=True, jaw=1.12, belly=.012); L, T = p.L, p.T
    p.legs(None, r=1.15); p.shoes(0xfaf3e6, 0xf2aac2, size=.8); p.body(0xf4c645, -.2, .98, .008); p.legs(0xf4c645, .35, 1.12, cuff=WHITE, r=1.12); p.arms(0xf4c645, .35, 1.3, cuff=WHITE, r=1.12); p.decal(M().star(.021, .004, WHITE), 0, L + T * .5, .011)
    p.head(nose=.11, cheeks=1.25, blush=.85); p.face(eye=.13, brow=0xb07a3c, brow_w=.7, mouth=1.05, eye_y=-.02, lips=0xc05a55); c = [0xd9964a, 0xe7ab60, 0xc9843a]; p.cap_hair(c[0], .62, -.1, 1.05, side=.1)
    for i in range(13): a = .6 + i / 12 * (2 * PI - 1.2); p.curl(a, .72, .05, .86, c[i % 3], thick=.12, coil=.12, turns=1.2, phase=i * 1.4)
    for i in range(6): a = i / 6 * 2 * PI; p.curl(a, 1.22, .85, .34, c[i % 3], thick=.13, coil=.12, turns=1.1, phase=i, tilt=1.7)
    b = M().ball(.1, 0x2fb5ad, (.25, 1.3, .35))
    for q in (1, -1): b.prism([(0, 0), (.32, .2), (.36, 0), (.32, -.2)] if q > 0 else [(0, 0), (-.32, -.2), (-.36, 0), (-.32, .2)], .1, 0x3cc7bd, (.25 + q * .02, 1.3, .35), (-.4, .3, q * .12), bevel=.03)
    return p.on_head(b).done(kid=1)


@cast
def abuela():
    p = Person(1.52, R=.172, leg=.41, torso=.3, sh=.158, hip=.075, arm=.33, thick=1.02, skin='skin', girl=True, belly=.055, jaw=1.06); lil = 0x9c86c4
    p.legs(None, sock=0xd9b795, sock_h=.9); p.shoes(0x6b4a3a, 0x4a362c); p.body(lil, -.05, 1.0, .012); p.arms(lil, .72, 1.25, cuff=WHITE); p.skirt(lil, .26, .62, 1.5, .04, 8, hem=0x7d68a6); apron(p, 0xfaf3e6, True, .48, 'pink', (.26, .62, 1.5))
    import random; g = random.Random(8)
    for i in range(16): p.decal(M().ball(.0085, [WHITE, 0xf4c645][i % 2], (0, 0, 0), (1, 1, .4), seg=6), g.uniform(-.11, .11), p.L + p.T * g.uniform(.76, .92), .013)
    p.head(nose=.17, cheeks=1.12, blush=.7); p.face(eye=.095, brow=0xcfcac4, mouth=1.1, tall=1.2); glasses(p, 0xa8434a, .23); bun(p, 0xe3dfd8, 0xd2cdc5)
    for i in range(5): u = i / 4 * 2 - 1; p.lock([(u * .15, 1.05, .2), (u * .6, .86, .72), (u * .88, .5, .55)], [.13, .16, .06], 0xe3dfd8 if i % 2 else 0xd2cdc5)
    return p.done()


@cast
def paco():
    p = Person(1.72, R=.176, leg=.44, torso=.3, sh=.186, hip=.086, arm=.325, thick=1.1, skin='skinTan', belly=.1, jaw=1.1)
    p.legs(0x6a625c, .98); p.body(0x6a625c, -.16, .1, .006); p.shoes(0x5a4030, 0x3c2a20); p.body(WHITE, .02, 1.0, .012, .004, stripes=None); p.arms(WHITE, .42, 1.25, cuff=0xe5dcc8); collar(p, WHITE); apron(p, 0x5d9a55, True, .4, 0x3f7440)
    p.head(nose=.22, cheeks=1.05, blush=.6); p.face(brow=INK, brow_w=1.5, mouth=1.05); short_hair(p, 0x3b3230, .56, -.25); moustache(p, 0x3b3230, 1.1); return p.done()


@cast
def luis():
    p = Person(1.86, R=.168, leg=.468, torso=.28, sh=.166, hip=.076, arm=.335, thick=.92, skin='skin', waist=.92)
    p.legs(0x3d3b46, .98); p.body(0x3d3b46, -.16, .1, .006); p.shoes(0x2f2d36, 0x201f26); p.body(WHITE, .02, 1.0, .01); p.arms(WHITE, .95, 1.15, cuff=0xe5dcc8); collar(p, WHITE, .3)
    p.body(0xa8393f, .06, .8, .018, .004); p.decal(M().prism([(-.028, .1), (.028, .1), (0, -.045)], .004, WHITE), 0, p.L + p.T * .72, .021); buttons(p, 'gold', 3, .16, .46)
    b = M(); y = p.L + p.T * .93
    for q in (1, -1): b.prism([(0, 0), (.034, .018), (.034, -.018)] if q > 0 else [(0, 0), (-.034, -.018), (-.034, .018)], .014, INK, (0, y, .075), bevel=.004)
    p.skin_on(b.ball(.009, INK, (0, y, .08)), 'spine'); apron(p, 0x3d3b46, False, .55)
    p.head(nose=.2, cheeks=.9, blush=.4, long=1.1, nose_len=1.35); p.face(brow=0x4a3327, brow_w=1.0); short_hair(p, 0x5a3c2b, .54, -.25, c2=0x6d4a35, swirl=-1); return p.done()


@cast
def ramon():
    p = Person(1.66, R=.174, leg=.44, torso=.29, sh=.166, hip=.08, arm=.33, thick=1.0, skin='skinPale', belly=.045)
    p.legs(0x9b8566, .98); p.body(0x9b8566, -.16, .1, .006); p.shoes(0x7a5238, 0x4a3226); p.body(WHITE, .5, 1.0, .01); collar(p, WHITE, .4); p.body(0x7f9465, .02, .9, .017, .006); p.arms(0x7f9465, .96, 1.2, cuff=0x66794f); buttons(p, 0x5a4030, 4, .12, .62)
    p.head(nose=.24, cheeks=1.0, blush=.6, long=1.05); p.face(brow=0xe6e2da, brow_w=1.7, tall=1.2); glasses(p, 0x5a4030); moustache(p, 0xe6e2da, .95); m = M()
    for i in range(15): a = 1.15 + i / 14 * (2 * PI - 2.3); m.ball(.24, [0xe6e2da, 0xd6d1c8][i % 2], (math.sin(a) * .93, .02 + .1 * math.sin(i * 2), math.cos(a) * .9 - .08), (.8, 1.1, .8), seg=10)
    return p.on_head(m).done()


@cast
def manolo():
    p = Person(1.74, R=.176, leg=.45, torso=.29, sh=.18, hip=.082, arm=.33, thick=1.06, skin='skinTan', belly=.04, jaw=1.08)
    p.legs(0x3f6d8c, .92, 1.08, cuff=0x5a8aa8); p.body(0x3f6d8c, -.16, .1, .006); p.shoes(0xf0bd3f, 0x3c3a40, high=True); p.body(WHITE, .02, 1.0, .013, .004, dense=18, stripes=lambda q: 0x3f73a8 if int((q[1] - p.L) / (p.T / 9)) % 2 else WHITE); p.arms(WHITE, .95, 1.15, cuff=0x3f73a8)
    p.head(nose=.21, cheeks=1.02, blush=.7); p.face(brow=0x8f8b86, brow_w=1.7); short_hair(p, 0xa6a099, .55, -.3, c2=0x928c86); beard(p, 0xb5afa8, 1.05, 0x98928c, .25); return p.done()


@cast
def olga():
    p = Person(1.7, R=.168, leg=.468, torso=.272, sh=.15, hip=.073, arm=.33, thick=.92, skin=0xf1a78e, girl=True, waist=.88); c = [0xf0d07c, 0xf7dd98]
    p.legs(None); p.shoes(0xdd5a93, 0xf7f1e4, open_=True); p.body(0x3cb3a6, -.1, .93, .008); p.skirt(0xf4c645, .22, .38, 1.55, .05, 8, hem=0xf08f35); p.arms(0x3cb3a6, .16, 1.0); p.head(nose=.13, cheeks=1.0, blush=1.0); p.face(brow=0xc9a24e, lash=True, mouth=1.2, lips=0xd0405f)
    p.cap_hair(c[0], .52, -.4, 1.05, side=.25); ponytail(p, c[0], c[1], length=1.3, tie=0xdd5a93); fringe(p, c[0], 5, 1.0, .5, .6, c2=c[1]); glasses(p, 0xd0405f, .25, 0x4b3a55); return p.done()


@cast
def lucia():
    p = Person(1.66, R=.166, leg=.462, torso=.275, sh=.152, hip=.074, arm=.33, thick=.94, skin='skinDark', girl=True, waist=.9); p.legs(0x34406b, .55, 1.08, sock=WHITE, sock_h=.22); p.body(0x34406b, -.16, .1, .006); p.shoes(0x45424c, WHITE, lace=WHITE)
    p.body(0x4a86bd, .02, 1.0, .013, .005); p.arms(0x4a86bd, .4, 1.22, cuff=0xf4c645); collar(p, 0x34406b); k = p.k; m = M(); y = p.L + p.T * .1
    m.box(.2, .19, .085, 0xf4c645, (-.205, y - .05, .02), (0, .2, .08), bevel=.02).box(.2, .1, .02, 0xe0ae2c, (-.207, y + .0, .07), (.08, .2, .08), bevel=.012).ball(.014, 'white', (-.205, y - .045, .085)); m.box(.05, .035, .006, WHITE, (-.2, y - .1, .071), (0, .2, .08), bevel=.002); p.skin_on(m, 'hips')
    s_ = M(); pts = [(-.18, y + .05, .05), (-.08, p.L + p.T * .45, p.surf(p.L + p.T * .45, .08, .024)), (.05, p.L + p.T * .76, p.surf(p.L + p.T * .76, .05, .024)), (.1, p.L + p.T * .97, .02), (.08, p.L + p.T * .86, -.1), (-.06, p.L + p.T * .45, -.13), (-.18, y + .05, -.02)]; p.skin_on(s_.tube(pts, .014, 0xe0ae2c, sides=6, flat=.5), p.wt_torso)
    p.head(nose=.14, cheeks=.98, blush=.3); p.face(brow=0x2b2430, lash=True, mouth=1.15, lips=0x7c2f38); p.cap_hair(0x2f2833, .54, -.4, 1.05, side=.2); ponytail(p, 0x2f2833, 0x453b4a, length=1.15, tie=0xf4c645); fringe(p, 0x2f2833, 5, 1.0, .56, .62, c2=0x453b4a); return p.done()


@cast
def nina():
    p = Person(1.62, R=.17, leg=.45, torso=.28, sh=.148, hip=.074, arm=.33, thick=.92, skin='skin', girl=True, waist=.9); p.legs(None, sock=WHITE, sock_h=.28); p.shoes(WHITE, 0xf2aac2, lace=0xdd5a93)
    p.body(0xf6b9cc, -.08, 1.0, .01); p.arms(0xf6b9cc, .36, 1.35, cuff=WHITE); p.skirt(0xf6b9cc, .24, .5, 1.6, .05, 10, hem=WHITE, pattern=None); apron(p, WHITE, True, .36, 0xdd5a93, (.24, .5, 1.6)); collar(p, WHITE)
    p.head(nose=.13, cheeks=1.05, blush=.8, wide=1.02); p.face(brow=0x93442f, lash=True, mouth=1.2, lips=0xd0405f, freckles=True); bun(p, 0xb0503a, 0xc4634a, at=(0, 1.1, -.55), r=.38); fringe(p, 0xb0503a, 6, 1.02, .5, .64, c2=0xc4634a)
    m = M().tube([(math.sin(a) * .62, 1.02 + .12 * math.cos(a), .42 + .1 * math.cos(a)) for a in np.linspace(-1.5, 1.5, 9)], .11, WHITE, sides=8, flat=1.6); return p.on_head(m).done()


@cast
def santa():
    """On holiday: red coat and white beard, but flowery shorts and sandals."""
    p = Person(1.78, R=.18, leg=.42, torso=.315, sh=.2, hip=.095, arm=.325, thick=1.16, skin='skinPale', belly=.14, jaw=1.1); red = 0xcb3d38
    p.legs(0xf4c645, .48, 1.25, cuff=0x3cb3a6, flare=1.15); p.body(0xf4c645, -.16, .12, .008); p.shoes(0x3cb3a6, 0xe7d3ae, open_=True); fl = M(); import random; g = random.Random(2)
    p.body(red, .0, 1.0, .015, .012); p.arms(red, .95, 1.28, cuff=WHITE, glove=WHITE); belt(p, INK, .13, 'gold', .024)
    f = M(); n = 9
    for i in range(n): y = p.L + p.T * (.2 + .7 * i / (n - 1)); f.ball(.03, WHITE, (0, y, p.surf(y, 0, .016)), (1.1, 1.1, .5), seg=10)
    p.skin_on(f, p.wt_torso); hm = M(); yy = p.L + p.T * .005
    for i in range(26): a = i / 26 * 2 * PI; hm.ball(.036, WHITE, (math.sin(a) * (p.sh * .84 + .06), yy, math.cos(a) * (.108 * p.k + .075) + .035), seg=8)
    p.skin_on(hm, 'hips')
    for q, t in ((1, 'L'), (-1, 'R')):
        for i in range(8): a = i * 2.4; y = p.L * (.93 - i * .045); r = .102 * p.k; fl2 = M(); [fl2.ball(.012, WHITE, (math.cos(b) * .014, math.sin(b) * .014, 0), (1, 1, .5), seg=6) for b in np.linspace(0, 5, 5)]; fl2.ball(.008, red, (0, 0, .005), seg=6); mm = M().put(fl2, (q * p.hip + math.sin(a) * r, y, math.cos(a) * r), a); p.skin_on(mm, 'leg' + t)
    p.head(nose=.21, nose_c=0xe88a78, cheeks=1.15, blush=1.0); p.face(brow=WHITE, brow_w=2.0, tall=1.2); w, w2 = 0xfaf6ee, 0xe9e2d6
    beard(p, w, 1.35, None, 1.15); moustache(p, w, 1.35)
    for i in range(9): u = i / 8 * 2 - 1; p.lock([(u * .55, -.75, .75 - abs(u) * .2), (u * .5, -1.25, .82 - abs(u) * .2), (u * .28, -1.72 + abs(u) * .35, .78)], [.17, .2, .06], w2 if i % 2 else w)
    m = M()
    for i in range(15): a = 1.05 + i / 14 * (2 * PI - 2.1); m.ball(.27, w if i % 2 else w2, (math.sin(a) * .93, -.02 + .1 * math.sin(i * 2), math.cos(a) * .9 - .08), (.8, 1.2, .8), seg=10)
    return p.on_head(m).done()


@cast
def refunfuno():
    """Our own grump: a round ball of purple wool with an orange-peel hat, long arms and tiny legs."""
    p = Person(1.2, R=.205, leg=.2, torso=.42, sh=.26, hip=.1, arm=.42, thick=1.2, skin=0x9478b8, belly=.1, jaw=1.2, depth=1.75); f, f2, dk = 0x7e5ea6, 0x9474ba, 0x4a3766; L, T = p.L, p.T; import random; g = random.Random(4)
    blobs = [('ball', .27, (0, L + T * .42, 0), (1.05, 1.0, .95)), ('ball', .2, (0, L + T * .8, 0), (1.15, .8, 1)), ('ball', .2, (0, L + T * .1, .02), (1.2, .7, 1))]
    for i in range(110):
        a, u = g.uniform(0, 2 * PI), g.uniform(-.05, .98); w = .27 * math.sqrt(max(.1, 1 - ((u - .42) / .72) ** 2)); y = L + T * u; blobs.append(('tube', [(math.sin(a) * w * .8, y + .03, math.cos(a) * w * .75), (math.sin(a) * w * 1.05, y - .01, math.cos(a) * w * 1.0), (math.sin(a) * w * 1.13, y - .07, math.cos(a) * w * 1.07)], [.045, .038, .012]))
    p.skin_on(M().clay(blobs, lambda q, n: f2 if (math.sin(q[0] * 31 + q[1] * 9) + math.sin(q[1] * 27) + math.sin(q[2] * 29)) > .7 else f, voxel=.018, smooth_iter=1, keep=.2), p.wt_torso)
    p.legs(None, r=1.1); p.shoes(dk, 0x33264a, size=1.25)
    for q, t in ((1, 'L'), (-1, 'R')):
        b = [('tube', [(q * p.sh * .8, p.shy, 0), (q * p.sh, p.ely, 0), (q * p.sh, p.wry, 0)], [.075, .068, .062])]
        for i in range(26): a, u = g.uniform(0, 6.28), g.uniform(0, 1); y = p.shy + (p.wry - p.shy) * u; b.append(('tube', [(q * p.sh + math.sin(a) * .04, y + .02, math.cos(a) * .04), (q * p.sh + math.sin(a) * .078, y - .02, math.cos(a) * .078), (q * p.sh + math.sin(a) * .088, y - .06, math.cos(a) * .088)], [.026, .022, .008]))
        p.skin_on(M().clay(b, lambda c, n: f2 if math.sin(c[1] * 60 + c[0] * 40) > .55 else f, voxel=.017, smooth_iter=1, keep=.2), p.wt_limb('arm' + t, 'fore' + t, p.ely, .07)); p.skin_on(M().clay([('ball', .066, (q * p.sh, p.wry - .05, .01), (.85, 1.1, .95)), ('tube', [(q * p.sh, p.wry - .03, .04), (q * p.sh - q * .01, p.wry - .08, .078)], [.026, .02])], 0x6a4d90, voxel=.012, smooth_iter=3, keep=.35), 'hand' + t)
    p.head(nose=.27, nose_c=0x6a4d90, ears=False, blush=.35, cheeks=1.15, wide=1.1); p.face(eye=.12, brow=dk, brow_w=2.6, mouth=1.25, eye_c=0x2b2236, lips=dk, brow_tilt=-.12); m = []
    for i in range(46): a = g.uniform(.75, 2 * PI - .75); y = g.uniform(-.75, .75); r = math.sqrt(max(.1, 1 - y * y * .8)); m.append(('tube', [(math.sin(a) * r * .85, y + .1, math.cos(a) * r * .82), (math.sin(a) * r * 1.12, y - .05, math.cos(a) * r * 1.08), (math.sin(a) * r * 1.25, y - .3, math.cos(a) * r * 1.18)], [.17, .14, .04]))
    p.on_head(M().clay(m, lambda q, n: f2 if math.sin(q[0] * 7 + q[1] * 6) + math.sin(q[2] * 8) > .5 else f, voxel=.08, smooth_iter=1, keep=.25))
    o = M().dome(1.12, 0xf08f35, (0, .5, -.05), (1.02, .92, 1.02), (-.12, 0, 0), seg=22, cut=.5).torus(1.1, .06, 0xfbe3bd, (0, .5, -.05), (-.12, 0, 0), seg=26, sides=6).cyl(.05, .07, .2, 0x5d8a4c, (0, 1.58, -.2), (-.2, 0, 0)).prism([(0, 0), (.16, .1), (.4, .04), (.17, -.08)], .05, 0x86ab58, (.03, 1.62, -.2), (-.3, 0, .2), bevel=.015)
    for i in range(26): a, u = g.uniform(0, 6.28), g.uniform(.15, 1.3); o.ball(.026, 0xd9771f, (math.sin(a) * math.sin(u) * 1.14, .5 + math.cos(u) * 1.045, math.cos(a) * math.sin(u) * 1.14 - .05), seg=5)
    p.on_head(o); scarf(p, 0x3cb3a6, 0xf4c645); return p.done(grump=1)


@cast
def agente():
    """The traffic warden: very serious moustache, very small whistle."""
    p = Person(1.8, R=.172, leg=.452, torso=.29, sh=.186, hip=.084, arm=.33, thick=1.06, skin='skin', belly=.05, jaw=1.08); nv = 0x34406b
    p.legs(nv, .98); p.body(nv, -.16, .1, .006); p.shoes(INK, 0x201f26); p.body(0x7fb2d6, .02, 1.0, .012); p.arms(0x7fb2d6, .42, 1.22, cuff=nv); collar(p, nv, .3); belt(p, INK, .08, 'gold', .016)
    p.body(0xd5e84a, .12, .84, .022, .004, dense=12, stripes=lambda q: 0xe9e9ef if p.L + p.T * .33 < q[1] < p.L + p.T * .43 else None); p.decal(M().star(.022, .006, 'gold'), .075, p.L + p.T * .7, .026); m = M(); y = p.L + p.T * .62; m.tube([(-.04, p.L + p.T * .92, .07), (-.03, y + .03, p.surf(y, 0, .03)), (0, y, p.surf(y, 0, .034))], .005, INK, sides=5).ball(.016, 'metal', (0, y - .012, p.surf(y, 0, .036))); p.skin_on(m, 'spine')
    p.head(nose=.2, cheeks=1.0, blush=.5, chin=.05); p.face(brow=0x3a2f2c, brow_w=1.8, tall=1.2); short_hair(p, 0x3a2f2c, .5, -.25, False); moustache(p, 0x3a2f2c, 1.35); return p.done()


@cast
def pintora():
    p = Person(1.68, R=.168, leg=.46, torso=.278, sh=.148, hip=.073, arm=.33, thick=.9, skin='skinTan', girl=True, waist=.92); c = [0x2f2a35, 0x433a4a]; p.legs(0x5a7d9c, .98, 1.12, flare=1.3); p.shoes(0xd64a40, 0xf7f1e4); p.body(0x5a7d9c, -.16, .1, .006); p.body(0xf7f1e4, .0, 1.0, .016, .02); p.arms(0xf7f1e4, .72, 1.4, cuff=0xe2d8c4)
    import random; g = random.Random(6)
    for i in range(16): p.decal(M().ball(g.uniform(.008, .017), ['red', 'yellow', 'teal', 'magenta', 'blue'][i % 5], (0, 0, 0), (1, g.uniform(.8, 1.6), .3), seg=8), g.uniform(-.1, .1), p.L + p.T * g.uniform(.1, .8), .017)
    p.head(nose=.15, cheeks=.98, blush=.5); p.face(brow=c[0], lash=True, mouth=1.1, lips=0xc03a48); p.cap_hair(c[0], .55, -.4, 1.05, side=.3)
    for i in range(24): a = .75 + (i % 12) / 11 * (2 * PI - 1.5); p.curl(a, .55 if i < 12 else .95, -.45 if i < 12 else .25, .98 if i < 12 else .8, c[i % 2], thick=.12, coil=.12, turns=1.6, phase=i * 1.7, tilt=1.2)
    scarf(p, 'magenta', 'orange', False); return p.done()


@cast
def pepa():
    p = Person(1.6, R=.176, leg=.425, torso=.3, sh=.17, hip=.082, arm=.325, thick=1.06, skin='skin', girl=True, belly=.075, jaw=1.08); p.legs(None, sock=0xf2aac2, sock_h=.3); p.shoes(WHITE, 0xd64a40); p.body(0xd64a40, -.05, 1.0, .012, dense=16, stripes=lambda q: WHITE if int((math.atan2(q[0], q[2]) + PI) / (2 * PI) * 22) % 2 else None); p.arms(0xd64a40, .42, 1.3, cuff=WHITE); p.skirt(0xd64a40, .24, .52, 1.45, .03, 11, hem=WHITE, pattern=lambda q: WHITE if int((math.atan2(q[0], q[2]) + PI) / (2 * PI) * 22) % 2 else None); apron(p, WHITE, True, .4, 'yellow', (.24, .52, 1.45))
    p.head(nose=.16, cheeks=1.18, blush=.95); p.face(brow=0x3a2b28, mouth=1.3, lash=True, lips=0xd0304a); bun(p, 0x40302c, 0x56423c, at=(0, 1.08, -.5), r=.36); fringe(p, 0x40302c, 5, 1.0, .54, .6, c2=0x56423c); m = M().ball(.19, 'red', (.82, .62, .35), (1, 1, .7))
    for i in range(6): m.ball(.13, 0xe2564a, (.82 + math.cos(i * 1.05) * .16, .62 + math.sin(i * 1.05) * .16, .4), (1, 1, .6), seg=8)
    return p.on_head(m).done()


@cast
def rafa():
    """Busker."""
    p = Person(1.76, R=.17, leg=.46, torso=.28, sh=.168, hip=.077, arm=.335, thick=.95, skin='skinTan', waist=.95); p.legs(0x8a5a72, .98, 1.05); p.body(0x8a5a72, -.16, .1, .006); p.shoes(0x7a5238, 0x3c2a20, high=True); p.body(0xf4c645, .02, 1.0, .012, .004); p.arms(0xf4c645, .42, 1.25, cuff=0xf08f35); p.body(0x7a5238, .05, .86, .02, .006, stripes=lambda q: 0xf4c645 if abs(q[0]) < .045 and q[2] > 0 else None)
    p.head(nose=.18, cheeks=.95, blush=.4, long=1.05); p.face(brow=0x3a2b28, brow_w=1.3, mouth=1.2); beard(p, 0x4a3630, .6, 0x5a443c, stubble=True); c = [0x4a3630, 0x5f463c]; p.cap_hair(c[0], .55, -.45, 1.06, side=.3)
    for i in range(15): a = .85 + i / 14 * (2 * PI - 1.7); s_, k_ = math.sin(a), math.cos(a); p.lock([(s_ * .5, .95, k_ * .5), (s_ * 1.04, .35, k_ * .98 - .05), (s_ * 1.12, -.35, k_ * 1.05 - .06), (s_ * 1.2, -.85, k_ * 1.08 - .05)], [.14, .2, .18, .05], c[i % 2])
    fringe(p, c[0], 5, 1.04, .6, .7, part=.2, c2=c[1]); return p.done()


@cast
def klaus():
    """Tourist, sunburnt, sandals with socks."""
    p = Person(1.84, R=.174, leg=.455, torso=.29, sh=.184, hip=.086, arm=.33, thick=1.05, skin=0xf2a28c, belly=.085); p.legs(0xcdb78c, .5, 1.15, sock=WHITE, sock_h=.34); p.body(0xcdb78c, -.16, .1, .006); p.shoes(0x7a5238, 0x4a3226, open_=True); p.body(0x4fb0b4, .0, 1.0, .015, .012); p.arms(0x4fb0b4, .44, 1.3, cuff=0x3a8f94); collar(p, 0x4fb0b4)
    import random; g = random.Random(12)
    for i in range(15): x, y = g.uniform(-.13, .13), p.L + p.T * g.uniform(.08, .86); fl = M(); [fl.ball(.0135, ['pink', 'yellow', 'white'][i % 3], (math.cos(b) * .014, math.sin(b) * .014, 0), (1, 1, .3), seg=6) for b in np.linspace(0, 5, 5)]; p.decal(fl, x, y, .017)
    p.head(nose=.2, nose_c=0xe2604f, cheeks=1.05, blush=1.2, long=1.03); p.face(brow=0xe0b45a, brow_w=1.4, mouth=1.15); short_hair(p, 0xeccb79, .62, -.25, c2=0xdcb865); beard(p, 0xe0b867, .75, 0xeccb79); return p.done()


@cast
def leo():
    p = Person(1.2, R=.18, leg=.37, torso=.262, sh=.118, hip=.057, arm=.32, thick=.95, skin='skinDark', kid=True); p.legs(0xf4c645, .5, 1.12, sock=WHITE, sock_h=.24); p.body(0xf4c645, -.14, .12, .006); p.shoes(0xd64a40, WHITE, lace=WHITE); p.body(0x5d9a55, .04, 1.0, .011, .006); p.arms(0x5d9a55, .4, 1.22, cuff=WHITE); p.decal(M().text('7', .062, WHITE, depth=.004), 0, p.L + p.T * .55, .013)
    p.head(nose=.13, cheeks=1.08, blush=.35); p.face(eye=.122, brow=0x2b2430, mouth=1.2, eye_y=.03, lips=0x7c2f38); m = []; import random; g = random.Random(1)
    for i in range(60): a, b = g.uniform(0, 6.28), g.uniform(0, 1.75); q = (math.sin(b) * math.sin(a), math.cos(b), math.sin(b) * math.cos(a));
    b = [('ball', 1.13, (0, .16, -.1), (1, .98, .98))]
    for i in range(80):
        a, e = g.uniform(0, 6.28), g.uniform(0, 1.9); x, y, z = math.sin(e) * math.sin(a), math.cos(e), math.sin(e) * math.cos(a)
        if z > .35 and y < .62: continue
        b.append(('ball', g.uniform(.14, .2), (x * 1.13, .16 + y * 1.11, z * 1.1 - .1)))
    h = M().clay(b, lambda q, n: 0x3a2f38 if math.sin(q[0] * 9) + math.sin(q[1] * 8) + math.sin(q[2] * 9) > .6 else 0x2b2430, voxel=.08, smooth_iter=1, keep=.25)
    for i in range(len(h.p)):  # keep the face free
        t = h.p[i].reshape(-1, 3, 3); c = t.mean(1); k = ~((c[:, 2] > .3) & (c[:, 1] < .58)); h.p[i] = t[k].reshape(-1, 3); h.n[i] = h.n[i].reshape(-1, 3, 3)[k].reshape(-1, 3); h.c[i] = h.c[i].reshape(-1, 3, 3)[k].reshape(-1, 3)
    return p.on_head(h).done(kid=1)


@cast
def vega():
    p = Person(1.18, R=.18, leg=.37, torso=.262, sh=.112, hip=.055, arm=.32, thick=.9, skin='skinPale', girl=True, kid=True); c = [0x7a4028, 0x91502f]; p.legs(0x3cb3a6, .98, .95); p.shoes(0xf4c645, WHITE, lace=WHITE); p.body(0x3cb3a6, -.14, .1, .005); p.body(0xf2aac2, -.02, 1.0, .012, .012, dense=16, stripes=lambda q: WHITE if int((q[1] - p.L) / (p.T / 9)) % 3 == 0 else None); p.arms(0xf2aac2, .95, 1.15, cuff=WHITE)
    p.head(nose=.11, cheeks=1.1, blush=.8); p.face(eye=.125, brow=0x7a4028, lash=True, mouth=1.1, eye_y=.03, freckles=True); p.cap_hair(c[0], .55, -.35, 1.06, side=.25); fringe(p, c[0], 7, 1.02, .34, .66, c2=c[1])
    for q in (1, -1):
        p.on_head(M().torus(.11, .06, 'yellow', (q * 1.02, .3, -.25), (0, 0, PI / 2 - q * .5), seg=12))
        for i in range(4): a = i * 1.57; p.lock([(q * 1.03, .3, -.25), (q * 1.32 + math.cos(a) * .1, .12, -.25 + math.sin(a) * .1), (q * 1.38 + math.cos(a) * .1, -.25, -.22 + math.sin(a) * .1), (q * 1.3, -.52, -.2)], [.1, .17, .15, .04], c[i % 2])
    return p.done(kid=1)


def walker(name, **o):
    """Passers-by and stall keepers: the same tailor, different cloth."""
    def f():
        g = o.get('girl', False); p = Person(o.get('h', 1.7), R=.17, leg=.455 if not g else .46, torso=.283, sh=.15 if g else .178, hip=.074 if g else .082, arm=.33, thick=.92 if g else 1.03, skin=o['skin'], girl=g, belly=o.get('belly', .0), waist=.9 if g else 1.0); t, b = o['top'], o['bottom']; L, T = p.L, p.T
        if o.get('skirt'): p.legs(None, sock=o.get('sock'), sock_h=.9 if o.get('sock') else 0)
        else: p.legs(b, o.get('leg', .98), o.get('wide', 1.0)); p.body(b, -.16, .1, .006)
        p.shoes(o.get('shoe', 0x6b4a3a), o.get('sole', WHITE), open_=o.get('sandal', False), lace=o.get('lace')); st = o.get('stripe')
        p.body(t, .02, 1.0, .013, .006, dense=18 if st else 0, stripes=(lambda q: st if int((q[1] - L) / (T / 9)) % 2 else None) if st else None); p.arms(t, o.get('sleeve', .95), 1.2, cuff=o.get('cuff', dark(t, .85)))
        if o.get('skirt'): p.skirt(b, .24, o['skirt'], o.get('flare', 1.5), .05, 9, hem=dark(b, .8))
        if o.get('vest'): p.body(o['vest'], .05, .88, .021, .006, stripes=lambda q: t if abs(q[0]) < .04 and q[2] > 0 else None)
        if o.get('collar'): collar(p, o['collar'])
        if o.get('apron'): apron(p, o['apron'], True, .4)
        if o.get('scarf'): scarf(p, *o['scarf'])
        p.head(nose=o.get('nose', .13 if g else .18), cheeks=o.get('cheeks', 1.0), blush=o.get('blush', .5), long=o.get('long', 1.0)); c = o['hair']; c2 = o.get('hair2', light(c, .12)); p.face(brow=o.get('brow', dark(c, .85)), lash=g, mouth=1.1, brow_w=1.0 if g else 1.35, lips=0xc04a50 if g else 0x9a4a42); k = o.get('style', 'short')
        if k == 'short': short_hair(p, c, .54, -.25, c2=c2, swirl=o.get('swirl', 1))
        elif k == 'bun': bun(p, c, c2); fringe(p, c, 5, 1.0, .55, .62, c2=c2)
        elif k == 'pony': p.cap_hair(c, .52, -.4, 1.05, side=.25); ponytail(p, c, c2); fringe(p, c, 5, 1.0, .52, .6, c2=c2)
        elif k == 'bald': p.on_head(M().put(M().torus(.9, .13, c, (0, .05, -.1), (0, 0, 0), arc=PI, seg=16), (0, 0, 0), 0, 1, (0, PI, 0)))
        elif k == 'bob':
            p.cap_hair(c, .54, -.5, 1.07, side=.4)
            for i in range(15): a = .85 + i / 14 * (2 * PI - 1.7); s_, k_ = math.sin(a), math.cos(a); p.lock([(s_ * .5, .95, k_ * .5), (s_ * 1.04, .35, k_ * .98 - .05), (s_ * 1.12, -.25, k_ * 1.05 - .06), (s_ * .98, -.66, k_ * .95 - .05)], [.14, .2, .2, .08], c if i % 2 else c2)
            fringe(p, c, 7, 1.02, .38, .66, c2=c2)
        if o.get('beard') is not None: beard(p, o['beard'], .85, light(o['beard'], .15))
        if o.get('cap'):
            q = o['cap']; p.on_head(M().dome(1.13, q, (0, .5, .02), (1.04, .52, 1.1), (.04, 0, 0), seg=20, cut=.5).ball(.62, dark(q, .85), (0, .56, .93), (1.05, .13, .62), (.16, 0, 0), seg=12).ball(.09, dark(q, .8), (0, 1.09, .02), (1, .5, 1), seg=7))
        if o.get('veil'):
            for rad, c_, face in ((1.1, WHITE, .5), (1.18, o['veil'], .72)):
                v = M().clay([('ball', rad, (0, .1, -.1), (1, 1.03, 1)), ('tube', [(0, .1, -.55), (0, -.7, -.62), (0, -1.5, -.6)], [.95 * rad / 1.1, .98 * rad / 1.1, .9 * rad / 1.1])], c_, voxel=.075, smooth_iter=2, keep=.3)
                for i in range(len(v.p)):
                    t_ = v.p[i].reshape(-1, 3, 3); m_ = t_.mean(1); k_ = ~((m_[:, 2] > .2) & (np.abs(m_[:, 0]) < .86 + (rad - 1.1)) & (m_[:, 1] < face)); v.p[i] = t_[k_].reshape(-1, 3); v.n[i] = v.n[i].reshape(-1, 3, 3)[k_].reshape(-1, 3); v.c[i] = v.c[i].reshape(-1, 3, 3)[k_].reshape(-1, 3)
                p.on_head(v)
        if o.get('dots') is not None:
            import random; g_ = random.Random(4); top, ln, fl = .24, o['skirt'], o.get('flare', 1.5); y0, y1 = p.L + p.T * top, p.L - p.L * ln; w_, d_ = p.sh * .84 + .008, .108 * p.k + .008 + p.belly * .5; m_ = M()
            for i in range(54):
                u = .12 + .82 * ((i * .618) % 1); a_ = i * 2.4; e_ = 1 + (fl - 1) * u ** .8; q_ = 1 + math.cos(a_ * 9) * .05 * u; m_.ball(.021, o['dots'], (math.sin(a_) * w_ * e_ * q_, y0 + (y1 - y0) * u, math.cos(a_) * d_ * (1 + (fl - 1) * 1.25 * u ** .8) * q_ + p.belly * .3 * (1 - u)), (1, 1, .35), (0, a_, 0), seg=7)
            p.skin_on(m_, p.wt_skirt(y0, y1, .75)); f_ = M()
            for i in range(6): b_ = i * 1.05; f_.ball(.17, 'red', (.82 + math.cos(b_) * .17, .55 + math.sin(b_) * .17, .35), (1, 1, .6), seg=8)
            p.on_head(f_.ball(.12, 'yellow', (.82, .55, .45), seg=7))
        if o.get('mous') is not None: moustache(p, o['mous'])
        if o.get('specs') is not None: glasses(p, o['specs'], sun=o.get('sun'))
        return p.done()
    f.__name__ = name; CAST[name] = f


walker('tendera', girl=True, h=1.64, skin='skinTan', top=0x3cb3a6, bottom=0x8562a5, skirt=.7, flare=1.6, sandal=True, shoe='woodDark', sleeve=.5, hair=0x2f2a35, style='bun', scarf=(0xf08f35, 0xdd5a93))
walker('tendero', h=1.75, skin='skinDark', top=0xf08f35, bottom=0x5a7d9c, vest=0x34406b, sleeve=.95, hair=0x2b2430, beard=0x2b2430, belly=.04)
walker('jardinero', h=1.7, skin='skin', top=0xd64a40, stripe=0xf7f1e4, bottom=0x5d7fa8, apron=0x5d8a4c, sleeve=.45, hair=0xb7b0a6, style='bald', mous=0xb7b0a6, specs=0x5a4030, shoe=0x5d8a4c, sole=0x44704a)
walker('juguetera', girl=True, h=1.6, skin='skinPale', top=0xf4c645, bottom=0xd64a40, wide=1.1, sleeve=.95, hair=0xd0673a, style='pony', specs=0x3cb3a6, shoe='teal', lace=WHITE)
walker('pareja_a', girl=True, h=1.66, skin='skin', top=0xf7f1e4, stripe=0x4a86bd, bottom=0x34406b, skirt=.55, sock=0x34406b, hair=0x6b4430, style='bob', scarf=(0xd64a40, 0xd64a40))
walker('pareja_b', h=1.8, skin='skinTan', top=0x5d8a4c, bottom=0x8a7a66, hair=0x2f2a35, collar=0xf7f1e4, beard=None, specs=0x33303a)
walker('conductor', h=1.68, skin='skin', top=0xb79fd0, bottom=0x6a625c, belly=.09, sleeve=.45, hair=0x8f8a86, style='bald', mous=0x8f8a86, collar=0xf7f1e4, nose=.25)
walker('maquinista', h=1.72, skin='skinTan', top=0x4a86bd, bottom=0x34406b, vest=0x34406b, hair=0x5a3c2b, mous=0x5a3c2b, belly=.05, scarf=(0xd64a40, 0xd64a40))
walker('vecina', girl=True, h=1.62, skin='skin', top=0x86ab58, bottom=0xefe2c6, wide=1.15, sleeve=.95, hair=0xd9b767, style='bob', apron=0xf2aac2)
walker('vecino', h=1.74, skin='skinPale', top=0xefe2c6, bottom=0x4a6a94, hair=0x7a4028, swirl=-1, sleeve=.95, beard=0x7a4028, shoe=0x3cb3a6, lace=WHITE)

# The regulars of El Sevillano, and more passers-by.
walker('curro', h=1.72, skin='skinTan', top=WHITE, bottom=0x33303a, vest=0x3f7a4a, belly=.075, hair=0x2b2430, mous=0x2b2430, apron=WHITE, sleeve=.5, shoe=0x33303a, cheeks=1.12, blush=.7, nose=.22)
walker('carmen', girl=True, h=1.68, skin='skinTan', top=0xd3323a, bottom=0xd3323a, skirt=.93, flare=2.1, dots=WHITE, sleeve=.35, cuff=WHITE, hair=0x221d27, style='bun', scarf=(0xf4c645, 0xf4c645), shoe=0xd3323a, sole=INK)
walker('domingo', h=1.62, skin='skin', top=0x9a6a45, bottom=0x6a625c, vest=0x7a4c33, cap=0x6d6470, hair=0xd8d4cc, style='bald', specs=0x5a4030, belly=.05, nose=.27, cheeks=1.1, long=1.04, shoe=0x4a3226)
walker('eusebio', h=1.66, skin='skinTan', top=0x7fa4c4, bottom=0x8a7a66, cap=0xb9a07a, hair=0xe6e2da, style='bald', mous=0xe6e2da, belly=.085, nose=.25, blush=.8, sleeve=.95, shoe=0x33303a)
walker('paqui', girl=True, h=1.58, skin='skin', top=0xf08f35, bottom=0x3a6a8a, wide=1.15, belly=.09, apron=WHITE, sleeve=.45, hair=0x7a3526, style='bun', cheeks=1.2, blush=1.0, shoe=WHITE)
walker('gwen', girl=True, h=1.72, skin=0xf4b8a0, top=0xf2aac2, stripe=WHITE, bottom=0xf7f1e4, sleeve=.4, hair=0xe9e2d2, style='bob', specs=0x3cb3a6, sun=0x2b2b36, blush=1.3, sandal=True, shoe='woodDark')
walker('toni', h=1.74, skin='skinDark', top=0xf4c645, stripe=0xe9b52e, bottom=0x33303a, leg=.55, cap=0xd64a40, hair=0x2b2430, collar=INK, shoe=0xd64a40, lace=WHITE)
walker('ines', girl=True, h=1.6, skin='skinPale', top=0x3a3a4c, bottom=0x3a3a4c, skirt=.96, flare=1.5, sleeve=.98, cuff=WHITE, hair=0x3a3a4c, style='none', veil=0x3a3a4c, collar=WHITE, specs=0x8a8a96, cheeks=1.15, blush=1.0, shoe=INK)


@cast
def mateo():
    p = Person(1.14, R=.18, leg=.365, torso=.262, sh=.116, hip=.057, arm=.32, thick=.96, skin='skinTan', kid=True); p.legs(0x4a6a94, .55, 1.15, sock=WHITE, sock_h=.22); p.body(0x4a6a94, -.14, .12, .006); p.shoes(0x3cb3a6, WHITE, lace=WHITE); p.body(0xf08f35, .02, 1.0, .014, .008); p.arms(0xf08f35, .95, 1.28, cuff=0xd9772f)
    p.decal(M().star(.036, .008, 'yellow'), 0, p.L + p.T * .6, .02); p.head(nose=.13, cheeks=1.12, blush=.6); p.face(eye=.124, brow=0x4a3226, mouth=1.2, eye_y=.03, freckles=True); p.cap_hair(0x5a3c2b, .5, -.3, 1.05, side=.25); fringe(p, 0x5a3c2b, 6, .98, .4, .62, c2=0x6d4a35)
    h = M().dome(1.17, 0x3cb3a6, (0, .46, -.06), (1.02, .9, 1.08), (-.08, 0, 0), seg=22, cut=.5).torus(1.17, .05, INK, (0, .46, -.06), (-.08, 0, 0), seg=26, sides=6, s=(1.02, 1, 1.08))
    for q in (-1, 0, 1): h.tube([(q * .36, .75, .98), (q * .42, 1.38, .3), (q * .4, 1.25, -.7)], .07, 'yellow', sides=6, flat=.5)
    for q in (1, -1): h.tube([(q * 1.06, .45, .1), (q * .82, -.4, .45), (0, -.86, .5)], .035, INK, sides=5)
    return p.on_head(h).done(kid=1)


# Neighbours of Calle Huertos: two friends who chat on a bench all day, a jogger, a shopper and a boy with a ball.
walker('fina', girl=True, h=1.55, skin='skin', top=0xdd5a93, bottom=0x5a4a78, skirt=.72, flare=1.45, sleeve=.62, hair=0xcbbfd8, style='bun', specs=0xd64a40, belly=.06, cheeks=1.2, blush=1.1, shoe=0x5a4a78, sole=WHITE)
walker('merche', girl=True, h=1.6, skin='skinTan', top=0x3f7a4a, bottom=0xf7f1e4, skirt=.7, flare=1.5, sleeve=.55, hair=0x9a3d28, style='bob', belly=.07, scarf=(0xf4c645, 0xf4c645), cheeks=1.15, blush=.9, sandal=True, shoe='woodDark')
walker('borja', h=1.8, skin='skinTan', top=0xf08f35, stripe=0xf4c645, bottom=0x33303a, leg=.45, sleeve=.3, hair=0x4a3226, swirl=1, beard=0x4a3226, cheeks=1.0, blush=1.2, shoe=0x3cb3a6, lace=0xf4c645, sole=WHITE)
walker('lupe', girl=True, h=1.66, skin='skinDark', top=0xf7f1e4, stripe=0x4a86bd, bottom=0xd64a40, wide=1.2, sleeve=.6, hair=0x2b2028, style='pony', scarf=(0x3cb3a6, 0x3cb3a6), cheeks=1.08, blush=.6, shoe=0xf4c645, sole=WHITE)
walker('kiko', h=1.2, skin='skin', top=0x8562a5, stripe=WHITE, bottom=0x34406b, leg=.55, wide=1.1, sleeve=.45, hair=0xc9722f, swirl=-1, cheeks=1.15, blush=1.1, shoe=0xd64a40, lace=WHITE, sole=WHITE)


# Folk at the edges of the village: a birthday party, the windmill, the bowling alley and the skate ramps.
walker('rosario', girl=True, h=1.63, skin='skin', top=0x3cb3a6, bottom=0xf4c645, skirt=.62, flare=1.7, sleeve=.4, hair=0x5a3426, style='pony', scarf=(0xdd5a93, 0xdd5a93), cheeks=1.1, blush=.9, sandal=True, shoe='woodDark')
walker('genaro', h=1.68, skin='skinTan', top=0x4a86bd, stripe=0xd6e2ea, bottom=0x7a5a3c, vest=0x5a4a3a, sleeve=.5, hair=0xcfc8bc, style='bald', beard=0xe6e0d4, belly=.07, nose=.27, cheeks=1.12, blush=1.0, shoe=0x5a4030, sole=0x33303a)
walker('chema', h=1.79, skin='skinTan', top=0xd64a40, stripe=WHITE, bottom=0x34406b, collar=0x34406b, sleeve=.42, hair=0x3a2a24, swirl=-1, mous=0x3a2a24, shoe=WHITE, lace=0xd64a40, belly=.05)
walker('abril', girl=True, h=1.5, skin='skinDark', top=0xf4c645, bottom=0x33303a, leg=.6, wide=1.1, sleeve=.5, cap=0x8562a5, hair=0x2b2028, style='bob', shoe=0x8562a5, lace=WHITE, sole=WHITE)


@cast
def lola():
    p = Person(1.12, R=.18, leg=.36, torso=.262, sh=.11, hip=.055, arm=.32, thick=.9, skin='skinTan', girl=True, kid=True); c = [0x35242a, 0x4a3238]; p.legs(None, sock=WHITE, sock_h=.4); p.shoes(0xc93d83, WHITE); p.body(0xb58ad8, -.14, 1.0, .012, .012); p.arms(0xb58ad8, .4, 1.3, cuff=WHITE); p.skirt(0xb58ad8, .24, .62, 1.9, .05, 9, hem=0xf4c645)
    p.head(nose=.11, cheeks=1.12, blush=.9); p.face(eye=.125, brow=c[0], lash=True, mouth=1.2, eye_y=.03); p.cap_hair(c[0], .55, -.35, 1.06, side=.25); fringe(p, c[0], 7, 1.02, .34, .66, c2=c[1])
    for q in (1, -1): p.on_head(M().ball(.42, c[0], (q * .82, .82, -.3), seg=14).torus(.24, .06, 'pink', (q * .66, .68, -.24), (0, 0, q * .75), seg=14))
    h = M().torus(.52, .06, 'gold', (0, .98, .12), (.1, 0, 0), seg=22)
    for i in range(7): a = i / 7 * 2 * PI; h.tube([(math.sin(a) * .52, .98, .12 + math.cos(a) * .52), (math.sin(a) * .56, 1.36, .12 + math.cos(a) * .56)], [.13, .02], 'gold', sides=6, flat=.4).ball(.06, ['red', 'teal', 'pink'][i % 3], (math.sin(a) * .57, 1.4, .12 + math.cos(a) * .57), seg=7)
    return p.on_head(h).done(kid=1)


@cast
def hugo():
    p = Person(1.08, R=.185, leg=.36, torso=.262, sh=.116, hip=.058, arm=.32, thick=1.02, skin='skinDark', kid=True); p.legs(0x3f7a4a, .5, 1.15, sock=0xf4c645, sock_h=.25); p.body(0x3f7a4a, -.14, .12, .006); p.shoes(0xf08f35, WHITE, lace=WHITE); p.body(WHITE, .02, 1.0, .014, .008, dense=16, stripes=lambda q: 0x3cb3a6 if int((q[1] - p.L) / (p.T / 8)) % 2 else None); p.arms(WHITE, .5, 1.28, cuff=0x3cb3a6)
    p.head(nose=.14, cheeks=1.18, blush=.7); p.face(eye=.125, brow=0x221b20, mouth=1.25, eye_y=.03); p.cap_hair(0x221b20, .52, -.3, 1.07, side=.25)
    for i in range(16): a = i * 2.4; r = .25 + .055 * i; p.on_head(M().ball(.24, [0x221b20, 0x35292f][i % 2], (math.sin(a) * min(r, .9), 1.08 - r * .55, math.cos(a) * min(r, .9) - .12), seg=9))
    h = M()
    for i, k in enumerate(['yellow', 'magenta', 'yellow', 'magenta', 'yellow']): h.lathe([(.5 - i * .095, i * .24), (.5 - (i + 1) * .095, (i + 1) * .24)], k, (.12, 1.05, .05), (0, 0, -.12), seg=18)
    return p.on_head(h.ball(.13, 'teal', (.27, 2.28, .05), seg=9)).done(kid=1)



if __name__ == '__main__':
    reset(); a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []; out = {}
    for k, f in CAST.items():
        if a and k not in a: continue
        out[k] = f(); print(k, out[k].tris, 'biggest:', sorted([len(q) // 3 for q in out[k].p])[-6:])
    save('people_test' if a else 'people', out, dict(joints=J))
