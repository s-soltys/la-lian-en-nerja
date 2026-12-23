"""
Hand-held and draggable things -> public/assets/props.pak.

  Blender -b --factory-startup -P art/props.py                 builds everything
  Blender -b --factory-startup -P art/props.py -- orange hat*  rebuilds only these (others come from art/tmp/props_cache)
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lib import *; reset()
from fnmatch import fnmatch
import random

# Everything here is small or seen from a few metres, so thin and tiny parts get fewer segments
# than the library's defaults. (The pak would otherwise be far over its triangle budget.)
_tube, _lathe, _torus, _box, _ball = M.tube, M.lathe, M.torus, M.box, M.ball


def _tube_lod(self, pts, rad, c, at=(0, 0, 0), r=(0, 0, 0), sides=8, closed=False, curve=True, steps=5, s=(1, 1, 1), flat=1.0, up=(0, 1, 0), caps=True, smooth=60):
    big = max(rad) if hasattr(rad, '__len__') else rad
    sides = min(sides, 4 if big <= 0.009 else 5 if big <= 0.016 else 6 if big <= 0.026 else 8 if big <= 0.045 else 16)
    steps = min(steps, 3 if big <= 0.026 else 4)
    return _tube(self, pts, rad, c, at, r, sides, closed, curve, steps, s, flat, up, caps and big > 0.008, smooth)


def _lathe_lod(self, prof, c, at=(0, 0, 0), r=(0, 0, 0), seg=18, smooth=40, s=(1, 1, 1), arc=2 * PI):
    big = max(q[0] for q in prof)
    seg = min(seg, 8 if big <= 0.03 else 10 if big <= 0.05 else 14 if big <= 0.09 else 20 if big <= 0.16 else 32 if big <= 0.3 else 48)
    return _lathe(self, prof, c, at, r, seg, smooth, s, arc)


def _torus_lod(self, R, t, c, at=(0, 0, 0), r=(0, 0, 0), arc=2 * PI, seg=24, sides=8, s=(1, 1, 1)):
    seg = min(seg, 12 if R <= 0.05 else 16 if R <= 0.1 else 24 if R <= 0.2 else 32)
    return _torus(self, R, t, c, at, r, arc, seg, sides, s)


def _box_lod(self, w, h, d, c, at=(0, 0, 0), r=(0, 0, 0), bevel=None, seg=2, smooth=40):
    soft = min(w, h, d) * 0.18 if bevel is None else bevel
    return _box(self, w, h, d, c, at, r, bevel, 1 if soft < 0.02 else seg, smooth)


def _ball_lod(self, rad, c, at=(0, 0, 0), s=(1, 1, 1), r=(0, 0, 0), seg=None):
    if rad < 0.075:
        seg = min(seg or 12, 6 if rad < 0.02 else 8 if rad < 0.042 else 10)
    return _ball(self, rad, c, at, s, r, seg)


M.tube, M.lathe, M.torus, M.box, M.ball = _tube_lod, _lathe_lod, _torus_lod, _box_lod, _ball_lod

BUILD = {}
HATS = set()


def model(fn):
    BUILD[fn.__name__] = fn
    return fn


def hat(fn):
    HATS.add(fn.__name__)
    return model(fn)


def V(*a): return np.array(a, float)
def sin(a): return math.sin(a)
def cos(a): return math.cos(a)
def lerp(a, b, t): return a + (b - a) * t
def clamp01(t): return max(0.0, min(1.0, t))
def smoothstep(a, b, t):
    t = clamp01((t - a) / (b - a))
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ shared shapes
def surf(m, fn, nu, nv, col, wrap=True, smooth=60, at=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1), wrap_v=False):
    """Grid surface: fn(u, v) -> point, u around, v upwards (outside is where u goes anticlockwise seen from above).
    col is one colour or col(i, j) -> colour of that cell. nu/nv may be lists of parameter values."""
    us = list(nu) if hasattr(nu, '__len__') else [i / nu for i in range(nu + (0 if wrap else 1))]
    vs = list(nv) if hasattr(nv, '__len__') else [j / nv for j in range(nv + (0 if wrap_v else 1))]
    n, k = len(us), len(vs)
    pts = [fn(u, v) for v in vs for u in us]
    f, cols = [], []
    for j in range(k if wrap_v else k - 1):
        for i in range(n if wrap else n - 1):
            i2, j2 = (i + 1) % n, (j + 1) % k
            f.append((j * n + i, j * n + i2, j2 * n + i2, j2 * n + i)); cols.append(col(i, j) if callable(col) else col)
    return m.raw(pts, f, cols, smooth, at, r, s)


def fan(m, pts, col, smooth=0, at=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1), centre=None):
    """Flat polygon as triangles round its middle; counter-clockwise seen from the side it faces."""
    P = [np.asarray(q, float) for q in pts]
    c = np.asarray(centre, float) if centre is not None else sum(P) / len(P)
    v = P + [c]; t = len(P)
    f = [(i, (i + 1) % t, t) for i in range(t)]
    return m.raw(v, f, col, smooth, at, r, s)


def blade(m, pts, widths, thick, c, up=(0, 1, 0), sides=8, at=(0, 0, 0), r=(0, 0, 0), steps=4, curve=True):
    """A flat soft strip (leaf, strap, flap): widths are half widths along the path, thick the half thickness."""
    P = [np.asarray(q, float) for q in pts]; W = list(widths) if hasattr(widths, '__len__') else [widths] * len(P)
    if curve and len(P) > 2:
        Q, S = [], []; n = len(P)
        g = lambda i: P[i] if 0 <= i < n else (2 * P[0] - P[1] if i < 0 else 2 * P[-1] - P[-2])
        for i in range(n - 1):
            a, b, d, e = g(i - 1), g(i), g(i + 1), g(i + 2)
            for k in range(steps):
                t = k / steps; Q.append(0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3)); S.append(W[i] * (1 - t) + W[i + 1] * t)
        Q.append(P[-1]); S.append(W[-1]); P, W = Q, S
    if max(W) <= 0.02: sides = min(sides, 5)
    n = len(P); up = np.asarray(up, float); v, f = [], []
    for i in range(n):
        d = P[min(i + 1, n - 1)] - P[max(i - 1, 0)]; d /= np.linalg.norm(d) or 1
        N = up - d * np.dot(up, d)
        if np.linalg.norm(N) < 1e-3: N = V(0, 0, 1) - d * d[2]
        N /= np.linalg.norm(N); B = np.cross(d, N)
        th = min(thick, max(W[i], 0.001) * 0.9)
        for k in range(sides):
            a = k / sides * 2 * PI
            cn, sn = cos(a), sin(a)
            v.append(P[i] + N * math.copysign(abs(cn) ** 0.8, cn) * th + B * math.copysign(abs(sn) ** 0.9, sn) * W[i])
    for i in range(n - 1):
        for k in range(sides):
            l = (k + 1) % sides; f.append((i * sides + k, i * sides + l, (i + 1) * sides + l, (i + 1) * sides + k))
    f.append(tuple(range(sides))[::-1]); f.append(tuple((n - 1) * sides + k for k in range(sides)))
    return m.raw(v, f, c, 65, at, r)


def leaf(m, base, tip, w, c, lift=0.02, up=(0, 1, 0), rib=True, thick=0.006, ribc=None):
    base, tip, up = V(*base), V(*tip), V(*up)
    up = up / np.linalg.norm(up)
    mid = base + (tip - base) * 0.45 + up * lift
    q = base + (tip - base) * 0.8 + up * lift * 0.6
    blade(m, [base, mid, q, tip], [w * 0.15, w, w * 0.62, 0.002], thick, c, up, sides=6, steps=2)
    if rib:
        d = up * (thick + 0.0015)
        m.tube([base + d, mid + d, q + d * 0.8, base + (tip - base) * 0.93 + up * lift * 0.2 + d * 0.5], [w * 0.09, w * 0.07, w * 0.05, 0.001], ribc if ribc is not None else light(c, 0.28), sides=3, steps=2)
    return m


def dot(m, p, r, c, s=(1, 1, 1), rr=(0, 0, 0)):
    """A tiny eight-sided bead (8 triangles) for freckles, sugar, studs."""
    v = [(r, 0, 0), (-r, 0, 0), (0, r, 0), (0, -r, 0), (0, 0, r), (0, 0, -r)]
    f = [(0, 2, 4), (4, 2, 1), (1, 2, 5), (5, 2, 0), (0, 4, 3), (4, 1, 3), (1, 5, 3), (5, 0, 3)]
    R = rot(*rr)
    return m.raw(np.array(v, float) * np.asarray(s, float) @ R.T, f, c, 80, p)


_PHI = (1 + 5 ** 0.5) / 2
_ICO_V = np.array([(-1, _PHI, 0), (1, _PHI, 0), (-1, -_PHI, 0), (1, -_PHI, 0), (0, -1, _PHI), (0, 1, _PHI), (0, -1, -_PHI), (0, 1, -_PHI), (_PHI, 0, -1), (_PHI, 0, 1), (-_PHI, 0, -1), (-_PHI, 0, 1)], float) / math.sqrt(1 + _PHI * _PHI)
_ICO_F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]


def lump(m, p, r, c, s=(1, 1, 1), rr=(0, 0, 0), smooth=50):
    """A cheap rounded pebble (20 triangles)."""
    return m.raw(_ICO_V * r * np.asarray(s, float) @ rot(*rr).T, _ICO_F, c, smooth, p)


def eye(m, p, r, d=(0, 0, 1), white=False):
    """Glossy toy eye looking along d."""
    p, d = V(*p), V(*d); d = d / np.linalg.norm(d)
    side = np.cross(V(0, 1, 0), d)
    side = side / (np.linalg.norm(side) or 1)
    upv = np.cross(d, side)
    if white:
        m.ball(r * 1.55, C['white'], p - d * r * 0.62, seg=10)
    m.ball(r, C['black'], p, seg=10)
    m.ball(r * 0.34, C['white'], p + d * r * 0.86 + upv * r * 0.4 + side * r * 0.3, seg=6)
    return m


def bow(m, at, c, s=1.0, r=(0, 0, 0), tails=True, flat=False, knot=None):
    """Ribbon bow facing +z. flat=True lays it down on top of a parcel."""
    b = M()
    for sx in (1, -1):
        blade(b, [(0, 0, 0), (sx * 0.055, 0.042, 0.006), (sx * 0.115, 0.038, 0.008), (sx * 0.12, -0.012, 0.008), (sx * 0.065, -0.032, 0.006), (0, -0.004, 0)],
              [0.016, 0.028, 0.034, 0.034, 0.028, 0.016], 0.008, c, up=(0, 0, 1), sides=8, steps=3)
        b.tube([(sx * 0.02, 0.008, 0.012), (sx * 0.072, 0.014, 0.014)], [0.008, 0.002], dark(c, 0.82), sides=5)
        if tails:
            blade(b, [(sx * 0.008, -0.01, 0), (sx * 0.045, -0.072, 0.004), (sx * 0.06, -0.125, 0)], [0.016, 0.024, 0.027], 0.007, c, up=(0, 0, 1), steps=3)
    b.ball(0.028, knot or light(c, 0.12), (0, 0, 0.008), (1, 1.05, 0.8), seg=10)
    if flat:
        m.put(b, at, r=(-PI / 2, r[1], 0), s=s)
    else:
        m.put(b, at, r=r, s=s)
    return m


def arc_pts(cx, cy, cz, rx, ry, a0, a1, n=8, plane='xy'):
    out = []
    for i in range(n + 1):
        a = lerp(a0, a1, i / n)
        if plane == 'xy': out.append((cx + cos(a) * rx, cy + sin(a) * ry, cz))
        elif plane == 'xz': out.append((cx + cos(a) * rx, cy, cz + sin(a) * ry))
        else: out.append((cx, cy + sin(a) * ry, cz + cos(a) * rx))
    return out


def ellipsoid_point(u, v, rx, ry, rz, axis='y'):
    a, b = u * 2 * PI, (v - 0.5) * PI
    ring, h = cos(b), sin(b)
    if axis == 'y': return (sin(a) * ring * rx, h * ry, cos(a) * ring * rz)
    return (h * rx, -sin(a) * ring * ry, cos(a) * ring * rz)


def stitches(m, pts, c, rad=0.004, gap=0.55):
    """Dashed line along a list of points."""
    P = [V(*q) for q in pts]
    for a, b in zip(P[:-1], P[1:]):
        m.tube([a + (b - a) * (1 - gap) / 2, b - (b - a) * (1 - gap) / 2], rad, c, sides=4, caps=False)
    return m


# ------------------------------------------------------------------ FOOD
def _fruit_profile(R, squash=1.0, dimple=0.18, under=0.1, n=12, top_w=0.0):
    p = []
    for j in range(n + 1):
        t = -PI / 2 + PI * j / n
        # Sample more finely near the poles, where the dimples are.
        cr, y = cos(t), sin(t)
        rad = R * cr * (1 + top_w * y)
        yy = R * y * squash
        yy -= R * dimple * math.exp(-(cr / 0.36) ** 2) * (1 if y > 0 else 0)
        yy += R * under * math.exp(-(cr / 0.36) ** 2) * (1 if y < 0 else 0)
        p.append((rad, yy))
    return p


@model
def orange():
    m = M(); R = 0.11
    m.lathe(_fruit_profile(R, 0.95, 0.12, 0.06), C['orange'], seg=20, smooth=70)
    rnd = random.Random(4)
    for i in range(26):  # pores
        y = 1 - (i + 0.5) / 26 * 1.7; a = i * 2.39996; q = math.sqrt(1 - y * y)
        n = V(sin(a) * q, y * 0.95, cos(a) * q)
        dot(m, n * (R - 0.0022), 0.006, dark(C['orange'], 0.86))
    top = R * 0.95 - R * 0.12
    m.star(0.028, 0.008, C['greenDeep'], (0, top + 0.002, 0), (-PI / 2, 0, 0), n=5, inner=0.55)
    m.tube([(0, top, 0), (0.004, top + 0.03, -0.002)], [0.009, 0.007], C['woodDark'], sides=8)
    leaf(m, (0.006, top + 0.02, 0), (0.135, top + 0.035, 0.035), 0.04, C['greenDark'], lift=0.028)
    return m


@model
def lemon():
    m = M()
    prof = [(0, -0.132), (0.014, -0.128), (0.02, -0.116), (0.038, -0.102), (0.066, -0.079), (0.087, -0.046), (0.095, -0.006), (0.092, 0.038), (0.076, 0.074),
            (0.048, 0.1), (0.022, 0.113), (0.017, 0.122), (0.012, 0.131), (0, 0.134)]
    m.lathe(prof, C['lemon'], r=(0, 0, -PI / 2), seg=18, smooth=60)
    rnd = random.Random(2)
    for i in range(16):
        x = -0.085 + i * 0.011; a = i * 2.39996
        rad = 0.093 * math.sqrt(max(0, 1 - (x / 0.115) ** 2))
        dot(m, (x, sin(a) * (rad - 0.0015), cos(a) * (rad - 0.0015)), 0.0055, dark(C['yellow'], 0.98))
    m.tube([(-0.128, 0.0, 0), (-0.15, 0.012, 0)], [0.012, 0.008], C['olive'], sides=8)
    leaf(m, (-0.14, 0.012, 0), (-0.035, 0.125, 0.03), 0.036, C['greenDark'], lift=0.022, up=(-0.5, 0.8, 0.3))
    return m


@model
def apple():
    m = M(); R = 0.11
    prof = [(0, -0.082), (0.022, -0.09), (0.046, -0.099), (0.072, -0.085), (0.096, -0.05), (0.11, -0.006), (0.111, 0.034), (0.099, 0.069), (0.074, 0.09),
            (0.046, 0.095), (0.022, 0.082), (0, 0.072)]

    def col(p, n):
        d = V(*p); d /= np.linalg.norm(d) or 1
        t = smoothstep(0.55, 0.98, float(np.dot(d, V(0.55, 0.2, 0.8) / 1.0)))
        return mix('red', 'yellow', t * 0.62)
    surf(m, lambda u, v: _lp(prof, u, v), 20, len(prof) - 1, 'red', smooth=70)
    m.paint(lambda p, n, c: col(p, n))
    m.tube([(0, 0.07, 0), (0.002, 0.11, 0), (0.022, 0.142, 0)], [0.007, 0.006, 0.0085], C['woodDark'], sides=8)
    leaf(m, (0.006, 0.11, 0), (-0.105, 0.135, 0.03), 0.036, C['green'], lift=0.028)
    return m


def _lp(prof, u, v):
    """Point on a lathed profile (v runs along the profile points)."""
    x = v * (len(prof) - 1); i = min(int(x), len(prof) - 2); t = x - i
    rad = lerp(prof[i][0], prof[i + 1][0], t); y = lerp(prof[i][1], prof[i + 1][1], t)
    a = u * 2 * PI
    return (sin(a) * rad, y, cos(a) * rad)


@model
def tomato():
    m = M()
    def pt(u, v):
        a = u * 2 * PI; b = (v - 0.5) * PI
        cr, y = cos(b), sin(b)
        rib = 1 + 0.045 * (abs(sin(a * 3)) ** 0.6 - 0.6) * cr
        yy = y * 0.085 - 0.02 * math.exp(-(cr / 0.35) ** 2) * (1 if y > 0 else -0.5)
        return (sin(a) * cr * 0.114 * rib, yy, cos(a) * cr * 0.114 * rib)
    surf(m, pt, 30, 12, C['red'], smooth=70)
    top = 0.064
    for i in range(6):  # curly calyx
        a = i / 6 * 2 * PI + 0.2; dx, dz = sin(a), cos(a)
        L = 0.07 + 0.012 * (i % 2)
        blade(m, [(dx * 0.008, top + 0.006, dz * 0.008), (dx * L * 0.55, top + 0.017, dz * L * 0.55), (dx * L, top + 0.012 + 0.012 * (i % 2), dz * L)],
              [0.015, 0.013, 0.001], 0.005, C['greenDeep'] if i % 2 else C['greenDark'], steps=3, sides=6)
    m.tube([(0, top, 0), (0, top + 0.035, 0), (0.014, top + 0.055, 0)], [0.011, 0.008, 0.009], C['greenDark'], sides=8)
    return m


def _melon_stripes(n=9):
    """Longitudes of the watermelon stripe edges."""
    out = []
    for k in range(n):
        out += [k / n, (k + 0.36) / n]
    return out


def _melon_wob(u, v):
    k = int(round(u * 18))
    return u + 0.016 * sin(v * 31 + k * 2.1) * sin(PI * v) + (0.008 if (int(v * 16) + k) % 2 else -0.008) * sin(PI * v)


@model
def watermelon():
    m = M()
    us = _melon_stripes()

    def pt(u, v):
        a = _melon_wob(u, v) * 2 * PI; b = (v - 0.5) * PI
        cr, h = cos(b), sin(b)
        return (h * 0.31, -sin(a) * cr * 0.255, cos(a) * cr * 0.255)
    vs = [0, 0.03, 0.08, 0.15, 0.22, 0.29, 0.36, 0.43, 0.5, 0.57, 0.64, 0.71, 0.78, 0.85, 0.92, 0.97, 1]
    surf(m, pt, us, vs, lambda i, j: C['greenDeep'] if i % 2 == 0 else C['green'], smooth=75)
    m.tube([(0.305, 0, 0), (0.335, 0.012, 0), (0.352, 0.045, 0.006)], [0.016, 0.011, 0.012], C['olive'], sides=8)
    m.tube([(0.34, 0.025, 0), (0.368, 0.02, 0.012), (0.375, 0.036, -0.008), (0.362, 0.05, 0.004)], [0.006, 0.005, 0.004, 0.003], C['greenDark'], sides=5)
    m.ball(0.02, C['olive'], (-0.308, 0, 0), (0.4, 1, 1), seg=8)
    return m


@model
def melonHalf():
    m = M(); R = 0.262
    us = _melon_stripes()

    def pt(u, v):
        a = _melon_wob(u, v * 0.5) * 2 * PI; b = -PI / 2 + v * PI / 2
        return (sin(a) * cos(b) * R, sin(b) * R * 0.98 + 0.1, cos(a) * cos(b) * R)
    surf(m, pt, us, [0, 0.07, 0.18, 0.31, 0.45, 0.59, 0.73, 0.87, 1], lambda i, j: C['greenDeep'] if i % 2 == 0 else C['green'], smooth=75)
    Y = 0.1
    m.lathe([(R, Y), (R - 0.004, Y + 0.008), (R - 0.02, Y + 0.012)], C['green'], seg=32)
    m.lathe([(R - 0.02, Y + 0.012), (R - 0.048, Y + 0.014)], mix('cream', 'lime', 0.25), seg=32)
    m.lathe([(R - 0.048, Y + 0.014), (R - 0.06, Y + 0.02)], mix('red', 'white', 0.55), seg=32)
    flesh = mix('red', 'pink', 0.3)
    m.lathe([(R - 0.06, Y + 0.02), (R - 0.09, Y + 0.03), (0.09, Y + 0.043), (0, Y + 0.048)], flesh, seg=32)
    rnd = random.Random(7)
    for i in range(14):
        a = i / 14 * 2 * PI + 0.1
        rad = 0.14 if i % 2 else 0.112
        x, z = sin(a) * rad, cos(a) * rad
        y = Y + 0.036 + (0.006 if i % 2 == 0 else 0.001)
        m.ball(0.015, C['black'], (x, y, z), (0.62, 0.45, 1.15), (0, a, 0), seg=8)
    for a, rad in ((0.6, 0.045), (2.9, 0.05), (4.7, 0.038)):
        m.ball(0.013, C['black'], (sin(a) * rad, Y + 0.046, cos(a) * rad), (0.6, 0.45, 1.1), (0, a, 0), seg=8)
    return m


@model
def pumpkin():
    m = M()
    lobes = 8

    def pt(u, v):
        a = u * 2 * PI; b = (v - 0.5) * PI
        cr, y = cos(b), sin(b)
        groove = abs(sin(a * lobes / 2))
        rib = 1 + 0.15 * (groove ** 0.45 - 0.75) * cr ** 0.5
        yy = y * 0.175 * (0.94 + 0.08 * groove) - 0.045 * math.exp(-(cr / 0.4) ** 2) * (1 if y > 0 else -0.6)
        return (sin(a) * cr ** 0.85 * 0.235 * rib, yy, cos(a) * cr ** 0.85 * 0.235 * rib)
    us = [(k + t) / lobes for k in range(lobes) for t in (0, 0.14, 0.33, 0.5, 0.67, 0.86)]
    surf(m, pt, us, 12, lambda i, j: C['orange'] if i % 6 not in (0, 5) else mix('orange', 'terra', 0.55), smooth=70)
    m.lathe([(0.052, 0.11), (0.034, 0.135), (0.028, 0.165)], C['olive'], seg=8, smooth=20)
    m.tube([(0, 0.15, 0), (0.006, 0.2, 0), (0.04, 0.232, 0.004)], [0.029, 0.022, 0.022], C['olive'], sides=7, smooth=30)
    m.ball(0.018, C['woodPale'], (0.052, 0.239, 0.005), (0.5, 1, 1), (0, 0, 0.6), seg=8)
    leaf(m, (-0.02, 0.135, 0.02), (-0.19, 0.155, 0.1), 0.065, C['greenDark'], lift=0.04)
    m.tube([(0.02, 0.14, 0.03), (0.08, 0.165, 0.07), (0.13, 0.155, 0.09), (0.14, 0.175, 0.12), (0.11, 0.185, 0.115), (0.112, 0.17, 0.095)], [0.008, 0.007, 0.006, 0.005, 0.004, 0.003], C['greenDark'], sides=5)
    return m


@model
def carrot():
    m = M()
    prof = [(0, -0.225), (0.008, -0.215), (0.018, -0.18), (0.032, -0.11), (0.046, -0.04), (0.058, 0.03), (0.066, 0.08), (0.065, 0.11), (0.052, 0.132), (0.025, 0.14), (0, 0.136)]
    m.lathe(prof, C['orange'], seg=14, smooth=60)
    for i, (y, rr) in enumerate(((-0.14, 0.027), (-0.075, 0.04), (-0.01, 0.052), (0.05, 0.061), (0.098, 0.065))):
        m.torus(rr - 0.001, 0.0045, dark(C['orange'], 0.82), (0, y, 0), (0.08, i * 2.1, 0.06), arc=2.6, seg=10, sides=5)
    m.torus(0.02, 0.008, C['greenDark'], (0, 0.14, 0), seg=10, sides=6)
    for i, (dx, dz, h, c) in enumerate(((-0.07, 0.01, 0.31, 'greenDark'), (0.008, -0.02, 0.36, 'green'), (0.075, 0.015, 0.29, 'greenDark'), (-0.02, 0.05, 0.26, 'green'))):
        a, b = V(0, 0.135, 0), V(dx, h, dz)
        mid = a + (b - a) * 0.5 + V(-dx * 0.15, 0.015, 0)
        m.tube([a, mid, b], [0.009, 0.007, 0.004], C[c], sides=4, steps=3)
        for t, L in ((0.45, 0.05), (0.66, 0.045), (0.86, 0.036)):
            p = a + (b - a) * t + V(-dx * 0.1 * (1 - abs(t - 0.5) * 2), 0.01, 0)
            for sx in (1, -1):
                q = p + V(sx * L * 0.75, L * 0.65, sx * 0.008 * (i % 3 - 1))
                blade(m, [p, p + (q - p) * 0.55, q], [0.004, 0.015, 0.002], 0.004, C[c], up=(0, 0, 1), sides=4, curve=False)
        blade(m, [b - V(0, 0.01, 0), b + (b - a) * 0.08, b + (b - a) * 0.17], [0.005, 0.017, 0.002], 0.004, C[c], up=(0, 0, 1), sides=4, curve=False)
    return m


@model
def bread():
    m = M()
    crust = mix('wood', 'yellow', 0.35)
    prof = [(0, -0.315), (0.028, -0.305), (0.052, -0.28), (0.068, -0.225), (0.075, -0.13), (0.079, 0), (0.077, 0.13), (0.07, 0.225), (0.053, 0.283), (0.028, 0.307), (0, 0.316)]

    def col(p, n):
        return mix(light(crust, 0.45), crust, smoothstep(-0.055, -0.01, p[1]))
    surf(m, lambda u, v: _lp(prof, u, v), 14, len(prof) - 1, crust, r=(0, 0, -PI / 2), s=(1, 1, 1.04), smooth=75)
    m.p = [q * V(1, 0.93, 1) for q in m.p]
    m.paint(lambda p, n, c: mix(c, dark(c, 0.9), smoothstep(0.02, 0.07, p[1])) if p[1] > 0.02 else (col(p, n)))
    for i in range(4):
        x = -0.165 + i * 0.11
        yy = 0.93 * 0.077 * math.sqrt(max(0.3, 1 - (x / 0.33) ** 4))
        d = V(0.052, 0, 0.045)
        a, b, c = V(x, yy, 0) - d, V(x, yy + 0.008, 0), V(x, yy, 0) + d
        a[1] -= 0.012; c[1] -= 0.012
        blade(m, [a, b, c], [0.004, 0.022, 0.004], 0.008, C['cream'], sides=8, steps=4)
        for off in (V(-0.02, 0, 0.018), V(0.02, 0, -0.018)):
            m.tube([a + off * 0.3 + V(0, 0.003, 0), b + off + V(0, -0.002, 0), c + off * 0.3 + V(0, 0.003, 0)], [0.003, 0.0085, 0.003], mix('wood', 'terraDark', 0.4), sides=5, steps=4)
    return m


@model
def fish():
    m = M()
    # lofted along x: y of the loft is the length, head towards -x
    rings = [(-0.215, 0.006, 0.006, 0.004), (-0.19, 0.045, 0.024, 0.0), (-0.14, 0.084, 0.043, 0), (-0.07, 0.102, 0.052, 0), (0.01, 0.096, 0.047, 0), (0.08, 0.066, 0.031, 0), (0.135, 0.032, 0.017, 0), (0.165, 0.025, 0.012, 0)]
    b = M(); b.loft([(y, hx, hz, ox) for (y, hx, hz, ox) in rings], C['blueLight'], seg=14, steps=2)
    m.put(b, r=(0, 0, -PI / 2))

    def col(p, n, c):
        if p[1] > 0.038 + 0.012 * sin(p[0] * 75): return C['blue']
        if p[1] < -0.035: return C['white']
        return mix('blueLight', 'white', 0.15)
    m.paint(col)
    tail = [(0.14, 0.004), (0.19, 0.045), (0.245, 0.095), (0.248, 0.07), (0.214, 0.004), (0.248, -0.064), (0.242, -0.09), (0.19, -0.042), (0.14, -0.012)]
    m.prism(tail, 0.024, C['blue'], bevel=0.008)
    for yy in (0.035, -0.03):
        m.tube([(0.165, yy * 0.2, 0.014), (0.23, yy * 2.1, 0.013)], [0.004, 0.003], C['blueDark'], sides=4)
    m.prism([(-0.09, 0.08), (-0.03, 0.145), (0.035, 0.15), (0.06, 0.07)], 0.018, C['blue'], bevel=0.006)
    m.prism([(-0.02, -0.075), (0.045, -0.135), (0.075, -0.06)], 0.018, C['blue'], bevel=0.006)
    for s in (1, -1):
        blade(m, [(-0.075, -0.02, s * 0.052), (-0.035, -0.035, s * 0.064), (0.01, -0.062, s * 0.07)], [0.008, 0.026, 0.004], 0.006, C['blue'], up=(0, 0, s), steps=3)
        m.tube([(-0.092, 0.07, s * 0.045), (-0.074, 0.02, s * 0.056), (-0.086, -0.045, s * 0.05)], [0.003, 0.0055, 0.003], C['blueDark'], sides=5)
        eye(m, (-0.143, 0.022, s * 0.042), 0.017, (-0.25, 0.05, s), white=True)
        m.tube([(-0.212, -0.012, s * 0.009), (-0.19, -0.024, s * 0.028), (-0.166, -0.018, s * 0.04)], 0.0045, C['redDark'], sides=5)
        for k, (x, y) in enumerate(((-0.02, 0.012), (0.035, 0.022), (0.02, -0.02), (0.07, -0.004))):
            zz = 0.0485 if x < 0.02 else (0.044 if x < 0.05 else 0.034)
            m.tube(arc_pts(x, y, s * zz, 0.013, 0.016, -PI / 2, PI / 2, 4), 0.0034, C['blue'], sides=3, curve=False, caps=False)
    return m


@model
def icecream():
    m = M()
    cone = mix('wood', 'yellow', 0.38)
    m.lathe([(0, -0.24), (0.01, -0.236), (0.087, 0.012), (0.095, 0.016), (0.095, 0.035), (0.08, 0.037)], cone, seg=20, smooth=35)
    for d in (1, -1):
        for k in range(7):
            pts = []
            for i in range(9):
                t = i / 8; y = lerp(-0.225, 0.01, t); rad = lerp(0.012, 0.0875, t); a = k / 7 * 2 * PI + d * t * 2.6
                pts.append((sin(a) * rad, y, cos(a) * rad))
            m.tube(pts, [0.0025 + 0.0025 * i / 8 for i in range(9)], dark(cone, 0.8), sides=3, curve=False, caps=False)

    def scoop(y, R, c, ph):
        def pt(u, v):
            a = u * 2 * PI
            prof = [(0, -0.3), (0.82, -0.26), (1.07, -0.08), (1.02, 0.14), (0.93, 0.42), (0.74, 0.68), (0.46, 0.86), (0, 0.95)]
            x, z0, w = 0, 0, 0
            rad, yy = prof[min(int(round(v * 7)), 7)]
            k = int(round(v * 7))
            if k in (1, 2): rad *= 1 + 0.075 * sin(a * 7 + ph) + 0.03 * sin(a * 11)
            if k == 2: yy += 0.07 * sin(a * 5 + ph)
            if k >= 3 and rad: rad *= 1 + 0.03 * sin(a * 3 + ph + k)
            return (sin(a) * rad * R, y + yy * R, cos(a) * rad * R)
        surf(m, pt, 22, 7, c, smooth=75)
    scoop(0.062, 0.093, C['pinkLight'], 0.3)
    scoop(0.163, 0.074, C['cream'], 2.0)
    # drip
    m.tube([(0.02, 0.04, 0.092), (0.022, 0.01, 0.096), (0.02, -0.022, 0.085)], [0.016, 0.009, 0.013], C['pinkLight'], sides=8)
    m.ball(0.031, C['red'], (0.012, 0.252, 0.004), seg=12)
    m.tube([(0.012, 0.275, 0.004), (0.02, 0.305, 0.004), (0.04, 0.32, 0.004)], 0.0045, C['greenDeep'], sides=5)
    rnd = random.Random(11)
    cols = ['blue', 'yellow', 'green', 'red', 'purple']
    for i in range(12):
        a = i * 2.39996; y = 0.33 + 0.46 * ((i * 0.37) % 1)
        ring = math.sqrt(1 - min(0.95, y) ** 2) * 1.02
        p = V(sin(a) * ring * 0.074, 0.163 + y * 0.074, cos(a) * ring * 0.074)
        t = V(cos(a + i), 0.4, -sin(a + i)) * 0.009
        m.tube([p - t, p + t], 0.0045, C[cols[i % 5]], sides=3, caps=False)
    return m


@model
def turron():
    m = M()
    nougat = mix('woodPale', 'cream', 0.35)
    m.box(0.38, 0.095, 0.19, nougat, bevel=0.016)
    rnd = random.Random(3)
    almond = mix('cream', 'white', 0.4)

    def nut(p, r, s):
        m.ball(0.026, C['woodDark'], p, s, r, seg=6)
        k = 1.25
        dot(m, p, 0.02, almond, (s[0] * (k if s[0] == 0.3 else 0.9), s[1] * (k if s[1] == 0.3 else 0.9), s[2] * (k if s[2] == 0.3 else 0.9)), r)
    # almonds on the top and the cut ends
    for sx in (1, -1):
        for (x, z, a) in ((0.15, -0.05, 0.5), (0.122, 0.035, -0.8), (0.162, 0.052, 1.9), (0.103, -0.035, 1.1)):
            nut((sx * x, 0.0455, z * sx), (0, a * sx, 0), (1.15, 0.3, 0.72))
        for (y, z, a) in ((0.012, -0.05, 0.6), (-0.015, 0.012, -0.5), (0.01, 0.058, 0.9)):
            nut((sx * 0.188, y, z), (a, 0, 0), (0.3, 0.72, 1.15))
        for (x, y) in ((0.115, 0.01), (0.158, -0.018)):
            nut((sx * x, y, sx * 0.093), (0, 0, x * 9), (1.1, 0.7, 0.3))
    wrap = C['red']
    m.box(0.19, 0.103, 0.198, wrap, bevel=0.014)
    for x in (-0.08, 0.08):
        m.box(0.016, 0.107, 0.202, C['gold'], (x, 0, 0), bevel=0.004)
    m.prism([(-0.052, -0.04), (0.052, -0.04), (0.062, 0), (0.052, 0.04), (-0.052, 0.04), (-0.062, 0)], 0.006, C['cream'], (0, 0.053, 0), (-PI / 2, 0, 0), bevel=0.002)
    m.star(0.028, 0.005, C['gold'], (0, 0.0575, 0), (-PI / 2, 0, 0), n=5, inner=0.45)
    m.prism([(-0.05, -0.028), (0.05, -0.028), (0.05, 0.028), (-0.05, 0.028)], 0.006, C['cream'], (0, 0, 0.1005), bevel=0.002)
    m.star(0.02, 0.005, C['greenDeep'], (0, 0, 0.105), n=8, inner=0.55)
    return m


@model
def cake():
    m = M()
    R = 0.175
    crust = mix('wood', 'orange', 0.3)

    def tor(a0, a1, rx, ry, cy, nu, nv, col, wave=0.0, wk=14):
        def pt(u, v):
            a = u * 2 * PI; b = lerp(a0, a1, v)
            w = 1 + wave * sin(a * wk) + 0.015 * sin(a * 5 + 1)
            return (sin(a) * (R + cos(b) * rx * w), cy + sin(b) * ry, cos(a) * (R + cos(b) * rx * w))
        surf(m, pt, nu, nv, col, smooth=65, wrap_v=False)
    # bottom half, cream filling, top half
    tor(-PI, 0, 0.08, 0.037, -0.028, 28, 4, crust)
    tor(0, PI, 0.08, 0.008, -0.028, 28, 3, crust)
    tor(-PI * 0.55, PI * 0.55, 0.096, 0.028, -0.004, 54, 4, C['white'], 0.085, 18)
    tor(PI * 0.55, PI * 1.45, 0.068, 0.028, -0.004, 28, 2, C['white'])
    tor(-PI * 0.08, PI * 1.08, 0.08, 0.063, 0.024, 32, 7, mix(crust, 'yellow', 0.12))
    tor(-PI, 0, 0.08, 0.008, 0.024, 32, 3, light(crust, 0.4))
    top = 0.082
    cols = ['red', 'greenDark', 'orange', 'red', 'greenDark', 'orange', 'red', 'greenDark']
    for i, c in enumerate(cols):
        a = i / len(cols) * 2 * PI + 0.2
        p = (sin(a) * R, top + 0.004, cos(a) * R)
        if c == 'orange':
            m.torus(0.022, 0.012, C['orange'], p, (0, 0, 0), seg=12, sides=6, s=(1, 0.8, 1))
        elif c == 'red':
            m.dome(0.027, C['red'], (p[0], p[1] - 0.008, p[2]), (1, 0.85, 1), seg=10, cut=0.6)
        else:
            m.box(0.09, 0.02, 0.03, C['greenDark'], p, (0, a + 0.3, 0), bevel=0.008)
    for i in range(16):
        a = (i + 0.5) / 16 * 2 * PI + 0.2 + 0.07 * sin(i * 3)
        rr = R + (0.035 if i % 2 else -0.036)
        y = 0.024 + 0.063 * math.sqrt(1 - (0.036 / 0.08) ** 2)
        m.box(0.017, 0.012, 0.017, C['white'], (sin(a) * rr, y + 0.002, cos(a) * rr), (0.3 * sin(i), i * 1.3, 0.3 * cos(i)), bevel=0.004, seg=1)
    for i in range(5):
        a = i / 5 * 2 * PI + 0.65
        m.tube([(sin(a - 0.06) * (R - 0.04), 0.075, cos(a - 0.06) * (R - 0.04)), (sin(a) * R, 0.09, cos(a) * R), (sin(a + 0.06) * (R + 0.04), 0.075, cos(a + 0.06) * (R + 0.04))], 0.007, C['cream'], sides=5)
    return m


# ------------------------------------------------------------------ cache and save
def banana_one(m, pts, c=None):
    c = c or C['yellow']
    m.tube(pts, [0.016, 0.034, 0.047, 0.047, 0.032, 0.012], c, sides=6, steps=3, smooth=45)


@model
def banana():
    m = M()
    for k, (z, lift, tilt) in enumerate(((-0.078, 0.022, -0.03), (0.0, 0.052, 0.0), (0.078, 0.022, 0.03))):
        pts = [V(-0.17, 0.085, z * 0.22), V(-0.135, 0.05 + lift * 0.4, z * 0.55), V(-0.055, -0.005 + lift, z), V(0.045, -0.012 + lift, z * 1.12 + tilt * 0.2), V(0.13, 0.035 + lift, z * 1.15 + tilt * 0.5), V(0.19, 0.105 + lift, z * 1.1 + tilt)]
        banana_one(m, pts, C['yellow'] if k != 1 else C['lemon'])
        m.tube([pts[-1] - V(0.004, 0.004, 0), pts[-1] + V(0.016, 0.022, 0)], [0.011, 0.008], C['woodDark'], sides=5)
    m.tube([(-0.165, 0.082, 0), (-0.205, 0.112, 0), (-0.228, 0.15, 0)], [0.036, 0.025, 0.02], C['olive'], sides=7, smooth=35)
    m.ball(0.02, C['woodDark'], (-0.233, 0.162, 0), (1, 0.5, 1), (0, 0, 0.6), seg=8)
    return m


@model
def bananaPeel():
    m = M()
    inner = mix('cream', 'lemon', 0.25)
    for k, (a, L) in enumerate(((0.35, 0.2), (1.95, 0.185), (3.45, 0.205), (5.05, 0.18))):
        d = V(cos(a), 0, sin(a)); side = V(-sin(a), 0, cos(a))
        bend = side * (0.018 if k % 2 else -0.018)
        pts = [d * 0.012 + V(0, 0.082, 0), d * 0.055 + V(0, 0.052, 0), d * 0.11 + V(0, 0.015, 0) + bend, d * (L - 0.025) + V(0, 0.008, 0) + bend, d * L + V(0, 0.026, 0) + bend * 0.6]
        w = [0.03, 0.047, 0.05, 0.028, 0.006]
        blade(m, pts, w, 0.009, C['yellow'], sides=8, steps=3)
        blade(m, [p + V(0, 0.0095, 0) for p in pts[:4]] + [pts[4] + V(0, 0.008, 0)], [x * 0.7 for x in w[:4]] + [0.002], 0.003, inner, sides=6, steps=3)
        m.tube([pts[3] + V(0, 0.01, 0), pts[4] + V(0, 0.006, 0)], [0.006, 0.006], C['woodDark'], sides=5)
    m.lathe([(0.045, 0.04), (0.043, 0.075), (0.03, 0.1), (0.014, 0.108)], C['yellow'], seg=8, smooth=50)
    m.tube([(0, 0.098, 0), (0.008, 0.125, 0)], [0.016, 0.012], C['olive'], sides=6)
    m.ball(0.013, C['woodDark'], (0.009, 0.134, 0), (1, 0.55, 1), seg=8)
    return m


@model
def churros():
    m = M()
    paper = C['white']

    def cone_r(y): return lerp(0.012, 0.118, clamp01((y + 0.2) / 0.3))
    ys = [-0.2, -0.155, -0.11, -0.065, -0.02, 0.025, 0.055, 0.1]
    prof = [(0, ys[0])] + [(cone_r(y), y) for y in ys]
    cols = [paper] + [C['red'] if i in (2, 4) else paper for i in range(len(ys) - 1)]
    m.lathe(prof, cols, seg=14, smooth=40)
    m.lathe([(0.118, 0.1), (0.111, 0.103), (0.104, 0.098), (0.06, -0.02), (0, -0.03)], dark(paper, 0.9), seg=14)
    m.prism([(-0.02, 0), (0.02, 0), (0.0, -0.06)], 0.008, C['red'], (0.02, 0.07, 0.1), (0.3, 0.19, 0), bevel=0.002)
    gold = mix('wood', 'orange', 0.45)

    def churro(a, b, bend, dip=False):
        a, b = V(*a), V(*b)
        d = b - a; L = np.linalg.norm(d); d /= L
        s1 = np.cross(d, V(0, 0, 1)); s1 /= np.linalg.norm(s1); s2 = np.cross(d, s1)

        def pt(u, v):
            t = u * 2 * PI
            rad = 0.026 * (1 + 0.24 * (abs(sin(t * 3)) ** 0.5 - 0.6))
            if v <= 0.001: rad = 0.0005
            elif v >= 0.999: rad = 0.0005
            elif v > 0.95 or v < 0.05: rad *= 0.75
            c = a + d * L * clamp01((v - 0.02) / 0.96) + s1 * bend * sin(PI * v)
            return c + (s1 * cos(t) - s2 * sin(t)) * rad
        vs = [0, 0.02, 0.2, 0.4, 0.56, 0.68, 0.82, 0.98, 1]
        n0 = len(m.p)
        surf(m, pt, 18, vs, lambda i, j: C['woodDark'] if dip and j >= 5 else gold, smooth=30)
        rnd = random.Random(int(abs(a[0] * 1000)) + 3)
        for i in range(7):
            v = 0.45 + 0.5 * rnd.random(); t = rnd.random() * 6.28
            c = a + d * L * v + s1 * bend * sin(PI * v)
            dot(m, c + (s1 * cos(t) - s2 * sin(t)) * 0.0255, 0.006, C['white'])
    churro((-0.015, -0.05, 0.01), (-0.135, 0.245, 0.02), 0.012)
    churro((0.015, -0.05, 0.01), (0.12, 0.265, 0.0), -0.015, True)
    churro((0.0, -0.06, -0.03), (-0.035, 0.29, -0.06), 0.008, True)
    churro((0.0, -0.06, 0.035), (0.04, 0.235, 0.085), 0.012)
    churro((0.01, -0.06, 0.0), (0.06, 0.29, -0.055), -0.008)
    return m


@model
def sausages():
    m = M()
    red = mix('brick', 'redDark', 0.45)
    ctr = [V(-0.3, 0, -0.025), V(-0.1, 0, 0.028), V(0.1, 0, -0.028), V(0.3, 0, 0.025)]
    ang = [-0.28, 0.3, -0.3, 0.28]
    ends = []
    for c, a in zip(ctr, ang):
        d = V(cos(a) * 1, 0, sin(a)); side = V(0, 1, 0)
        pts = [c - d * 0.09, c - d * 0.052 + side * 0.008, c + side * 0.013, c + d * 0.052 + side * 0.008, c + d * 0.09]
        m.tube(pts, [0.04, 0.064, 0.067, 0.064, 0.04], red, sides=9, steps=3)
        m.tube([p + V(0, 0.0615, 0.004) for p in pts[1:4]], [0.003, 0.009, 0.003], light(red, 0.3), sides=4, steps=3)
        ends.append((c - d * 0.108, c + d * 0.108, d))
    for i in range(3):
        a, b = ends[i][1], ends[i + 1][0]
        mid = (a + b) / 2
        m.tube([a - ends[i][2] * 0.012, mid, b + ends[i + 1][2] * 0.012], [0.01, 0.009, 0.01], C['cream'], sides=6)
        m.torus(0.013, 0.006, C['cream'], mid, (0, 0, PI / 2), seg=8, sides=5)
    for e, sg, d in ((ends[0][0], -1, ends[0][2]), (ends[3][1], 1, ends[3][2])):
        m.tube([e - d * sg * 0.012, e + d * sg * 0.008], [0.012, 0.011], C['cream'], sides=6)
        for dz in (0.022, -0.02):
            m.tube([e + d * sg * 0.008, e + d * sg * 0.04 + V(0, 0.012, dz), e + d * sg * 0.05 + V(0, -0.01, dz * 1.6)], 0.004, C['cream'], sides=4, steps=3)
    return m


@model
def cheese():
    m = M()
    R, H = 0.17, 0.13
    rind = mix('yellow', 'orange', 0.5); paste = mix('lemon', 'cream', 0.35)
    gap = 1.05; a0 = -0.15 + gap / 2  # wedge removed, facing the front
    arc = 2 * PI - gap
    prof = [(0, -H / 2), (R - 0.016, -H / 2), (R, -H / 2 + 0.018), (R + 0.006, 0), (R, H / 2 - 0.018), (R - 0.016, H / 2), (0, H / 2)]
    m.lathe(prof, rind, r=(0, a0, 0), seg=26, arc=arc, smooth=40)
    for sign, a in ((1, a0), (-1, a0 + arc)):
        d = V(sin(a), 0, cos(a))
        nrm = V(-cos(a), 0, sin(a)) * sign
        out = [d * rr + V(0, y, 0) for rr, y in prof]
        if sign < 0: out = out[::-1]
        # order so that the face looks into the gap
        P = out
        area = np.zeros(3)
        for i in range(len(P)):
            area += np.cross(P[i], P[(i + 1) % len(P)])
        if np.dot(area, nrm) < 0: P = P[::-1]
        fan(m, P, rind)
        inner = [d * rr + V(0, y, 0) + nrm * 0.003 for rr, y in ((0.0, -H / 2 + 0.012), (R - 0.02, -H / 2 + 0.012), (R - 0.009, -H / 2 + 0.028), (R - 0.009, H / 2 - 0.028), (R - 0.02, H / 2 - 0.012), (0.0, H / 2 - 0.012))]
        area = np.zeros(3)
        for i in range(len(inner)):
            area += np.cross(inner[i], inner[(i + 1) % len(inner)])
        if np.dot(area, nrm) < 0: inner = inner[::-1]
        fan(m, inner, paste)
        for rr, y, s in ((0.05, 0.018, 0.017), (0.11, -0.022, 0.012), (0.125, 0.025, 0.009), (0.075, -0.028, 0.008)):
            yaw = math.atan2(nrm[0], nrm[2])
            m.cyl(s, s, 0.004, dark(C['yellow'], 0.95), d * rr + V(0, y, 0) + nrm * 0.005, (PI / 2, yaw, 0) if False else (0, 0, 0), seg=10, bevel=0) if False else None
            disc = [d * (rr + cos(t) * s) + V(0, y + sin(t) * s, 0) + nrm * 0.0058 for t in [i / 10 * 2 * PI for i in range(10)]]
            area = np.zeros(3)
            for i in range(10): area += np.cross(disc[i] - disc[0], disc[(i + 1) % 10] - disc[0])
            if np.dot(area, nrm) < 0: disc = disc[::-1]
            fan(m, disc, mix('yellow', 'wood', 0.25))
    # pressed-grass pattern round the rind, and the label on top
    n = 36
    zig = []
    for i in range(n + 1):
        a = a0 + arc * (0.015 + 0.97 * i / n)
        zig.append((sin(a) * (R + 0.005), 0.034 if i % 2 else -0.034, cos(a) * (R + 0.005)))
    for i in range(n):
        m.tube([zig[i], zig[i + 1]], 0.006, C['wood'], sides=4, caps=False)
    for y in (-0.043, 0.043):
        m.tube([(sin(a0 + arc * i / 40) * (R + 0.003), y, cos(a0 + arc * i / 40) * (R + 0.003)) for i in range(41)], 0.006, C['wood'], sides=4, curve=False)
    mid = a0 + arc / 2
    lx, lz = sin(mid) * 0.065, cos(mid) * 0.065
    m.cyl(0.062, 0.062, 0.006, C['cream'], (lx, H / 2 + 0.002, lz), seg=18)
    m.cyl(0.042, 0.042, 0.006, C['redDark'], (lx, H / 2 + 0.005, lz), seg=18)
    m.star(0.028, 0.006, C['cream'], (lx, H / 2 + 0.008, lz), (-PI / 2, 0, 0), n=6)
    return m


@model
def avocado():
    m = M()
    prof = [(0, -0.13), (0.045, -0.127), (0.082, -0.108), (0.1, -0.07), (0.101, -0.035), (0.088, 0.008), (0.068, 0.047), (0.055, 0.083), (0.045, 0.11), (0.028, 0.128), (0, 0.134)]
    skin = mix('greenDeep', 'black', 0.3)
    half = 2 * PI * 0.5
    m.lathe(prof, skin, r=(0, PI / 2, 0), seg=14, arc=half, s=(1, 1, 1), smooth=60)

    def outline(k, z):
        pts = [(prof[i][0] * k, prof[i][1] * (1 - (1 - k) * 0.55), z) for i in range(len(prof))]
        pts += [(-prof[i][0] * k, prof[i][1] * (1 - (1 - k) * 0.55), z) for i in range(len(prof) - 2, 0, -1)]
        return pts
    fan(m, outline(1.0, 0), mix('greenDeep', 'green', 0.2), centre=(0, -0.03, 0))
    fan(m, outline(0.91, 0.003), C['lime'], centre=(0, -0.03, 0.003))
    fan(m, outline(0.68, 0.0055), mix('lemon', 'lime', 0.25), centre=(0, -0.035, 0.0055))
    m.ball(0.054, mix('wood', 'woodDark', 0.55), (0, -0.045, 0.006), (1, 1.08, 0.8), seg=14)
    m.ball(0.012, C['woodPale'], (0.018, -0.022, 0.046), (1, 1.4, 0.4), (0, 0, -0.5), seg=8)
    m.tube([(0, 0.128, -0.012), (0.006, 0.15, -0.016)], [0.012, 0.01], C['woodDark'], sides=6)
    rnd = random.Random(5)
    for i in range(22):
        j = rnd.uniform(1, 8.5); k = int(j); t = j - k
        rad = lerp(prof[k][0], prof[k + 1][0], t); y = lerp(prof[k][1], prof[k + 1][1], t)
        a = PI + rnd.uniform(-1.25, 1.25)
        dot(m, (sin(a) * rad * 0.985, y, cos(a) * rad * 0.985), 0.007, mix(skin, 'olive', 0.35))
    m.put(M(), (0, 0, 0))
    q = M(); q.p, q.n, q.c = m.p, m.n, m.c
    m2 = M(); m2.put(q, r=(-0.3, 0, 0))
    return m2


@model
def mango():
    m = M()

    def pt(u, v):
        a = u * 2 * PI; b = (v - 0.5) * PI
        cr, h = cos(b), sin(b)
        x = h * 0.14; y = -sin(a) * cr * 0.103; z = cos(a) * cr * 0.088
        t = x / 0.14
        y += -0.03 * t * t + 0.012 - 0.012 * math.exp(-((t - 0.55) / 0.2) ** 2) * (1 if y < 0 else 0)
        y *= 1 - 0.1 * t; z *= 1 - 0.08 * t
        return (x, y, z)
    surf(m, pt, 22, 16, C['orange'], smooth=75)

    def col(p, n, c):
        t = p[1] / 0.1 + p[0] / 0.2 + p[2] * 2
        red = smoothstep(0.05, 0.95, t)
        green = smoothstep(0.15, 1.0, -p[0] / 0.14 - p[1] * 3)
        out = mix(mix('yellow', 'orange', 0.45), 'red', red)
        return mix(out, 'lime', green * 0.85)
    m.paint(col)
    m.tube([(-0.134, 0.0, 0), (-0.158, 0.014, 0), (-0.166, 0.035, 0)], [0.012, 0.009, 0.009], C['woodDark'], sides=6)
    leaf(m, (-0.158, 0.018, 0), (-0.02, 0.135, 0.035), 0.04, C['greenDark'], lift=0.025, up=(-0.4, 0.9, 0.2))
    return m


@model
def egg():
    m = M()
    prof = [(0, -0.085), (0.028, -0.081), (0.052, -0.066), (0.067, -0.041), (0.072, -0.01), (0.068, 0.022), (0.056, 0.053), (0.038, 0.077), (0.019, 0.09), (0, 0.094)]
    shell = mix('woodPale', 'cream', 0.45)
    m.lathe(prof, shell, seg=18, smooth=75)
    rnd = random.Random(9)
    for i in range(20):
        j = rnd.uniform(1.2, 7.8); k = int(j); t = j - k
        rad = lerp(prof[k][0], prof[k + 1][0], t); y = lerp(prof[k][1], prof[k + 1][1], t)
        a = rnd.uniform(0, 6.28)
        rr = rnd.uniform(0.0035, 0.0058)
        dot(m, (sin(a) * (rad - rr * 0.55), y, cos(a) * (rad - rr * 0.55)), rr, mix('wood', 'woodPale', 0.45))
    return m


@model
def pineapple():
    m = M()
    ys = [-0.19, -0.176, -0.14, -0.1, -0.06, -0.02, 0.02, 0.06, 0.1, 0.13, 0.142]
    rs = [0.0, 0.07, 0.108, 0.125, 0.131, 0.132, 0.128, 0.117, 0.093, 0.055, 0.0]
    gold = mix('yellow', 'orange', 0.35); groove = mix('wood', 'orange', 0.2)
    m.lathe(list(zip([r * 0.93 for r in rs], ys)), groove, seg=18)
    n = 10; rows = 7
    for j in range(rows):
        y = -0.145 + j * 0.043
        rad = float(np.interp(y, ys, rs))
        for i in range(n):
            a = (i + 0.5 * (j % 2)) / n * 2 * PI
            d = V(sin(a), 0, cos(a)); t = V(cos(a), 0, -sin(a))
            hw = rad * PI / n * 0.93
            hh = 0.033
            y0, y1 = y - hh, y + hh
            r0, r1 = float(np.interp(y0, ys, rs)), float(np.interp(y1, ys, rs))
            L = d * (rad * 0.975) - t * hw + V(0, y, 0)
            R_ = d * (rad * 0.975) + t * hw + V(0, y, 0)
            B = d * (r0 * 0.96) + V(0, y0, 0); T = d * (r1 * 0.96) + V(0, y1, 0)
            C_ = d * (rad * 1.09) + V(0, y, 0)
            col = gold if (i + j) % 3 else mix(gold, 'orange', 0.35)
            m.raw([B, R_, T, L, C_], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], col, 0)
            dot(m, C_ - d * 0.002, 0.008, C['woodDark'], (1, 1, 1))
    for k, (count, L, lift, tilt, w, c) in enumerate(((8, 0.13, 0.19, 0.09, 0.028, 'greenDeep'), (7, 0.1, 0.25, 0.055, 0.025, 'greenDark'), (4, 0.07, 0.3, 0.022, 0.02, 'green'))):
        for i in range(count):
            a = (i + 0.37 * k) / count * 2 * PI
            d = V(sin(a), 0, cos(a))
            base = d * 0.022 + V(0, 0.13, 0)
            mid = d * (tilt * 0.6 + 0.02) + V(0, 0.13 + (lift - 0.13) * 0.7, 0)
            tip = d * (tilt + 0.045 - 0.01 * k) + V(0, lift + 0.012 * (i % 3), 0)
            blade(m, [base, mid, tip], [w, w * 0.8, 0.002], 0.006, C[c], up=tuple(d), sides=6, steps=3)
    return m


def loaf_half(m, top, c, L=0.27, W=0.078, H=0.06, y=0.0):
    prof = [(-L, 0.012, 0.012), (-L + 0.012, 0.042, 0.04), (-L + 0.05, 0.066, 0.056), (-L * 0.45, W, H), (L * 0.45, W, H), (L - 0.05, 0.066, 0.056), (L - 0.012, 0.042, 0.04), (L, 0.012, 0.012)]
    crumb = mix('cream', 'white', 0.3)
    n = 12

    # sweep along x
    pts, faces, cols = [], [], []
    for (x, w, h) in prof:
        for i in range(n):
            if i <= 8:
                ang = PI * i / 8; yy = sin(ang) * h; zz = -cos(ang) * w
            else:
                f = (i - 8) / (n - 8); yy = 0.0; zz = w * (1 - 2 * f)
            if not top: yy, zz = -yy, -zz
            pts.append((x, y + yy, zz))
    for j in range(len(prof) - 1):
        for i in range(n):
            k = (i + 1) % n
            faces.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i)); cols.append(crumb if i >= 8 else c)
    faces.append(tuple(range(n))[::-1]); cols.append(c)
    faces.append(tuple((len(prof) - 1) * n + i for i in range(n))); cols.append(c)
    return m.raw(pts, faces, cols, 50)


@model
def sandwich():
    m = M()
    crust = mix('wood', 'yellow', 0.35)
    loaf_half(m, False, crust, y=-0.022, H=0.05)
    top = M()
    loaf_half(top, True, crust, y=0.0, H=0.062)
    for i in range(3):
        x = -0.12 + i * 0.12
        blade(top, [V(x - 0.04, 0.056, -0.033), V(x, 0.066, 0), V(x + 0.04, 0.056, 0.033)], [0.004, 0.019, 0.004], 0.008, C['cream'], sides=8)
    m.put(top, (0, 0.033, -0.004), r=(-0.12, 0, 0))
    # ruffles of ham and a little lettuce poking out all round
    ham = mix('pink', 'red', 0.5); ham2 = C['pinkLight']

    def ruffle(y, zs, c, phase, amp, th):
        n = 30
        ring = []
        for i in range(n):
            a = i / n * 2 * PI
            x = sin(a); z = cos(a)
            X = math.copysign(abs(x) ** 0.55, x) * 0.252
            Z = math.copysign(abs(z) ** 0.6, z) * zs
            k = 1 + 0.06 * sin(a * 11 + phase)
            ring.append((X * k, y + amp * sin(a * 13 + phase), Z * k))
        P = [V(*q) for q in ring]
        inner = [V(q[0] * 0.75, y, q[2] * 0.4) for q in ring]
        pts = [p + V(0, th, 0) for p in P] + [p - V(0, th, 0) for p in P] + [p + V(0, th, 0) for p in inner] + [p - V(0, th, 0) for p in inner]
        f = []
        for i in range(n):
            j = (i + 1) % n
            f += [(i, j, n + j, n + i)[::-1], (i, j, 2 * n + j, 2 * n + i), (n + i, n + j, 3 * n + j, 3 * n + i)[::-1]]
        m.raw(pts, f, c, 45)
    ruffle(-0.017, 0.093, C['lime'], 1.0, 0.008, 0.004)
    ruffle(0.002, 0.095, ham, 0.0, 0.009, 0.006)
    ruffle(0.017, 0.086, ham2, 2.2, 0.007, 0.004)
    # a cocktail stick with an olive holds it together
    m.tube([(0.07, 0.02, 0.0), (0.101, 0.205, 0.005)], 0.007, C['woodPale'], sides=6)
    m.ball(0.027, C['olive'], (0.089, 0.135, 0.003), (1, 1.15, 1), seg=10)
    dot(m, (0.089, 0.136, 0.029), 0.01, C['red'])
    return m


@model
def espeto():
    m = M()
    cane = mix('woodPale', 'olive', 0.35)
    m.tube([(-0.47, 0, 0), (0.4, 0, 0)], 0.022, cane, sides=8)
    m.lathe([(0.022, 0), (0.0005, 0.08)], C['woodPale'], (0.4, 0, 0), (0, 0, -PI / 2), seg=8, smooth=30)
    for x in (-0.44, -0.385, 0.385):
        m.torus(0.022, 0.007, C['wood'], (x, 0, 0), (0, 0, PI / 2), seg=10, sides=5)

    def sardine(x, lean, dy):
        f = M()
        rings = [(-0.105, 0.004, 0.003), (-0.092, 0.012, 0.008), (-0.07, 0.015, 0.01), (-0.04, 0.03, 0.018), (0.01, 0.043, 0.024), (0.055, 0.037, 0.022), (0.095, 0.023, 0.016), (0.118, 0.004, 0.004)]
        f.loft(rings, C['metal'], seg=8, steps=2, curve=False)

        def col(p, n, c):
            if p[0] < -0.012: return C['blueDark']
            if p[0] > 0.02: return C['white']
            return C['metal']
        f.paint(col)
        tail = [(-0.035, -0.152), (0, -0.108), (0.035, -0.152), (0.012, -0.14), (0, -0.128), (-0.012, -0.14)]
        f.prism([(0, -0.092), (0.036, -0.15), (0.012, -0.138), (0, -0.126), (-0.012, -0.138), (-0.036, -0.15)][::-1], 0.012, C['greyDark'], bevel=0.003)
        for y in (-0.035, 0.012, 0.05):
            f.tube([(-0.028, y - 0.012, 0.0215), (0.004, y + 0.004, 0.0255), (0.028, y + 0.02, 0.019)], [0.003, 0.006, 0.002], mix('woodDark', 'dark', 0.4), sides=3, curve=False, caps=False)
        for sz in (1, -1):
            lump(f, (0.004, 0.082, sz * 0.017), 0.012, C['white'], (1, 1, 0.6))
            dot(f, (0.004, 0.083, sz * 0.024), 0.0075, C['black'])
        f.tube([(-0.008, 0.108, 0.008), (0.012, 0.102, 0.012)], 0.0025, C['redDark'], sides=4)
        m.put(f, (x, dy, 0), r=(0, 0, lean), s=1.08)
    for i in range(6):
        sardine(-0.27 + i * 0.112, -0.16 + 0.03 * (i % 3), 0.012 * (1 if i % 2 else -1))
    return m


@model
def popcorn():
    m = M()
    n = 12
    bot, top, h = 0.085, 0.125, 0.25

    def side(face):
        yaw = face * PI / 2
        f = M()
        for i in range(5):
            u0, u1 = -1 + i * 0.4, -1 + (i + 1) * 0.4
            pts = [(u0 * bot, -h / 2, bot), (u1 * bot, -h / 2, bot), (u1 * top, h / 2, top), (u0 * top, h / 2, top)]
            f.raw(pts, [(0, 1, 2, 3)], C['red'] if i % 2 == 0 else C['white'], 0)
        m.put(f, ry=yaw)
    for k in range(4): side(k)
    m.raw([(-bot, -h / 2, -bot), (bot, -h / 2, -bot), (bot, -h / 2, bot), (-bot, -h / 2, bot)], [(0, 1, 2, 3)], C['white'], 0)
    m.raw([(-top + 0.004, h / 2 - 0.02, -top + 0.004), (top - 0.004, h / 2 - 0.02, -top + 0.004), (top - 0.004, h / 2 - 0.02, top - 0.004), (-top + 0.004, h / 2 - 0.02, top - 0.004)], [(0, 3, 2, 1)], C['cream'], 0)
    for k in range(4):
        yaw = k * PI / 2
        f = M()
        f.tube([(-top, h / 2, top), (top, h / 2, top)], 0.008, C['white'], sides=6)
        f.tube([(bot, -h / 2, bot), (top, h / 2, top)], 0.005, C['redDark'], sides=5)
        m.put(f, ry=yaw)
    m.prism([(-0.062, -0.042), (0.062, -0.042), (0.062, 0.042), (-0.062, 0.042)], 0.008, C['gold'], (0, -0.005, 0.11), (math.atan((top - bot) / h), 0, 0), bevel=0.002)
    m.star(0.032, 0.008, C['white'], (0, -0.005, 0.1165), (math.atan((top - bot) / h), 0, 0))
    rnd = random.Random(8)

    def kernel(p, s, c):
        lump(m, p, 0.028 * s, c, rr=(rnd.random() * 3, rnd.random() * 3, 0), smooth=80)
        for i in range(3):
            d = V(rnd.uniform(-1, 1), rnd.uniform(-0.4, 1), rnd.uniform(-1, 1)); d /= np.linalg.norm(d)
            lump(m, V(*p) + d * 0.022 * s, 0.021 * s, c, rr=(rnd.random() * 3, rnd.random() * 3, 0), smooth=80)
    cols = [C['cream'], C['white'], mix('lemon', 'white', 0.35)]
    k = 0
    for gx in range(-2, 3):
        for gz in range(-2, 3):
            if abs(gx) == 2 and abs(gz) == 2: continue
            kernel((gx * 0.047 + rnd.uniform(-0.008, 0.008), h / 2 + 0.008 + rnd.uniform(-0.006, 0.012), gz * 0.047 + rnd.uniform(-0.008, 0.008)), 1.0, cols[k % 3]); k += 1
    for p in ((-0.03, 0.172, 0.02), (0.038, 0.175, -0.015), (0.0, 0.168, -0.05), (0.012, 0.18, 0.04), (-0.008, 0.208, -0.008)):
        kernel(p, 1.1, cols[k % 3]); k += 1
    return m


@model
def candyfloss():
    m = M()
    stick = C['woodPale']
    m.tube([(0, -0.3, 0), (0, 0.05, 0)], 0.012, stick, sides=8)
    m.lathe([(0.012, -0.11), (0.04, 0.02), (0.035, 0.025)], C['white'], seg=10, smooth=30)
    for y, rr in ((-0.075, 0.0232), (-0.035, 0.0308)):
        m.torus(rr, 0.004, C['blueLight'], (0, y, 0), seg=10, sides=4)
    balls = [(0, 0.12, 0, 0.11), (0.085, 0.1, 0.02, 0.075), (-0.085, 0.11, -0.01, 0.078), (0.02, 0.09, 0.075, 0.07), (-0.02, 0.1, -0.08, 0.07), (0.055, 0.19, 0.01, 0.078), (-0.055, 0.19, 0.025, 0.074), (0.0, 0.245, -0.02, 0.072),
             (0.0, 0.055, 0.0, 0.062), (0.075, 0.155, -0.05, 0.06), (-0.085, 0.155, 0.04, 0.052), (0.01, 0.17, 0.08, 0.06)]
    pink = C['pinkLight']; deep = mix('pinkLight', 'pink', 0.45)
    m.clay([('ball', r, (x, y, z)) for x, y, z, r in balls], lambda p, n: deep if (sin(p[0] * 46 + p[1] * 30) + sin(p[2] * 40 - p[1] * 52)) > 0.75 else pink, voxel=0.016, smooth_iter=3, keep=0.22)
    return m


@model
def lollipop():
    m = M()
    R = 0.155
    arms = 10
    rings = [0.0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 1.0]
    cols = [C['pink'], C['white'], C['yellow'], C['white'], C['teal']]
    for side in (1, -1):
        pts, faces, fc = [], [], []
        n = arms
        for k, rr in enumerate(rings):
            z = (0.036 - 0.014 * rr ** 2.5) * side
            for i in range(n * 2):
                a = i / (n * 2) * 2 * PI + rr * 3.6
                pts.append((cos(a) * R * max(rr, 0.001), sin(a) * R * max(rr, 0.001), z))
        N = n * 2
        for k in range(len(rings) - 1):
            for i in range(N):
                j = (i + 1) % N
                q = (k * N + i, (k + 1) * N + i, (k + 1) * N + j, k * N + j)
                faces.append(q if side > 0 else q[::-1]); fc.append(cols[(i // 2) % 5] if True else None)
        m.raw(pts, faces, fc, 60)
    m.torus(R, 0.024, C['white'], (0, 0, 0), (PI / 2, 0, 0), seg=40, sides=8, s=(1, 1, 1))
    m.tube([(0, -R, 0), (0, -R - 0.25, 0)], 0.015, C['white'], sides=8)
    bow(m, (0, -R - 0.045, 0.02), C['red'], 0.85)
    return m


@model
def cupcake():
    m = M()
    pleats = 20
    for half, c in ((0, C['teal']), (1, C['seaLight'])):
        pass

    def liner(u, v):
        a = u * 2 * PI
        k = int(round(u * pleats * 2))
        rad = lerp(0.075, 0.112, v) * (1.05 if k % 2 else 0.955)
        return (sin(a) * rad, -0.11 + v * 0.11, cos(a) * rad)
    surf(m, liner, pleats * 2, 3, lambda i, j: C['teal'] if i % 4 < 2 else C['seaLight'], smooth=25)
    m.lathe([(0, -0.11), (0.075 * 0.955, -0.11)], C['teal'], seg=20)
    sponge = mix('wood', 'yellow', 0.3)
    m.lathe([(0.104, -0.004), (0.122, 0.008), (0.115, 0.028), (0.08, 0.045), (0, 0.05)], sponge, seg=20, smooth=55)
    pts, rad = [], []
    turns = 3.2
    for i in range(44):
        t = i / 43
        a = t * turns * 2 * PI
        rr = 0.082 * (1 - t) ** 0.85
        pts.append((sin(a) * rr, 0.045 + t * 0.11, cos(a) * rr))
        rad.append(0.035 * (1 - 0.55 * t))
    m.tube(pts, rad, C['pinkLight'], sides=8, curve=False, smooth=70)
    m.ball(0.033, C['red'], (0.004, 0.188, 0), seg=12)
    m.tube([(0.004, 0.214, 0), (0.014, 0.248, 0), (0.038, 0.262, 0)], 0.0045, C['greenDeep'], sides=4)
    rnd = random.Random(21)
    cols = ['blue', 'yellow', 'white', 'purple', 'green']
    for i in range(20):
        t = 0.04 + 0.72 * (i / 20); a = t * turns * 2 * PI + rnd.uniform(-0.3, 0.3)
        rr = 0.082 * (1 - t) ** 0.85 + 0.03 * (1 - 0.55 * t)
        p = V(sin(a) * rr, 0.045 + t * 0.11 + 0.018 * (1 - t), cos(a) * rr)
        d = V(rnd.uniform(-1, 1), rnd.uniform(-0.6, 0.6), rnd.uniform(-1, 1)); d /= np.linalg.norm(d)
        m.tube([p - d * 0.009, p + d * 0.009], 0.0048, C[cols[i % 5]], sides=3, caps=False) if i % 3 else dot(m, p, 0.008, C[cols[i % 5]])
    return m


@model
def grapes():
    m = M()
    g = [mix('lime', 'green', 0.35), mix('lime', 'lemon', 0.3), C['green']]
    R = 0.052
    at = [(-0.086, 0.07, 0.0), (0.0, 0.078, 0.028), (0.088, 0.07, -0.004), (0.004, 0.084, -0.056),
          (-0.048, 0.005, 0.04), (0.046, 0.003, 0.038), (-0.05, 0.01, -0.038), (0.047, 0.008, -0.04),
          (0.0, -0.062, 0.03), (-0.038, -0.07, -0.022), (0.04, -0.068, -0.02), (0.004, -0.138, 0.002)]
    for i, p in enumerate(at):
        c = g[(i * 2) % 3]
        m.ball(R, c, p, (1, 1.12, 1), seg=11)
        dot(m, V(*p) + V(-0.018, 0.022, 0.043), 0.01, light(c, 0.55), (1, 1.2, 0.6))
    brown = C['wood']
    m.tube([(0, 0.0, 0), (0.0, 0.08, -0.005), (-0.008, 0.14, 0), (0.008, 0.18, 0.004)], [0.01, 0.012, 0.012, 0.014], brown, sides=6)
    for p in (at[0], at[2], at[1]):
        m.tube([(0, 0.11, -0.003), V(*p) * V(0.6, 1, 0.6) + V(0, 0.045, 0)], 0.007, brown, sides=5)
    # vine leaf
    lf = []
    for i in range(36):
        a = i / 36 * 2 * PI
        k = 0.062 * (1 + 0.24 * abs(cos((a - PI / 2) * 2.5)) ** 0.7)
        if abs(a - 3 * PI / 2) < 0.3: k *= 0.45
        lf.append((cos(a) * k, 0.02 + sin(a) * k))
    q = M()
    q.prism(lf, 0.01, C['greenDark'], bevel=0.003)
    for x, y in ((0.06, 0.008), (0.05, 0.062), (0.0, 0.088), (-0.05, 0.062), (-0.06, 0.008)):
        q.tube([(0, -0.012, 0.0065), (x, y, 0.0065)], [0.004, 0.0015], C['olive'], sides=4)
    m.put(q, (-0.07, 0.165, 0.0), r=(-0.75, 0, 0.45))
    m.tube([(0.006, 0.172, 0.004), (0.05, 0.19, 0.01), (0.07, 0.172, 0.02), (0.052, 0.16, 0.024), (0.05, 0.176, 0.02)], [0.006, 0.005, 0.004, 0.0035, 0.003], C['olive'], sides=4)
    return m


# ------------------------------------------------------------------ TOYS
def unit(p):
    p = np.asarray(p, float); return p / np.linalg.norm(p)


def panel(m, fn, ss, ts, col, R, seam, at=(0, 0, 0)):
    """A puffy sphere panel: fn(s, t) -> direction; the outline sinks by `seam`, which draws the stitching groove."""
    n, k = len(ss), len(ts)
    pts = []
    for j, t in enumerate(ts):
        for i, s in enumerate(ss):
            edge = i in (0, n - 1) or j in (0, k - 1)
            pts.append(unit(fn(s, t)) * (R - (seam if edge else 0)))
    f = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(k - 1) for i in range(n - 1)]
    a, b, c = pts[0], pts[1], pts[n + 1]
    if np.dot(np.cross(b - a, c - a), a) < 0: f = [q[::-1] for q in f]
    return m.raw(pts, f, col, 50, at)


@model
def volleyball():
    b = M(); R = 0.2
    cols = [[C['yellow'], C['blue'], C['yellow']], [C['blue'], C['white'], C['blue']], [C['white'], C['yellow'], C['white']]]
    axes = [(V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)), (V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)), (V(0, 0, 1), V(1, 0, 0), V(0, 1, 0))]
    T = lambda v: math.tan(v * PI / 4)
    for ax, (nx, ex, ey) in enumerate(axes):
        for sg in (1, -1):
            for st in range(3):
                t0, t1 = -1 + st * 2 / 3, -1 + (st + 1) * 2 / 3

                def fn(s, t, nx=nx, ex=ex, ey=ey, sg=sg, t0=t0, t1=t1):
                    return nx * sg + ex * T(s) + ey * T(lerp(t0, t1, t))
                panel(b, fn, [-1, -0.93, -0.66, -0.33, 0, 0.33, 0.66, 0.93, 1], [0, 0.09, 0.5, 0.91, 1], cols[ax][st], R, 0.0085)
    m = M(); m.put(b, r=(0.45, 0.6, 0.2))
    return m


def soccer_faces():
    ico = [unit(v) for v in _ICO_V]
    faces = _ICO_F
    third = {}
    for f in faces:
        for a, b in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0])):
            third[(a, b)] = ico[a] + (ico[b] - ico[a]) / 3
    hexes = []
    for f in faces:
        h = []
        for a, b in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0])):
            h += [third[(a, b)], third[(b, a)]]
        hexes.append(h)
    pents = []
    for v in range(12):
        pts = [third[(v, b)] for (a, b) in third if a == v]
        n = ico[v]; c = sum(pts) / len(pts)
        u = unit(pts[0] - c); w = np.cross(n, u)
        pts.sort(key=lambda p: math.atan2(np.dot(p - c, w), np.dot(p - c, u)))
        pents.append(pts)
    return hexes, pents


@model
def football():
    b = M(); R = 0.19
    hexes, pents = soccer_faces()
    for polys, col, puff in ((hexes, C['white'], 1.0), (pents, C['dark'], 1.0)):
        for P in polys:
            n = len(P); c = sum(P) / n
            if np.dot(np.cross(P[0] - c, P[1] - c), c) < 0: P = P[::-1]
            edge = []
            for i in range(n):
                edge += [P[i], (P[i] + P[(i + 1) % n]) / 2]
            e = len(edge)
            pts = [unit(q) * (R - 0.007) for q in edge] + [unit(c + (q - c) * 0.8) * R for q in edge] + [unit(c) * (R + 0.001)]
            f = []
            for i in range(e):
                j = (i + 1) % e
                f += [(i, j, e + j, e + i), (e + i, e + j, 2 * e)]
            b.raw(pts, f, col, 55)
    m = M(); m.put(b, r=(0.5, 0.35, 0.1))
    return m


@model
def beachball():
    b = M(); R = 0.33
    cols = [C['red'], C['white'], C['blue'], C['white'], C['yellow'], C['green']]
    vs = [0.035, 0.08, 0.16, 0.25, 0.34, 0.43, 0.5, 0.57, 0.66, 0.75, 0.84, 0.92, 0.965]
    surf(b, lambda u, v: ellipsoid_point(u, v, R, R, R), 30, vs, lambda i, j: cols[i // 5], smooth=80)
    for sg in (1, -1):
        b.dome(R * 1.004, C['white'] if sg > 0 else C['cream'], (0, 0, 0), r=(0 if sg > 0 else PI, 0, 0), seg=20, cut=0.072, closed=False)
    y = R * 1.004
    b.cyl(0.02, 0.024, 0.02, C['blueLight'], (0.03, y - 0.006, 0.02), seg=10)
    m = M(); m.put(b, r=(0.55, 0.5, -0.3))
    return m


@model
def duck():
    m = M()
    body = [('ball', 0.11, (0, -0.02, -0.005), (1.0, 0.78, 1.18)),
            ('ball', 0.07, (0, -0.035, 0.07), (1.15, 0.9, 1.0)),
            ('tube', [(0, -0.02, -0.08), (0, 0.015, -0.14), (0, 0.065, -0.17)], [0.06, 0.035, 0.012])]
    m.clay(body, C['yellow'], voxel=0.012, smooth_iter=4, keep=0.15)
    m.clay([('ball', 0.083, (0, 0.13, 0.055)), ('ball', 0.055, (0, 0.085, 0.045)), ('ball', 0.05, (0, 0.11, 0.075), (1.2, 0.9, 1))], C['yellow'], voxel=0.01, smooth_iter=4, keep=0.14)
    for s in (1, -1):
        blade(m, [(s * 0.102, 0.01, 0.045), (s * 0.118, -0.004, -0.02), (s * 0.105, 0.012, -0.075), (s * 0.084, 0.05, -0.115)], [0.026, 0.047, 0.032, 0.003], 0.013, mix('yellow', 'orange', 0.22), up=(s, 0.25, 0), sides=8, steps=3)
        eye(m, (s * 0.041, 0.158, 0.122), 0.015, (s * 0.45, 0.15, 1))
        lump(m, (s * 0.057, 0.12, 0.111), 0.0125, mix('orange', 'pink', 0.55), (0.55, 0.75, 0.9), (0, s * 0.75, 0), smooth=80)
    blade(m, [(0, 0.12, 0.115), (0, 0.112, 0.16), (0, 0.122, 0.192)], [0.038, 0.035, 0.016], 0.014, C['orange'], steps=4)
    blade(m, [(0, 0.098, 0.11), (0, 0.092, 0.145), (0, 0.095, 0.17)], [0.028, 0.026, 0.01], 0.01, mix('orange', 'red', 0.3), steps=4)
    m.tube([(-0.008, 0.21, 0.05), (0.004, 0.235, 0.045), (0.028, 0.243, 0.05)], [0.012, 0.009, 0.003], C['yellow'], sides=6)
    m.tube([(0.006, 0.208, 0.04), (0.0, 0.23, 0.022), (-0.008, 0.238, 0.008)], [0.01, 0.006, 0.002], C['yellow'], sides=6)
    return m


@model
def teddy():
    m = M()
    fur = mix('wood', 'orange', 0.18); pale = C['woodPale']; pad = mix('woodPale', 'cream', 0.4)
    m.loft([(-0.175, 0.06, 0.055), (-0.155, 0.11, 0.095), (-0.09, 0.128, 0.11), (-0.01, 0.105, 0.092), (0.05, 0.078, 0.07), (0.08, 0.04, 0.04)], fur, seg=16, steps=2)
    m.ball(0.075, pale, (0, -0.07, 0.066), (1, 1.15, 0.65), seg=12)
    stitches(m, arc_pts(0, -0.07, 0.118, 0.0, 0.07, PI / 2, -PI / 2, 5, 'yz'), C['woodDark'], 0.0032)
    m.ball(0.12, fur, (0, 0.153, 0.005), (1.08, 0.96, 0.98), seg=15)
    m.ball(0.056, pad, (0, 0.122, 0.1), (1.12, 0.85, 0.85), seg=14)
    m.ball(0.021, C['black'], (0, 0.143, 0.148), (1.25, 0.9, 0.8), seg=10)
    dot(m, (-0.006, 0.151, 0.167), 0.005, C['white'])
    m.tube([(0, 0.128, 0.149), (0, 0.11, 0.146)], 0.0035, C['black'], sides=5)
    m.tube([(-0.026, 0.115, 0.14), (-0.012, 0.101, 0.147), (0, 0.11, 0.147), (0.012, 0.101, 0.147), (0.026, 0.115, 0.14)], 0.0035, C['black'], sides=5, steps=3)
    for s in (1, -1):
        eye(m, (s * 0.046, 0.175, 0.11), 0.016, (s * 0.25, 0.05, 1))
        m.ball(0.05, fur, (s * 0.095, 0.249, -0.004), (1, 1, 0.55), seg=10)
        m.ball(0.031, pad, (s * 0.093, 0.247, 0.024), (1, 1, 0.3), seg=10)
        # arms reaching forward and legs stuck out in front, as a sitting bear
        m.tube([(s * 0.09, 0.022, 0.015), (s * 0.15, -0.03, 0.045), (s * 0.165, -0.085, 0.085)], [0.04, 0.042, 0.046], fur, sides=8, steps=2)
        m.ball(0.026, pad, (s * 0.165, -0.092, 0.123), (1, 1.1, 0.5), (0.35, 0, 0), seg=10)
        m.tube([(s * 0.075, -0.135, 0.02), (s * 0.108, -0.158, 0.095), (s * 0.12, -0.155, 0.158)], [0.06, 0.053, 0.056], fur, sides=9, steps=2)
        m.ball(0.043, pad, (s * 0.123, -0.152, 0.198), (1, 1.12, 0.45), seg=12)
        for dx in (-0.024, 0, 0.024):
            lump(m, (s * 0.123 + dx, -0.102 - abs(dx) * 0.3, 0.198), 0.012, pad, (1, 1, 0.6), smooth=80)
    bow(m, (0, 0.04, 0.094), C['red'], 0.55)
    return m


@model
def bucket():
    m = M()
    red = C['red']
    prof = [(0, -0.13), (0.112, -0.13), (0.124, -0.118), (0.166, 0.11), (0.182, 0.112), (0.186, 0.132), (0.172, 0.14), (0.157, 0.132), (0.154, 0.11), (0.115, -0.108), (0.0, -0.11)]
    cols = [red, red, red, red, C['yellow'], C['yellow'], C['yellow'], C['redDark'], C['redDark'], C['redDark']]
    m.lathe(prof, cols, seg=24, smooth=40)

    def rr(y): return lerp(0.124, 0.166, (y + 0.118) / 0.228)
    for y in (-0.085, 0.062):
        m.torus(rr(y) + 0.001, 0.0065, C['redDark'], (0, y, 0), seg=24, sides=5)
    m.star(0.066, 0.012, C['white'], (0, -0.012, rr(-0.012) + 0.001), (-math.atan(0.184), 0, 0), bevel=0.003)
    m.star(0.036, 0.008, C['yellow'], (0, -0.014, rr(-0.012) + 0.0085), (-math.atan(0.184), 0, 0))
    for s in (1, -1):
        m.cyl(0.03, 0.03, 0.022, C['yellow'], (s * 0.178, 0.098, 0), (0, 0, PI / 2), seg=10)
    hp = [(cos(a) * 0.19, 0.098 + sin(a) * 0.17, -sin(a) * 0.075) for a in [PI * i / 10 for i in range(11)]]
    m.tube(hp, 0.012, C['blue'], sides=8, steps=3)
    m.tube(hp[4:7], 0.022, C['white'], sides=10, steps=3)
    return m


@model
def spade():
    m = M()
    bl = C['blue']
    outline = [(-0.038, 0.0), (0.038, 0.0), (0.076, -0.028), (0.074, -0.11), (0.05, -0.165), (0.0, -0.185), (-0.05, -0.165), (-0.074, -0.11), (-0.076, -0.028)]
    m.prism(outline, 0.016, bl, (0, -0.06, 0), bevel=0.006)
    for s in (1, -1):
        m.tube([(s * 0.036, -0.062, 0.004), (s * 0.067, -0.087, 0.006), (s * 0.066, -0.17, 0.012), (s * 0.04, -0.218, 0.012), (0, -0.237, 0.012)], 0.0095, bl, sides=6, steps=3)
    m.tube([(0, -0.02, 0.0), (0, -0.105, 0.008), (0, -0.16, 0.008)], [0.025, 0.012, 0.004], mix('blue', 'white', 0.18), sides=6)
    m.cyl(0.028, 0.031, 0.06, C['red'], (0, -0.042, 0), seg=12)
    m.cyl(0.021, 0.021, 0.25, C['yellow'], (0, 0.085, 0), seg=12)
    m.cyl(0.027, 0.027, 0.03, C['red'], (0, 0.19, 0), seg=12)
    m.tube([(0, 0.2, 0), (-0.055, 0.245, 0), (-0.058, 0.272, 0), (0.058, 0.272, 0), (0.055, 0.245, 0), (0, 0.2, 0)], 0.017, C['red'], sides=8, curve=False)
    m.tube([(-0.05, 0.272, 0), (0.05, 0.272, 0)], 0.023, C['red'], sides=10)
    return m


@model
def starfish():
    m = M()
    coral = mix('orange', 'red', 0.35)
    for i in range(5):
        a = i / 5 * 2 * PI + PI
        d = V(sin(a), 0, cos(a)); side = V(cos(a), 0, -sin(a))
        bend = side * (0.014 if i % 2 else -0.01)
        L = 0.185 + 0.008 * (i % 3)
        pts = [d * 0.0, d * 0.07 + V(0, -0.002, 0), d * 0.135 + bend + V(0, -0.008, 0), d * L + bend * 1.8 + V(0, 0.0 + 0.012 * (i % 2), 0)]
        blade(m, pts, [0.062, 0.043, 0.027, 0.012], 0.028, coral, sides=10, steps=3)
        for t, r in ((0.3, 0.012), (0.52, 0.01), (0.72, 0.0085)):
            k = t * 3; j = min(int(k), 2); p = pts[j] + (pts[j + 1] - pts[j]) * (k - j)
            lump(m, p + V(0, lerp(0.028, 0.017, t), 0), r, C['yellow'], (1, 0.6, 1), smooth=70)
    m.ball(0.033, mix('orange', 'red', 0.2), (0, 0.022, 0), (1, 0.55, 1), seg=10)
    lump(m, (0, 0.043, 0), 0.014, C['yellow'], (1, 0.6, 1), smooth=70)
    for s in (1, -1):
        eye(m, (s * 0.024, 0.033, 0.033), 0.0115, (s * 0.2, 1, 0.55))
    m.tube([(-0.019, 0.026, 0.063), (0, 0.025, 0.075), (0.019, 0.026, 0.063)], 0.0042, C['redDark'], sides=5)
    return m


@model
def shell():
    m = M()
    ribs = 9
    R = 0.15
    span = 1.15
    pink = mix('pinkLight', 'orange', 0.22); cream = mix('cream', 'pinkLight', 0.18)

    def point(u, v, top):
        a = (u - 0.5) * 2 * span
        k = u * ribs
        bump = abs(sin(k * PI)) ** 0.6
        r = R * v * (1 + 0.055 * bump * v ** 3) * (0.93 + 0.07 * cos(a))
        x, z = sin(a) * r, cos(a) * r - 0.075
        dome = 0.07 * sin(PI * min(v * 0.93, 1)) ** 0.8 * (cos(a * 0.7))
        y = dome + 0.011 * bump * min(1, v * 2.2) if top else dome * 0.45 - 0.006
        if v >= 0.999: y = 0.012 + 0.009 * bump if top else -0.004
        return (x, y, z)
    us = [(i + t) / ribs for i in range(ribs) for t in (0, 0.25, 0.5, 0.75)] + [1.0]
    vs = [0.1, 0.25, 0.42, 0.6, 0.8, 0.93, 1.0]
    surf(m, lambda u, v: point(u, v, True), us, vs[::-1], lambda i, j: pink if (i // 4) % 2 == 0 else cream, wrap=False, smooth=55)
    surf(m, lambda u, v: point(u, v, False), us, vs, mix('cream', 'white', 0.3), wrap=False, smooth=55)
    # close the rim and the two straight sides
    for path, flip in (([(u, 1.0) for u in us], False), ([(0.0, v) for v in vs], False), ([(1.0, v) for v in reversed(vs)], False)):
        pts = [point(u, v, True) for u, v in path] + [point(u, v, False) for u, v in path]
        n = len(path)
        f = [(i, n + i, n + i + 1, i + 1) for i in range(n - 1)]
        m.raw(pts, f, pink, 40)
    # hinge with its two little ears
    for s in (1, -1):
        m.prism([(0, 0), (s * 0.062, -0.004), (s * 0.052, 0.03), (0, 0.036)], 0.012, pink, (0, 0.009, -0.085), (PI / 2, 0, 0), bevel=0.004)
    lump(m, (0, 0.014, -0.07), 0.022, mix(pink, 'terra', 0.3), (1.4, 0.8, 0.9), smooth=70)
    q = M(); q.put(m, ry=PI)
    return q


@model
def stick():
    m = M()
    bark = mix('woodDark', 'wood', 0.25)
    main = [(-0.35, 0.0, 0.0), (-0.22, 0.012, -0.012), (-0.08, 0.0, 0.006), (0.07, -0.006, 0.012), (0.2, 0.006, -0.006), (0.35, 0.02, 0.008)]
    m.tube(main, [0.036, 0.033, 0.031, 0.03, 0.026, 0.02], bark, sides=8, steps=3, smooth=35, caps=False)
    for p, d, r in ((main[0], V(-1, -0.05, 0), 0.036), (main[-1], V(1, 0.12, 0.1), 0.02)):
        yaw = math.atan2(d[0], d[2])
        m.cyl(r, r, 0.012, C['woodPale'], p, (PI / 2, 0, -yaw) if False else (0, 0, PI / 2), seg=8, bevel=0.002, smooth=30)
        m.torus(r * 0.55, 0.0035, C['wood'], V(*p) + V(math.copysign(0.0062, d[0]), 0, 0), (0, 0, PI / 2), seg=8, sides=4)
    m.tube([(0.03, 0.0, 0.01), (0.1, 0.075, 0.035), (0.17, 0.12, 0.03)], [0.022, 0.015, 0.011], bark, sides=6, steps=3, smooth=35)
    m.tube([(-0.14, 0.005, -0.005), (-0.17, 0.02, -0.06), (-0.19, 0.045, -0.085)], [0.02, 0.013, 0.008], bark, sides=6, steps=3, smooth=35)
    for p in ((-0.05, 0.028, 0.012), (0.25, 0.022, 0.012)):
        lump(m, p, 0.017, C['woodDark'], (1.2, 0.7, 1))
    leaf(m, (0.17, 0.12, 0.03), (0.26, 0.18, 0.06), 0.035, C['green'], lift=0.02, thick=0.005)
    leaf(m, (0.14, 0.103, 0.033), (0.11, 0.19, 0.02), 0.03, C['greenDark'], lift=0.014, up=(0.2, 0.3, 1), thick=0.005)
    return m


def highlight(m, c, R, d, size, col=None, s=(1, 1, 1)):
    """A painted glint: a small curved patch lying on a sphere of radius R round c, facing d."""
    d = unit(d); u = unit(np.cross(V(0, 1, 0), d)); w = np.cross(d, u)
    n = 10
    pts = []
    for k in (1.0, 0.55):
        for i in range(n):
            a = i / n * 2 * PI
            q = unit(d * R + u * cos(a) * size * k + w * sin(a) * size * 1.7 * k)
            pts.append(V(*c) + q * (R + (0.0015 if k == 1 else 0.004)) * V(*s))
    pts.append(V(*c) + d * (R + 0.0045) * V(*s))
    f = []
    for i in range(n):
        j = (i + 1) % n
        f += [(i, j, n + j, n + i), (n + i, n + j, 2 * n)]
    return m.raw(pts, f, col or C['white'], 70)


@model
def balloonWater():
    m = M(); R = 0.12
    teal = C['teal']
    prof = [(0, -0.11), (0.052, -0.103), (0.096, -0.078), (0.119, -0.032), (0.118, 0.012), (0.101, 0.053), (0.07, 0.088), (0.042, 0.113), (0.022, 0.132), (0.013, 0.148)]
    m.lathe(prof, teal, seg=20, smooth=75)
    m.torus(0.017, 0.009, dark(teal, 0.82), (0, 0.149, 0), seg=12, sides=6)
    m.lathe([(0.012, 0.152), (0.028, 0.174), (0.022, 0.178), (0, 0.168)], teal, seg=10)
    highlight(m, (0, -0.014, 0), 0.118, (-0.55, 0.45, 0.7), 0.017, light(teal, 0.75))
    highlight(m, (0, -0.014, 0), 0.118, (-0.7, -0.05, 0.7), 0.007, light(teal, 0.75))
    return m


@model
def balloon():
    m = M(); R = 0.3
    pink = C['pink']
    prof = [(0, -0.33), (0.028, -0.328), (0.078, -0.3), (0.16, -0.24), (0.24, -0.16), (0.287, -0.07), (0.3, 0.02), (0.288, 0.11), (0.245, 0.19), (0.17, 0.255), (0.09, 0.29), (0, 0.302)]
    m.lathe(prof, pink, seg=24, smooth=75)
    m.lathe([(0, -0.372), (0.036, -0.368), (0.026, -0.355), (0.016, -0.336), (0.02, -0.325)], dark(pink, 0.85), seg=12)
    m.torus(0.021, 0.009, dark(pink, 0.75), (0, -0.337, 0), seg=12, sides=5)
    highlight(m, (0, 0.012, 0), 0.292, (-0.55, 0.5, 0.67), 0.04, light(pink, 0.72), (1.0, 0.985, 1.0))
    highlight(m, (0, 0.012, 0), 0.296, (-0.75, 0.12, 0.65), 0.015, light(pink, 0.72))
    string = [(0, -0.37, 0), (0.028, -0.42, 0.005), (-0.022, -0.475, -0.004), (0.025, -0.53, 0.004), (-0.012, -0.58, 0), (0.002, -0.62, 0)]
    m.tube(string, 0.0065, C['white'], sides=5, steps=4)
    m.anchors = {'body': (0, 0, 0), 'knot': (0, -0.345, 0), 'stringEnd': (0.002, -0.62, 0)}
    return m


def wheel(m, at, R, w, tyre=None, hub=None, seg=14, axis='x'):
    """A chunky toy wheel with its axle along `axis`."""
    r = (0, 0, PI / 2) if axis == 'x' else (PI / 2, 0, 0)
    tyre = tyre or C['dark']; hub = hub or C['white']
    b = min(w, R) * 0.28
    prof = [(R * 0.55, -w / 2), (R - b, -w / 2), (R - b * 0.3, -w / 2 + b * 0.3), (R, -w / 2 + b), (R, w / 2 - b), (R - b * 0.3, w / 2 - b * 0.3), (R - b, w / 2), (R * 0.55, w / 2)]
    m.lathe(prof, tyre, at, r, seg, 50)
    m.lathe([(0, -w / 2 - 0.003), (R * 0.22, -w / 2 - 0.004), (R * 0.24, -w / 2 + 0.004), (R * 0.56, -w / 2 + 0.004), (R * 0.56, w / 2 - 0.004), (R * 0.24, w / 2 - 0.004), (R * 0.22, w / 2 + 0.004), (0, w / 2 + 0.003)],
            [dark(hub, 0.8), dark(hub, 0.8), hub, hub, hub, dark(hub, 0.8), dark(hub, 0.8)], at, r, seg, 30)
    return m


@model
def skateboard():
    m = M()
    L, W = 0.85, 0.25

    def outline(k, inset=0.0):
        out = []
        n = 36
        for i in range(n):
            a = i / n * 2 * PI
            cx, sn = cos(a), sin(a)
            x = math.copysign(abs(cx) ** 0.45, cx) * (L / 2 - inset)
            z = math.copysign(abs(sn) ** 0.75, sn) * (W / 2 - inset)
            out.append((x, z))
        return out

    def kick(q):
        q[:, 1] += 0.062 * np.clip((np.abs(q[:, 0]) - 0.27) / 0.155, 0, 1) ** 1.7 + 0.35 * q[:, 2] ** 2
        return q

    def slab(y0, y1, inset, c, cap_top=True, cap_bot=True):
        # deck layers as strips along x so the kick tails can bend
        xs = [-1, -0.985, -0.94, -0.86, -0.76, -0.66, -0.5, -0.25, 0, 0.25, 0.5, 0.66, 0.76, 0.86, 0.94, 0.985, 1]
        hl = L / 2 - inset
        def hw(t): return (W / 2 - inset) * max(0.03, 1 - abs(t) ** 6) ** 0.45
        zs = [-1, -0.93, -0.5, 0, 0.5, 0.93, 1]
        n, k = len(xs), len(zs)
        pts = [(t * hl, y1, z * hw(t)) for z in zs for t in xs] + [(t * hl, y0, z * hw(t)) for z in zs for t in xs]
        f = []
        for j in range(k - 1):
            for i in range(n - 1):
                if cap_top: f.append((j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1))
                if cap_bot:
                    b = k * n; f.append((b + j * n + i, b + j * n + i + 1, b + (j + 1) * n + i + 1, b + (j + 1) * n + i))
        ring = [i for i in range(n)] + [j * n + n - 1 for j in range(1, k)] + [(k - 1) * n + i for i in range(n - 2, -1, -1)] + [j * n for j in range(k - 2, 0, -1)]
        for a_, b_ in zip(ring, ring[1:] + ring[:1]):
            f.append((a_, b_, k * n + b_, k * n + a_))
        sub = M().raw(pts, f, c, 45)
        sub.warp(kick)
        m.put(sub)
    slab(-0.016, 0.008, 0.0, C['woodPale'])
    slab(0.008, 0.017, 0.011, C['black'], cap_bot=False)
    slab(-0.0205, -0.016, 0.014, C['teal'], cap_top=False)
    # a flash on the grip tape
    for x, c in ((-0.05, 'yellow'), (0.02, 'pink')):
        m.prism([(x - 0.03, -0.095), (x + 0.005, -0.095), (x + 0.075, 0), (x + 0.005, 0.095), (x - 0.03, 0.095), (x + 0.04, 0)], 0.004, C[c], (0, 0.0225, 0), (PI / 2, 0, 0))
    m.star(0.055, 0.006, C['yellow'], (0, -0.0215, 0), (PI / 2, 0, 0))
    for sx in (-0.235, 0.235):
        m.box(0.085, 0.018, 0.09, C['metalDark'], (sx, -0.029, 0), bevel=0.005)
        m.loft([(-0.085, 0.018, 0.03), (-0.04, 0.026, 0.038)], C['metal'], (sx, 0, 0), seg=10, curve=False, smooth=30)
        m.tube([(sx, -0.079, -0.125), (sx, -0.079, 0.125)], 0.0095, C['metal'], sides=8)
        m.cyl(0.012, 0.012, 0.03, C['red'], (sx, -0.048, 0.036), seg=8)
        for sz in (-0.12, 0.12):
            wheel(m, (sx, -0.079, sz), 0.047, 0.045, C['orange'], C['white'], seg=14, axis='z')
    return m


@model
def scooter():
    m = M()
    body = C['teal']; dk = dark(body, 0.8)
    # deck
    m.box(0.46, 0.045, 0.16, body, (-0.06, -0.265, 0), bevel=0.02)
    m.box(0.36, 0.012, 0.115, C['dark'], (-0.075, -0.24, 0), bevel=0.005)
    for i in range(4):
        m.box(0.022, 0.006, 0.115, C['greyDark'], (-0.195 + i * 0.08, -0.232, 0), bevel=0.002, seg=1)
    # rear fork, wheel and mud guard
    wheel(m, (-0.33, -0.3, 0), 0.075, 0.055, C['dark'], C['yellow'], axis='z')
    m.tube(arc_pts(-0.33, -0.3, 0, 0.092, 0.092, PI * 0.9, PI * 0.18, 8), [0.012] * 9, body, sides=8, flat=2.4) if False else blade(m, arc_pts(-0.33, -0.3, 0, 0.094, 0.094, PI * 0.9, PI * 0.22, 8), 0.038, 0.009, body, up=(0, 1, 0), steps=2)
    for sz in (0.04, -0.04):
        m.tube([(-0.26, -0.265, sz), (-0.33, -0.3, sz)], 0.014, dk, sides=8)
    m.cyl(0.014, 0.014, 0.1, C['metal'], (-0.33, -0.3, 0), (PI / 2, 0, 0), seg=8)
    # front wheel, fork, stem
    wheel(m, (0.32, -0.3, 0), 0.075, 0.055, C['dark'], C['yellow'], axis='z')
    blade(m, arc_pts(0.32, -0.3, 0, 0.094, 0.094, PI * 0.8, PI * 0.15, 8), 0.038, 0.009, body, up=(0, 1, 0), steps=2)
    for sz in (0.04, -0.04):
        m.tube([(0.32, -0.3, sz), (0.295, -0.215, sz), (0.29, -0.19, 0)], 0.014, dk, sides=8)
    m.cyl(0.014, 0.014, 0.1, C['metal'], (0.32, -0.3, 0), (PI / 2, 0, 0), seg=8)
    m.tube([(0.14, -0.262, 0), (0.22, -0.24, 0), (0.275, -0.19, 0)], [0.03, 0.028, 0.028], body, sides=10)
    m.tube([(0.29, -0.2, 0), (0.22, 0.32, 0)], 0.022, C['metal'], sides=10)
    m.tube([(0.285, -0.17, 0), (0.268, -0.045, 0)], 0.032, body, sides=10)
    m.cyl(0.03, 0.03, 0.045, C['yellow'], (0.23, 0.245, 0), (0, 0, 0.134), seg=10)
    # handlebar
    m.tube([(0.219, 0.325, -0.19), (0.219, 0.325, 0.19)], 0.019, C['metal'], sides=10)
    m.ball(0.036, body, (0.219, 0.325, 0), seg=10)
    for s in (1, -1):
        m.tube([(0.219, 0.325, s * 0.1), (0.219, 0.325, s * 0.19)], 0.029, C['red'], sides=10)
        m.cyl(0.036, 0.036, 0.016, C['redDark'], (0.219, 0.325, s * 0.101), (PI / 2, 0, 0), seg=10)
        for k, c in enumerate(('yellow', 'pink', 'white')):
            m.tube([(0.219, 0.325, s * 0.205), (0.2 - k * 0.012, 0.29 - k * 0.022, s * (0.232 - k * 0.004)), (0.19 - k * 0.03, 0.23 - k * 0.022, s * (0.228 + k * 0.012))], 0.006, C[c], sides=4, steps=3)
    return m


@model
def pinwheel():
    m = M()
    m.tube([(0, -0.3, -0.03), (0, 0.1, -0.03)], 0.014, C['woodPale'], sides=8)
    cols = [C['red'], C['yellow'], C['blue'], C['green']]
    for i in range(4):
        v = M()
        # one curled vane: a triangle of paper whose corner folds back to the hub
        P = [V(0, 0, 0.004), V(0.205, 0.015, 0.004), V(0.175, 0.095, 0.022), V(0.105, 0.14, 0.05), V(0.062, 0.1, 0.055), V(0.02, 0.045, 0.04)]
        pts = P + [p + V(0, 0, -0.0055) for p in P]
        n = len(P)
        f = [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(k, n + k, n + (k + 1) % n, (k + 1) % n) for k in range(n)]
        v.raw(pts, f, [cols[i], light(cols[i], 0.35)] + [cols[i]] * n, 40)
        v.tube([(0, 0, 0.008), (0.03, 0.055, 0.047), (0.064, 0.098, 0.06)], [0.006, 0.006, 0.004], light(cols[i], 0.3), sides=4)
        m.put(v, (0, 0.14, -0.005), r=(0, 0, i * PI / 2 + 0.25))
    m.cyl(0.03, 0.03, 0.03, C['white'], (0, 0.14, 0.055), (PI / 2, 0, 0), seg=12)
    m.ball(0.017, C['pink'], (0, 0.14, 0.074), seg=10)
    m.cyl(0.018, 0.018, 0.05, C['woodDark'], (0, 0.14, -0.022), (PI / 2, 0, 0), seg=8)
    m.torus(0.017, 0.008, C['red'], (0, -0.06, -0.03), seg=10, sides=5)
    return m


@model
def drum():
    m = M()
    R = 0.19; H = 0.2
    m.lathe([(0, -H / 2), (R, -H / 2), (R * 1.015, 0), (R, H / 2), (0, H / 2)], C['red'], seg=24, smooth=40)
    skin = mix('cream', 'white', 0.3)
    for y in (H / 2 + 0.008, -H / 2 - 0.008):
        m.cyl(R - 0.012, R - 0.012, 0.016, skin, (0, y, 0), seg=24, bevel=0.004)
        m.torus(R - 0.002, 0.018, C['yellow'], (0, y - math.copysign(0.004, y), 0), seg=30, sides=8)
    n = 8
    for i in range(n):
        a0, a1, a2 = i / n * 2 * PI, (i + 0.5) / n * 2 * PI, (i + 1) / n * 2 * PI
        P = lambda a, y: (sin(a) * (R + 0.012), y, cos(a) * (R + 0.012))
        m.tube([P(a0, H / 2 - 0.012), P(a1, -H / 2 + 0.012)], 0.006, C['white'], sides=5, curve=False)
        m.tube([P(a1, -H / 2 + 0.012), P(a2, H / 2 - 0.012)], 0.006, C['white'], sides=5, curve=False)
        lump(m, P(a0, H / 2 - 0.012), 0.016, C['gold'])
        lump(m, P(a1, -H / 2 + 0.012), 0.016, C['gold'])
    # carrying strap and two sticks resting on top
    strap = [(-R - 0.015, 0.055, 0), (-R - 0.05, 0.0, -0.08), (-0.17, -0.075, -0.21), (0, -0.095, -0.255), (0.17, -0.075, -0.21), (R + 0.05, 0.0, -0.08), (R + 0.015, 0.055, 0)]
    blade(m, strap, 0.022, 0.007, C['blue'], up=(0, 0.3, -1), steps=3)
    for s in (1, -1):
        m.box(0.035, 0.045, 0.03, C['blueDark'], (s * (R + 0.012), 0.055, 0), bevel=0.008)
    for s, z in ((1, -0.045), (-1, 0.005)):
        a, b = V(-0.14 * s, H / 2 + 0.035 + 0.006 * s, z - 0.05), V(0.13 * s, H / 2 + 0.035 + 0.006 * s, z + 0.04)
        m.tube([a, b], 0.011, C['woodPale'], sides=8)
        m.ball(0.022, C['wood'], b, seg=10)
    return m


@model
def maracas():
    m = M()

    def one(c, band, dots):
        q = M()
        prof = [(0.026, -0.02), (0.05, 0.0), (0.083, 0.04), (0.092, 0.08), (0.083, 0.122), (0.055, 0.154), (0, 0.168)]
        surf(q, lambda u, v: _lp(prof, u, v), 18, len(prof) - 1, c, smooth=70)
        q.lathe([(0.085, 0.043), (0.0945, 0.06)], band, seg=18); q.lathe([(0.0945, 0.098), (0.086, 0.117)], band, seg=18)
        for i in range(8):
            a = i / 8 * 2 * PI
            dot(q, (sin(a) * 0.093, 0.08, cos(a) * 0.093), 0.015, dots, (1, 1.2, 1))
            dot(q, (sin(a + 0.39) * 0.062, 0.147, cos(a + 0.39) * 0.062), 0.01, C['white'])
        q.lathe([(0.0, -0.205), (0.026, -0.2), (0.032, -0.185), (0.022, -0.16), (0.019, -0.09), (0.022, -0.035), (0.033, -0.018), (0.028, -0.006)], C['woodPale'], seg=10)
        q.torus(0.022, 0.007, band, (0, -0.04, 0), seg=10, sides=5)
        return q
    m.put(one(C['red'], C['yellow'], C['white']), (-0.04, 0.0, 0.022), r=(0.0, 0, 0.33))
    m.put(one(C['teal'], C['pink'], C['yellow']), (0.04, 0.0, -0.035), r=(0.0, 0, -0.33))
    return m


@model
def trumpet():
    m = M()
    brass = C['gold']; hi = mix('gold', 'white', 0.3)
    # bell (towards +x)
    prof = [(0.022, 0.0), (0.026, 0.07), (0.04, 0.12), (0.066, 0.155), (0.108, 0.175), (0.114, 0.186), (0.103, 0.188), (0.062, 0.17), (0.032, 0.13), (0.0, 0.09)]
    m.lathe(prof, [brass, brass, brass, brass, hi, hi, C['woodDark'], C['woodDark'], C['woodDark']], (0.11, 0.02, 0), (0, 0, -PI / 2), seg=20, smooth=50)
    m.tube([(-0.2, 0.02, 0), (0.13, 0.02, 0)], 0.022, brass, sides=10)
    m.tube([(-0.2, 0.02, 0), (-0.245, 0.0, 0), (-0.245, -0.05, 0), (-0.2, -0.072, 0), (0.08, -0.072, 0), (0.12, -0.05, 0), (0.12, -0.01, 0), (0.09, 0.02, 0)], 0.018, brass, sides=8, steps=3)
    # mouthpiece
    m.tube([(-0.245, -0.02, 0), (-0.245, 0.02, 0), (-0.285, 0.02, 0)], 0.014, brass, sides=8, steps=3)
    m.lathe([(0.015, 0.0), (0.012, 0.022), (0.028, 0.045), (0.022, 0.05), (0, 0.044)], C['metal'], (-0.28, 0.02, 0), (0, 0, PI / 2), seg=12)
    for i in range(3):
        x = -0.105 + i * 0.062
        m.cyl(0.024, 0.024, 0.125, brass, (x, -0.024, 0), seg=10, bevel=0.005)
        m.cyl(0.028, 0.028, 0.012, hi, (x, 0.043, 0), seg=10)
        m.cyl(0.009, 0.009, 0.04, C['metal'], (x, 0.066, 0), seg=6)
        m.cyl(0.025, 0.02, 0.018, [C['red'], C['teal'], C['pink']][i], (x, 0.092, 0), seg=10)
        m.cyl(0.028, 0.028, 0.012, hi, (x, -0.09, 0), seg=10)
    for x in (-0.19, 0.06):
        m.torus(0.026, 0.006, hi, (x, 0.02, 0), (0, 0, PI / 2), seg=12, sides=5)
    return m


@model
def tambourine():
    b = M()
    R = 0.175
    frame = C['red']
    b.lathe([(R - 0.03, -0.035), (R, -0.035), (R + 0.006, 0), (R, 0.035), (R - 0.03, 0.035), (R - 0.03, -0.035)], frame, seg=28, smooth=30)
    b.lathe([(R - 0.03, 0.026), (0.001, 0.03)], mix('cream', 'woodPale', 0.35), seg=28)
    b.lathe([(0.001, 0.02), (R - 0.03, 0.022)], mix('woodPale', 'wood', 0.2), seg=28)
    for y in (-0.033, 0.033):
        b.torus(R - 0.001, 0.007, C['yellow'], (0, y, 0), seg=26, sides=5)
    for i in range(6):
        a = i / 6 * 2 * PI + 0.3
        d = V(sin(a), 0, cos(a)); t = V(cos(a), 0, -sin(a))
        yaw = a
        b.box(0.082, 0.038, 0.014, C['dark'], d * (R + 0.0025), (0, yaw, 0), bevel=0.012)
        for k in (-1, 1):
            b.cyl(0.035, 0.035, 0.009, C['metal'], d * (R + 0.014) + t * 0.013 * k + V(0, 0.008 * k, 0), (PI / 2 + 0.2 * k, yaw, 0) if False else (0, 0, 0), seg=10, bevel=0.002) if False else None
            sub = M().cyl(0.034, 0.034, 0.008, C['metal'] if k > 0 else mix('metal', 'gold', 0.5), seg=9, bevel=0)
            sub2 = M(); sub2.put(sub, r=(PI / 2, 0, 0))
            b.put(sub2, d * (R + 0.013 + 0.005 * k) + t * 0.012 * k, ry=yaw)
        b.ball(0.009, C['gold'], d * (R + 0.024), seg=6)
    # painted flower on the skin
    for i in range(6):
        a = i / 6 * 2 * PI
        b.cyl(0.028, 0.028, 0.004, C['pink'], (sin(a) * 0.052, 0.032, cos(a) * 0.052), seg=10, bevel=0)
    b.cyl(0.028, 0.028, 0.006, C['yellow'], (0, 0.033, 0), seg=10, bevel=0)
    for k, (c, off) in enumerate((('blue', -0.028), ('yellow', 0.0), ('teal', 0.028))):
        blade(b, [(off * 0.5, 0, -R - 0.005), (off * 1.5, -0.01, -R - 0.075), (off * 2.6, 0.0, -R - 0.13 - 0.02 * (k % 2))], [0.011, 0.013, 0.016], 0.004, C[c], steps=3)
    m = M(); m.put(b, r=(0.95, 0.0, 0.12))
    return m


@model
def octopus():
    m = M()
    skin = C['purple']; under = mix('lilac', 'pinkLight', 0.45)
    m.loft([(-0.075, 0.08, 0.075), (-0.045, 0.125, 0.115), (0.0, 0.115, 0.107), (0.04, 0.128, 0.122), (0.1, 0.14, 0.132), (0.16, 0.112, 0.108), (0.2, 0.06, 0.058), (0.212, 0.008, 0.008)], skin, seg=20, steps=2)
    for i in range(8):
        a = i / 8 * 2 * PI + PI / 8
        d = V(sin(a), 0, cos(a)); side = V(cos(a), 0, -sin(a))
        curl = 1 if i % 2 else -1
        pts = [d * 0.06 + V(0, -0.055, 0), d * 0.13 + V(0, -0.098, 0), d * 0.2 + side * 0.012 * curl + V(0, -0.108, 0), d * 0.245 + side * 0.045 * curl + V(0, -0.085, 0), d * 0.228 + side * 0.068 * curl + V(0, -0.06, 0)]
        m.tube(pts, [0.052, 0.043, 0.033, 0.024, 0.016], skin, sides=8, steps=3)
        for k in (1, 2):
            p = pts[k] + d * (0.012 if k == 1 else 0.004)
            lump(m, p + V(0, [0, 0.043, 0.0325][k], 0), 0.014 - 0.002 * k, under, (1, 0.45, 1), smooth=80)
    for s in (1, -1):
        m.ball(0.037, C['white'], (s * 0.05, 0.075, 0.115), (1, 1.1, 0.65), (0, s * 0.3, 0), seg=14)
        eye(m, (s * 0.052, 0.073, 0.137), 0.019, (s * 0.15, 0, 1))
        lump(m, (s * 0.095, 0.035, 0.085), 0.022, C['pinkLight'], (1, 0.7, 0.35), (0, s * 0.75, 0), smooth=80)
    m.tube([(-0.04, 0.035, 0.119), (-0.022, 0.015, 0.124), (0, 0.009, 0.126), (0.022, 0.015, 0.124), (0.04, 0.035, 0.119)], 0.0065, C['black'], sides=6, steps=3)
    stitches(m, [(0.0, 0.214, 0.01), (0.0, 0.198, 0.066), (0.0, 0.165, 0.11), (0.0, 0.13, 0.129)], under, 0.0038)
    for x, y, z in ((-0.07, 0.165, 0.075), (-0.035, 0.19, 0.035), (-0.095, 0.135, 0.075)):
        lump(m, (x, y, z), 0.017, light(skin, 0.3), (1, 0.8, 0.7), smooth=80)
    return m


@model
def toycar():
    m = M()
    body = C['red']
    m.loft([(-0.06, 0.19, 0.105), (-0.045, 0.21, 0.118), (0.02, 0.212, 0.12), (0.042, 0.2, 0.11), (0.052, 0.17, 0.09)], body, seg=20, power=3.2, steps=2)
    # cabin: window band then roof
    m.loft([(0.045, 0.125, 0.098, -0.025), (0.12, 0.092, 0.09, -0.035)], C['glass'], seg=18, power=3.6, curve=False, smooth=30)
    m.loft([(0.114, 0.1, 0.098, -0.035), (0.135, 0.096, 0.094, -0.036), (0.147, 0.068, 0.07, -0.036)], C['yellow'], seg=18, power=3.2, steps=2)
    for x0, x1 in ((0.095, 0.052), (-0.03, -0.035), (-0.15, -0.122)):
        for s in (1, -1):
            m.tube([(x0, 0.048, s * 0.0965), (x1, 0.12, s * 0.089)], 0.009, body, sides=6)
    for sx in (-0.125, 0.13):
        for sz in (-0.118, 0.118):
            wheel(m, (sx, -0.055, sz), 0.06, 0.048, C['dark'], C['white'], seg=12, axis='z')
        for sz in (-0.102, 0.102):
            blade(m, arc_pts(sx, -0.055, sz, 0.072, 0.07, PI * 0.95, PI * 0.05, 8), 0.028, 0.009, light(body, 0.12), up=(0, 1, 0), steps=2)
    for s in (1, -1):
        m.ball(0.024, C['lemon'], (0.207, 0.0, s * 0.062), (0.6, 1, 1), seg=10)
        m.torus(0.025, 0.006, C['metal'], (0.209, 0.0, s * 0.062), (0, 0, PI / 2), seg=12, sides=5)
        m.box(0.012, 0.025, 0.035, C['orange'], (-0.208, 0.0, s * 0.065), bevel=0.005)
    m.tube([(0.213, -0.03, -0.1), (0.222, -0.033, 0), (0.213, -0.03, 0.1)], 0.012, C['metal'], sides=8)
    m.tube([(-0.213, -0.03, -0.1), (-0.22, -0.033, 0), (-0.213, -0.03, 0.1)], 0.012, C['metal'], sides=8)
    for z in (-0.02, 0.0, 0.02):
        m.tube([(0.213, -0.008, z), (0.211, 0.018, z)], 0.0045, C['metal'], sides=4)
    m.star(0.028, 0.008, C['white'], (0.0, -0.005, 0.12))
    m.star(0.028, 0.008, C['white'], (0.0, -0.005, -0.12))
    # wind-up key
    m.cyl(0.009, 0.009, 0.05, C['metal'], (-0.165, 0.07, 0), (0, 0, 0.35), seg=8)
    for s in (1, -1):
        m.torus(0.022, 0.008, C['gold'], (-0.175 + 0, 0.103, s * 0.024), (PI / 2, 0, 0) if False else (0, 0, PI / 2), seg=12, sides=5)
    return m


@model
def frisbee():
    b = M()
    c = C['orange']
    prof = [(0, 0.012), (0.155, 0.006), (0.172, -0.022), (0.186, -0.028), (0.198, -0.016), (0.197, 0.004), (0.182, 0.022), (0.155, 0.032), (0.075, 0.042), (0.0, 0.044)]
    b.lathe(prof, [dark(c, 0.85)] * 2 + [c] * 7, seg=32, smooth=55)
    for R, col, t in ((0.145, C['yellow'], 0.007), (0.12, C['white'], 0.005), (0.09, C['yellow'], 0.007)):
        y = float(np.interp(R, [0, 0.075, 0.155, 0.182], [0.044, 0.042, 0.032, 0.022]))
        b.torus(R, t, col, (0, y, 0), seg=36, sides=5, s=(1, 1, 1))
    b.star(0.066, 0.008, C['teal'], (0, 0.0455, 0), (-PI / 2, 0, 0), bevel=0.0025)
    b.star(0.033, 0.008, C['white'], (0, 0.0485, 0), (-PI / 2, 0, 0))
    m = M(); m.put(b, r=(0.0, 0, 0.0))
    return m


@model
def boomerang():
    m = M()
    wood = C['woodPale']
    pts = [(-0.27, -0.14), (-0.2, -0.04), (-0.1, 0.065), (-0.035, 0.108), (0.0, 0.115), (0.035, 0.108), (0.1, 0.065), (0.2, -0.04), (0.27, -0.14)]
    widths = [0.038, 0.047, 0.055, 0.062, 0.065, 0.062, 0.055, 0.047, 0.038]
    path = [(x, 0, -z) for x, z in pts]
    blade(m, path, widths, 0.018, wood, up=(0, 1, 0), sides=12, steps=3)
    P = [V(*q) for q in path]

    def along(t):
        k = t * (len(P) - 1); i = min(int(k), len(P) - 2); f = k - i
        p = P[i] + (P[i + 1] - P[i]) * f
        d = P[i + 1] - P[i]; d /= np.linalg.norm(d)
        return p, d, np.cross(V(0, 1, 0), d), lerp(widths[i], widths[i + 1], f)

    def band(t, half, col):
        p, d, side, w = along(t)
        for k, c in ((0.0, col),):
            m.box(w * 2.02, 0.006, half * 2, c, p + V(0, 0.0165, 0), (0, math.atan2(d[0], d[2]), 0), bevel=0.0025, seg=1)
    for t, h, c in ((0.07, 0.014, 'red'), (0.14, 0.008, 'teal'), (0.19, 0.005, 'red'), (0.93, 0.014, 'red'), (0.86, 0.008, 'teal'), (0.81, 0.005, 'red')):
        band(t, h, C[c])
    for t0 in (0.27, 0.31, 0.35, 0.39, 0.61, 0.65, 0.69, 0.73):
        p, d, side, w = along(t0)
        dot(m, p + V(0, 0.019, 0), 0.012, C['white'], (1, 0.6, 1))
    m.star(0.04, 0.008, C['orange'], (0, 0.0195, -0.108), (-PI / 2, 0, 0), n=8, inner=0.5)
    dot(m, (0, 0.0245, -0.108), 0.014, C['yellow'], (1, 0.6, 1))
    return m


@model
def umbrella():
    m = M()
    n = 8
    R, H = 0.55, 0.26
    cols = [C['red'], C['yellow'], C['teal'], C['pink'], C['blue'], C['orange'], C['green'], C['purple']]

    def point(u, v, drop=0.0):
        a = u * 2 * PI
        t = (u * n) % 1.0
        between = sin(PI * t)  # 0 on a rib, 1 half way
        rr = R * v * (1 - 0.055 * between * v * v)
        y = H * (1 - v ** 2.1) + 0.045 * between * v ** 4 - drop
        return (sin(a) * rr, y + 0.12, cos(a) * rr)
    us = [(k + t) / n for k in range(n) for t in (0, 0.2, 0.5, 0.8)]
    vs = [1.0, 0.9, 0.74, 0.55, 0.36, 0.18, 0.02]
    surf(m, lambda u, v: point(u, v), us, vs, lambda i, j: cols[i // 4], smooth=45)
    surf(m, lambda u, v: point(u, v, 0.014), us, vs[::-1], lambda i, j: light(cols[i // 4], 0.35), smooth=45)
    rim = [point(u, 1.0) for u in us] ; rimb = [point(u, 1.0, 0.014) for u in us]
    N = len(us)
    m.raw(rim + rimb, [(i, N + i, N + (i + 1) % N, (i + 1) % N) for i in range(N)], [cols[i // 4] for i in range(N)], 40)
    for k in range(n):
        u = k / n
        m.tube([point(u, v, -0.004) for v in (0.03, 0.3, 0.55, 0.78, 1.0)], 0.0065, C['white'], sides=4, steps=2, caps=False)
        lump(m, point(u, 1.01, 0.006), 0.016, C['white'])
        m.tube([(0, 0.17, 0), point(u, 0.55, 0.022)], 0.006, C['metalDark'], sides=4, caps=False)
    m.lathe([(0.05, H + 0.112), (0.024, H + 0.135), (0.014, H + 0.16), (0.022, H + 0.182), (0.018, H + 0.2), (0, H + 0.207)], C['white'], seg=10)
    m.cyl(0.028, 0.028, 0.045, C['metalDark'], (0, 0.17, 0), seg=8)
    m.tube([(0, -0.3, 0), (0, H + 0.11, 0)], 0.014, C['metal'], sides=8)
    hook = [(0, -0.29, 0), (0, -0.39, 0), (0.025, -0.432, 0), (0.07, -0.437, 0), (0.102, -0.408, 0), (0.106, -0.372, 0)]
    m.tube(hook, 0.027, C['wood'], sides=10, steps=3)
    m.cyl(0.031, 0.031, 0.022, C['gold'], (0, -0.29, 0), seg=10)
    return m


@model
def yoyo():
    m = M()
    R = 0.092
    for s in (1, -1):
        q = M()
        prof = [(0.03, 0.0), (0.066, 0.004), (R - 0.006, 0.014), (R, 0.026), (R - 0.006, 0.038), (0.07, 0.048), (0.05, 0.051), (0, 0.052)]
        q.lathe(prof, C['red'], seg=24, smooth=60)
        q.lathe([(0.064, 0.0495), (0.05, 0.053), (0, 0.055)], C['yellow'], seg=24)
        q.star(0.04, 0.008, C['white'], (0, 0.056, 0), (-PI / 2, 0, 0), bevel=0.002)
        q.torus(R - 0.001, 0.0055, C['yellow'], (0, 0.026, 0), seg=28, sides=5)
        m.put(q, (0, 0, s * 0.006), r=(s * PI / 2, 0, 0))
    m.cyl(0.024, 0.024, 0.02, C['woodPale'], (0, 0, 0), (PI / 2, 0, 0), seg=10)
    for k in range(3):
        m.torus(0.03, 0.0065, C['white'], (0, 0, -0.004 + 0.004 * k), (PI / 2, 0, 0), seg=16, sides=4)
    string = [(0.028, 0.012, 0), (0.05, 0.06, 0), (0.078, 0.11, 0), (0.06, 0.165, 0), (0.035, 0.2, 0)]
    m.tube(string, 0.0065, C['white'], sides=5, steps=4)
    m.torus(0.024, 0.008, C['white'], (0.026, 0.222, 0), (PI / 2, 0, 0.3), seg=14, sides=5)
    return m


@model
def dice():
    m = M()
    S = 0.142; b = 0.052
    m.box(2 * S, 2 * S, 2 * S, C['white'], bevel=b, seg=4, smooth=60)
    faces = [(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0)), (V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0)), (V(1, 0, 0), V(0, 0, -1), V(0, 1, 0)),
             (V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0)), (V(0, 1, 0), V(1, 0, 0), V(0, 0, -1)), (V(0, -1, 0), V(1, 0, 0), V(0, 0, 1))]
    # stitched seams along the twelve edges
    e = S - b + b * 0.7071 + 0.001
    for axis in range(3):
        for s1 in (1, -1):
            for s2 in (1, -1):
                pts = []
                for k in range(5):
                    q = [0.0, 0.0, 0.0]
                    q[axis] = lerp(-(S - b), S - b, k / 4)
                    q[(axis + 1) % 3] = s1 * e; q[(axis + 2) % 3] = s2 * e
                    pts.append(tuple(q))
                stitches(m, pts, C['blue'], 0.0075, 0.6)
    pips = {0: [(0, 0)], 4: [(-1, -1), (0, 0), (1, 1)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (-1, 1), (1, -1), (1, 1), (0, 0)],
            5: [(-1, -1), (-1, 1), (1, -1), (1, 1)], 1: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}
    for i, (nrm, ex, ey) in enumerate(faces):
        for a, b2 in pips[i]:
            c = nrm * (S - 0.002) + ex * a * 0.06 + ey * b2 * 0.06
            r = (PI / 2 * nrm[2], 0, 0) if nrm[2] else ((0, 0, -PI / 2 * nrm[0]) if nrm[0] else ((0, 0, 0) if nrm[1] > 0 else (PI, 0, 0)))
            m.lathe([(0.026, 0.0), (0.022, 0.008), (0.0, 0.01)], C['blue'] if i in (0, 3) else C['red'], c, r, seg=12, smooth=40)
    # a loop of ribbon at one corner to hang it by
    m.tube([(S - 0.02, S - 0.012, -S + 0.03), (S + 0.02, S + 0.045, -S + 0.02), (S - 0.02, S + 0.072, -S + 0.01), (S - 0.05, S + 0.035, -S + 0.03), (S - 0.03, S - 0.012, -S + 0.035)], 0.007, C['pink'], sides=5, steps=3)
    return m


@model
def robot():
    m = M()
    tin = C['metal']; blue = C['blue']; red = C['red']
    # body and chest panel
    m.box(0.24, 0.23, 0.17, blue, (0, -0.02, 0), bevel=0.028)
    m.box(0.17, 0.14, 0.02, C['cream'], (0, -0.012, 0.086), bevel=0.008)
    m.cyl(0.033, 0.033, 0.014, C['white'], (-0.036, 0.018, 0.099), (PI / 2, 0, 0), seg=14)
    m.torus(0.033, 0.006, C['dark'], (-0.036, 0.018, 0.105), (PI / 2, 0, 0), seg=12, sides=4)
    m.tube([(-0.036, 0.018, 0.108), (-0.018, 0.035, 0.108)], 0.0045, red, sides=4)
    for i, c in enumerate(('red', 'yellow', 'green')):
        m.cyl(0.015, 0.015, 0.016, C[c], (-0.046 + i * 0.046, -0.048, 0.099), (PI / 2, 0, 0), seg=10)
    for i in range(3):
        m.box(0.044, 0.008, 0.008, C['dark'], (0.038, 0.036 - i * 0.019, 0.097), bevel=0.002, seg=1)
    for sx in (-0.105, 0.105):
        for sy in (-0.115, 0.075):
            dot(m, (sx, sy, 0.085), 0.008, tin)
    m.box(0.245, 0.028, 0.175, C['yellow'], (0, -0.125, 0), bevel=0.008)
    # neck and head
    m.cyl(0.045, 0.055, 0.035, C['metalDark'], (0, 0.11, 0), seg=12)
    m.box(0.19, 0.135, 0.145, tin, (0, 0.19, 0), bevel=0.03)
    for s in (1, -1):
        m.cyl(0.036, 0.036, 0.018, C['white'], (s * 0.045, 0.205, 0.075), (PI / 2, 0, 0), seg=16)
        m.torus(0.036, 0.008, red, (s * 0.045, 0.205, 0.08), (PI / 2, 0, 0), seg=14, sides=4)
        eye(m, (s * 0.043, 0.203, 0.087), 0.018)
        m.cyl(0.032, 0.032, 0.03, C['yellow'], (s * 0.108, 0.19, 0), (0, 0, PI / 2), seg=12)
        m.cyl(0.014, 0.014, 0.02, red, (s * 0.127, 0.19, 0), (0, 0, PI / 2), seg=8)
    m.box(0.085, 0.028, 0.016, C['dark'], (0, 0.15, 0.072), bevel=0.006)
    for i in range(4):
        m.box(0.009, 0.022, 0.008, C['white'], (-0.027 + i * 0.018, 0.15, 0.08), bevel=0.002, seg=1)
    m.tube([(0, 0.25, 0), (0, 0.31, 0)], 0.008, C['metalDark'], sides=6)
    m.cyl(0.03, 0.036, 0.016, C['yellow'], (0, 0.264, 0), seg=12)
    m.ball(0.028, red, (0, 0.33, 0), seg=10)
    # arms
    for s in (1, -1):
        m.ball(0.038, C['yellow'], (s * 0.138, 0.055, 0), seg=10)
        m.tube([(s * 0.148, 0.05, 0), (s * 0.19, -0.02, 0.012), (s * 0.19, -0.08, 0.05)], 0.023, tin, sides=8, steps=4)
        for k in (0.3, 0.55, 0.8):
            pass
        m.torus(0.024, 0.008, C['metalDark'], (s * 0.19, -0.022, 0.013), (0.2, 0, -s * 0.2), seg=10, sides=5)
        m.torus(0.03, 0.014, red, (s * 0.19, -0.11, 0.063), (0, 0, PI / 2), arc=4.6, seg=8, sides=6)
    # legs and feet
    for s in (1, -1):
        m.cyl(0.033, 0.033, 0.11, tin, (s * 0.065, -0.185, 0), seg=10)
        for y in (-0.165, -0.2):
            m.torus(0.034, 0.008, C['metalDark'], (s * 0.065, y, 0), seg=10, sides=4)
        m.box(0.095, 0.055, 0.135, red, (s * 0.068, -0.255, 0.018), bevel=0.022)
        m.box(0.098, 0.014, 0.138, C['dark'], (s * 0.068, -0.283, 0.018), bevel=0.005)
    # wind-up key on the back
    m.cyl(0.014, 0.014, 0.05, C['gold'], (0, -0.02, -0.105), (PI / 2, 0, 0), seg=8)
    for s in (1, -1):
        m.torus(0.033, 0.011, C['gold'], (s * 0.034, -0.02, -0.137), (PI / 2, 0, 0), seg=10, sides=5)
    return m


def cloth_tri(m, pts, th, c, bulge=0.0, n=6, at=(0, 0, 0)):
    """A sail: triangle A-B-C with thickness, bellied towards +z."""
    A, B, C_ = [V(*p) for p in pts]
    for side, flip in ((1, False), (-1, True)):
        P, idx = [], {}
        for i in range(n + 1):
            for j in range(n + 1 - i):
                u, v = i / n, j / n; w = 1 - u - v
                z = bulge * 27 * u * v * w + side * th / 2
                idx[(i, j)] = len(P); P.append(A * w + B * u + C_ * v + V(0, 0, z))
        f = []
        for i in range(n):
            for j in range(n - i):
                f.append((idx[(i, j)], idx[(i + 1, j)], idx[(i, j + 1)]))
                if i + j < n - 1: f.append((idx[(i + 1, j)], idx[(i + 1, j + 1)], idx[(i, j + 1)]))
        area = np.cross(B - A, C_ - A)[2]
        if (area < 0) != flip: f = [q[::-1] for q in f]
        m.raw(P, f, c, 60, at)
    # edge strip
    edge = []
    for a, b in ((A, B), (B, C_), (C_, A)):
        edge.append(a)
    m.tube([edge[0], edge[1], edge[2], edge[0]], th * 0.6, c, at=at, sides=4, curve=False, caps=False)


@model
def boat():
    m = M()

    def hull_outline(y, k, stern, bow_):
        out = []
        for i in range(32):
            a = i / 32 * 2 * PI
            cx, sn = cos(a), sin(a)
            x = math.copysign(abs(cx) ** 0.75, cx) * (bow_ if cx > 0 else stern)
            z = math.copysign(abs(sn) ** 0.9, sn) * k
            if cx > 0: z *= 1 - 0.45 * cx ** 3
            out.append((x, y, -z))
        return out
    levels = [(-0.215, 0.028, 0.14, 0.15), (-0.2, 0.055, 0.165, 0.18), (-0.168, 0.078, 0.19, 0.212), (-0.135, 0.085, 0.202, 0.23), (-0.12, 0.087, 0.205, 0.234), (-0.108, 0.088, 0.206, 0.237), (-0.096, 0.086, 0.206, 0.238)]
    cols = [C['redDark'], C['blue'], C['blue'], C['white'], C['white'], C['red']]
    n = 32
    P = [p for y, k, st, bw in levels for p in hull_outline(y, k, st, bw)]
    f, fc = [], []
    for j in range(len(levels) - 1):
        for i in range(n):
            l = (i + 1) % n
            f.append((j * n + i, j * n + l, (j + 1) * n + l, (j + 1) * n + i)); fc.append(cols[j])
    m.raw(P, f, fc, 45)
    fan(m, hull_outline(-0.215, 0.028, 0.14, 0.15)[::-1], C['redDark'])
    fan(m, hull_outline(-0.098, 0.079, 0.198, 0.228), C['woodPale'])
    top = hull_outline(-0.093, 0.083, 0.202, 0.233)
    m.tube(top + top[:1], 0.011, C['woodDark'], sides=6, curve=False, caps=False)
    for z in (-0.035, 0.0, 0.035):
        m.tube([(-0.17, -0.096, z), (0.16, -0.096, z)], 0.0028, C['wood'], sides=4)
    m.box(0.085, 0.035, 0.08, C['cream'], (-0.11, -0.08, 0), bevel=0.012)
    m.box(0.095, 0.014, 0.09, C['red'], (-0.11, -0.058, 0), bevel=0.006)
    for s in (1, -1):
        for x in (-0.128, -0.092):
            dot(m, (x, -0.078, s * 0.041), 0.012, C['blueDark'], (1, 1, 0.4))
    m.tube([(0.015, -0.1, 0), (0.015, 0.232, 0)], 0.009, C['woodDark'], sides=8)
    m.ball(0.015, C['gold'], (0.015, 0.24, 0), seg=8)
    cloth_tri(m, [(0.03, -0.055, 0), (0.2, -0.055, 0), (0.028, 0.2, 0)], 0.008, C['white'], 0.028)
    cloth_tri(m, [(-0.165, -0.035, 0), (0.0, -0.035, 0), (0.002, 0.195, 0)], 0.008, C['red'], 0.028)
    for t in (0.35,):
        pass
    m.star(0.03, 0.006, C['yellow'], (0.085, 0.015, 0.031), (0, 0.12, 0))
    m.tube([(0.015, -0.045, 0), (-0.17, -0.045, 0)], 0.0065, C['woodDark'], sides=6)
    m.prism([(0, -0.024), (-0.075, -0.002), (0, 0.024)], 0.007, C['yellow'], (0.012, 0.207, 0), bevel=0.002)
    return m


@model
def kite():
    m = M()
    T, L, B, R_ = V(0, 0.45, 0), V(-0.31, 0.14, -0.035), V(0, -0.42, 0), V(0.31, 0.14, -0.035)
    Cn = V(0, 0.14, 0.022)
    th = V(0, 0, 0.012)
    for a, b, c, col in ((T, L, Cn, 'red'), (R_, T, Cn, 'yellow'), (L, B, Cn, 'blue'), (B, R_, Cn, 'green')):
        P = [a, b, c, a - th, b - th, c - th]
        m.raw(P, [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], [C[col], light(C[col], 0.3), C[col], C[col], C[col]], 0)
    for a, b in ((T, L), (L, B), (B, R_), (R_, T)):
        m.tube([a - th / 2, b - th / 2], 0.0095, C['white'], sides=6)
    m.tube([T + V(0, 0, 0.004), Cn + V(0, 0, 0.004), B + V(0, 0, 0.004)], 0.007, C['woodPale'], sides=5, curve=False)
    m.tube([L + V(0, 0, 0.004), Cn + V(0, 0, 0.004), R_ + V(0, 0, 0.004)], 0.007, C['woodPale'], sides=5, curve=False)
    # happy face
    for s in (1, -1):
        eye(m, (s * 0.062, 0.195, 0.026), 0.026, (s * 0.1, 0, 1), white=True)
    m.tube([(-0.07, 0.085, 0.022), (-0.035, 0.055, 0.025), (0, 0.047, 0.028), (0.035, 0.055, 0.025), (0.07, 0.085, 0.022)], 0.008, C['dark'], sides=6, steps=3)
    tail = [B, V(0.05, -0.5, 0.01), V(0.015, -0.585, 0), V(-0.065, -0.64, 0.01), V(-0.045, -0.72, 0), V(0.035, -0.77, 0)]
    m.tube(tail, 0.0065, C['white'], sides=5, steps=4)
    for p, c, a in ((tail[1], 'pink', 0.55), (tail[3], 'yellow', -0.6), (tail[5], 'teal', 0.4)):
        for s in (1, -1):
            m.prism([(0, 0), (s * 0.075, 0.042), (s * 0.062, 0.0), (s * 0.075, -0.042)], 0.014, C[c], p, (0, 0, a), bevel=0.004)
        lump(m, p + V(0, 0, 0.006), 0.019, light(C[c], 0.3), smooth=80)
    q = M(); q.put(m, s=0.76)
    return q


# ------------------------------------------------------------------ HOME AND CAFE
def handle(m, pts, r, c, sides=8, steps=4):
    return m.tube(pts, r, c, sides=sides, steps=steps, caps=False)


def vessel(m, prof_out, wall, c, at=(0, 0, 0), seg=24, inside=None, rim=None, bottom=None, smooth=50):
    """An open container from its outer profile [(r, y)] bottom to top; hollow with a rounded rim."""
    out = list(prof_out)
    R, top = out[-1]
    inner = [(max(r - wall, 0), y) for r, y in out[::-1]]
    y0 = out[0][1] + (bottom if bottom is not None else wall)
    inner = [(r, max(y, y0)) for r, y in inner]
    p = [(0, out[0][1])] + out + [(R - wall * 0.15, top + wall * 0.42), (R - wall * 0.5, top + wall * 0.55), (R - wall * 0.85, top + wall * 0.42)] + inner + [(0, y0)]
    cc = c if isinstance(c, list) else [c] * len(out)
    rc = rim if rim is not None else cc[-1]
    cols = [cc[0]] + [cc[min(i, len(cc) - 1)] for i in range(len(out) - 1)] + [rc] * 4 + [inside if inside is not None else cc[-1]] * (len(inner))
    return m.lathe(p, cols, at, seg=seg, smooth=smooth)


@model
def cup():
    m = M()
    white = C['white']; blue = C['blue']
    m.lathe([(0, -0.062), (0.06, -0.062), (0.072, -0.055), (0.112, -0.042), (0.114, -0.035), (0.102, -0.034), (0.07, -0.046), (0, -0.048)],
            [white, white, white, blue, blue, white, white], seg=24, smooth=50)
    vessel(m, [(0.042, -0.046), (0.062, -0.028), (0.072, 0.0), (0.075, 0.03), (0.077, 0.052)], 0.009, [white, white, blue, white], rim=blue, seg=24)
    m.lathe([(0.066, 0.042), (0.04, 0.045), (0.0, 0.046)], mix('woodDark', 'wood', 0.25), seg=24)
    m.tube([(0.02, 0.046, 0.008), (-0.01, 0.0475, 0.02), (-0.024, 0.047, -0.004), (0.0, 0.0472, -0.022), (0.018, 0.047, -0.006)], 0.0045, C['woodPale'], sides=4, steps=3)
    handle(m, [(0.07, 0.038, 0), (0.11, 0.038, 0), (0.118, 0.008, 0), (0.098, -0.02, 0), (0.062, -0.022, 0)], 0.012, white)
    for i in range(7):
        a = i / 7 * 2 * PI + 0.9
        dot(m, (sin(a) * 0.0725, 0.012, cos(a) * 0.0725), 0.008, blue, (1, 1.3, 1))
    # a little spoon on the saucer
    m.tube([(-0.045, -0.038, 0.072), (0.02, -0.031, 0.094)], 0.0055, C['metal'], sides=6)
    m.ball(0.016, C['metal'], (-0.055, -0.037, 0.068), (1.35, 0.4, 0.9), (0, -0.33, 0), seg=8)
    return m


@model
def plate():
    m = M()
    white = C['white']; blue = C['blueLight']
    prof = [(0, -0.018), (0.1, -0.018), (0.108, -0.01), (0.165, 0.008), (0.178, 0.016), (0.172, 0.022), (0.158, 0.018), (0.118, 0.006), (0.108, -0.002), (0.085, -0.004), (0.0, -0.004)]
    m.lathe(prof, [white, white, white, C['blue'], C['blue'], white, blue, white, white, white], seg=30, smooth=45)
    for i in range(12):
        a = i / 12 * 2 * PI
        dot(m, (sin(a) * 0.14, 0.0135, cos(a) * 0.14), 0.0095, C['blue'], (1, 0.5, 1))
    m.torus(0.058, 0.004, C['blue'], (0, -0.003, 0), seg=24, sides=4)
    for i in range(6):
        a = i / 6 * 2 * PI
        m.ball(0.019, blue, (sin(a) * 0.024, -0.0035, cos(a) * 0.024), (0.75, 0.15, 1.25), (0, a, 0), seg=8)
    dot(m, (0, -0.002, 0), 0.012, C['yellow'], (1, 0.4, 1))
    return m


@model
def juice():
    m = M()
    glass = mix('glass', 'white', 0.45)
    juice_ = mix('orange', 'yellow', 0.2)
    m.lathe([(0, -0.11), (0.05, -0.11), (0.055, -0.102), (0.058, -0.08)], glass, seg=20)
    m.lathe([(0.058, -0.08), (0.066, 0.05)], juice_, seg=20)
    m.lathe([(0.066, 0.05), (0.07, 0.092), (0.066, 0.099), (0.062, 0.092), (0.059, 0.058)], glass, seg=20)
    m.lathe([(0.059, 0.058), (0.02, 0.064), (0.0, 0.065)], light(juice_, 0.3), seg=20)
    for y in (-0.05, 0.01):
        pass
    m.tube([(-0.01, -0.02, -0.01), (0.028, 0.1, -0.012), (0.042, 0.142, -0.012), (0.085, 0.158, -0.012)], 0.0095, C['red'], sides=8, steps=3)
    for t in (0.25, 0.6):
        p = V(0.028, 0.1, -0.012) * (1 - t) + V(0.042, 0.142, -0.012) * t
        m.torus(0.0102, 0.0038, C['white'], p, (0, 0, -0.32), seg=8, sides=4)
    # orange slice on the rim
    q = M()
    q.cyl(0.048, 0.048, 0.014, C['orange'], (0, 0, 0), (PI / 2, 0, 0), seg=18, bevel=0.003)
    for side in (1, -1):
        q.cyl(0.039, 0.039, 0.004, C['cream'], (0, 0, side * 0.007), (PI / 2, 0, 0), seg=18, bevel=0)
        for i in range(6):
            a = i / 6 * 2 * PI
            fan(q, [(sin(a) * 0.006, cos(a) * 0.006, side * 0.0102), (sin(a - 0.4) * 0.033, cos(a - 0.4) * 0.033, side * 0.0102), (sin(a) * 0.035, cos(a) * 0.035, side * 0.0102), (sin(a + 0.4) * 0.033, cos(a + 0.4) * 0.033, side * 0.0102)][::-side], mix('orange', 'yellow', 0.35))
    m.put(q, (-0.068, 0.096, 0.012), r=(0, 0.25, 0.4))
    highlight_strip = [(-0.04, -0.07, 0.044), (-0.045, 0.03, 0.05)]
    m.tube(highlight_strip, 0.005, C['white'], sides=4)
    return m


@model
def tray():
    m = M()
    R = 0.27
    wood = C['woodPale']; dk = C['wood']
    m.lathe([(0, -0.012), (R - 0.02, -0.012), (R - 0.005, -0.006), (R, 0.022), (R - 0.008, 0.032), (R - 0.022, 0.026), (R - 0.028, 0.004), (0, 0.004)], [dk, dk, dk, dk, dk, dk, wood], seg=32, smooth=40)
    for rr, c in ((0.19, C['terra']), (0.11, C['teal'])):
        m.torus(rr, 0.006, c, (0, 0.003, 0), seg=32, sides=4)
    for i in range(8):
        a = i / 8 * 2 * PI
        m.ball(0.035, C['terra'], (sin(a) * 0.052, 0.0035, cos(a) * 0.052), (0.5, 0.12, 1.2), (0, a, 0), seg=8)
    m.cyl(0.022, 0.022, 0.008, C['yellow'], (0, 0.006, 0), seg=12, bevel=0.002)
    for i in range(12):
        a = (i + 0.5) / 12 * 2 * PI
        dot(m, (sin(a) * 0.15, 0.005, cos(a) * 0.15), 0.012, C['yellow'] if i % 2 else C['teal'], (1, 0.45, 1))
    for s in (1, -1):
        m.tube([(s * 0.245, 0.02, -0.085), (s * 0.3, 0.045, -0.06), (s * 0.31, 0.047, 0.06), (s * 0.245, 0.02, 0.085)], 0.013, C['metalDark'], sides=8, steps=4)
    return m


def flower5(m, c, r, col, mid, tilt=(0, 0, 0), yaw=None):
    """A five petal flower. With yaw it stands facing outwards in that direction."""
    q = M()
    for i in range(5):
        a = i / 5 * 2 * PI
        lump(q, (sin(a) * r * 0.6, 0, cos(a) * r * 0.6), r * 0.66, col, (1, 0.45, 1), (0, a, 0), smooth=70)
    dot(q, (0, r * 0.28, 0), r * 0.34, mid, (1, 0.8, 1))
    if yaw is None:
        m.put(q, c, r=tilt)
    else:
        w = M(); w.put(q, r=(PI / 2, 0, 0)); m.put(w, c, ry=yaw)


@model
def pot():
    m = M()
    terra = C['terra']; dk = C['terraDark']
    vessel(m, [(0.13, -0.25), (0.142, -0.235), (0.19, 0.0), (0.2, 0.0)], 0.022, terra, rim=dk, seg=22, smooth=40)
    m.lathe([(0.196, -0.008), (0.228, -0.004), (0.232, 0.05), (0.22, 0.066), (0.19, 0.064), (0.18, 0.04)], dk, seg=22, smooth=40)
    m.lathe([(0.182, 0.035), (0.09, 0.052), (0.0, 0.058)], C['woodDark'], seg=22)
    m.torus(0.171, 0.01, dk, (0, -0.098, 0), seg=24, sides=5)
    for i in range(7):
        a = i / 7 * 2 * PI + 0.2
        dot(m, (sin(a) * 0.183, -0.052, cos(a) * 0.183), 0.017, C['cream'], (1, 1, 1))
    rnd = random.Random(12)
    greens = [C['greenDark'], C['green'], C['greenDeep']]
    # round geranium leaves
    for i in range(14):
        a = i * 2.39996; rr = 0.07 + 0.12 * ((i * 0.37) % 1)
        y = 0.09 + 0.13 * (1 - rr / 0.19) + rnd.uniform(-0.015, 0.03)
        q = M()
        pts = []
        for k in range(12):
            b = k / 12 * 2 * PI
            rad = 0.068 * (1 + 0.09 * cos(b * 6)) * (0.55 if abs(b - PI) < 0.3 else 1)
            pts.append((sin(b) * rad, cos(b) * rad))
        q.prism(pts, 0.012, greens[i % 3], bevel=0.004)
        q.torus(0.034, 0.004, light(greens[i % 3], 0.22), (0, 0, 0.0065), (PI / 2, 0, 0), seg=8, sides=3)
        q2 = M(); q2.put(q, r=(-PI / 2, 0, 0))
        m.put(q2, (sin(a) * rr, y, cos(a) * rr), r=(cos(a) * 0.55, 0, -sin(a) * 0.55))
    for (x, y, z, c) in ((0.02, 0.34, 0.01, 'pink'), (0.13, 0.27, 0.07, 'red'), (-0.125, 0.29, 0.03, 'red'), (-0.02, 0.265, 0.14, 'pink'), (0.04, 0.3, -0.12, 'red')):
        m.tube([(x * 0.4, 0.06, z * 0.4), (x, y - 0.02, z)], 0.008, C['greenDark'], sides=5)
        base = mix('pink', 'white', 0.1) if c == 'pink' else C['red']
        for k in range(5):
            a = k * 2.39996
            d = 0.0 if k == 0 else 0.042
            flower5(m, (x + sin(a) * d, y + (0.022 if k == 0 else rnd.uniform(-0.008, 0.006)), z + cos(a) * d), 0.033, base if k % 3 else light(base, 0.18), C['yellow'], (cos(a) * 0.45, 0, -sin(a) * 0.45))
    return m


@model
def poinsettia():
    m = M()
    wrap = C['gold']
    vessel(m, [(0.11, -0.22), (0.12, -0.205), (0.16, -0.015), (0.175, -0.01), (0.178, 0.028)], 0.02, [C['terra'], C['terra'], C['terraDark'], C['terraDark']], seg=20, smooth=40)
    m.lathe([(0.157, 0.012), (0.08, 0.026), (0.0, 0.03)], C['woodDark'], seg=20)
    m.torus(0.146, 0.013, C['cream'], (0, -0.095, 0), seg=24, sides=5)
    bow(m, (0, -0.095, 0.162), C['greenDeep'], 0.7)

    def bract(a, base_r, L, w, y, lift, c):
        d = V(sin(a), 0, cos(a))
        pts = [d * base_r + V(0, y, 0), d * (base_r + L * 0.45) + V(0, y + lift, 0), d * (base_r + L * 0.78) + V(0, y + lift * 0.85, 0), d * (base_r + L) + V(0, y + lift * 0.45, 0)]
        blade(m, pts, [w * 0.18, w, w * 0.6, 0.002], 0.006, c, sides=6, steps=3)
        m.tube([pts[0] + V(0, 0.0075, 0), pts[1] + V(0, 0.0075, 0), pts[2] + V(0, 0.0065, 0)], [0.0035, 0.003, 0.0015], light(c, 0.3), sides=3, steps=2, caps=False)
    for i in range(7):
        bract(i / 7 * 2 * PI + 0.25, 0.03, 0.21, 0.062, 0.05 + 0.006 * (i % 2), 0.055, C['greenDeep'] if i % 2 else C['greenDark'])
    for i in range(7):
        bract(i / 7 * 2 * PI + 0.7, 0.012, 0.19, 0.056, 0.11 + 0.008 * (i % 2), 0.05, C['red'])
    for i in range(6):
        bract(i / 6 * 2 * PI + 0.2, 0.008, 0.125, 0.04, 0.15 + 0.006 * (i % 2), 0.036, mix('red', 'pink', 0.12))
    m.tube([(0, 0.02, 0), (0, 0.15, 0)], 0.018, C['greenDark'], sides=6)
    for i in range(9):
        a = i * 2.39996; r = 0.0 if i == 0 else 0.012 + 0.0026 * i
        lump(m, (sin(a) * r, 0.178 - r * 0.25, cos(a) * r), 0.012, C['yellow'] if i % 3 else C['lime'], smooth=70)
    return m


@model
def can():
    m = M()
    R = 0.11; H = 0.265
    metal = C['metal']; md = C['metalDark']
    r = R - 0.004
    m.lathe([(0, -H / 2 + 0.008), (R - 0.016, -H / 2 + 0.008), (R - 0.012, -H / 2), (R, -H / 2), (R, -H / 2 + 0.016), (r, -H / 2 + 0.02), (r, H / 2 - 0.02), (R, H / 2 - 0.016), (R, H / 2), (R - 0.012, H / 2), (R - 0.016, H / 2 - 0.008), (0.062, H / 2 - 0.008), (0.056, H / 2 - 0.004), (0.048, H / 2 - 0.008), (0, H / 2 - 0.008)],
            [md, md, metal, metal, metal, metal, metal, metal, metal, md, metal, md, md, metal], seg=28, smooth=35)
    lab = C['red']
    m.lathe([(r, -0.09), (R - 0.0015, -0.09), (R - 0.0015, -0.066), (R - 0.0015, 0.066), (R - 0.0015, 0.09), (r, 0.09)], [C['cream'], C['cream'], lab, C['cream'], C['cream']], seg=28, smooth=35)
    # an orange with a leaf on the front of the label
    def stuck(x, y, z_extra, rad, c, sy=1.0):
        pts = []
        for i in range(14):
            a = i / 14 * 2 * PI
            px, py = x + cos(a) * rad, y + sin(a) * rad * sy
            th = px / R
            pts.append((sin(th) * (R - 0.0015 + z_extra), py, cos(th) * (R - 0.0015 + z_extra)))
        cth = x / R
        fan(m, pts, c, centre=(sin(cth) * (R + z_extra), y, cos(cth) * (R + z_extra)), smooth=70)
    for x0 in (0.0, PI * R):
        stuck(x0, -0.004, 0.0012, 0.048, C['cream'])
        stuck(x0, -0.006, 0.0024, 0.038, C['orange'])
        stuck(x0 - 0.012 if x0 == 0 else x0 - 0.012, 0.006, 0.0036, 0.008, light(C['orange'], 0.45))
        stuck(x0 + 0.02, 0.038, 0.0036, 0.018, C['greenDark'], 0.55)
    for i in range(4):
        for sg in (1, -1):
            x = sg * 0.085 + (0.0)
            stuck(x, -0.045 + i * 0.03, 0.001, 0.007, C['yellow'])
    # pull ring on the lid
    m.torus(0.02, 0.0055, metal, (0.0, H / 2 - 0.004, 0.022), seg=14, sides=5, s=(1, 0.8, 1.2))
    dot(m, (0, H / 2 - 0.006, -0.004), 0.009, md, (1, 0.6, 1))
    return m


@model
def radio():
    m = M()
    red = mix('red', 'orange', 0.15)
    m.box(0.5, 0.3, 0.17, red, bevel=0.055, seg=3)
    m.box(0.45, 0.245, 0.02, C['cream'], (0, -0.005, 0.082), bevel=0.01)
    # speaker with slats
    m.cyl(0.092, 0.092, 0.012, C['woodDark'], (-0.105, -0.008, 0.092), (PI / 2, 0, 0), seg=24, bevel=0.004)
    for i in range(6):
        y = -0.063 + i * 0.022
        w = 2 * math.sqrt(max(0.0001, 0.08 ** 2 - (y + 0.008) ** 2))
        m.box(w, 0.009, 0.01, C['wood'], (-0.105, y, 0.1), bevel=0.003, seg=1)
    m.torus(0.094, 0.009, C['metal'], (-0.105, -0.008, 0.096), (PI / 2, 0, 0), seg=28, sides=6)
    # dial window and knobs
    m.box(0.165, 0.07, 0.012, C['dark'], (0.107, 0.052, 0.093), bevel=0.006)
    m.box(0.145, 0.05, 0.008, C['seaLight'], (0.107, 0.052, 0.098), bevel=0.003)
    for i in range(7):
        m.box(0.0045, 0.014 if i % 3 else 0.024, 0.004, C['navy'], (0.048 + i * 0.0197, 0.062, 0.102), bevel=0)
    m.box(0.007, 0.048, 0.005, C['red'], (0.13, 0.05, 0.1035), bevel=0.001, seg=1)
    for x in (0.066, 0.155):
        m.cyl(0.031, 0.033, 0.03, C['dark'], (x, -0.055, 0.1), (PI / 2, 0, 0), seg=16)
        m.cyl(0.017, 0.017, 0.012, C['metal'], (x, -0.055, 0.118), (PI / 2, 0, 0), seg=12)
        m.box(0.006, 0.022, 0.008, C['white'], (x, -0.044, 0.116), (0, 0, 0.5 if x < 0.1 else -0.8), bevel=0.001, seg=1)
    # handle and aerial
    m.tube([(-0.15, 0.145, 0), (-0.13, 0.205, 0), (0.13, 0.205, 0), (0.15, 0.145, 0)], 0.02, C['woodDark'], sides=10, steps=5)
    for x in (-0.15, 0.15):
        m.cyl(0.028, 0.03, 0.016, C['metal'], (x, 0.152, 0), seg=14)
    m.tube([(0.2, 0.14, -0.05), (0.33, 0.37, -0.05)], 0.0075, C['metal'], sides=6)
    m.ball(0.017, C['metalDark'], (0.332, 0.374, -0.05), seg=10)
    for x in (-0.19, 0.19):
        for z in (-0.05, 0.05):
            m.cyl(0.02, 0.018, 0.02, C['dark'], (x, -0.156, z), seg=10)
    return m


@model
def book():
    m = M()
    cov = C['blue']; page = C['cream']
    for y in (-0.028, 0.028):
        m.box(0.275, 0.013, 0.35, cov, (0.004, y, 0), bevel=0.005)
    m.tube([(-0.128, 0.0, -0.163), (-0.128, 0.0, 0.163)], 0.0345, cov, sides=12, curve=False, caps=False)
    for z in (-0.175, 0.175):
        fan(m, [(-0.128 + cos(a) * 0.0345, sin(a) * 0.0345, z - math.copysign(0.012, z)) for a in [i / 12 * 2 * PI for i in range(12)]][::(1 if z > 0 else -1)], cov)
    m.box(0.255, 0.044, 0.33, page, (0.001, 0, 0), bevel=0.004)
    for y in (-0.012, 0.0, 0.012):
        m.tube([(-0.11, y, 0.1655), (0.128, y, 0.1655)], 0.0022, C['sandDark'], sides=3, caps=False)
        m.tube([(0.129, y, -0.16), (0.129, y, 0.165)], 0.0022, C['sandDark'], sides=3, caps=False)
    for z in (-0.11, 0.11):
        m.tube([(-0.128, 0.0, z - 0.007), (-0.128, 0.0, z + 0.007)], 0.0368, C['gold'], sides=12, curve=False, caps=False)
    for sx in (0.12,):
        for sz in (-0.155, 0.155):
            m.prism([(0.022, 0.022), (-0.028, 0.022), (0.022, -0.028)], 0.005, C['gold'], (sx, 0.036, sz), (-PI / 2, 0, 0) if sz < 0 else (PI / 2, 0, 0), bevel=0.0015)
    m.prism([(-0.075, -0.09), (0.075, -0.09), (0.085, 0), (0.075, 0.09), (-0.075, 0.09), (-0.085, 0)], 0.006, C['cream'], (0.012, 0.0365, 0), (-PI / 2, 0, 0), bevel=0.002)
    m.star(0.048, 0.006, C['yellow'], (0.012, 0.041, -0.018), (-PI / 2, 0, 0))
    for z, w in ((0.048, 0.09), (0.068, 0.06)):
        m.box(w, 0.004, 0.009, C['navy'], (0.012, 0.0405, z), bevel=0.001, seg=1)
    blade(m, [(0.02, 0.0, 0.155), (0.025, 0.0, 0.19), (0.035, -0.022, 0.205)], [0.016, 0.016, 0.017], 0.003, C['red'], steps=3)
    return m


@model
def wateringcan():
    m = M()
    body = C['teal']; dk = dark(body, 0.8)
    vessel(m, [(0.12, -0.14), (0.14, -0.125), (0.145, 0.0), (0.13, 0.11), (0.115, 0.13)], 0.012, body, rim=dk, inside=dk, seg=22)
    for y, rr in ((-0.095, 0.1435), (0.07, 0.1385)):
        m.torus(rr, 0.008, C['yellow'], (0, y, 0), seg=28, sides=5)
    m.tube([(0.11, -0.07, 0), (0.2, -0.005, 0), (0.285, 0.085, 0), (0.33, 0.128, 0)], [0.045, 0.032, 0.022, 0.019], body, sides=10, steps=4)
    m.lathe([(0.02, -0.01), (0.03, 0.01), (0.06, 0.04), (0.064, 0.05), (0.058, 0.06), (0.03, 0.068), (0.0, 0.07)], [dk, dk, C['yellow'], C['yellow'], C['yellow'], C['yellow']], (0.33, 0.128, 0), (0, 0, -0.85), seg=16)
    ax, ay = sin(0.85), cos(0.85)
    for i in range(7):
        a = i / 6 * 2 * PI
        k = 0.0 if i == 6 else 0.028
        p = V(0.33, 0.128, 0) + V(ax, ay, 0) * (0.068 - k * 0.12) + V(ay * cos(a), -ax * cos(a), sin(a)) * k
        dot(m, p, 0.007, C['woodDark'])
    m.tube([(0.175, -0.028, 0), (0.1, 0.11, 0)], 0.01, dk, sides=6)
    m.tube([(-0.11, 0.09, 0), (-0.19, 0.105, 0), (-0.228, 0.02, 0), (-0.205, -0.08, 0), (-0.135, -0.09, 0)], 0.021, dk, sides=8, steps=4)
    m.tube([(0.085, 0.125, 0), (0.055, 0.215, 0), (-0.045, 0.22, 0), (-0.085, 0.13, 0)], 0.019, dk, sides=8, steps=4)
    flower5(m, (0, -0.01, 0.146), 0.044, C['white'], C['orange'], (PI / 2, 0, 0))
    return m


@model
def broom():
    m = M()
    stick = C['woodPale']
    m.tube([(0, -0.36, 0), (0, 0.74, 0)], 0.026, stick, sides=10)
    m.torus(0.027, 0.01, C['red'], (0, 0.68, 0), seg=12, sides=5)
    m.torus(0.02, 0.006, C['dark'], (0, 0.775, 0), (PI / 2, 0, 0), seg=12, sides=5)
    straw = mix('yellow', 'wood', 0.45); s2 = mix('yellow', 'woodPale', 0.4)
    m.cyl(0.037, 0.05, 0.07, C['red'], (0, -0.385, 0), seg=14)
    rnd = random.Random(2)
    n = 13
    for row, zz, off in ((0, -0.028, 0.0), (1, 0.0, 0.5), (2, 0.028, 0.0)):
        for i in range(n if row != 1 else n - 1):
            t = (i + off) / (n - 1)
            x = lerp(-1, 1, t)
            end = V(x * 0.18 + rnd.uniform(-0.008, 0.008), -0.645 + abs(x) * 0.028 + rnd.uniform(-0.014, 0.014), zz * 1.75)
            m.tube([V(x * 0.03, -0.39, zz * 0.3), V(x * 0.09, -0.47, zz * 1.25), end], [0.012, 0.0145, 0.0105], straw if (i + row) % 2 else s2, sides=4, steps=2)
    for y, w, c in ((-0.455, 0.086, 'red'), (-0.492, 0.11, 'teal')):
        blade(m, [(-w, y - 0.008, 0), (-w * 0.5, y, 0), (w * 0.5, y, 0), (w, y - 0.008, 0)], 0.01, 0.046, C[c], up=(0, 0, 1), sides=10, steps=3)
    return m


@model
def gnome():
    m = M()
    coat = C['blue']
    # boots
    for s in (1, -1):
        m.ball(0.07, C['woodDark'], (s * 0.075, -0.305, 0.055), (0.95, 0.65, 1.35), seg=12)
    m.cyl(0.165, 0.18, 0.035, C['greenDark'], (0, -0.34, 0.0), seg=20) if False else None
    m.loft([(-0.3, 0.12, 0.1), (-0.265, 0.16, 0.135), (-0.18, 0.15, 0.128), (-0.08, 0.115, 0.1), (-0.015, 0.075, 0.07)], coat, seg=18, steps=2)
    m.torus(0.142, 0.022, C['woodDark'], (0, -0.19, 0), seg=26, sides=6, s=(1, 1, 0.87))
    m.box(0.05, 0.047, 0.018, C['gold'], (0, -0.19, 0.142), bevel=0.008)
    m.box(0.024, 0.022, 0.02, C['woodDark'], (0, -0.19, 0.145), bevel=0.004)
    # arms and hands
    for s in (1, -1):
        m.tube([(s * 0.095, -0.05, 0), (s * 0.165, -0.11, 0.03), (s * 0.155, -0.175, 0.085)], [0.043, 0.038, 0.035], coat, sides=10, steps=3)
        m.ball(0.037, C['skin'], (s * 0.142, -0.192, 0.108), seg=10)
    # face
    m.ball(0.105, C['skin'], (0, 0.055, 0.005), seg=16)
    for s in (1, -1):
        eye(m, (s * 0.039, 0.092, 0.1), 0.0145, (s * 0.25, 0, 1))
        m.ball(0.024, C['pinkLight'], (s * 0.07, 0.053, 0.079), (1, 0.8, 0.55), (0, s * 0.7, 0), seg=8)
        m.ball(0.033, C['skin'], (s * 0.105, 0.06, 0.0), (0.55, 1, 0.8), seg=8)
        m.tube([(s * 0.018, 0.121, 0.103), (s * 0.044, 0.132, 0.099), (s * 0.068, 0.12, 0.085)], [0.008, 0.011, 0.006], C['white'], sides=6, steps=3)
    m.ball(0.033, mix('skin', 'pink', 0.3), (0, 0.06, 0.121), seg=12)
    # big soft beard and moustache
    beard = [('ball', 0.062, (0, -0.04, 0.09), (1.25, 1, 0.7)), ('ball', 0.042, (0.065, -0.005, 0.082)), ('ball', 0.042, (-0.065, -0.005, 0.082)),
             ('ball', 0.045, (0, -0.09, 0.105), (1, 1.1, 0.7)), ('tube', [(0, -0.11, 0.105), (0.004, -0.15, 0.125)], [0.03, 0.008]),
             ('ball', 0.03, (0.082, 0.035, 0.05)), ('ball', 0.03, (-0.082, 0.035, 0.05))]
    m.clay(beard, C['white'], voxel=0.009, smooth_iter=3, keep=0.14)
    for s in (1, -1):
        m.tube([(s * 0.004, 0.033, 0.117), (s * 0.04, 0.02, 0.125), (s * 0.078, 0.027, 0.102)], [0.018, 0.021, 0.004], C['white'], sides=8, steps=3)
    # tall red hat, tipping over
    m.lathe([(0.118, 0.118), (0.125, 0.135), (0.108, 0.15)], C['redDark'], seg=18)
    m.tube([(0, 0.135, -0.005), (0, 0.215, -0.005), (0.012, 0.295, -0.01), (0.045, 0.36, -0.015), (0.095, 0.388, -0.015)], [0.108, 0.075, 0.048, 0.027, 0.012], C['red'], sides=14, steps=3, caps=False)
    m.ball(0.022, C['yellow'], (0.104, 0.386, -0.015), seg=8)
    return m


def garment(m, outline, depth, c, bevel=0.014, at=(0, 0, 0), wave=0.012, kx=13.0, smooth=50):
    """A soft flat piece of cloth facing +z, with a gentle ripple."""
    q = M()
    q.prism(outline, depth, c, bevel=bevel, smooth=smooth)
    m.put(q, at)
    return m


def ripple(m, amp=0.02, kx=13.0, ky=0.0):
    return m.warp(lambda p: p + np.stack([np.zeros(len(p)), np.zeros(len(p)), amp * np.sin(p[:, 0] * kx + p[:, 1] * ky)], 1))


def densify(pts, step=0.05):
    out = []
    for i in range(len(pts)):
        a, b = V(pts[i][0], pts[i][1], 0), V(pts[(i + 1) % len(pts)][0], pts[(i + 1) % len(pts)][1], 0)
        n = max(1, int(np.linalg.norm(b - a) / step))
        for k in range(n):
            q = a + (b - a) * k / n; out.append((q[0], q[1]))
    return out


def sheet(m, xs, ys, half_t, c, wave=None, inside=None, at=(0, 0, 0)):
    """A soft padded cloth panel facing +z on a grid. ys(i, j) may bend rows: xs list, ys list; wave(x, y) -> z offset.
    inside(x, y) -> (x, y) lets the grid take any shape. c is a colour or c(i, j) per cell."""
    nx, ny = len(xs), len(ys)
    P = []
    for side in (1, -1):
        for j, y in enumerate(ys):
            for i, x in enumerate(xs):
                edge = i in (0, nx - 1) or j in (0, ny - 1)
                X, Y = inside(x, y) if inside else (x, y)
                z = (wave(X, Y) if wave else 0.0) + side * (half_t * (0.25 if edge else 1.0))
                P.append((X, Y, z))
    N = nx * ny
    f, cols = [], []
    for j in range(ny - 1):
        for i in range(nx - 1):
            a, b, d, e = j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i
            cc = c(i, j) if callable(c) else c
            f.append((a, b, d, e)); cols.append(cc)
            f.append((N + a, N + e, N + d, N + b)); cols.append(cc)
    ring = [i for i in range(nx)] + [j * nx + nx - 1 for j in range(1, ny)] + [(ny - 1) * nx + i for i in range(nx - 2, -1, -1)] + [j * nx for j in range(ny - 2, 0, -1)]
    for a, b in zip(ring, ring[1:] + ring[:1]):
        ci = min(a % nx, b % nx, nx - 2); cj = min(a // nx, b // nx, ny - 2)
        f.append((b, a, N + a, N + b)); cols.append(c(ci, cj) if callable(c) else c)
    return m.raw(P, f, cols, 55, at)


@model
def shirt():
    m = M()
    blue = C['blueLight']; dk = mix('blueLight', 'blue', 0.45)
    out = [(-0.075, 0.29), (-0.17, 0.268), (-0.355, 0.17), (-0.305, 0.055), (-0.205, 0.105), (-0.215, -0.27), (-0.11, -0.285), (0, -0.29), (0.11, -0.285), (0.215, -0.27),
           (0.205, 0.105), (0.305, 0.055), (0.355, 0.17), (0.17, 0.268), (0.075, 0.29), (0.045, 0.245), (0, 0.228), (-0.045, 0.245)]
    garment(m, densify(out), 0.055, blue)
    z = 0.029
    for s in (1, -1):
        m.prism([(0, 0.232), (s * 0.072, 0.296), (s * 0.11, 0.245), (s * 0.052, 0.2)], 0.012, C['white'], (0, 0, z + 0.004), bevel=0.004)
        m.tube([(s * 0.355, 0.165, z - 0.004), (s * 0.31, 0.064, z - 0.004)], 0.012, dk, sides=6)
    m.box(0.034, 0.47, 0.008, C['white'], (0, -0.025, z), bevel=0.003)
    for i in range(5):
        m.cyl(0.014, 0.014, 0.01, C['navy'], (0, 0.165 - i * 0.095, z + 0.007), (PI / 2, 0, 0), seg=10, bevel=0.002)
    m.box(0.085, 0.085, 0.008, dk, (0.11, 0.075, z), bevel=0.003)
    m.box(0.09, 0.02, 0.012, blue, (0.11, 0.115, z), bevel=0.004)
    stitches(m, [(-0.2, -0.245, z + 0.001), (-0.1, -0.26, z + 0.001), (0, -0.265, z + 0.001), (0.1, -0.26, z + 0.001), (0.2, -0.245, z + 0.001)], dk, 0.0035)
    flower5(m, (0.11, 0.078, z + 0.007), 0.022, C['white'], C['yellow'], (PI / 2, 0, 0))
    ripple(m, 0.018, 11, 3)
    return m


@model
def bloomers():
    m = M()
    w = C['white']
    out = [(-0.21, 0.26), (0.21, 0.26), (0.235, 0.16), (0.3, -0.02), (0.325, -0.15), (0.3, -0.205), (0.075, -0.215), (0.04, -0.13), (0, -0.02), (-0.04, -0.13), (-0.075, -0.215), (-0.3, -0.205), (-0.325, -0.15), (-0.3, -0.02), (-0.235, 0.16)]
    garment(m, densify(out), 0.065, w, bevel=0.02)
    z = 0.034
    m.box(0.44, 0.06, 0.085, C['pinkLight'], (0, 0.255, 0), bevel=0.022)
    for s in (1, -1):
        # elastic cuffs with a frill underneath
        m.box(0.255, 0.04, 0.08, C['pinkLight'], (s * 0.187, -0.215, 0), bevel=0.016)
        frill = [(-0.14, 0.012)] + [(-0.14 + 0.28 * i / 28, -0.03 - 0.02 * abs(sin(i / 28 * PI * 7))) for i in range(29)] + [(0.14, 0.012)]
        m.prism([(x + s * 0.187, y - 0.235) for x, y in frill], 0.035, w, bevel=0.008)
    bow(m, (0, 0.215, z + 0.01), C['pink'], 0.55)

    def heart(x, y, k, c):
        pts = []
        for i in range(14):
            t = i / 14 * 2 * PI
            pts.append((x + k * sin(t) ** 3, y + k * (0.81 * cos(t) - 0.31 * cos(2 * t) - 0.125 * cos(3 * t) - 0.06 * cos(4 * t))))
        m.prism(pts, 0.008, c, (0, 0, z))
    for x, y in ((-0.15, 0.1), (0.0, 0.11), (0.15, 0.1), (-0.21, -0.04), (-0.09, -0.02), (0.09, -0.02), (0.21, -0.04), (-0.17, -0.13), (0.17, -0.13)):
        heart(x, y, 0.028, C['red'])
    ripple(m, 0.012, 17, 0)
    return m


@model
def towel():
    m = M()
    cols = [C['teal'], C['white'], C['orange'], C['yellow'], C['orange'], C['white'], C['teal'], C['white'], C['orange'], C['yellow'], C['orange'], C['white'], C['teal']]
    widths = [0.07, 0.035, 0.045, 0.035, 0.045, 0.035, 0.07, 0.035, 0.045, 0.035, 0.045, 0.035, 0.07]
    xs, x, ci = [], -0.3, []
    tot = sum(widths)
    for w, c in zip(widths, cols):
        w *= 0.6 / tot
        for k in range(2):
            xs.append(x + w * k / 2); ci.append(c)
        x += w
    xs.append(0.3)
    ys = [-0.28, -0.25, -0.16, -0.06, 0.05, 0.16, 0.25, 0.28]
    wave = lambda X, Y: 0.028 * sin(X * 17 + 0.5) * (0.6 - Y) + 0.0
    sheet(m, xs, ys, 0.022, lambda i, j: ci[i], wave)
    # hem and fringes
    for y in (-0.28, 0.28):
        m.tube([(x, y, wave(x, y)) for x in np.linspace(-0.3, 0.3, 13)], 0.015, C['white'], sides=6, steps=2)
    for i in range(17):
        x = -0.288 + i * 0.036
        m.tube([(x, -0.29, wave(x, -0.29)), (x + 0.004 * sin(i * 7), -0.345, wave(x, -0.29) + 0.004 * cos(i * 3))], [0.01, 0.007], C['white'] if i % 2 else C['teal'], sides=5)
    return m


@model
def sock():
    m = M()
    red = C['red']; white = C['white']
    path = [V(-0.02, 0.27, 0), V(-0.02, 0.13, 0), V(-0.02, -0.02, 0), V(-0.015, -0.13, 0), V(0.015, -0.19, 0), V(0.085, -0.215, 0), V(0.17, -0.22, 0)]
    rr = [0.078, 0.074, 0.07, 0.074, 0.085, 0.074, 0.066]
    sub = M()
    # stripes: separate short tubes end to end
    def seg_(pts, radii, c, caps=False):
        sub.tube(pts, radii, c, sides=14, curve=False, caps=caps, s=(1, 1, 1))
    ys = [0.25, 0.205, 0.16, 0.115, 0.07, 0.025, -0.02]
    for k in range(len(ys) - 1):
        seg_([(-0.02, ys[k], 0), (-0.02, ys[k + 1], 0)], [lerp(0.078, 0.07, k / 6), lerp(0.078, 0.07, (k + 1) / 6)], white if k % 2 else red)
    seg_([(-0.02, -0.02, 0), (-0.018, -0.085, 0), (-0.012, -0.135, 0), (0.008, -0.178, 0), (0.042, -0.205, 0)], [0.07, 0.072, 0.077, 0.084, 0.078], red)
    seg_([(0.042, -0.205, 0), (0.09, -0.217, 0), (0.125, -0.22, 0)], [0.078, 0.073, 0.071], red)
    seg_([(0.125, -0.22, 0), (0.175, -0.221, 0)], [0.071, 0.064], white, True)
    sub.warp(lambda p: p * np.array([1, 1, 0.55]))
    m.put(sub)
    # heel patch and ribbed cuff
    m.ball(0.052, white, (-0.047, -0.165, 0), (1.05, 1.1, 1.0), seg=12)
    m.cyl(0.09, 0.086, 0.07, white, (-0.02, 0.275, 0), seg=20, bevel=0.018)
    for i in range(14):
        a = i / 14 * 2 * PI
        m.tube([(-0.02 + sin(a) * 0.087, 0.253, cos(a) * 0.087), (-0.02 + sin(a) * 0.089, 0.297, cos(a) * 0.089)], 0.0055, mix('white', 'sand', 0.5), sides=4)
    m.p = [q * np.array([1, 1, 0.75]) for q in m.p]
    for x, y in ((-0.028, 0.09), ):
        pass
    m.star(0.04, 0.012, C['yellow'], (-0.02, -0.075, 0.042), bevel=0.003)
    return m


@model
def rod():
    m = M()
    m.tube([(0, -0.52, 0), (0, 0.45, 0), (0.008, 0.98, 0), (0.045, 1.34, 0)], [0.022, 0.018, 0.012, 0.007], C['wood'], sides=8, steps=5)
    m.tube([(0, -0.57, 0), (0, -0.3, 0)], 0.034, C['woodPale'], sides=10)
    for y in (-0.5, -0.45, -0.4, -0.35):
        m.torus(0.035, 0.005, C['woodDark'], (0, y, 0), seg=10, sides=4)
    m.ball(0.04, C['dark'], (0, -0.6, 0), (1, 0.7, 1), seg=10)
    # reel
    m.box(0.02, 0.1, 0.02, C['metalDark'], (0.028, -0.2, 0), bevel=0.006)
    m.cyl(0.055, 0.055, 0.052, C['red'], (0.085, -0.2, 0), (PI / 2, 0, 0), seg=18)
    m.cyl(0.04, 0.04, 0.064, C['white'], (0.085, -0.2, 0), (PI / 2, 0, 0), seg=14)
    m.cyl(0.015, 0.015, 0.08, C['metal'], (0.085, -0.2, 0.012), (PI / 2, 0, 0), seg=8)
    m.tube([(0.085, -0.2, 0.052), (0.12, -0.232, 0.055)], 0.007, C['metal'], sides=5)
    m.ball(0.018, C['dark'], (0.123, -0.235, 0.066), seg=8)
    # guides, line and float
    for y, x in ((0.1, 0.03), (0.6, 0.024), (1.05, 0.028)):
        m.torus(0.018, 0.005, C['metal'], (x, y, 0), (PI / 2, 0, 0) if False else (0, 0, 0), seg=10, sides=4)
    line = [(0.075, -0.155, 0), (0.048, 0.1, 0), (0.04, 0.6, 0), (0.042, 1.05, 0), (0.052, 1.345, 0), (0.13, 1.28, 0), (0.17, 1.0, 0), (0.18, 0.72, 0)]
    m.tube(line, 0.0045, C['white'], sides=4, steps=4)
    m.ball(0.045, C['red'], (0.18, 0.69, 0), (1, 1, 1), seg=12)
    m.dome(0.046, C['white'], (0.18, 0.69, 0), r=(PI, 0, 0), seg=12, closed=False)
    m.cyl(0.008, 0.008, 0.04, C['yellow'], (0.18, 0.745, 0), seg=6)
    m.tube([(0.18, 0.645, 0), (0.18, 0.595, 0), (0.198, 0.575, 0), (0.212, 0.595, 0)], 0.005, C['metalDark'], sides=4, steps=3)
    return m


@model
def guitar():
    m = M()
    wood = mix('wood', 'orange', 0.35); side = C['woodDark']; pale = mix('woodPale', 'yellow', 0.2)

    def outline(k=1.0):
        half = [(0.0, -0.4), (0.09, -0.392), (0.165, -0.355), (0.198, -0.285), (0.192, -0.21), (0.152, -0.135), (0.125, -0.08), (0.134, -0.02), (0.15, 0.045), (0.137, 0.11), (0.09, 0.15), (0.0, 0.165)]
        pts = half + [(-x, y) for x, y in half[-2:0:-1]]
        cy = -0.12
        return [(x * k, cy + (y - cy) * k) for x, y in pts]
    m.prism(outline(), 0.1, side, bevel=0.01, smooth=50)
    m.prism(outline(0.965), 0.012, C['cream'], (0, 0, 0.0505), bevel=0.002)
    m.prism(outline(0.93), 0.014, wood, (0, 0, 0.053), bevel=0.003)
    # sound hole with a rosette
    m.cyl(0.063, 0.063, 0.01, C['cream'], (0, -0.035, 0.059), (PI / 2, 0, 0), seg=24, bevel=0.002)
    m.cyl(0.055, 0.055, 0.012, C['red'], (0, -0.035, 0.0595), (PI / 2, 0, 0), seg=24, bevel=0.002)
    m.cyl(0.045, 0.045, 0.014, C['black'], (0, -0.035, 0.06), (PI / 2, 0, 0), seg=24, bevel=0.002)
    m.box(0.15, 0.03, 0.024, side, (0, -0.25, 0.066), bevel=0.007)
    m.box(0.11, 0.008, 0.028, C['cream'], (0, -0.24, 0.069), bevel=0.002, seg=1)
    # neck, fretboard, frets, head and pegs
    m.box(0.07, 0.55, 0.04, pale, (0, 0.41, 0.02), bevel=0.014)
    m.box(0.068, 0.6, 0.016, C['dark'], (0, 0.375, 0.048), bevel=0.003)
    for i in range(9):
        y = 0.66 - 0.6 * (1 - 0.91 ** i) * 0.95
        m.box(0.068, 0.006, 0.006, C['metal'], (0, y, 0.0565), bevel=0.001, seg=1)
    for y in (0.56, 0.45, 0.32):
        dot(m, (0, y, 0.057), 0.008, C['white'], (1, 1, 0.5))
    head = [(-0.036, 0.67), (0.036, 0.67), (0.056, 0.76), (0.058, 0.84), (0.028, 0.855), (0.0, 0.84), (-0.028, 0.855), (-0.058, 0.84), (-0.056, 0.76)]
    m.prism(head, 0.04, wood, (0, 0, 0.028), bevel=0.008)
    for s in (1, -1):
        for y in (0.73, 0.775, 0.82):
            m.cyl(0.008, 0.008, 0.045, C['metal'], (s * 0.062, y, 0.028), (0, 0, PI / 2), seg=6)
            m.ball(0.018, C['cream'], (s * 0.089, y, 0.028), (0.75, 1, 0.55), seg=8)
            dot(m, (s * 0.022, y, 0.05), 0.0085, C['metal'])
    for i in range(6):
        x = -0.025 + i * 0.01
        m.tube([(x * 1.35, -0.245, 0.084), (x * 0.95, 0.67, 0.062), (x * 0.9, 0.73 + 0.045 * (i % 3), 0.053)], 0.0017, C['white'], sides=3, curve=False, caps=False)
    # strap button and a ribbon of flowers painted on
    dot(m, (0, -0.403, 0), 0.016, C['metal'])
    for x, y, c in ((-0.105, -0.3, 'red'), (-0.13, -0.245, 'white'), (-0.062, -0.34, 'yellow')):
        flower5(m, (x, y, 0.061), 0.022, C[c], C['orange'] if c != 'red' else C['yellow'], (PI / 2, 0, 0))
    leaf(m, (-0.11, -0.285, 0.063), (-0.155, -0.19, 0.063), 0.015, C['greenDeep'], lift=0.002, up=(0, 0, 1), rib=False, thick=0.003)
    return m


@model
def letter():
    m = M()
    paper = C['white']; W, D = 0.26, 0.175
    m.box(W, 0.016, D, paper, bevel=0.004)
    y = 0.0085
    for x0, x1 in ((-W / 2, 0), (W / 2, 0)):
        m.tube([(x0 * 0.97, y, D * 0.485), (0, y, -0.005)], 0.0028, C['sandDark'], sides=4)
    flap = [(-W / 2 + 0.004, -D / 2 + 0.003), (W / 2 - 0.004, -D / 2 + 0.003), (0.012, 0.012), (-0.012, 0.012)]
    q = M(); q.prism([(x, -z) for x, z in flap], 0.006, mix('white', 'sand', 0.35), bevel=0.002)
    m.put(q, (0, 0.0105, 0), r=(-PI / 2, 0, 0))
    # wax seal with a star
    m.lathe([(0.027, 0.0), (0.03, 0.006), (0.022, 0.011), (0.0, 0.009)], C['red'], (0, 0.012, 0.012), seg=14)
    m.star(0.014, 0.005, C['gold'], (0, 0.023, 0.012), (-PI / 2, 0, 0))
    # stamp
    zig = []
    for i in range(24):
        a = i / 24 * 2 * PI
        k = 1.0 if i % 2 else 1.1
        cx, sn = cos(a), sin(a)
        zig.append((math.copysign(abs(cx) ** 0.5, cx) * 0.026 * k, math.copysign(abs(sn) ** 0.5, sn) * 0.03 * k))
    q = M(); q.prism(zig, 0.004, C['blueLight'], bevel=0.001); q.star(0.017, 0.004, C['yellow'], (0, 0, 0.0028))
    m.put(q, (0.082, 0.0105, 0.042), r=(-PI / 2, 0.12, 0))
    for i in range(3):
        m.tube([(-0.105, y, 0.03 + i * 0.016), (-0.045 - 0.012 * i, y, 0.03 + i * 0.016)], 0.0028, C['blueDark'], sides=4)
    for i in range(14):
        x = -W / 2 + 0.012 + i * (W - 0.024) / 13
        m.box(0.012, 0.004, 0.008, C['red'] if i % 2 else C['blue'], (x, 0.0083, D / 2 - 0.007), (0, 0.5, 0), bevel=0)
    return m


@model
def basket():
    m = M()
    w1 = mix('wood', 'yellow', 0.2); w2 = mix('woodDark', 'wood', 0.55)
    n = 40

    def rad(y): return lerp(0.228, 0.29, (y + 0.13) / 0.26)

    def wall(off, inward, rows):
        def pt(u, v):
            a = u * 2 * PI
            y = lerp(-0.13, 0.12, v)
            k = int(round(u * n)); j = int(round(v * rows))
            bulge = 0.011 * (1 if ((k // 2) + j // 2) % 2 == 0 else -1) if not inward else 0.0
            if j % 2 == 0: bulge = -0.004 if not inward else 0
            r = rad(y) + off + bulge
            aa = -a if inward else a
            return (sin(aa) * r, y, cos(aa) * r)
        surf(m, pt, n, rows, lambda i, j: (w1 if ((i // 2) + (j // 2)) % 2 == 0 else w2), smooth=40)
    wall(0.0, False, 12)
    surf(m, lambda u, v: (sin(-u * 2 * PI) * (rad(lerp(-0.11, 0.12, v)) - 0.03), lerp(-0.11, 0.12, v), cos(-u * 2 * PI) * (rad(lerp(-0.11, 0.12, v)) - 0.03)), 28, 2, mix(w2, w1, 0.35), smooth=60)
    m.lathe([(0, -0.14), (0.225, -0.135), (0.232, -0.125)], w2, seg=28)
    m.lathe([(rad(-0.11) - 0.03, -0.11), (0, -0.108)], mix(w2, w1, 0.2), seg=28)
    for i in range(3):
        m.torus(0.06 + i * 0.055, 0.008, w1, (0, -0.107, 0), seg=18, sides=4)
    # braided rim
    for k in range(2):
        pts = []
        for i in range(73):
            a = i / 72 * 2 * PI
            tw = a * 18 + k * PI
            r = 0.277 + 0.016 * cos(tw)
            pts.append((sin(a) * r, 0.132 + 0.016 * sin(tw), cos(a) * r))
        m.tube(pts[:-1], 0.018, w1 if k == 0 else mix(w1, 'woodPale', 0.5), sides=6, closed=True, curve=False)
    m.torus(0.236, 0.011, w2, (0, -0.127, 0), seg=32, sides=5)
    # handle: two canes with bindings
    for z, c in ((-0.014, w2), (0.014, w1)):
        m.tube([(cos(a) * 0.278, 0.13 + sin(a) * 0.235, z * (1 + 0.6 * sin(a))) for a in [PI * i / 16 for i in range(17)]], 0.017, c, sides=7, curve=False)
    for a in (0.12, PI - 0.12, PI / 2 - 0.22, PI / 2, PI / 2 + 0.22):
        p = V(cos(a) * 0.278, 0.13 + sin(a) * 0.235, 0)
        m.torus(0.035, 0.009, C['red'] if 1 < a < 2 else w2, p, (0, 0, a), seg=10, sides=5, s=(0.75, 1, 1.15))
    return m


@model
def lantern():
    m = M()
    frame = mix('dark', 'greenDeep', 0.35)
    glow = mix('lemon', 'white', 0.3)
    b, t, h0, h1 = 0.078, 0.104, -0.13, 0.085
    m.box(0.19, 0.035, 0.19, frame, (0, -0.147, 0), bevel=0.01)
    for sx in (1, -1):
        for sz in (1, -1):
            m.box(0.04, 0.03, 0.04, frame, (sx * 0.075, -0.172, sz * 0.075), bevel=0.01)
    # glass
    pts = [(-b, h0, -b), (b, h0, -b), (b, h0, b), (-b, h0, b), (-t, h1, -t), (t, h1, -t), (t, h1, t), (-t, h1, t)]
    f = [(3, 2, 6, 7), (2, 1, 5, 6), (1, 0, 4, 5), (0, 3, 7, 4)]
    m.raw(pts, f, lambda p, n: mix(glow, 'yellow', smoothstep(0.02, -0.11, p[1]) * 0.7), 0)
    for sx in (1, -1):
        for sz in (1, -1):
            m.tube([(sx * b, h0, sz * b), (sx * t, h1, sz * t)], 0.012, frame, sides=6, curve=False)
    for k in range(4):
        q = M()
        mid = (b + t) / 2
        q.tube([(0, h0, b + 0.002), (0, h1, t + 0.002)], 0.0055, frame, sides=4)
        q.tube([(-t, h1, t), (t, h1, t)], 0.011, frame, sides=6)
        q.tube([(-b, h0, b), (b, h0, b)], 0.011, frame, sides=6)
        q.tube(arc_pts(0, h1 - 0.055, (b + t) / 2 + 0.012, 0.058, 0.042, 0, PI, 8), 0.0055, frame, sides=4)
        m.put(q, ry=k * PI / 2)
    # candle and flame behind the glass, showing on each side
    for k in range(4):
        q = M()
        q.box(0.034, 0.07, 0.006, C['red'], (0, -0.092, mid - 0.002), bevel=0.002)
        q.lathe([(0, -0.056), (0.017, -0.042), (0.013, -0.024), (0, 0.002)], C['orange'], (0, 0, mid + 0.004), seg=8, s=(1, 1, 0.35))
        q.lathe([(0, -0.05), (0.008, -0.04), (0, -0.018)], C['yellow'], (0, 0, mid + 0.01), seg=8, s=(1, 1, 0.35))
        m.put(q, ry=k * PI / 2)
    # roof
    m.lathe([(0.175, 0.083), (0.17, 0.1), (0.11, 0.13), (0.055, 0.168), (0.05, 0.172)], frame, r=(0, PI / 4, 0), seg=4, smooth=0)
    m.lathe([(0.175, 0.083), (0.0, 0.086)][::-1], frame, r=(0, PI / 4, 0), seg=4, smooth=0)
    m.cyl(0.04, 0.052, 0.03, frame, (0, 0.183, 0), seg=10)
    m.ball(0.022, C['gold'], (0, 0.205, 0), seg=10)
    m.torus(0.045, 0.01, frame, (0, 0.258, 0), (PI / 2, 0, 0), seg=16, sides=6)
    return m


@model
def vase():
    m = M()
    white = C['white']; blue = C['blue']; dk = C['blueDark']
    prof = [(0.066, -0.2), (0.078, -0.182), (0.07, -0.162), (0.115, -0.11), (0.142, -0.045), (0.14, 0.0), (0.118, 0.052), (0.07, 0.098), (0.05, 0.135), (0.052, 0.168), (0.078, 0.2)]
    cols = [blue, blue, white, white, white, white, white, blue, white, blue]
    vessel(m, prof, 0.012, cols, rim=blue, inside=dk, seg=28, smooth=60)

    def on(a, y, lift=0.0015):
        r = float(np.interp(y, [p[1] for p in prof], [p[0] for p in prof])) + lift
        return V(sin(a) * r, y, cos(a) * r)

    def paint(cx, cy, pts, c, lift=0.002):
        """A painted shape on the belly: pts are (arc length, height) round (angle cx, height cy)."""
        P = [on(cx + u / 0.135, cy + v, lift) for u, v in pts]
        fan(m, P, c, smooth=70, centre=on(cx, cy, lift + 0.003))
    for y in (-0.105, 0.052):
        m.torus(float(np.interp(y, [p[1] for p in prof], [p[0] for p in prof])) + 0.0008, 0.0055, blue, (0, y, 0), seg=30, sides=4)
    for k in range(4):
        a = k * PI / 2
        for i in range(6):
            t = i / 6 * 2 * PI
            d = (sin(t), cos(t)); s_ = (cos(t), -sin(t))
            paint(a + d[0] * 0.031 / 0.135, -0.028 + d[1] * 0.031, [(d[0] * L + s_[0] * w, d[1] * L + s_[1] * w) for L, w in ((-0.02, 0), (-0.006, -0.012), (0.012, -0.01), (0.021, 0), (0.012, 0.01), (-0.006, 0.012))], blue)
        paint(a, -0.028, [(cos(t) * 0.014, sin(t) * 0.014) for t in [i / 10 * 2 * PI for i in range(10)]], C['yellow'], 0.0035)
        # leaves between the flowers
        for sg in (1, -1):
            paint(a + PI / 4, -0.028 + sg * 0.028, [(0, -0.03), (0.012, -0.008), (0.009, 0.015), (0, 0.03), (-0.009, 0.015), (-0.012, -0.008)], dk)
    for i in range(12):
        a = i / 12 * 2 * PI + 0.1
        dot(m, on(a, 0.078, 0.001), 0.0085, blue, (1, 1.3, 1))
    for s in (1, -1):
        m.tube([(s * 0.06, 0.16, 0), (s * 0.13, 0.15, 0), (s * 0.155, 0.09, 0), (s * 0.108, 0.05, 0)], [0.015, 0.016, 0.015, 0.013], blue, sides=8, steps=4)
    return m


@model
def dish():
    m = M()
    white = C['white']; blue = C['blue']
    R = 0.225
    prof = [(0, -0.022), (0.12, -0.022), (0.13, -0.012), (0.212, 0.012), (R, 0.022), (0.218, 0.03), (0.2, 0.025), (0.146, 0.006), (0.136, -0.004), (0.11, -0.006), (0.0, -0.006)]
    b = M()
    b.lathe(prof, [C['terra'], C['terra'], C['terra'], blue, blue, blue, white, C['yellow'], white, white], seg=36, smooth=45)
    ys = lambda r: float(np.interp(r, [0.146, 0.2], [0.006, 0.025])) if r > 0.146 else -0.006

    def petal(a, r0, r1, w, c, lift=0.0015):
        d = V(sin(a), 0, cos(a)); s_ = V(cos(a), 0, -sin(a))
        L = r1 - r0
        pts = []
        for t, wd in ((0, 0.0), (0.28, 0.85), (0.6, 1.0), (0.88, 0.55), (1.0, 0.0), (0.88, -0.55), (0.6, -1.0), (0.28, -0.85)):
            r = r0 + L * t
            pts.append(d * r + s_ * w * wd + V(0, ys(r) + lift, 0))
        mid = d * (r0 + L * 0.55) + V(0, ys(r0 + L * 0.55) + lift + 0.001, 0)
        # counter-clockwise seen from above
        P = pts[::-1]
        if np.cross(P[0] - mid, P[1] - mid)[1] < 0: P = P[::-1]
        fan(b, P, c, smooth=60, centre=mid)
    for i in range(14):
        a = i / 14 * 2 * PI
        petal(a, 0.149, 0.202, 0.017, C['greenDark'] if i % 2 else blue)
        dot(b, (sin(a + PI / 14) * 0.176, ys(0.176) + 0.002, cos(a + PI / 14) * 0.176), 0.01, C['terra'], (1, 0.5, 1))
    for i in range(8):
        a = i / 8 * 2 * PI
        petal(a, 0.026, 0.105, 0.029, blue)
        petal(a + PI / 8, 0.04, 0.1, 0.016, C['orange'], 0.0012)
        petal(a, 0.045, 0.085, 0.012, C['sky'], 0.003)
    b.torus(0.119, 0.0055, C['terra'], (0, -0.0045, 0), seg=30, sides=4)
    b.dome(0.033, C['yellow'], (0, -0.012, 0), (1, 0.5, 1), seg=16)
    for i in range(6):
        a = i / 6 * 2 * PI
        dot(b, (sin(a) * 0.017, 0.0035, cos(a) * 0.017), 0.0055, C['terra'], (1, 0.6, 1))
    m.put(b)
    return m


@model
def fan_():
    m = M()
    red = C['red']; wood = C['woodDark']
    R0, R1 = 0.13, 0.32
    n = 14
    a0, a1 = PI * 0.08, PI * 0.92

    def P(a, r, z): return V(cos(a) * r, sin(a) * r, z)
    for i in range(n):
        x0, x1 = lerp(a0, a1, i / n), lerp(a0, a1, (i + 1) / n)
        xm = (x0 + x1) / 2
        for aa, bb, za, zb in ((x0, xm, -0.006, 0.01), (xm, x1, 0.01, -0.006)):
            for r_a, r_b, c in ((R0, 0.17, C['black']), (0.17, 0.285, red), (0.285, R1, C['black'])):
                pts = [P(aa, r_a, za), P(aa, r_b, za), P(bb, r_b, zb), P(bb, r_a, zb)]
                col = c if i % 2 == 0 or c != red else mix(red, 'redDark', 0.25)
                m.raw(pts, [(0, 1, 2, 3)], col, 0)
                m.raw([q - V(0, 0, 0.007) for q in pts], [(3, 2, 1, 0)], col, 0)
            # close the edges
            for r in (R0, R1):
                q = [P(aa, r, za), P(bb, r, zb), P(bb, r, zb) - V(0, 0, 0.007), P(aa, r, za) - V(0, 0, 0.007)]
                m.raw(q, [(0, 1, 2, 3)] if r == R1 else [(3, 2, 1, 0)], C['black'], 0)
        # scalloped lace edge
        m.ball(0.022, C['black'], P(xm, R1 - 0.002, 0.004), (1, 1, 0.3), seg=8)
    for i in range(n + 1):
        a = lerp(a0, a1, i / n)
        end = i in (0, n)
        m.tube([P(a, 0.0, -0.004 if not end else 0.0), P(a, R1 + 0.015 if end else R0 + 0.01, -0.004 if not end else 0.0)], 0.012 if end else 0.0065, wood, sides=6 if end else 4, curve=False)
    # flowers painted on the leaf
    for a, r, c, k in ((PI * 0.3, 0.228, 'white', 1.0), (PI * 0.5, 0.24, 'yellow', 1.15), (PI * 0.7, 0.225, 'white', 1.0)):
        flower5(m, P(a, r, 0.014), 0.03 * k, C[c], C['orange'] if c == 'white' else C['red'], (PI / 2, 0, 0))
        for s_ in (1, -1):
            leaf(m, P(a, r, 0.012), P(a + s_ * 0.22, r - 0.03, 0.014), 0.014, C['greenDark'], lift=0.002, up=(0, 0, 1), rib=False, thick=0.003)
    m.ball(0.022, C['gold'], (0, 0.004, 0.004), seg=10)
    m.tube([(0, -0.01, 0.01), (0.02, -0.06, 0.012), (0.012, -0.095, 0.012)], 0.0065, C['red'], sides=5)
    m.lathe([(0.02, -0.055), (0.013, -0.01), (0.0, 0.0)], C['red'], (0.012, -0.09, 0.012), seg=8)
    return m


BUILD['fan'] = BUILD.pop('fan_')


@model
def castanets():
    m = M()

    def shell_outline(k=1.0):
        half = [(0.0, -0.11), (0.052, -0.1), (0.086, -0.068), (0.1, -0.02), (0.092, 0.03), (0.064, 0.066), (0.042, 0.08), (0.046, 0.104), (0.032, 0.12), (0.012, 0.11), (0.0, 0.1)]
        pts = half + [(-x, y) for x, y in half[::-1][1:-1]]
        return [(x * k, y * k) for x, y in pts]

    def castanet(c, inner, cord):
        pair = M()
        hinge = V(0, 0.108, 0)
        for side in (1, -1):
            q = M()
            q.prism(shell_outline(), 0.022, c, (0, 0, 0), bevel=0.007)
            q.lathe([(0.088, 0.0), (0.074, 0.021), (0.047, 0.037), (0.0, 0.044)], c, (0, -0.014, 0.007), (PI / 2, 0, 0), seg=22, smooth=60)
            dot(q, (-0.034, 0.014, 0.046), 0.013, light(c, 0.45), (1, 1.3, 0.4))
            # hollow face, seen through the gap
            q.lathe([(0.08, 0.0), (0.072, 0.004), (0.0, 0.004)], inner, (0, -0.014, -0.01), (-PI / 2, 0, 0), seg=22, smooth=30)
            if side < 0:
                w = M(); w.put(q, s=(1, 1, -1)); q = w
            h = M(); h.put(q, -hinge)
            pair.put(h, hinge + V(0, 0, side * 0.02), r=(-side * 0.52, 0, 0))
        for sx in (1, -1):
            pair.tube([(sx * 0.026, 0.096, 0.042), (sx * 0.024, 0.138, 0.016), (sx * 0.024, 0.138, -0.016), (sx * 0.026, 0.096, -0.042)], 0.0075, cord, sides=5, steps=3)
        bow(pair, (0, 0.147, 0.004), cord, s=0.075, tails=False)
        for sx in (1, -1):
            end = (sx * 0.05, 0.19, 0.0)
            pair.tube([(sx * 0.008, 0.148, 0.0), (sx * 0.022, 0.182, 0.0), end], 0.0065, cord, sides=5, steps=3)
            dot(pair, end, 0.016, cord)
        return pair

    dark_wood = mix('woodDark', 'black', 0.35)
    m.put(castanet(dark_wood, C['wood'], C['red']), (-0.13, 0, -0.01), r=(0, 1.4, 0.0))
    m.put(castanet(C['redDark'], C['red'], C['yellow']), (0.12, 0, 0.02), r=(0, -0.05, -0.16))
    return m

@model
def flipflop():
    m = M()

    def one(c, strap, side):
        q = M()
        half = [(0.0, -0.16), (0.04, -0.152), (0.058, -0.115), (0.052, -0.055), (0.055, -0.0), (0.072, 0.065), (0.07, 0.115), (0.048, 0.15), (0.012, 0.163)]
        pts = half + [(-x, y) for x, y in half[-2:0:-1]]
        pts = [(x + side * 0.008 * max(0, y / 0.16), y) for x, y in pts]
        for y0, t, col, k in ((0.012, 0.024, dark(c, 0.78), 1.0), (0.033, 0.018, c, 0.985)):
            q.prism([(x * k, -z * k) for x, z in pts], t, col, (0, y0, 0), (-PI / 2, 0, 0), bevel=0.006)
        post = V(-side * 0.004, 0.042, 0.095)
        for s_ in (1, -1):
            blade(q, [post + V(0, 0.028, 0), V(s_ * 0.04, 0.09, 0.052), V(s_ * 0.055, 0.072, 0.006), V(s_ * 0.052, 0.04, -0.018)], [0.009, 0.014, 0.015, 0.012], 0.006, strap, up=(0, 1, 0.3), sides=6, steps=3)
        q.tube([post, post + V(0, 0.03, 0)], 0.008, strap, sides=6)
        flower5(q, post + V(0, 0.038, 0), 0.026, C['white'], C['yellow'])
        for i, (x, z) in enumerate(((0.01, -0.11), (-0.022, -0.07), (0.022, -0.035), (-0.012, 0.005), (0.026, 0.035), (-0.03, 0.05))):
            dot(q, (x, 0.0418, z), 0.009, C['white'] if i % 2 else C['yellow'], (1, 0.3, 1))
        return q
    m.put(one(C['teal'], C['pink'], 1), (-0.082, 0, 0.012), ry=0.08)
    m.put(one(C['teal'], C['pink'], -1), (0.082, 0, -0.012), ry=-0.12)
    return m


@model
def clock():
    m = M()
    red = C['red']
    m.lathe([(0, -0.06), (0.115, -0.06), (0.14, -0.045), (0.145, 0.0), (0.14, 0.045), (0.13, 0.062), (0.116, 0.064), (0.11, 0.05)], [dark(red, 0.85), red, red, red, red, C['metal'], C['metal']], r=(PI / 2, 0, 0), seg=30, smooth=45)
    m.lathe([(0.112, 0.048), (0.0, 0.05)], C['white'], r=(PI / 2, 0, 0), seg=30)
    for i in range(12):
        a = i / 12 * 2 * PI
        L = 0.022 if i % 3 == 0 else 0.012
        m.box(0.008 if i % 3 == 0 else 0.006, L, 0.005, C['navy'], (sin(a) * (0.096 - L / 2), cos(a) * (0.096 - L / 2), 0.0525), (0, 0, -a), bevel=0.001, seg=1)
    # happy hands: ten past ten
    for a, L, w, z in ((-1.0, 0.058, 0.014, 0.058), (1.05, 0.082, 0.01, 0.064)):
        m.tube([(-sin(a) * 0.012, -cos(a) * 0.012, z), (sin(a) * L, cos(a) * L, z)], [w / 2 + 0.002, w / 2 - 0.002], C['dark'], sides=6)
    m.tube([(0, 0, 0.07), (0.02, -0.075, 0.07)], 0.0028, red, sides=4)
    m.cyl(0.012, 0.012, 0.016, C['gold'], (0, 0, 0.064), (PI / 2, 0, 0), seg=10)
    for s in (1, -1):
        q = M()
        q.dome(0.064, C['gold'], (0, 0, 0), seg=20, cut=0.5)
        q.torus(0.062, 0.006, mix('gold', 'white', 0.3), (0, 0.002, 0), seg=20, sides=5)
        q.ball(0.014, mix('gold', 'white', 0.3), (0, 0.067, 0), seg=8)
        q.tube([(0, -0.03, 0), (0, 0.002, 0)], 0.009, C['metalDark'], sides=6)
        m.put(q, (s * 0.098, 0.146, 0), r=(0, 0, -s * 0.55))
        m.tube([(s * 0.078, -0.105, 0), (s * 0.108, -0.165, 0.01)], 0.015, C['gold'], sides=8)
        m.ball(0.022, C['gold'], (s * 0.11, -0.168, 0.012), seg=10)
    m.tube([(-0.055, 0.135, 0), (-0.042, 0.212, 0), (0.042, 0.212, 0), (0.055, 0.135, 0)], 0.01, C['metal'], sides=8, steps=4)
    m.tube([(0, 0.13, 0), (0, 0.168, 0)], 0.007, C['metalDark'], sides=6)
    m.ball(0.02, C['metalDark'], (0, 0.176, 0), seg=10)
    return m


@model
def megaphone():
    m = M()
    white = C['white']; red = C['red']
    b = M()
    # bell along y first (mouth up), then turned to point along +x
    outer = [(0.045, -0.17), (0.06, -0.11), (0.082, -0.02), (0.108, 0.06), (0.14, 0.13), (0.158, 0.155)]
    prof = [(0, -0.172)] + outer + [(0.166, 0.165), (0.158, 0.176), (0.142, 0.166), (0.128, 0.13), (0.096, 0.05), (0.06, -0.05), (0.0, -0.11)]
    cols = [red, white, white, red, red, white, red, red, red, C['dark'], C['dark'], C['greyDark'], C['dark']]
    b.lathe(prof, cols[:len(prof) - 1], seg=28, smooth=50)
    b.cyl(0.055, 0.055, 0.075, red, (0, -0.2, 0), seg=18, bevel=0.012)
    b.lathe([(0.02, -0.262), (0.034, -0.255), (0.03, -0.237)], C['dark'], seg=14)
    b.torus(0.058, 0.007, C['yellow'], (0, -0.166, 0), seg=20, sides=5)
    b.torus(0.083, 0.006, C['yellow'], (0, -0.02, 0), seg=24, sides=5)
    b.cyl(0.03, 0.04, 0.09, C['greyDark'], (0, -0.04, 0), seg=10)
    m.put(b, (0, 0.02, 0), r=(0, 0, -PI / 2))
    # pistol grip and trigger
    m.tube([(-0.075, -0.035, 0), (-0.095, -0.115, 0), (-0.108, -0.165, 0)], [0.028, 0.026, 0.03], C['dark'], sides=10, steps=3)
    m.box(0.022, 0.04, 0.018, C['yellow'], (-0.058, -0.072, 0), (0, 0, -0.25), bevel=0.007)
    m.tube([(-0.035, -0.04, 0), (-0.035, -0.11, 0), (-0.075, -0.125, 0)], 0.009, C['dark'], sides=6, steps=4)
    m.tube([(-0.2, -0.015, 0), (-0.215, -0.085, 0.02), (-0.16, -0.13, 0.03), (-0.11, -0.168, 0)], 0.0075, C['yellow'], sides=5, steps=4)
    return m


@model
def soap():
    m = M()
    g = mix('lime', 'green', 0.25); clear = mix(g, 'white', 0.35)
    rings = [(-0.17, 0.075, 0.048), (-0.155, 0.092, 0.062), (-0.08, 0.095, 0.066), (-0.015, 0.082, 0.056), (0.04, 0.09, 0.06), (0.1, 0.085, 0.056), (0.14, 0.055, 0.042), (0.158, 0.03, 0.03), (0.175, 0.028, 0.028)]
    m.loft(rings, g, seg=28, power=2.4, steps=3)
    # label with a lemon and bubbles
    m.loft([(-0.13, 0.0955, 0.066), (-0.08, 0.0975, 0.0685), (-0.04, 0.0915, 0.063)], C['white'], seg=28, power=2.4, curve=False, caps=False, smooth=60)
    for x, y, r in ((0.0, -0.085, 0.031),):
        m.ball(r, C['yellow'], (x, y, 0.065), (1.25, 0.95, 0.35), seg=14)
        for s in (1, -1):
            m.ball(0.008, C['yellow'], (x + s * 0.038, y, 0.068), (1.3, 0.8, 0.6), seg=8)
    leaf(m, (0.008, -0.06, 0.073), (0.05, -0.042, 0.072), 0.014, C['greenDark'], lift=0.003, up=(0, 0, 1), rib=False, thick=0.004)
    for x, y, r in ((-0.045, 0.02, 0.02), (-0.02, 0.064, 0.013), (0.038, 0.045, 0.009)):
        z = 0.06
        m.torus(r, 0.004, C['white'], (x, y, z + (0.002 if y > 0.03 else 0)), (PI / 2, 0, 0), seg=14, sides=4)
        dot(m, (x - r * 0.35, y + r * 0.35, z + 0.003), r * 0.22, C['white'])
    m.cyl(0.036, 0.036, 0.04, C['red'], (0, 0.19, 0), seg=16, bevel=0.008)
    for i in range(14):
        a = i / 14 * 2 * PI
        m.tube([(sin(a) * 0.036, 0.176, cos(a) * 0.036), (sin(a) * 0.036, 0.204, cos(a) * 0.036)], 0.0032, C['redDark'], sides=3)
    m.cyl(0.015, 0.022, 0.035, C['red'], (0, 0.222, 0), seg=12)
    # escaping bubbles
    for x, y, r in ((0.028, 0.27, 0.022), (-0.012, 0.31, 0.03), (0.04, 0.345, 0.014)):
        m.ball(r, mix('sky', 'white', 0.3), (x, y, 0), seg=12)
        dot(m, (x - r * 0.45, y + r * 0.45, r * 0.75), r * 0.24, C['white'])
    m.tube([(0.0, 0.238, 0), (0.028, 0.252, 0), (0.022, 0.29, 0), (-0.008, 0.31, 0), (0.035, 0.34, 0)], 0.0028, mix('sky', 'white', 0.3), sides=4)
    return m


@model
def toiletroll():
    m = M()
    paper = C['white']
    R, H = 0.12, 0.17
    m.lathe([(0.044, -H / 2), (R - 0.016, -H / 2), (R, -H / 2 + 0.016), (R, H / 2 - 0.016), (R - 0.016, H / 2), (0.044, H / 2)], paper, seg=30, smooth=50)
    m.lathe([(0.046, H / 2), (0.04, H / 2 + 0.004), (0.036, H / 2 - 0.002), (0.036, -H / 2 + 0.002), (0.04, -H / 2 - 0.004), (0.046, -H / 2)], C['wood'], seg=24, smooth=50)
    for y in (H / 2 + 0.0008, -H / 2 - 0.0008):
        for rr in (0.066, 0.09):
            m.torus(rr, 0.0024, mix('white', 'sand', 0.6), (0, y, 0), seg=30, sides=3)
    # loose end rolling away to the front
    n = 14
    pts = []
    for i in range(n + 1):
        t = i / n
        if t < 0.55:
            a = -0.9 + t / 0.55 * 0.9
            pts.append((V(sin(a) * (R + 0.006), 0, cos(a) * (R + 0.006)), a))
        else:
            k = (t - 0.55) / 0.45
            pts.append((V(k * 0.14, 0, R + 0.006 + 0.022 * sin(k * PI * 0.8)), 0))
    q = []
    f = []
    hh = H / 2 - 0.012
    for p, a in pts:
        nrm = V(sin(a), 0, cos(a)) * 0.0035
        q += [p + nrm + V(0, -hh, 0), p + nrm + V(0, hh, 0), p - nrm + V(0, hh, 0), p - nrm + V(0, -hh, 0)]
    for i in range(len(pts) - 1):
        for k in range(4):
            l = (k + 1) % 4
            f.append((i * 4 + k, i * 4 + 4 + k, i * 4 + 4 + l, i * 4 + l))
    f += [(0, 1, 2, 3), tuple((len(pts) - 1) * 4 + k for k in (3, 2, 1, 0))]
    m.raw(q, f, paper, 40)
    for y in (-0.04, 0.02):
        for x in (0.03, 0.09):
            flower5(m, (x, y + (0.03 if x > 0.05 else 0), R + 0.006 + 0.022 * sin(x / 0.14 * PI * 0.8) + 0.004), 0.016, C['blueLight'], C['yellow'], (PI / 2, 0, 0))
    for i in range(7):
        m.box(0.007, 0.012, 0.005, mix('white', 'sand', 0.6), (0.106, -hh + 0.015 + i * 0.021, R + 0.006 + 0.022 * sin(0.106 / 0.14 * PI * 0.8) + 0.003), bevel=0)
    return m


@model
def pillow():
    m = M()
    W, H, T = 0.22, 0.18, 0.105
    face = C['seaLight']; stripe = C['teal']
    ts = [-1, -0.96, -0.87, -0.72, -0.55, -0.36, -0.18, 0, 0.18, 0.36, 0.55, 0.72, 0.87, 0.96, 1]

    def pt(u, v, side):
        x = u * W * (1 - 0.17 * (1 - v * v)); y = v * H * (1 - 0.2 * (1 - u * u))
        puff = (max(0, 1 - u ** 2) * max(0, 1 - v ** 2)) ** 0.34
        dimple = 1 - 0.34 * math.exp(-(u * u + v * v) * 16)
        return (x, y, side * (T * puff * dimple + 0.004))
    k = len(ts)
    for side in (1, -1):
        P = [pt(u, v, side) for v in ts for u in ts]
        f, cols = [], []
        for j in range(k - 1):
            for i in range(k - 1):
                q = (j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i)
                f.append(q if side > 0 else q[::-1]); cols.append(stripe if i in (2, 3, 10, 11) else face)
        m.raw(P, f, cols, 75)
    ring = [(u, -1) for u in ts] + [(1, v) for v in ts[1:]] + [(u, 1) for u in ts[-2::-1]] + [(-1, v) for v in ts[-2:0:-1]]
    m.tube([V(*pt(u, v, 0)) for u, v in ring], 0.012, C['white'], sides=6, closed=True, curve=False)
    for side in (1, -1):
        for i in range(8):
            a = i / 8 * 2 * PI
            lump(m, (cos(a) * 0.047, sin(a) * 0.047, side * T * 0.89), 0.028, C['yellow'] if i % 2 else C['orange'], (1.2, 0.65, 0.5), (0, 0, a), smooth=80)
        m.ball(0.027, C['red'], (0, 0, side * T * 0.74), (1, 1, 0.7), seg=10)
    for sx in (1, -1):
        for sy in (1, -1):
            c = V(*pt(sx, sy, 0))
            m.ball(0.024, C['yellow'], c + V(sx * 0.012, sy * 0.012, 0), seg=8)
            for d in (-1, 0, 1):
                m.tube([c + V(sx * 0.018, sy * 0.018, 0), c + V(sx * (0.044 + d * 0.012), sy * (0.044 - d * 0.012), d * 0.012)], [0.01, 0.006], C['orange'], sides=4)
    q = M(); q.put(m, r=(-0.22, 0, 0))
    return q


@model
def perfume():
    m = M()
    glass = C['pinkLight']; liquid = mix('pink', 'pinkLight', 0.45)
    prof = [(0, -0.1), (0.072, -0.1), (0.098, -0.078), (0.108, -0.035), (0.096, 0.012), (0.06, 0.048), (0.03, 0.062), (0.028, 0.084)]
    surf(m, lambda u, v: _lp(prof, u, v), 12, len(prof) - 1, lambda i, j: liquid if j in (1, 2, 3) else glass, smooth=25)
    m.torus(0.1, 0.0055, C['gold'], (0, 0.008, 0), seg=24, sides=4)
    m.cyl(0.036, 0.036, 0.03, C['gold'], (0, 0.088, 0), seg=16)
    for i in range(3):
        m.torus(0.037, 0.0035, mix('gold', 'white', 0.35), (0, 0.078 + i * 0.01, 0), seg=16, sides=4)
    m.lathe([(0.02, 0.1), (0.045, 0.125), (0.05, 0.148), (0.034, 0.172), (0.0, 0.182)], C['purple'], seg=10, smooth=20)
    # atomiser bulb
    m.tube([(0.035, 0.092, 0), (0.075, 0.104, 0), (0.108, 0.075, 0), (0.135, 0.036, 0)], 0.0085, C['gold'], sides=6, steps=4)
    m.ball(0.043, C['purple'], (0.155, 0.01, 0), (0.95, 1.15, 0.95), (0, 0, 0.6), seg=14)
    m.lathe([(0.0, -0.022), (0.022, -0.02), (0.011, 0.008)], C['gold'], (0.174, -0.033, 0), (0, 0, 0.6), seg=10)
    # oval label
    z = 0.107
    m.ball(0.04, C['white'], (0, -0.033, z - 0.008), (1, 0.8, 0.3), seg=14)
    flower5(m, (0, -0.033, z + 0.006), 0.022, C['pink'], C['yellow'], (PI / 2, 0, 0))
    highlight(m, (0, -0.035, 0), 0.107, (-0.6, 0.25, 0.75), 0.018, C['white'])
    return m


@model
def camera():
    m = M()
    leather = mix('woodDark', 'terraDark', 0.35); metal = C['metal']
    m.box(0.33, 0.17, 0.12, leather, (0, -0.02, 0), bevel=0.028)
    m.box(0.334, 0.055, 0.124, metal, (0, 0.085, 0), bevel=0.018)
    m.box(0.334, 0.018, 0.124, metal, (0, -0.108, 0), bevel=0.007)
    for x in (-0.11, 0.11):
        m.box(0.07, 0.108, 0.006, dark(leather, 0.85), (x, -0.027, 0.061), bevel=0.002)
    # lens
    for rr, h, z, c in ((0.082, 0.035, 0.072, metal), (0.07, 0.05, 0.085, C['dark']), (0.058, 0.02, 0.116, metal)):
        m.cyl(rr, rr, h, c, (0.0, -0.022, z), (PI / 2, 0, 0), seg=24)
    m.cyl(0.045, 0.045, 0.012, C['navy'], (0, -0.022, 0.124), (PI / 2, 0, 0), seg=20, bevel=0.003)
    m.dome(0.035, C['glassDark'], (0, -0.022, 0.124), (1, 0.4, 1), (PI / 2, 0, 0), seg=18)
    dot(m, (-0.014, -0.008, 0.14), 0.0085, C['white'], (1, 1, 0.5))
    m.torus(0.071, 0.006, C['greyDark'], (0, -0.022, 0.095), (PI / 2, 0, 0), seg=28, sides=4)
    # viewfinder, flash, button, winder
    m.box(0.07, 0.05, 0.085, metal, (-0.075, 0.132, -0.005), bevel=0.01)
    m.box(0.04, 0.028, 0.012, C['glassDark'], (-0.075, 0.134, 0.04), bevel=0.004)
    m.box(0.07, 0.048, 0.05, C['white'], (0.092, 0.088, 0.051), bevel=0.01)
    m.box(0.052, 0.032, 0.01, mix('lemon', 'white', 0.4), (0.092, 0.088, 0.078), bevel=0.003)
    m.cyl(0.022, 0.022, 0.028, C['red'], (0.105, 0.128, -0.005), seg=14)
    m.cyl(0.03, 0.03, 0.022, metal, (0.025, 0.122, -0.01), seg=16)
    for i in range(12):
        a = i / 12 * 2 * PI
        m.tube([(0.025 + sin(a) * 0.03, 0.113, -0.01 + cos(a) * 0.03), (0.025 + sin(a) * 0.03, 0.131, -0.01 + cos(a) * 0.03)], 0.0028, C['greyDark'], sides=3, caps=False)
    for s in (1, -1):
        m.torus(0.014, 0.0045, C['greyDark'], (s * 0.175, 0.078, 0), (PI / 2, 0, 0), seg=10, sides=4)
    # strap hanging in a loop behind
    strap = [(-0.18, 0.078, 0), (-0.22, 0.02, -0.02), (-0.19, -0.085, -0.075), (-0.07, -0.108, -0.115), (0.08, -0.108, -0.118), (0.19, -0.085, -0.078), (0.22, 0.02, -0.02), (0.18, 0.078, 0)]
    blade(m, strap, 0.016, 0.006, C['mustard'] if 'mustard' in C else C['orange'], up=(0, 0.2, -1), steps=4)
    return m


@model
def handbag():
    m = M()
    lea = C['orange']; dk = mix('orange', 'terraDark', 0.55)
    m.loft([(-0.16, 0.15, 0.065), (-0.145, 0.182, 0.085), (-0.08, 0.19, 0.094), (0.02, 0.165, 0.076), (0.075, 0.14, 0.052), (0.095, 0.128, 0.032)], lea, seg=32, power=3.0, steps=3)
    # front flap
    out = [(-0.152, 0.092), (0.152, 0.092), (0.158, 0.035), (0.12, -0.018), (0.04, -0.045), (-0.04, -0.045), (-0.12, -0.018), (-0.158, 0.035)]
    m.prism(out, 0.018, dk, (0, 0, 0.087), (-0.14, 0, 0), bevel=0.006)
    stitches(m, [(x * 0.9, y * 0.92 + 0.004, 0.0972 - 0.14 * (y * 0.92)) for x, y in [(-0.152, 0.075), (-0.155, 0.035), (-0.12, -0.012), (-0.04, -0.04), (0.04, -0.04), (0.12, -0.012), (0.155, 0.035), (0.152, 0.075)]], C['cream'], 0.0035)
    m.box(0.05, 0.042, 0.022, C['gold'], (0, -0.032, 0.103), (-0.14, 0, 0), bevel=0.012)
    dot(m, (0, -0.034, 0.116), 0.009, C['white'], (1, 1, 0.5))
    m.box(0.27, 0.022, 0.066, dk, (0, 0.092, 0), bevel=0.01)
    for s in (1, -1):
        m.torus(0.022, 0.007, C['gold'], (s * 0.11, 0.108, 0.006), (PI / 2, 0, 0), seg=12, sides=5)
    blade(m, [(-0.11, 0.11, 0.006), (-0.12, 0.2, 0.006), (-0.065, 0.268, 0.006), (0.065, 0.268, 0.006), (0.12, 0.2, 0.006), (0.11, 0.11, 0.006)], 0.018, 0.011, dk, up=(0, 0, 1), steps=4)
    for s in (1, -1):
        for y in (-0.12,):
            m.ball(0.015, C['gold'], (s * 0.13, -0.158, 0.035), seg=8)
    # a flower charm
    m.tube([(0.11, 0.105, 0.028), (0.145, 0.055, 0.092), (0.14, 0.01, 0.1)], 0.0045, C['gold'], sides=4)
    flower5(m, (0.14, -0.01, 0.103), 0.032, C['white'], C['yellow'], (PI / 2, 0, 0))
    return m


@model
def suitcase():
    m = M()
    body = C['terra']; band = C['woodDark']; brass = C['gold']
    W, H, D = 0.58, 0.38, 0.18
    m.box(W, H, D, body, bevel=0.045, seg=3)
    # the lid seam
    m.box(W + 0.006, H + 0.006, 0.016, C['terraDark'], (0, 0, 0), bevel=0.004)
    for x in (-0.16, 0.16):
        m.box(0.055, H + 0.012, D + 0.012, band, (x, 0, 0), bevel=0.022)
        for y in (-0.1, 0.085):
            for sz in (1, -1):
                m.box(0.068, 0.04, 0.012, brass, (x, y, sz * (D / 2 + 0.008)), bevel=0.005)
                dot(m, (x, y, sz * (D / 2 + 0.014)), 0.008, C['woodPale'])
    # corner guards
    for sx in (1, -1):
        for sy in (1, -1):
            m.box(0.075, 0.075, D + 0.008, brass, (sx * (W / 2 - 0.03), sy * (H / 2 - 0.03), 0), bevel=0.028)
    # handle and catches
    m.tube([(-0.085, H / 2 - 0.005, 0), (-0.072, H / 2 + 0.058, 0), (0.072, H / 2 + 0.058, 0), (0.085, H / 2 - 0.005, 0)], 0.022, band, sides=10, steps=5)
    for x in (-0.087, 0.087):
        m.box(0.045, 0.022, 0.05, brass, (x, H / 2 + 0.006, 0), bevel=0.007)
    # travel stickers
    z = D / 2 + 0.002
    q = M(); q.cyl(0.058, 0.058, 0.006, C['sky'], (0, 0, 0), (PI / 2, 0, 0), seg=22, bevel=0.002)
    q.cyl(0.033, 0.033, 0.008, C['yellow'], (0, 0.012, 0), (PI / 2, 0, 0), seg=14, bevel=0.002)
    q.prism([(-0.052, -0.022), (-0.025, -0.008), (0, -0.022), (0.025, -0.008), (0.052, -0.022), (0.03, -0.048), (-0.03, -0.048)], 0.01, C['blue'], bevel=0.002)
    m.put(q, (-0.035, 0.055, z))
    q = M(); q.prism([(-0.055, -0.032), (0.055, -0.032), (0.055, 0.032), (-0.055, 0.032)], 0.006, C['white'], bevel=0.002)
    q.star(0.024, 0.006, C['red'], (-0.022, 0, 0.003)); q.box(0.04, 0.008, 0.005, C['navy'], (0.022, 0.01, 0.003), bevel=0); q.box(0.03, 0.008, 0.005, C['navy'], (0.018, -0.008, 0.003), bevel=0)
    m.put(q, (0.035, -0.08, z), r=(0, 0, 0.16))
    q = M(); q.star(0.058, 0.006, C['teal'], n=12, inner=0.82); q.star(0.032, 0.006, C['white'], (0, 0, 0.003), n=5)
    m.put(q, (0.235 - 0.02 - 0.0, 0.03, z), r=(0, 0, 0.3), s=0.8)
    return m


@model
def newspaper():
    b = M()
    paper = mix('white', 'sand', 0.3); ink = C['greyDark']
    n, turns = 56, 2.6
    L = 0.36
    pts = []
    for i in range(n + 1):
        t = i / n
        a = t * turns * 2 * PI
        r = 0.026 + 0.038 * t
        pts.append((V(0, sin(a) * r, cos(a) * r), a))
    q, f = [], []
    for p, a in pts:
        nrm = V(0, sin(a), cos(a)) * 0.0045
        q += [p + nrm + V(-L / 2, 0, 0), p + nrm + V(L / 2, 0, 0), p - nrm + V(L / 2, 0, 0), p - nrm + V(-L / 2, 0, 0)]
    cols = []
    for i in range(len(pts) - 1):
        for k in range(4):
            l = (k + 1) % 4
            f.append((i * 4 + k, i * 4 + l, i * 4 + 4 + l, i * 4 + 4 + k)); cols.append(paper if k == 0 else mix('white', 'sand', 0.55))
    f += [(0, 3, 2, 1), tuple((len(pts) - 1) * 4 + k for k in (0, 1, 2, 3))]; cols += [paper, paper]
    b.raw(q, f, cols, 45)
    R = 0.0685

    def line(a, x0, x1, w, c=ink):
        b.box(x1 - x0, 0.004, w, c, ((x0 + x1) / 2, sin(a) * R, cos(a) * R), (PI / 2 - a, 0, 0), bevel=0)
    line(1.05, -0.155, 0.155, 0.02, C['dark'])
    for i, a in enumerate((0.66, 0.46, 0.26, 0.06, -0.14)):
        line(a, -0.155, -0.02 - 0.012 * (i % 3), 0.006)
        if i > 2: line(a, 0.012, 0.155 - 0.02 * (i % 2), 0.006)
    b.box(0.13, 0.004, 0.034, C['blueLight'], (0.085, sin(0.46) * R, cos(0.46) * R), (PI / 2 - 0.46, 0, 0), bevel=0)
    b.ball(0.014, C['yellow'], (0.115, sin(0.56) * (R + 0.001), cos(0.56) * (R + 0.001)), (1, 1, 0.4), (-0.56, 0, 0), seg=8)
    # rubber band
    b.tube([(-0.045, sin(a) * 0.0715, cos(a) * 0.0715) for a in [i / 24 * 2 * PI for i in range(24)]], 0.0075, C['red'], sides=5, closed=True, curve=False)
    m = M(); m.put(b, r=(0, 0.0, 0))
    return m


def paint_tin(colour):
    m = M()
    metal = C['metal']; md = C['metalDark']
    R, H = 0.13, 0.22
    paint = C[colour]; hi = light(paint, 0.22)
    vessel(m, [(R - 0.006, -H / 2), (R, -H / 2 + 0.012), (R - 0.006, -H / 2 + 0.026), (R - 0.006, H / 2 - 0.02), (R, H / 2 - 0.008), (R - 0.004, H / 2)], 0.012, [metal] * 6, inside=md, seg=26, smooth=35)
    m.lathe([(R - 0.015, H / 2 - 0.05), (R - 0.018, H / 2 - 0.012), (0.07, H / 2 - 0.008), (0.0, H / 2 - 0.004)], paint, seg=26, smooth=60)
    # label band
    m.lathe([(R - 0.0045, -0.062), (R - 0.0045, 0.045)], C['white'], seg=26)
    for y in (-0.062, 0.045):
        m.torus(R - 0.004, 0.0045, paint, (0, y, 0), seg=28, sides=4)
    splash = [( (0.048 if i % 2 else 0.028) * cos(i / 14 * 2 * PI), (0.04 if i % 2 else 0.025) * sin(i / 14 * 2 * PI)) for i in range(14)]
    fan(m, [(sin(u / R) * (R - 0.002), v - 0.008, cos(u / R) * (R - 0.002)) for u, v in splash], paint, centre=(0, -0.008, R - 0.0005), smooth=60)
    # drips over the lip and down the side
    for a, L, w in ((0.55, 0.11, 0.019), (-0.45, 0.065, 0.016), (1.35, 0.045, 0.014), (-1.9, 0.09, 0.017), (2.7, 0.06, 0.015)):
        d = V(sin(a), 0, cos(a))
        top = H / 2 + 0.006
        m.tube([d * (R - 0.028) + V(0, top - 0.004, 0), d * (R - 0.004) + V(0, top + 0.006, 0), d * (R + 0.004) + V(0, top - 0.018, 0), d * (R - 0.001) + V(0, top - L, 0)],
               [w * 1.15, w * 0.9, w * 0.55, w * 0.62], paint, sides=6, steps=3)
        m.ball(w * 0.78, paint, d * (R - 0.002) + V(0, top - L - 0.006, 0), (1, 1.2, 0.75), (0, a, 0), seg=10)
    # swirl on the surface and wire handle resting to one side
    m.tube([(sin(t) * (0.02 + t * 0.008), H / 2 - 0.003 - t * 0.0006, cos(t) * (0.02 + t * 0.008)) for t in [i * 0.45 for i in range(20)]], 0.0055, hi, sides=4, curve=False)
    for s in (1, -1):
        m.cyl(0.016, 0.016, 0.012, md, (s * R, 0.06, 0), (0, 0, PI / 2), seg=10)
    hp = [(cos(a) * (R + 0.012), 0.06 - sin(a) * 0.105 * 0.55, -sin(a) * 0.14) for a in [PI * i / 14 for i in range(15)]]
    m.tube(hp, 0.0065, md, sides=5, curve=False)
    m.tube(hp[6:9], 0.015, C['woodPale'], sides=8)
    return m


@model
def paintRed(): return paint_tin('red')


@model
def paintBlue(): return paint_tin('blue')


@model
def paintYellow(): return paint_tin('yellow')


@model
def brush():
    m = M()
    wood = C['yellow']
    m.lathe([(0, -0.22), (0.024, -0.212), (0.031, -0.19), (0.022, -0.1), (0.018, -0.02), (0.025, 0.045), (0.027, 0.06)], wood, seg=14, smooth=60)
    m.torus(0.022, 0.006, C['red'], (0, -0.13, 0), seg=12, sides=5)
    m.torus(0.012, 0.0045, C['dark'], (0, -0.19, 0.029), (PI / 2, 0, 0), seg=10, sides=4)
    m.loft([(0.05, 0.03, 0.028), (0.065, 0.034, 0.028), (0.125, 0.062, 0.022)], C['metal'], seg=20, power=3, curve=False, smooth=35)
    for y, hx, hz in ((0.068, 0.0358, 0.0295), (0.108, 0.0552, 0.0252)):
        m.loft([(y - 0.005, hx, hz), (y + 0.005, hx + 0.003, hz)], C['metalDark'], seg=20, power=3, curve=False, smooth=35)
    hair = C['woodPale']
    m.loft([(0.125, 0.06, 0.02), (0.165, 0.066, 0.022)], hair, seg=20, power=3, curve=False, caps=False, smooth=40)
    paint = C['blue']
    m.loft([(0.165, 0.066, 0.022), (0.2, 0.062, 0.022), (0.235, 0.048, 0.017, 0.004), (0.262, 0.022, 0.008, 0.014)], paint, seg=20, power=2.6, steps=3)
    for i in range(5):
        x = -0.038 + i * 0.019
        for s in (1, -1):
            m.tube([(x, 0.13, s * 0.0205), (x * 1.05, 0.162, s * 0.0225)], 0.0028, C['wood'], sides=3, caps=False)
    for x, L in ((-0.035, 0.03), (0.022, 0.048)):
        m.tube([(x, 0.172, 0.022), (x, 0.172 - L, 0.024)], [0.014, 0.0095], paint, sides=8)
    return m


@model
def hammer():
    m = M()
    metal = C['metalDark']
    m.lathe([(0, -0.23), (0.028, -0.224), (0.034, -0.205), (0.031, -0.12), (0.022, -0.02), (0.021, 0.1), (0.024, 0.16), (0.0, 0.17)], C['woodPale'], seg=14, smooth=60)
    m.lathe([(0.0345, -0.205), (0.0345, -0.19), (0.0335, -0.1), (0.031, -0.085)], C['red'], seg=14)
    for y in (-0.18, -0.145, -0.11):
        m.torus(0.033, 0.005, C['redDark'], (0, y, 0), seg=14, sides=4)
    # head: a striking face to +x, two curved claws to -x
    m.box(0.075, 0.072, 0.062, metal, (0.0, 0.158, 0), bevel=0.014)
    m.cyl(0.027, 0.027, 0.05, metal, (0.056, 0.158, 0), (0, 0, PI / 2), seg=16)
    m.cyl(0.04, 0.036, 0.042, C['metal'], (0.097, 0.158, 0), (0, 0, -PI / 2), seg=18, bevel=0.01)
    for s in (1, -1):
        blade(m, [(-0.02, 0.165, s * 0.016), (-0.075, 0.162, s * 0.018), (-0.122, 0.135, s * 0.022), (-0.14, 0.1, s * 0.024)], [0.014, 0.012, 0.01, 0.004], 0.016, metal, up=(0, 1, 0), sides=8, steps=4)
    m.box(0.022, 0.008, 0.035, C['metal'], (0.0, 0.196, 0), bevel=0.003)
    return m


@model
def keys():
    m = M()
    b = M()
    b.torus(0.085, 0.012, C['metal'], (0, 0.06, 0), (PI / 2, 0, 0), seg=30, sides=8)

    def key(ang, c, L, teeth, z):
        q = M()
        q.torus(0.036, 0.014, c, (0, -0.02, 0), (PI / 2, 0, 0), seg=20, sides=8)
        q.tube([(0, -0.052, 0), (0, -0.05 - L, 0)], 0.0125, c, sides=8, curve=False)
        q.cyl(0.02, 0.02, 0.016, c, (0, -0.062, 0), seg=10)
        for i, w in enumerate(teeth):
            q.box(w, 0.019, 0.015, c, (0.008 + w / 2, -0.05 - L + 0.014 + i * 0.027, 0), bevel=0.004, seg=1)
        # hang the key from the bottom of the ring
        a = V(sin(ang) * 0.085, 0.06 - cos(ang) * 0.085, z)
        p = M(); p.put(q, (0, -0.01, 0))
        b.put(p, a, r=(0, 0, ang * 0.85))
    key(-0.75, C['gold'], 0.115, (0.026, 0.016, 0.028), -0.018)
    key(0.05, C['metal'], 0.145, (0.02, 0.032, 0.018), 0.02)
    key(0.85, mix('terra', 'gold', 0.35), 0.1, (0.03, 0.018), -0.012)
    # a red tag with a star
    tag = M()
    tag.prism([(-0.03, 0.0), (0.03, 0.0), (0.048, -0.028), (0.048, -0.115), (-0.048, -0.115), (-0.048, -0.028)], 0.022, C['red'], bevel=0.008)
    tag.cyl(0.011, 0.011, 0.026, C['cream'], (0, -0.018, 0), (PI / 2, 0, 0), seg=10, bevel=0.002)
    tag.star(0.028, 0.008, C['yellow'], (0, -0.072, 0.013))
    b.put(tag, (-0.074, 0.098, 0.02), r=(0, 0, -1.25))
    b.torus(0.022, 0.0055, C['metalDark'], (-0.077, 0.095, 0.012), (0, 0, -0.5), seg=12, sides=5)
    m.put(b)
    return m


@model
def phone():
    m = M()
    case = C['teal']
    W, H = 0.19, 0.34

    def rrect(w, h, r):
        out = []
        for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, PI / 2), (-w / 2 + r, -h / 2 + r, PI), (w / 2 - r, -h / 2 + r, 1.5 * PI)):
            for i in range(4 if w > 0.05 else 3):
                a = a0 + i / (3 if w > 0.05 else 2) * PI / 2; out.append((cx + cos(a) * r, cy + sin(a) * r))
        return out
    m.prism(rrect(W, H, 0.038), 0.045, case, bevel=0.014)
    m.prism(rrect(W - 0.024, H - 0.026, 0.028), 0.01, C['black'], (0, 0, 0.022), bevel=0.003)
    m.prism(rrect(W - 0.042, H - 0.075, 0.012), 0.008, C['sky'], (0, -0.002, 0.025), bevel=0.002)
    cols = ['red', 'yellow', 'green', 'purple', 'orange', 'blue', 'pink', 'teal', 'lime']
    for i in range(9):
        x, y = -0.042 + (i % 3) * 0.042, 0.07 - (i // 3) * 0.047
        m.prism(rrect(0.03, 0.03, 0.008), 0.006, C[cols[i]], (x, y, 0.03), bevel=0.0015)
    m.star(0.01, 0.004, C['white'], (-0.042, 0.07, 0.0345))
    dot(m, (0, 0.07, 0.033), 0.008, C['white'], (1, 1, 0.3))
    m.prism(rrect(0.11, 0.036, 0.018), 0.006, C['white'], (0, -0.096, 0.03), bevel=0.0015)
    for x, c in ((-0.032, 'green'), (0.0, 'red'), (0.032, 'blue')):
        m.cyl(0.011, 0.011, 0.006, C[c], (x, -0.096, 0.033), (PI / 2, 0, 0), seg=10, bevel=0.0015)
    m.tube([(-0.022, 0.143, 0.027), (0.022, 0.143, 0.027)], 0.0045, C['greyDark'], sides=5)
    dot(m, (0.038, 0.143, 0.027), 0.0065, C['navy'])
    # camera and a sticker on the back, buttons on the side
    m.prism(rrect(0.08, 0.08, 0.022), 0.016, dark(case, 0.75), (-0.038, 0.103, -0.026), bevel=0.005)
    for x, y in ((-0.054, 0.119), (-0.022, 0.087)):
        m.cyl(0.017, 0.017, 0.014, C['metal'], (x, y, -0.032), (PI / 2, 0, 0), seg=12)
        m.cyl(0.01, 0.01, 0.014, C['navy'], (x, y, -0.035), (PI / 2, 0, 0), seg=10)
    m.star(0.05, 0.008, C['yellow'], (0.012, -0.04, -0.024), bevel=0.002)
    m.box(0.012, 0.055, 0.02, dark(case, 0.75), (W / 2 + 0.001, 0.055, 0), bevel=0.004)
    return m


@model
def magnifier():
    b = M()
    R = 0.105
    b.lathe([(0, -0.006), (R, -0.006), (R, 0.006), (0, 0.006)], mix('glass', 'white', 0.35), r=(PI / 2, 0, 0), seg=32, smooth=30)
    b.lathe([(R - 0.006, -0.018), (R + 0.02, -0.018), (R + 0.028, 0), (R + 0.02, 0.018), (R - 0.006, 0.018), (R - 0.006, -0.018)], C['gold'], r=(PI / 2, 0, 0), seg=32, smooth=35)
    for s in (1, -1):
        b.tube(arc_pts(0, 0, s * 0.0085, R * 0.7, R * 0.7, PI * 0.55, PI * 0.95, 8), [0.003, 0.007, 0.009, 0.009, 0.009, 0.009, 0.008, 0.006, 0.003], C['white'], sides=5, curve=False)
        dot(b, (R * 0.55 * s, -R * 0.48, s * 0.008), 0.011, C['white'], (1, 1, 0.3))
    b.cyl(0.028, 0.02, 0.04, C['metal'], (0, -R - 0.045, 0), seg=14)
    b.lathe([(0, -0.29), (0.028, -0.283), (0.033, -0.262), (0.024, -0.2), (0.022, -0.17), (0.027, -0.16)], C['woodDark'], seg=14, smooth=60)
    b.torus(0.025, 0.006, C['gold'], (0, -0.17, 0), seg=14, sides=5)
    b.torus(0.031, 0.006, C['gold'], (0, -0.262, 0), seg=14, sides=5)
    m = M(); m.put(b, r=(0, 0, -0.5))
    return m


@model
def teapot():
    m = M()
    white = C['white']; blue = C['blue']
    prof = [(0, -0.12), (0.082, -0.12), (0.09, -0.102), (0.14, -0.06), (0.158, -0.005), (0.142, 0.05), (0.1, 0.092), (0.07, 0.102)]
    m.lathe(prof, [blue, blue, white, white, white, white, blue], seg=28, smooth=60)
    for y in (-0.066, 0.047):
        m.torus(float(np.interp(y, [p[1] for p in prof], [p[0] for p in prof])) + 0.0005, 0.0065, blue, (0, y, 0), seg=30, sides=4)
    for k in range(7):
        a = k / 7 * 2 * PI + 0.05
        r = 0.1575
        flower5(m, (sin(a) * r, -0.008, cos(a) * r), 0.03, blue, C['yellow'], yaw=a)
        for s in (1, -1):
            dot(m, (sin(a + s * 0.3) * 0.153, 0.012, cos(a + s * 0.3) * 0.153), 0.009, C['greenDark'], (1, 0.7, 1))
    # lid
    m.lathe([(0.082, 0.096), (0.086, 0.108), (0.062, 0.128), (0.02, 0.14), (0.014, 0.148), (0.027, 0.166), (0.024, 0.182), (0.0, 0.19)], [blue, white, white, white, blue, blue, blue], seg=24, smooth=50)
    m.tube([(0.13, -0.05, 0), (0.2, -0.03, 0), (0.222, 0.035, 0), (0.262, 0.082, 0)], [0.042, 0.03, 0.022, 0.016], white, sides=12, steps=4)
    m.torus(0.0165, 0.006, blue, (0.262, 0.082, 0), (0, 0, -0.7), seg=10, sides=5)
    m.tube([(-0.12, 0.065, 0), (-0.215, 0.062, 0), (-0.245, -0.005, 0), (-0.21, -0.065, 0), (-0.13, -0.065, 0)], 0.022, blue, sides=10, steps=4)
    return m


@model
def parcel():
    m = M()
    card = mix('wood', 'woodPale', 0.45); tape = mix('woodDark', 'yellow', 0.35)
    W, H, D = 0.36, 0.2, 0.26
    m.box(W, H, D, card, bevel=0.022)
    m.box(W + 0.006, H + 0.006, 0.065, tape, bevel=0.022)
    # string round it, tied on top
    x = 0.085
    for sx in (-x, x):
        m.box(0.012, H + 0.014, D + 0.014, C['cream'], (sx, 0, 0), bevel=0.02, seg=2)
    m.tube([(-x, H / 2 + 0.01, 0.0), (x, H / 2 + 0.01, 0.0)], 0.007, C['cream'], sides=6)
    top = V(x, H / 2 + 0.018, 0)
    for s in (1, -1):
        m.tube([top, top + V(0.04 * s, 0.025, 0.02 * s), top + V(0.062 * s, 0.006, 0.04 * s), top + V(0.02 * s, 0.002, 0.018 * s), top], 0.0065, C['cream'], sides=5, steps=3)
        m.tube([top, top + V(0.022 * s, -0.004, 0.05), top + V(0.04 * s, -0.004, 0.085)], 0.0065, C['cream'], sides=5, steps=3)
    lump(m, top, 0.016, C['cream'])
    # label and stamps
    z = D / 2 + 0.003
    m.box(0.13, 0.085, 0.008, C['white'], (-0.012, -0.012, z), bevel=0.003)
    for i, w in enumerate((0.085, 0.095, 0.06)):
        m.box(w, 0.008, 0.005, C['navy'], (-0.062 + w / 2, 0.01 - i * 0.022, z + 0.005), bevel=0)
    m.box(0.044, 0.052, 0.008, C['red'], (0.14, 0.045, z), (0, 0, 0.12), bevel=0.003)
    m.star(0.015, 0.006, C['white'], (0.14, 0.045, z + 0.005))
    m.torus(0.026, 0.0035, C['blueDark'], (0.108, 0.028, z + 0.004), (PI / 2, 0, 0), seg=16, sides=3)
    for k in (-0.012, 0.0, 0.012):
        m.tube([(0.052, 0.028 + k, z + 0.003), (0.085, 0.024 + k, z + 0.003)], 0.0028, C['blueDark'], sides=3)
    return m


@model
def cone():
    m = M()
    orange = C['orange']; white = C['white']
    m.box(0.33, 0.045, 0.33, mix('orange', 'redDark', 0.45), (0, -0.228, 0), bevel=0.018)
    rad = lambda y: lerp(0.125, 0.036, (y + 0.205) / 0.45)
    ys = [-0.205, -0.085, -0.02, 0.06, 0.12, 0.245]
    cols = [orange, white, orange, white, orange]
    for i, c in enumerate(cols):
        k = 0.0035 if c == white else 0.0
        m.lathe([(rad(ys[i]) + k, ys[i]), (rad(ys[i + 1]) + k, ys[i + 1])], c, seg=24, smooth=50)
        if c == white:
            for y in (ys[i], ys[i + 1]):
                m.lathe([(rad(y) + 0.0035, y), (rad(y), y)] if y == ys[i + 1] else [(rad(y), y), (rad(y) + 0.0035, y)], c, seg=24, smooth=0)
    m.torus(0.128, 0.013, orange, (0, -0.203, 0), seg=28, sides=6)
    m.lathe([(0.036, 0.245), (0.031, 0.261), (0.02, 0.268), (0.017, 0.262), (0.0, 0.25)], orange, seg=24)
    return m


@model
def tyre():
    m = M()
    rubber = C['dark']
    R = 0.32
    prof = [(0.19, -0.07), (0.215, -0.095), (0.265, -0.1), (0.298, -0.085), (R, -0.055), (R, 0.055), (0.298, 0.085), (0.265, 0.1), (0.215, 0.095), (0.19, 0.07), (0.182, 0.0), (0.19, -0.07)]
    m.lathe(prof, rubber, seg=36, smooth=45)
    tread = C['black']
    for i in range(20):
        a = i / 20 * 2 * PI
        for s in (1, -1):
            p = V(sin(a + s * 0.07) * (R + 0.002), s * 0.03, cos(a + s * 0.07) * (R + 0.002))
            m.box(0.042, 0.052, 0.02, tread, p, (0, a + s * 0.07, s * 0.55), bevel=0.006, seg=1)
    for y in (0.099, -0.099):
        m.torus(0.268, 0.0055, C['greyDark'], (0, y, 0), seg=40, sides=4)
        m.torus(0.214, 0.006, tread, (0, y * 0.97, 0), seg=36, sides=4)
        for a0 in (0.0, PI):
            for i in range(6):
                a = a0 + 0.35 + i * 0.15
                m.box(0.014, 0.008, 0.028, C['grey'], (sin(a) * 0.242, y * 1.01, cos(a) * 0.242), (0, a, 0), bevel=0.002, seg=1)
    return m


@model
def box():
    m = M()
    card = mix('wood', 'woodPale', 0.55); flap = mix('wood', 'woodPale', 0.75); tape = mix('wood', 'yellow', 0.5)
    S = 0.5
    m.box(S, S * 0.84, S, card, (0, -0.02, 0), bevel=0.02)
    y = S * 0.42 - 0.02
    # two top flaps, closed, with a gap between them
    for s in (1, -1):
        m.box(S * 0.985, 0.026, S / 2 - 0.006, flap, (0, y + 0.008, s * (S / 4)), (s * 0.028, 0, 0), bevel=0.008)
        m.box(0.006, 0.026, S / 2 - 0.03, card, (s * 0.232, y + 0.012, 0), bevel=0.002) if False else None
    m.box(0.09, 0.008, S + 0.012, tape, (0, y + 0.028, 0), bevel=0.003)
    for s in (1, -1):
        m.box(0.09, 0.11, 0.008, tape, (0, y - 0.035, s * (S / 2 + 0.002)), bevel=0.003)
    z = S / 2 + 0.003
    # this-way-up arrows and a glass for fragile
    arrow = [(-0.012, -0.045), (0.012, -0.045), (0.012, 0.008), (0.03, 0.008), (0.0, 0.05), (-0.03, 0.008), (-0.012, 0.008)]
    for x in (-0.16, -0.09):
        m.prism([(x + a, -0.085 + b) for a, b in arrow], 0.006, C['redDark'], (0, 0, z), bevel=0.0015)
    m.box(0.09, 0.012, 0.006, C['redDark'], (-0.125, -0.15, z), bevel=0.002)
    glass = [(-0.035, 0.05), (0.035, 0.05), (0.028, 0.012), (0.008, -0.004), (0.006, -0.038), (0.026, -0.048), (-0.026, -0.048), (-0.006, -0.038), (-0.008, -0.004), (-0.028, 0.012)]
    m.prism([(0.12 + a, -0.09 + b) for a, b in glass], 0.006, C['redDark'], (0, 0, z), bevel=0.0015)
    # hand holes on the sides
    for s in (1, -1):
        m.box(0.008, 0.038, 0.12, C['woodDark'], (s * (S / 2 + 0.001), 0.09, 0), bevel=0.003)
    return m


def present(w, h, d, paper, ribbon, pattern, pc):
    """A wrapped present with a lid, ribbon both ways and a bow; pattern: dots | stripes | stars | trees."""
    m = M()
    lid = min(0.075, h * 0.26)
    body = h - lid
    m.box(w, body, d, paper, (0, -lid / 2, 0), bevel=0.018)
    m.box(w + 0.026, lid, d + 0.026, mix(paper, 'white', 0.12), (0, body / 2, 0), bevel=0.018)
    rw = 0.062
    m.box(rw, body + 0.004, d + 0.01, ribbon, (0, -lid / 2, 0), bevel=0.006)
    m.box(w + 0.01, body + 0.004, rw, ribbon, (0, -lid / 2, 0), bevel=0.006)
    m.box(rw, lid + 0.006, d + 0.036, ribbon, (0, body / 2, 0), bevel=0.012)
    m.box(w + 0.036, lid + 0.006, rw, ribbon, (0, body / 2, 0), bevel=0.012)
    y0 = -lid / 2
    for face in range(4):
        half_w, depth = (w / 2, d / 2) if face % 2 == 0 else (d / 2, w / 2)
        q = M()
        zz = depth + 0.0016
        for side in (-1, 1):
            cx = side * (half_w + rw / 2) / 2
            span = half_w - rw / 2 - 0.02
            if pattern == 'dots':
                for k, (dx, dy) in enumerate(((-0.25, 0.28), (0.35, 0.02), (-0.25, -0.26))):
                    q.cyl(0.021, 0.021, 0.004, pc, (cx + dx * span, y0 + dy * body, zz), (PI / 2, 0, 0), seg=10, bevel=0)
            elif pattern == 'stripes':
                for k in (-1, 0, 1):
                    q.box(0.022, body - 0.026, 0.004, pc, (cx + k * span * 0.34, y0, zz), bevel=0)
            elif pattern == 'stars':
                for dx, dy, k in ((-0.15, 0.22, 1.0), (0.2, -0.18, 0.75)):
                    q.star(0.04 * k, 0.004, pc, (cx + dx * span, y0 + dy * body, zz))
            elif pattern == 'trees':
                for dx, dy in ((-0.05, 0.17), (0.08, -0.2)):
                    x, y = cx + dx * span, y0 + dy * body
                    fan(q, [(x - 0.035, y - 0.025, zz), (x + 0.035, y - 0.025, zz), (x, y + 0.02, zz)], pc)
                    fan(q, [(x - 0.028, y - 0.002, zz + 0.0005), (x + 0.028, y - 0.002, zz + 0.0005), (x, y + 0.046, zz + 0.0005)], pc)
                    q.box(0.012, 0.018, 0.004, C['woodDark'], (x, y - 0.033, zz), bevel=0)
        m.put(q, ry=face * PI / 2)
    top = body / 2 + lid / 2 + 0.004
    s = min(w, d) / 0.34
    b = M()
    for i in range(4):
        a = i / 4 * 2 * PI + 0.4
        e = V(cos(a), 0, sin(a))
        blade(b, [V(0, 0.01, 0), e * 0.05 + V(0, 0.07, 0), e * 0.115 + V(0, 0.058, 0), e * 0.098 + V(0, 0.012, 0), V(0, 0.012, 0)], [0.016, 0.03, 0.036, 0.028, 0.016], 0.007, ribbon, up=(0, 1, 0), sides=6, steps=3)
    for a in (-0.6, 2.4):
        e = V(cos(a), 0, sin(a))
        blade(b, [e * 0.02 + V(0, 0.012, 0), e * 0.09 + V(0, 0.016, 0), e * 0.14 + V(0, 0.005, 0)], [0.016, 0.024, 0.028], 0.006, ribbon, steps=3)
    b.ball(0.03, light(ribbon, 0.18), (0, 0.022, 0), (1, 0.8, 1), seg=10)
    m.put(b, (0, top, 0), s=s)
    return m


@model
def giftRed(): return present(0.4, 0.29, 0.4, C['red'], C['yellow'], 'stars', C['white'])


@model
def giftBlue(): return present(0.5, 0.23, 0.34, C['blue'], C['white'], 'dots', C['sky'])


@model
def giftGreen(): return present(0.32, 0.38, 0.32, C['greenDark'], C['red'], 'trees', C['lime'])


@model
def giftPink(): return present(0.44, 0.21, 0.44, C['pinkLight'], C['purple'], 'stripes', C['white'])


@model
def giftbag():
    m = M()
    paper = C['seaLight']; trim = C['teal']
    W, H, D = 0.27, 0.32, 0.14
    top = lambda k: [(-W / 2 * k, 0, -D / 2 * k), (W / 2 * k, 0, -D / 2 * k), (W / 2 * k, 0, D / 2 * k), (-W / 2 * k, 0, D / 2 * k)]

    def ring(y, k, pinch=0.0):
        w, d = W / 2 * k, D / 2 * k
        return [(w, y, d), (w - pinch, y, 0), (w, y, -d), (-w, y, -d), (-w + pinch, y, 0), (-w, y, d)]
    levels = [(-H / 2, 0.9, 0.0), (-H / 2 + 0.035, 0.93, 0.015), (H / 2, 1.04, 0.032)]
    cols = [trim, paper]
    P = []
    for y, k, pinch in levels:
        P += ring(y, k, pinch)
    n = 6
    for j in range(2):
        f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
        m.raw(P, f, cols[j], 0)
    fan(m, ring(-H / 2, 0.9, 0.0)[::-1], trim)
    # inside, rim and tissue paper
    inner = ring(-H / 2 + 0.05, 0.9, 0.01) + ring(H / 2, 1.0, 0.028)
    m.raw(inner, [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], mix(trim, 'dark', 0.25), 0)
    fan(m, ring(-H / 2 + 0.05, 0.9, 0.01), mix(trim, 'dark', 0.25))
    rim = ring(H / 2, 1.02, 0.03)
    m.tube(rim + rim[:1], 0.0065, trim, sides=6, curve=False, caps=False)
    rnd = random.Random(6)
    for i, c in enumerate(('pink', 'yellow', 'white', 'pink', 'yellow', 'white', 'pink')):
        x = -0.096 + i * 0.032
        z = 0.02 if i % 2 else -0.022
        tip = V(x * 1.15 + rnd.uniform(-0.02, 0.02), H / 2 + 0.05 + rnd.uniform(0, 0.045), z * 1.4)
        base = [(x - 0.05, H / 2 - 0.05, z), (x + 0.05, H / 2 - 0.05, z), (x, H / 2 - 0.05, z + 0.03), (x, H / 2 - 0.05, z - 0.03)]
        m.raw(base + [tip], [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4)], C[c], 0)
    for s in (1, -1):
        zz = s * (D / 2 * 1.02)
        m.tube([(-0.07, H / 2 - 0.025, zz), (-0.062, H / 2 + 0.08, zz * 1.06), (0, H / 2 + 0.12, zz * 1.08), (0.062, H / 2 + 0.08, zz * 1.06), (0.07, H / 2 - 0.025, zz)], 0.011, C['red'], sides=8, steps=5)
        for x in (-0.07, 0.07):
            dot(m, (x, H / 2 - 0.028, zz * 1.04), 0.017, C['redDark'], (1, 1, 0.5))
    z = D / 2 * 0.99 + 0.004
    m.star(0.066, 0.006, C['yellow'], (0, -0.01, z), (0.02, 0, 0), bevel=0.002)
    m.star(0.03, 0.006, C['white'], (0, -0.012, z + 0.004), (0.02, 0, 0))
    for x, y in ((-0.085, 0.07), (0.085, -0.085), (-0.08, -0.095), (0.082, 0.075)):
        dot(m, (x, y, z - 0.002), 0.014, C['white'], (1, 1, 0.3))
    return m


@model
def ornament():
    m = M()
    R = 0.125; red = C['red']; gold = C['gold']
    prof = [(sin(PI * j / 16) * R, -cos(PI * j / 16) * R) for j in range(17)]
    cols = [red] * 16
    for j in (6, 9):
        cols[j] = gold
    cols[7] = cols[8] = C['cream']
    m.lathe(prof, cols, seg=28, smooth=75)
    for i in range(8):
        a = i / 8 * 2 * PI
        m.star(0.017, 0.005, red, (sin(a) * (R - 0.0002), -0.001, cos(a) * (R - 0.0002)), (0, a, 0))
        dot(m, (sin(a + PI / 8) * 0.111, 0.058, cos(a + PI / 8) * 0.111), 0.01, C['white'])
        dot(m, (sin(a + PI / 8) * 0.109, -0.062, cos(a + PI / 8) * 0.109), 0.01, C['white'])
    m.cyl(0.042, 0.046, 0.04, gold, (0, R + 0.01, 0), seg=16, bevel=0.006)
    for i in range(12):
        a = i / 12 * 2 * PI
        m.tube([(sin(a) * 0.045, R - 0.006, cos(a) * 0.045), (sin(a) * 0.043, R + 0.026, cos(a) * 0.043)], 0.004, mix('gold', 'white', 0.3), sides=3, caps=False)
    m.torus(0.022, 0.0055, C['metal'], (0, R + 0.052, 0), (PI / 2, 0, 0), seg=14, sides=5)
    highlight(m, (0, 0, 0), R, (-0.55, 0.62, 0.55), 0.024, light(red, 0.6))
    return m


@model
def dress():
    m = M()
    red = C['red']; white = C['white']
    prof = [(-0.3, 0.215, 0.115), (-0.2, 0.17, 0.095), (-0.08, 0.108, 0.064), (0.01, 0.07, 0.048), (0.045, 0.074, 0.052), (0.11, 0.096, 0.06), (0.16, 0.104, 0.05), (0.19, 0.085, 0.03)]
    m.loft([(y, x, z) for y, x, z in prof], red, seg=28, steps=2)

    def radii(y):
        ys = [p[0] for p in prof]
        return float(np.interp(y, ys, [p[1] for p in prof])), float(np.interp(y, ys, [p[2] for p in prof]))
    # flamenco frills
    for y0, y1, k0, k1 in ((-0.325, -0.245, 1.17, 1.03), (-0.255, -0.18, 1.2, 1.02)):
        def pt(u, v, y0=y0, y1=y1, k0=k0, k1=k1):
            a = u * 2 * PI
            rx, rz = radii(y1)
            k = lerp(k0, k1, v) + 0.07 * sin(a * 13) * (1 - v)
            y = lerp(y0, y1, v) + 0.008 * cos(a * 13) * (1 - v)
            return (sin(a) * rx * k, y, cos(a) * rx * k * (rz / rx) * 1.04)
        surf(m, pt, 39, 1, red, smooth=50)
        surf(m, lambda u, v: pt(u, v * 0.22), 39, 1, white, s=(1.012, 1, 1.02))
        surf(m, lambda u, v: V(*pt(-u, v)) * V(0.97, 1, 0.97), 39, 1, C['redDark'])
    # polka dots
    rows = ((-0.12, 9), (-0.055, 7), (0.09, 6), (-0.19, 1))
    for i, (y, n) in enumerate(rows[:3]):
        rx, rz = radii(y)
        for k in range(n):
            a = (k + 0.5 * (i % 2)) / n * 2 * PI
            p = V(sin(a) * rx, y, cos(a) * rz)
            yaw = math.atan2(sin(a) / rx, cos(a) / rz)
            m.ball(0.015, white, p, (1, 1, 0.22), (0, yaw, 0), seg=8)
    rx, rz = radii(0.028)
    m.loft([(0.012, rx + 0.006, rz + 0.006), (0.046, rx + 0.009, rz + 0.008)], white, seg=28, curve=False, caps=False, smooth=60)
    flower5(m, (0.045, 0.03, rz + 0.018), 0.024, C['yellow'], C['orange'], (PI / 2, 0, 0))
    # neckline, sleeves
    m.tube([(-0.075, 0.19, 0.015), (-0.045, 0.158, 0.048), (0, 0.14, 0.058), (0.045, 0.158, 0.048), (0.075, 0.19, 0.015)], 0.012, white, sides=8, steps=4)
    for s in (1, -1):
        m.ball(0.05, red, (s * 0.116, 0.15, 0), (1.05, 0.95, 0.9), seg=12)
        m.torus(0.035, 0.012, white, (s * 0.135, 0.113, 0), (0, 0, s * 0.5), seg=14, sides=6)
    # wooden hanger
    wood = C['woodPale']
    m.tube([(-0.165, 0.175, 0), (-0.085, 0.205, 0), (0, 0.232, 0), (0.085, 0.205, 0), (0.165, 0.175, 0)], 0.017, wood, sides=10, steps=4)
    hook = [(0, 0.235, 0), (0, 0.275, 0), (0.028, 0.295, 0), (0.03, 0.325, 0), (0.002, 0.342, 0), (-0.026, 0.33, 0), (-0.03, 0.31, 0)]
    m.tube(hook, 0.0085, C['metalDark'], sides=6, steps=4)
    return m


@model
def scarf():
    m = M()
    cols = [C['red'], C['yellow'], C['teal'], C['cream'], C['purple'], C['orange']]
    W = 0.088

    def knit(path, start=0, stripe=0.055, hw=W):
        """A flat woolly strip along a path, changing colour every `stripe` metres."""
        pts = [V(*p) for p in path]
        dense = [pts[0]]
        for a, b in zip(pts[:-1], pts[1:]):
            n = max(1, int(np.linalg.norm(b - a) / 0.014))
            dense += [a + (b - a) * (i + 1) / n for i in range(n)]
        acc, run, k = 0.0, [dense[0]], start
        for p, q in zip(dense[:-1], dense[1:]):
            run.append(q); acc += np.linalg.norm(q - p)
            if acc >= stripe or q is dense[-1]:
                blade(m, run, hw, 0.02, cols[k % len(cols)], up=(0, 1, 0.001), sides=10, curve=False)
                acc, run, k = 0.0, [q], k + 1

    def fringe(end, d, c):
        d = V(*d); d /= np.linalg.norm(d); side = np.cross(V(0, 1, 0), d); side /= np.linalg.norm(side)
        for i in range(8):
            o = V(*end) + side * lerp(-0.075, 0.075, i / 7)
            m.tube([o - d * 0.005, o + d * 0.035 + side * 0.004 * sin(i * 5), o + d * 0.07 + side * 0.008 * sin(i * 3) + V(0, -0.006, 0)], [0.009, 0.008, 0.006], c if i % 2 else light(c, 0.35), sides=5, steps=2)
    lay = [(-0.19, 0.0, 0.0), (0.15, 0.0, 0.0), (0.185, 0.008, 0.0), (0.2, 0.03, 0.0), (0.185, 0.053, 0.0), (0.15, 0.061, 0.0),
           (-0.12, 0.064, 0.0), (-0.152, 0.072, 0.0), (-0.168, 0.092, 0.0), (-0.152, 0.113, 0.0), (-0.12, 0.122, 0.0), (0.095, 0.124, 0.0)]
    knit(lay)
    fringe((-0.19, 0.0, 0), (-1, 0, 0), C['red'])
    last = len(cols)
    fringe((0.095, 0.124, 0), (1, -0.08, 0), C['teal'])
    q = M(); q.put(m, ry=-0.12)
    return q


@model
def necklace():
    m = M()
    velvet = C['navy']
    m.lathe([(0, -0.15), (0.095, -0.15), (0.102, -0.135), (0.09, -0.12), (0.03, -0.108), (0.022, -0.075), (0.026, -0.062)], C['woodDark'], seg=24, smooth=40)
    m.torus(0.098, 0.006, C['gold'], (0, -0.133, 0), seg=30, sides=5)
    rings = [(-0.072, 0.07, 0.042), (-0.055, 0.105, 0.062), (-0.01, 0.103, 0.064), (0.035, 0.118, 0.056), (0.063, 0.105, 0.045), (0.08, 0.055, 0.035), (0.095, 0.038, 0.034), (0.145, 0.034, 0.032), (0.155, 0.024, 0.023)]
    m.loft(rings, velvet, seg=24, steps=3)

    def front(y):
        ys = [r[0] for r in rings]
        return float(np.interp(y, ys, [r[1] for r in rings])), float(np.interp(y, ys, [r[2] for r in rings]))
    # pearls, then a row of coloured beads with a ruby drop
    for i in range(21):
        t = i / 20 * 2 - 1
        x = t * 0.055
        y = 0.038 + 0.06 * t * t
        rx, rz = front(y)
        z = rz * math.sqrt(max(0.05, 1 - (x / rx) ** 2)) + 0.007
        lump(m, (x, y, z), 0.0115, C['white'], smooth=80)
    for i in range(17):
        t = i / 16 * 2 - 1
        x = t * 0.075
        y = -0.012 + 0.085 * t * t
        rx, rz = front(y)
        z = rz * math.sqrt(max(0.05, 1 - (x / rx) ** 2)) + 0.009
        m.ball(0.0135, C['gold'] if i % 2 == 0 else C['teal'], (x, y, z), seg=6)
    rz = front(-0.04)[1]
    m.torus(0.022, 0.0065, C['gold'], (0, -0.042, rz + 0.014), (PI / 2, 0, 0), seg=16, sides=5, s=(1, 1, 1.2))
    m.lathe([(0, -0.026), (0.018, -0.008), (0.016, 0.01), (0.0, 0.022)], C['red'], (0, -0.042, rz + 0.016), seg=8, smooth=0)
    dot(m, (-0.006, -0.034, rz + 0.032), 0.005, C['pinkLight'])
    return m


@model
def clothes():
    m = M()
    rnd = random.Random(14)
    y = 0.0
    for i, (c, w, h, d, yaw) in enumerate((('blueDark', 0.4, 0.062, 0.3, 0.04), ('yellow', 0.38, 0.056, 0.285, -0.07), ('pink', 0.37, 0.052, 0.28, 0.05), ('teal', 0.35, 0.064, 0.27, -0.03))):
        q = M()
        q.box(w, h, d, C[c], bevel=h * 0.42, seg=3)
        # the folded edge and layers showing at the front
        q.tube([(-w * 0.42, 0.0, d / 2 + 0.001), (w * 0.42, 0.0, d / 2 + 0.001)], 0.0045, dark(C[c], 0.8), sides=4)
        if i == 0:
            stitches(q, [(-0.16 + 0.064 * k, -0.018, d / 2 + 0.002) for k in range(6)], C['gold'], 0.004)
        if i == 1:
            for k in range(5):
                q.box(0.018, h + 0.003, d + 0.003, C['orange'], (-0.13 + k * 0.065, 0, 0), bevel=h * 0.42, seg=2)
        m.put(q, (rnd.uniform(-0.012, 0.012), y + h / 2, rnd.uniform(-0.01, 0.01)), ry=yaw)
        y += h - 0.006
    top = y + 0.006
    # collar and buttons on the top shirt
    for s in (1, -1):
        q = M(); q.prism([(0, 0.0), (s * 0.075, 0.018), (s * 0.085, -0.05), (s * 0.03, -0.042)], 0.012, C['white'], bevel=0.004)
        m.put(q, (0, top, -0.062), r=(-PI / 2, -0.03, 0))
    for k in range(3):
        m.cyl(0.012, 0.012, 0.008, C['white'], (0.0, top, -0.01 + k * 0.05), seg=10, bevel=0.002)
    # a pair of rolled socks on top
    for x, z, a in ((0.075, 0.035, 0.4), (0.105, -0.03, 0.25)):
        q = M()
        q.tube([(-0.055, 0, 0), (0.05, 0, 0)], 0.032, C['red'], sides=10, curve=False)
        for xx in (-0.02, 0.012):
            q.torus(0.031, 0.0065, C['white'], (xx, 0, 0), (0, 0, PI / 2), seg=12, sides=5)
        q.ball(0.02, C['white'], (0.064, 0, 0), (0.7, 1, 1), seg=8)
        m.put(q, (x, top + 0.026, z), ry=a)
    return m


@model
def candle():
    m = M()
    wax = C['red']
    m.lathe([(0, -0.2), (0.125, -0.2), (0.15, -0.182), (0.158, -0.165), (0.142, -0.162), (0.12, -0.176), (0.0, -0.178)], C['gold'], seg=30, smooth=40)
    m.lathe([(0, -0.18), (0.062, -0.18), (0.064, -0.17), (0.064, 0.14), (0.056, 0.152), (0.045, 0.142), (0.0, 0.14)], wax, seg=24, smooth=50)
    # advent marks down the front
    for i in range(9):
        y = -0.1 + i * 0.026
        m.tube(arc_pts(0, y, 0, 0.0645, 0.0645, PI / 2 - (0.34 if i % 4 == 0 else 0.2), PI / 2 + (0.34 if i % 4 == 0 else 0.2), 6, 'xz'), 0.0035, C['cream'], sides=4, curve=False)
    m.star(0.028, 0.008, C['yellow'], (0, 0.122, 0.064))
    # drips of wax
    for a, L in ((0.9, 0.085), (-0.75, 0.05), (2.6, 0.07), (-2.4, 0.1), (0.1, 0.012)):
        d = V(sin(a), 0, cos(a))
        m.tube([d * 0.05 + V(0, 0.147, 0), d * 0.063 + V(0, 0.145, 0), d * 0.066 + V(0, 0.147 - L, 0)], [0.011, 0.013, 0.01], mix(wax, 'white', 0.14), sides=7, steps=4)
    m.tube([(0, 0.14, 0), (0.004, 0.172, 0)], 0.005, C['dark'], sides=5)
    flame = [(0, 0.164), (0.022, 0.176), (0.03, 0.198), (0.022, 0.225), (0.008, 0.25), (0.0, 0.262)]
    m.lathe(flame, C['orange'], seg=14, smooth=70)
    m.lathe([(0, 0.17), (0.012, 0.18), (0.015, 0.196), (0.008, 0.214), (0.0, 0.224)], C['lemon'], (0, 0, 0.024), seg=10, smooth=70)
    # holly round the foot
    for i in range(10):
        a = i / 10 * 2 * PI + 0.2
        d = V(sin(a), 0, cos(a)); sd = V(cos(a), 0, -sin(a))
        sg = 1 if i % 2 else -1
        leaf(m, tuple(d * 0.066 + V(0, -0.166, 0)), tuple(d * 0.135 + sd * 0.045 * sg + V(0, -0.145, 0)), 0.028, C['greenDeep'] if i % 2 else C['greenDark'], lift=0.014, thick=0.004)
        if i % 3 == 0:
            for k in ((0, 0), (0.018, 0.01), (-0.014, 0.014)):
                m.ball(0.015, C['red'], d * (0.082 + k[1]) + sd * k[0] + V(0, -0.148, 0), seg=8)
    return m


@model
def star():
    m = M()
    gold = C['gold']; hi = mix('gold', 'white', 0.28)
    R, r, T = 0.175, 0.08, 0.052
    P = []
    for i in range(10):
        a = i / 10 * 2 * PI + PI / 2
        k = r if i % 2 else R
        P.append(V(cos(a) * k, sin(a) * k, 0))
    for side in (1, -1):
        apex = V(0, 0, side * T)
        for i in range(10):
            a, b = P[i] + V(0, 0, side * 0.008), P[(i + 1) % 10] + V(0, 0, side * 0.008)
            tri = [a, b, apex] if side > 0 else [b, a, apex]
            m.raw(tri, [(0, 1, 2)], hi if i % 2 == 0 else gold, 0)
    for i in range(10):
        a, b = P[i], P[(i + 1) % 10]
        m.raw([a + V(0, 0, 0.008), a - V(0, 0, 0.008), b - V(0, 0, 0.008), b + V(0, 0, 0.008)], [(0, 1, 2, 3)], gold, 0)
    for i in range(0, 10, 2):
        lump(m, P[i] * 1.0, 0.017, C['cream'], smooth=60)
    for side in (1, -1):
        m.cyl(0.03, 0.03, 0.012, C['red'], (0, 0, side * (T - 0.002)), (PI / 2, 0, 0), seg=16, bevel=0.004)
        dot(m, (0, 0, side * (T + 0.006)), 0.012, C['white'], (1, 1, 0.5))
    # the spiral that grips the top of the tree
    pts = []
    for i in range(33):
        t = i / 32
        a = t * 3.5 * 2 * PI
        rr = lerp(0.014, 0.038, t)
        pts.append((sin(a) * rr, -0.085 - t * 0.1, cos(a) * rr))
    m.tube([(0, -0.06, 0)] + pts, 0.0065, C['metal'], sides=5, curve=False)
    return m


@model
def snowglobe():
    m = M()
    R = 0.15
    cy = 0.04
    sky = mix('sky', 'blueLight', 0.45)

    # the back of the glass is a bowl we look into; the front is open so the little scene shows
    def shell_pt(u, v, rr):
        a = u * 2 * PI
        th = lerp(0, 1.82, v)  # angle from the back pole
        return V(sin(th) * cos(a) * rr, sin(th) * sin(a) * rr, -cos(th) * rr)

    def bowl(rr, col, outward):
        us = 28
        vs = [0.02, 0.2, 0.4, 0.6, 0.8, 1.0]
        fn = lambda u, v: tuple(shell_pt(u if outward else -u, v, rr) + V(0, cy, 0))
        surf(m, fn, us, vs, col, smooth=80)
        pole = [fn(i / us, 0.02) for i in range(us)]
        if np.cross(V(*pole[0]) - V(0, cy, -rr), V(*pole[1]) - V(0, cy, -rr))[2] * (-1 if outward else 1) < 0: pole = pole[::-1]
        fan(m, pole, col, centre=(0, cy, -rr), smooth=80)
    bowl(R, sky, True)
    bowl(R - 0.012, mix(sky, 'navy', 0.22), False)
    th = 1.82
    zr, rr = -cos(th) * R, sin(th) * R
    m.torus(rr - 0.004, 0.011, mix('white', 'sky', 0.4), (0, cy, zr), (PI / 2, 0, 0), seg=40, sides=7)
    # glints on the glass
    for a0, a1, k in ((PI * 0.62, PI * 0.87, 1.0), (PI * 0.91, PI * 0.95, 0.8)):
        m.tube(arc_pts(0, cy, zr + 0.022, rr * 0.83, rr * 0.83, a0, a1, 7), 0.0058 * k, C['white'], sides=5, curve=False)
    # snow floor, snowman, tree
    floor = cy - 0.082
    m.lathe([(0, floor - 0.035), (0.085, floor - 0.035), (0.11, floor - 0.012), (0.08, floor + 0.006), (0.0, floor + 0.014)], C['white'], (0, 0, -0.012), seg=24, smooth=50)
    sx, sz = 0.035, 0.012
    m.ball(0.036, C['white'], (sx, floor + 0.035, sz), seg=12)
    m.ball(0.026, C['white'], (sx, floor + 0.085, sz), seg=12)
    for s in (1, -1):
        dot(m, (sx + s * 0.01, floor + 0.092, sz + 0.024), 0.0048, C['black'])
    m.tube([(sx, floor + 0.083, sz + 0.024), (sx, floor + 0.08, sz + 0.048)], [0.006, 0.001], C['orange'], sides=5)
    m.torus(0.022, 0.0065, C['red'], (sx, floor + 0.063, sz), seg=14, sides=5)
    m.cyl(0.015, 0.015, 0.022, C['black'], (sx, floor + 0.115, sz), seg=10)
    m.cyl(0.024, 0.024, 0.006, C['black'], (sx, floor + 0.104, sz), seg=12, bevel=0.002)
    for i, (y, r0, h) in enumerate(((0.02, 0.042, 0.05), (0.052, 0.033, 0.045), (0.082, 0.023, 0.04))):
        m.lathe([(0, floor + y), (r0, floor + y), (0, floor + y + h)], C['greenDeep'] if i % 2 == 0 else C['greenDark'], (-0.048, 0, -0.022), seg=10, smooth=20)
    m.cyl(0.01, 0.012, 0.03, C['woodDark'], (-0.048, floor + 0.01, -0.022), seg=8)
    m.star(0.015, 0.008, C['yellow'], (-0.048, floor + 0.128, -0.022))
    rnd = random.Random(19)
    for i in range(24):
        x, y = rnd.uniform(-0.1, 0.1), rnd.uniform(-0.03, 0.11)
        if x * x + y * y > 0.0125: continue
        lump(m, (x, cy + y, rnd.uniform(-0.085, -0.01)), 0.0065, C['white'])
    # base
    base = [(0, -0.19), (0.135, -0.19), (0.145, -0.175), (0.125, -0.15), (0.118, -0.11), (0.128, -0.095), (0.11, -0.072), (0.072, -0.07), (0, -0.07)]
    m.lathe(base, [C['redDark'], C['gold'], C['red'], C['red'], C['gold'], C['gold'], C['redDark'], C['redDark']], seg=30, smooth=40)
    m.prism([(-0.045, -0.018), (0.045, -0.018), (0.052, 0), (0.045, 0.018), (-0.045, 0.018), (-0.052, 0)], 0.01, C['cream'], (0, -0.132, 0.123), bevel=0.003)
    for x in (-0.022, 0, 0.022):
        m.star(0.009, 0.004, C['gold'], (x, -0.132, 0.13))
    return m


@model
def wreath():
    m = M()
    R = 0.19
    greens = [C['greenDeep'], C['greenDark'], C['green']]
    m.torus(R, 0.03, C['greenDeep'], (0, 0, -0.01), (PI / 2, 0, 0), seg=30, sides=6)
    rnd = random.Random(23)
    n = 64
    for i in range(n):
        a = i / n * 2 * PI
        rad = V(cos(a), sin(a), 0); tan = V(-sin(a), cos(a), 0)
        for k, (off, zz) in enumerate(((0.012, 0.028), (0.034, 0.002), (-0.034, 0.004))):
            if (i + k) % 2: continue
            base = rad * (R + off * 0.4) + V(0, 0, zz)
            tip = base + tan * 0.07 + rad * off * 1.1 + V(0, 0, rnd.uniform(-0.008, 0.016))
            mid = base + (tip - base) * 0.45
            blade(m, [base, mid, tip], [0.006, 0.02, 0.001], 0.007, greens[(i // 2 + k) % 3], up=(0, 0, 1), sides=4, curve=False)
    for a in (0.35, 1.5, 2.65, 3.75, 5.85):
        rad = V(cos(a), sin(a), 0); tan = V(-sin(a), cos(a), 0)
        for off, t in ((0.0, 0.0), (0.03, 0.022), (-0.012, 0.036)):
            p = rad * (R + off) + tan * t + V(0, 0, 0.05)
            m.ball(0.021, C['red'], p, seg=8)
            dot(m, p + V(-0.006, 0.007, 0.019), 0.0055, C['pinkLight'])
    for a, c in ((0.93, 'gold'), (2.1, 'blue'), (3.2, 'yellow'), (5.3, 'purple')):
        p = V(cos(a) * (R + 0.004), sin(a) * (R + 0.004), 0.058)
        m.ball(0.035, C[c], p, seg=12)
        m.cyl(0.011, 0.011, 0.014, C['metal'], p + V(0, 0.036, 0), seg=8)
        dot(m, p + V(-0.012, 0.012, 0.031), 0.0065, C['white'], (1, 1, 0.6))
    bow(m, (0, -R + 0.005, 0.07), C['red'], 0.92)
    return m


@model
def zambomba():
    m = M()
    clay_ = C['terra']; dk = C['terraDark']
    prof = [(0, -0.17), (0.085, -0.17), (0.095, -0.155), (0.14, -0.09), (0.152, -0.02), (0.138, 0.055), (0.115, 0.095), (0.11, 0.115), (0.124, 0.13)]
    m.lathe(prof, [dk, dk, clay_, clay_, clay_, clay_, clay_, dk], seg=26, smooth=50)
    # skin tied down with cord
    skin = mix('cream', 'woodPale', 0.3)
    m.lathe([(0.124, 0.13), (0.13, 0.142), (0.12, 0.158), (0.06, 0.155), (0.02, 0.172), (0.012, 0.19)], skin, seg=26, smooth=50)
    n = 26
    frill = lambda u, v: (sin(u * 2 * PI) * (lerp(0.146, 0.122, v) + 0.008 * sin(u * 2 * PI * 11) * (1 - v)), lerp(0.082, 0.126, v), cos(u * 2 * PI) * (lerp(0.146, 0.122, v) + 0.008 * sin(u * 2 * PI * 11) * (1 - v)))
    surf(m, frill, 44, 1, skin, smooth=40)
    surf(m, lambda u, v: frill(-u, v), 44, 1, mix(skin, 'wood', 0.3), smooth=40, s=(0.985, 1, 0.985))
    for y in (0.108, 0.121):
        m.torus(0.13 if y < 0.115 else 0.125, 0.0065, C['red'], (0, y, 0), seg=30, sides=5)
    for s in (1, -1):
        m.tube([(0.015 * s, 0.114, 0.133), (0.03 * s, 0.08, 0.142), (0.04 * s, 0.035, 0.155)], 0.0055, C['red'], sides=5, steps=3)
        lump(m, (0.042 * s, 0.026, 0.156), 0.012, C['red'], (1, 1.3, 1))
    # the cane
    cane = mix('woodPale', 'olive', 0.3)
    m.tube([(0, 0.155, 0), (0.03, 0.38, -0.012)], [0.017, 0.015], cane, sides=8, curve=False)
    for t in (0.3, 0.68, 1.0):
        p = V(0, 0.155, 0) * (1 - t) + V(0.03, 0.38, -0.012) * t
        m.torus(0.0165, 0.0055, C['wood'], p, (0, 0, -0.13), seg=10, sides=5)
    # painted band
    for y in (-0.055, 0.02):
        m.torus(float(np.interp(y, [p[1] for p in prof], [p[0] for p in prof])) + 0.001, 0.0065, C['white'], (0, y, 0), seg=30, sides=4)
    for i in range(10):
        a = i / 10 * 2 * PI
        flower5(m, (sin(a) * 0.1515, -0.018, cos(a) * 0.1515), 0.022, C['blue'] if i % 2 else C['white'], C['yellow'], yaw=a)
    return m


# ------------------------------------------------------------------ HATS: y = 0 is the rim of the head opening
def crown_prof(base=0.2, h=0.215, n=6, flat=0.0, power=2.0):
    """A rounded crown profile that always clears a head of radius 0.19."""
    out = []
    for i in range(n + 1):
        t = i / n * PI / 2
        out.append((base * max(cos(t), 0) ** (2 / power), h * max(sin(t), 0) ** (2 / power)))
    out[-1] = (0.0, h)
    return out


def lining(m, c, r=0.198, y=0.004):
    """A dark disc facing down, so a hat lying about is not see-through from below (inside the head when worn)."""
    m.lathe([(0, y), (r, y)], c, seg=28)


def band(m, r0, r1, y0, y1, c, seg=32):
    m.lathe([(r0, y0), (r0 + 0.004, y0 + 0.002), (r1 + 0.004, y1 - 0.002), (r1, y1)], c, seg=seg, smooth=30)


def brim(m, inner, outer, c, under=None, droop=0.02, wave=0.0, k=3, th=0.018, seg=36, z_wide=1.0, y0=0.0):
    """A brim with thickness from radius `inner` to `outer`."""
    def ring(rad, y, t):
        pts = []
        for i in range(seg):
            a = i / seg * 2 * PI
            pts.append((sin(a) * rad, y + wave * sin(a * k + 0.7) * t, cos(a) * rad * (1 + (z_wide - 1) * t)))
        return pts
    mid = (inner + outer) / 2
    top = [ring(inner, y0 + th, 0), ring(mid, y0 + th * 0.75 - droop * 0.35, 0.5), ring(outer - 0.012, y0 + th * 0.55 - droop, 1), ring(outer, y0 - droop, 1)]
    bot = [ring(outer - 0.012, y0 - th * 0.45 - droop, 1), ring(mid, y0 - th * 0.35 - droop * 0.35, 0.5), ring(inner, y0 - 0.002, 0)]
    R = top + bot
    pts = [p for r in R for p in r]
    f, cols = [], []
    for j in range(len(R) - 1):
        for i in range(seg):
            l = (i + 1) % seg
            f.append((j * seg + i, (j + 1) * seg + i, (j + 1) * seg + l, j * seg + l))
            cols.append((under or c) if j >= 3 else c)
    return m.raw(pts, f, cols, 45)


@hat
def strawhat():
    m = M()
    straw = mix('sand', 'yellow', 0.3); dk = mix(straw, 'wood', 0.4)
    brim(m, 0.196, 0.37, straw, under=dk, droop=0.012, wave=0.008, k=5)
    for rr, y in ((0.245, 0.0172), (0.29, 0.0116), (0.335, 0.004)):
        m.torus(rr, 0.0045, dk, (0, y - 0.001, 0), seg=36, sides=4)
    m.lathe([(0.208, 0.008), (0.206, 0.075), (0.2, 0.145), (0.178, 0.19), (0.13, 0.218), (0.07, 0.225), (0.0, 0.214)], straw, seg=32, smooth=55)
    band(m, 0.2095, 0.2075, 0.03, 0.082, C['blue'])
    m.torus(0.168, 0.0045, dk, (0, 0.199, 0), seg=30, sides=4)
    bow(m, (-0.11, 0.057, 0.186), C['blue'], 0.8, r=(0, -0.53, 0))
    # plaited edge
    for i in range(30):
        a = i / 30 * 2 * PI
        y = -0.012 + 0.008 * sin(a * 5 + 0.7)
        lump(m, (sin(a) * 0.367, y, cos(a) * 0.367), 0.017, straw if i % 2 else mix(straw, dk, 0.5), (1, 0.55, 1), (0, a, 0), smooth=70)
    lining(m, dk)
    return m


@hat
def sunhat():
    m = M()
    pink = C['pinkLight']
    brim(m, 0.196, 0.43, pink, under=mix('pinkLight', 'pink', 0.35), droop=0.045, wave=0.018, k=4)
    for rr, t in ((0.3, 0.45), (0.37, 0.75)):
        pts = []
        for i in range(48):
            a = i / 48 * 2 * PI
            pts.append((sin(a) * rr, 0.0175 - 0.045 * t * 0.85 + 0.018 * sin(a * 4 + 0.7) * t, cos(a) * rr))
        m.tube(pts, 0.0045, C['white'], sides=4, closed=True, curve=False)
    dome = [(0.208, 0.008)] + [(r, y + 0.01) for r, y in crown_prof(0.206, 0.212, 7, power=2.3)[1:]]
    m.lathe(dome, pink, seg=32, smooth=70)
    band(m, 0.2095, 0.205, 0.028, 0.07, C['white'])
    bow(m, (0.13, 0.05, 0.172), C['white'], 0.9, r=(0, 0.65, 0))
    for x, c, mid, rr in ((-0.07, 'red', 'yellow', 0.045), (-0.135, 'yellow', 'orange', 0.033), (-0.008, 'white', 'yellow', 0.028)):
        a = math.asin(x / 0.215)
        flower5(m, (x, 0.052, cos(a) * 0.212), rr, C[c], C[mid], yaw=a)
    for x, s in ((-0.1, -1), (-0.04, 1)):
        a = math.asin(x / 0.215)
        leaf(m, (x, 0.047, cos(a) * 0.213), (x + s * 0.02, 0.1, cos(a) * 0.19), 0.019, C['greenDark'], lift=0.008, up=(0, 0.3, 1), rib=False, thick=0.004)
    lining(m, mix('pinkLight', 'pink', 0.35))
    return m


@hat
def flatcap():
    m = M()
    tweed = mix('stoneDark', 'woodDark', 0.35); dk = dark(tweed, 0.8); hi = light(tweed, 0.18)

    def pt(u, v):
        a = u * 2 * PI
        k = v * PI / 2
        r = cos(k); y = sin(k)
        front = max(0.0, cos(a))
        puff = 1 + 0.16 * sin(min(v * 1.8, 1) * PI) * (0.7 + 0.3 * front)
        x = sin(a) * 0.205 * r ** 0.82 * puff
        z = cos(a) * 0.208 * r ** 0.82 * puff + 0.055 * front ** 2 * sin(min(v * 2.2, 1) * PI) * r
        yy = y ** 0.95 * 0.218 - 0.018 * front * sin(v * PI)
        return (x, yy, z)
    vs = [0, 0.1, 0.22, 0.36, 0.5, 0.64, 0.78, 0.9, 1]
    surf(m, pt, 32, vs, lambda i, j: tweed if (i // 4) % 2 == 0 else mix(tweed, dk, 0.35), smooth=65)
    for k in range(8):
        u = k / 8
        m.tube([V(*pt(u, v)) * 1.008 for v in vs[1:]], 0.0042, dk, sides=4, steps=2)
    m.ball(0.022, dk, (0, 0.219, 0), (1, 0.6, 1), seg=10)
    rnd = random.Random(5)
    for i in range(40):
        p = V(*pt(rnd.random(), rnd.uniform(0.08, 0.75))) * 1.004
        dot(m, p, 0.0055, hi if i % 2 else dk)
    band(m, 0.206, 0.214, -0.002, 0.026, dk)
    peak = [(sin(a) * 0.205, 0.008 - 0.004 * cos(a), cos(a) * 0.205) for a in [lerp(-0.95, 0.95, i / 12) for i in range(13)]]
    out = [(sin(a) * (0.205 + 0.105 * cos(a * 1.55) ** 0.7), -0.022 * cos(a * 1.55), cos(a) * (0.205 + 0.105 * cos(a * 1.55) ** 0.7)) for a in [lerp(-0.95, 0.95, i / 12) for i in range(13)]]
    slab(m, peak, out, 0.022, mix(tweed, dk, 0.5), dk)
    lining(m, dk)
    return m


def slab(m, inner, outer, th, c, under=None):
    """A thick tongue (a cap's peak) between two matching rows of points, inner to outer."""
    n = len(inner)
    P = [V(*p) + V(0, th / 2, 0) for p in inner] + [V(*p) + V(0, th / 2, 0) for p in outer] + [V(*p) - V(0, th / 2, 0) for p in inner] + [V(*p) - V(0, th / 2, 0) for p in outer]
    f, cols = [], []
    for i in range(n - 1):
        f.append((i, n + i, n + i + 1, i + 1)); cols.append(c)
        f.append((2 * n + i, 2 * n + i + 1, 3 * n + i + 1, 3 * n + i)); cols.append(under or c)
        f.append((n + i, 3 * n + i, 3 * n + i + 1, n + i + 1)); cols.append(c)
    f.append((0, 2 * n, 3 * n, n)); cols.append(c)
    f.append((n - 1, 2 * n - 1, 4 * n - 1, 3 * n - 1)); cols.append(c)
    return m.raw(P, f, cols, 35)


def visor(m, R, reach, drop, c, under=None, th=0.02, span=1.0, y=0.008, edge=None):
    ang = [lerp(-span, span, i / 14) for i in range(15)]
    k = PI / 2 / span
    inner = [(sin(a) * R, y, cos(a) * R) for a in ang]
    outer = [(sin(a) * (R + reach * max(cos(a * k), 0) ** 0.6), y - drop * max(cos(a * k), 0), cos(a) * (R + reach * max(cos(a * k), 0) ** 0.6)) for a in ang]
    slab(m, inner, outer, th, c, under)
    if edge:
        m.tube(outer, th * 0.56, edge, sides=5, curve=False)


@hat
def bluecap():
    m = M()
    blue = C['blueDark']; dk = C['navy']
    m.lathe([(0.202, 0.0), (0.204, 0.06), (0.202, 0.1), (0.215, 0.16), (0.235, 0.188), (0.226, 0.212), (0.17, 0.228), (0.08, 0.235), (0.0, 0.232)], blue, seg=32, smooth=50)
    band(m, 0.205, 0.206, 0.012, 0.062, dk)
    m.torus(0.234, 0.0065, C['yellow'], (0, 0.188, 0), seg=36, sides=5)
    m.ball(0.018, dk, (0, 0.235, 0), (1, 0.6, 1), seg=10)
    visor(m, 0.204, 0.1, 0.035, C['black'], dk, y=0.012)
    m.tube([(sin(a) * 0.212, 0.036, cos(a) * 0.212) for a in [lerp(-0.95, 0.95, i / 14) for i in range(15)]], 0.0085, C['yellow'], sides=6, curve=False)
    for s in (1, -1):
        dot(m, (sin(s * 1.0) * 0.215, 0.036, cos(s * 1.0) * 0.215), 0.018, C['gold'])
    # badge: a little envelope in a gold ring
    m.cyl(0.05, 0.05, 0.012, C['yellow'], (0, 0.112, 0.208), (PI / 2 + 0.1, 0, 0), seg=20, bevel=0.003)
    m.box(0.062, 0.042, 0.01, C['white'], (0, 0.112, 0.216), (0.1, 0, 0), bevel=0.003)
    for s in (1, -1):
        m.tube([(s * 0.029, 0.13, 0.2215), (0, 0.11, 0.224)], 0.0035, C['red'], sides=4)
    lining(m, dk)
    return m


@hat
def bucketHat():
    m = M()
    yel = C['yellow']; dk = mix('yellow', 'orange', 0.55)
    m.lathe([(0.205, 0.028), (0.204, 0.1), (0.196, 0.168), (0.172, 0.198), (0.12, 0.212), (0.0, 0.216)], yel, seg=32, smooth=50)
    m.lathe([(0.322, -0.058), (0.326, -0.048), (0.28, -0.018), (0.232, 0.022), (0.2, 0.038)], yel, seg=32, smooth=45)
    m.lathe([(0.19, 0.024), (0.225, 0.005), (0.27, -0.035), (0.322, -0.058)], dk, seg=32, smooth=45)
    for rr, y in ((0.296, -0.028), (0.26, 0.0)):
        m.torus(rr, 0.0038, dk, (0, y + 0.001, 0), seg=40, sides=4)
    band(m, 0.2075, 0.207, 0.042, 0.088, C['teal'])
    for i in range(3):
        a = -0.7 + i * 0.7
        flower5(m, (sin(a) * 0.212, 0.065, cos(a) * 0.212), 0.026, C['white'], C['orange'], yaw=a)
    for s in (1, -1):
        m.torus(0.013, 0.0048, C['metal'], (sin(s * 1.75) * 0.205, 0.145, cos(s * 1.75) * 0.205), (PI / 2, 0, 0) if False else (0, 0, PI / 2), seg=10, sides=4)
    lining(m, dk)
    return m


@hat
def santahat():
    m = M()
    red = C['red']
    m.lathe([(0.208, 0.0), (0.21, 0.04), (0.204, 0.1), (0.186, 0.165), (0.14, 0.222)], red, seg=28, smooth=60)
    m.tube([(0, 0.17, 0), (0.02, 0.27, -0.008), (0.085, 0.335, -0.02), (0.18, 0.33, -0.02), (0.25, 0.26, -0.01), (0.282, 0.165, 0.0)], [0.166, 0.11, 0.075, 0.05, 0.033, 0.022], red, sides=16, steps=4, caps=False)
    rnd = random.Random(4)
    fur = C['white']
    parts = [('tube', [(sin(a) * 0.208, 0.026, cos(a) * 0.208) for a in [i / 20 * 2 * PI for i in range(21)]], [0.032] * 21)]
    for i in range(34):
        a = i / 34 * 2 * PI
        parts.append(('ball', rnd.uniform(0.027, 0.036), (sin(a) * (0.212 + rnd.uniform(-0.006, 0.008)), 0.028 + rnd.uniform(-0.016, 0.016), cos(a) * (0.212 + rnd.uniform(-0.006, 0.008)))))
    m.clay(parts, fur, voxel=0.0105, smooth_iter=2, keep=0.13)
    pom = [('ball', 0.042, (0.285, 0.13, 0.0))]
    for i in range(22):
        y = 1 - (i + 0.5) / 22 * 2; a = i * 2.39996; q = math.sqrt(1 - y * y)
        pom.append(('ball', 0.024, (0.285 + sin(a) * q * 0.038, 0.13 + y * 0.038, cos(a) * q * 0.038)))
    m.clay(pom, fur, voxel=0.008, smooth_iter=2, keep=0.11)
    # a sprig of holly on the band
    for tip in ((-0.19, 0.092, 0.178), (-0.04, 0.1, 0.228)):
        leaf(m, (-0.108, 0.04, 0.225), tip, 0.03, C['greenDark'], lift=0.012, up=(-0.3, 0.2, 1), thick=0.005)
    for dx, dy in ((0, 0), (0.028, 0.008), (0.01, -0.022)):
        m.ball(0.018, C['redDark'], (-0.108 + dx, 0.042 + dy, 0.238), seg=8)
    lining(m, C['redDark'])
    return m


@hat
def antlers():
    m = M()
    bandc = C['red']
    br = lambda a: (cos(a) * 0.2, sin(a) * 0.203, 0.0)
    m.tube([br(lerp(-0.03, PI + 0.03, i / 20)) for i in range(21)], 0.019, bandc, sides=8, curve=False)
    m.tube([br(lerp(0.25, PI - 0.25, i / 16)) for i in range(17)], 0.0062, C['white'], sides=4, curve=False, at=(0, 0, 0.0185))
    brown = mix('wood', 'woodDark', 0.35); tip = C['woodPale']
    for s in (1, -1):
        def T(p): return (s * p[0], p[1], p[2])
        base = br(1.12)
        main = [(base[0], base[1], 0), (0.13, 0.27, 0.0), (0.185, 0.335, 0.005), (0.205, 0.405, 0.0), (0.19, 0.46, -0.005)]
        m.tube([T(p) for p in main], [0.031, 0.029, 0.025, 0.02, 0.014], brown, sides=8, steps=4)
        for a, b, c in (((0.135, 0.275, 0), (0.105, 0.33, 0.015), (0.092, 0.375, 0.015)), ((0.18, 0.33, 0), (0.248, 0.35, 0.01), (0.282, 0.39, 0.01)), ((0.202, 0.39, 0), (0.245, 0.43, -0.012), (0.255, 0.475, -0.012))):
            m.tube([T(a), T(b), T(c)], [0.02, 0.016, 0.012], brown, sides=7, steps=4)
        for p, r in (((0.19, 0.466, -0.005), 0.0145), ((0.092, 0.38, 0.015), 0.0125), ((0.284, 0.394, 0.01), 0.0125), ((0.256, 0.48, -0.012), 0.0125)):
            m.ball(r, tip, T(p), seg=8)
        # ears
        q = M()
        blade(q, [(0, 0, 0), (0, 0.045, 0), (0, 0.095, 0)], [0.022, 0.042, 0.004], 0.014, brown, up=(0, 0, 1), sides=8)
        blade(q, [(0, 0.015, 0.012), (0, 0.047, 0.014), (0, 0.078, 0.012)], [0.011, 0.023, 0.003], 0.006, C['pinkLight'], up=(0, 0, 1), sides=6)
        m.put(q, (s * 0.172, 0.11, 0.008), r=(0, 0, -s * 1.15))
        # a jingle bell hanging from each antler
        m.ball(0.022, C['gold'], (s * 0.246, 0.315, 0.01), seg=10)
        m.torus(0.0225, 0.0035, C['woodDark'], (s * 0.246, 0.315, 0.01), seg=12, sides=4)
        m.tube([(s * 0.246, 0.336, 0.01), (s * 0.246, 0.35, 0.01)], 0.004, C['red'], sides=4)
    bow(m, (0, 0.215, 0.012), C['greenDark'], 0.6, tails=False, knot=C['red'])
    return m


@hat
def crown():
    m = M()
    gold = C['gold']; hi = mix('gold', 'white', 0.25); dk = mix('gold', 'terra', 0.35)
    n = 40

    def wall(rr, flip):
        pts, f = [], []
        for i in range(n):
            a = i / n * 2 * PI * (-1 if flip else 1)
            phase = (i % 8) / 8
            top = 0.1 + 0.1 * (1 - abs(phase - 0.5) * 2) ** 1.2 if True else 0.1
            for y in (0.0, 0.055, top):
                k = rr * (1 + 0.1 * max(y - 0.05, 0) / 0.15)
                pts.append((sin(a) * k, y, cos(a) * k))
        for i in range(n):
            j = (i + 1) % n
            for r in (0, 1):
                f.append((i * 3 + r, j * 3 + r, j * 3 + r + 1, i * 3 + r + 1))
        return pts, f
    pts, f = wall(0.214, False)
    m.raw(pts, f, gold, 35)
    pts2, f2 = wall(0.198, True)
    m.raw(pts2, f2, dk, 35)
    top = [V(*pts[i * 3 + 2]) for i in range(n)]
    for i in range(n):
        j = (i + 1) % n
        a, b = top[i], top[j]
        ia, ib = a * V(0.927, 1, 0.927), b * V(0.927, 1, 0.927)
        m.raw([a, b, ib, ia], [(0, 3, 2, 1)], hi, 0)
    m.lathe([(0.198, 0.0), (0.214, 0.0)], gold, seg=40)
    for y in (0.008, 0.052):
        m.torus(0.216, 0.0085, hi, (0, y, 0), seg=40, sides=6)
    stones = [C['red'], C['blue'], C['green'], C['purple'], C['teal']]
    for k in range(5):
        a = (k * 8 + 4) / n * 2 * PI
        k2 = 0.214 * 1.1 + 0.004
        m.ball(0.024, hi, (sin(a) * k2, 0.208, cos(a) * k2), seg=10)
        c = stones[k]
        p = V(sin(a) * 0.228, 0.103, cos(a) * 0.228)
        q = M()
        q.torus(0.028, 0.0065, hi, (0, 0, 0), (PI / 2, 0, 0), seg=14, sides=5, s=(0.85, 1.2, 1))
        q.lathe([(0.026, 0.0), (0.016, 0.014), (0.0, 0.019)], c, (0, 0, 0), (PI / 2, 0, 0), seg=8, smooth=0, s=(0.85, 1, 1.2))
        dot(q, (-0.007, 0.01, 0.017), 0.0055, C['white'])
        m.put(q, p, ry=a)
        a2 = k * 8 / n * 2 * PI
        dot(m, (sin(a2) * 0.219, 0.03, cos(a2) * 0.219), 0.016, stones[(k + 2) % 5], (1, 1.2, 1), (0, a2, 0))
        dot(m, (sin(a) * 0.219, 0.03, cos(a) * 0.219), 0.013, C['white'], (1, 1, 1), (0, a, 0))
    return m


@hat
def pirate():
    m = M()
    felt = mix('navy', 'black', 0.55); trim = C['gold']
    m.lathe([(0.204, 0.0), (0.205, 0.07), (0.198, 0.14), (0.172, 0.195), (0.11, 0.228), (0.0, 0.238)], felt, seg=32, smooth=60)
    n = 60

    def turn(a):
        # three corners (front and two back), the brim turned up between them
        k = abs(((a + PI / 3) % (2 * PI / 3)) - PI / 3) / (PI / 3)  # 0 at a corner, 1 between
        return smoothstep(0.0, 1.0, k)

    def pt(u, v, under):
        a = u * 2 * PI
        t = turn(a)
        r0 = 0.2
        r1 = lerp(0.385, 0.262, t)
        rr = lerp(r0, r1, v)
        y = 0.006 + lerp(0.012, 0.165, t) * v ** 1.7
        if under: y -= 0.02 - 0.004 * v; rr += 0.006 * v
        return (sin(a) * rr, y, cos(a) * rr)
    vs = [0, 0.3, 0.6, 0.85, 1.0]
    surf(m, lambda u, v: pt(u, v, False), n, vs[::-1], felt, smooth=45)
    surf(m, lambda u, v: pt(u, v, True), n, vs, felt, smooth=45)
    edge = [(V(*pt(i / n, 1, False)) + V(*pt(i / n, 1, True))) / 2 for i in range(n)]
    m.tube(edge, 0.015, trim, sides=6, closed=True, curve=False)
    band(m, 0.207, 0.206, 0.02, 0.055, C['red'])
    # a friendly star on the turned-up front left
    a = PI / 3
    q = M()
    q.star(0.066, 0.016, C['yellow'], bevel=0.005)
    for s in (1, -1):
        dot(q, (s * 0.015, 0.006, 0.0095), 0.0075, C['black'], (1, 1, 0.6))
    q.tube([(-0.02, -0.01, 0.0095), (-0.008, -0.021, 0.0105), (0.008, -0.021, 0.0105), (0.02, -0.01, 0.0095)], 0.0038, C['black'], sides=4, steps=3)
    k = 0.262 * 0.97 + 0.012
    w = M(); w.put(q, r=(-0.12, 0, 0))
    m.put(w, (sin(a) * k, 0.11, cos(a) * k), ry=a)
    w = M(); w.put(q, r=(-0.12, 0, 0))
    m.put(w, (sin(-a) * k, 0.11, cos(-a) * k), ry=-a)
    # feather
    feather = [(-0.19, 0.1, -0.06), (-0.27, 0.22, -0.08), (-0.3, 0.33, -0.11), (-0.27, 0.41, -0.16)]
    blade(m, feather, [0.012, 0.05, 0.042, 0.004], 0.008, C['red'], up=(0.8, 0.3, 0.6), sides=8, steps=4)
    m.tube([V(*p) + V(0.008, 0.003, 0.006) for p in feather], 0.0042, C['cream'], sides=4, steps=4)
    lining(m, felt)
    return m


@hat
def cordobes():
    m = M()
    felt = mix('black', 'dark', 0.45)
    brim(m, 0.198, 0.37, felt, droop=0.0, th=0.022, seg=40)
    m.lathe([(0.212, 0.012), (0.209, 0.12), (0.206, 0.2), (0.198, 0.218), (0.178, 0.226), (0.09, 0.224), (0.0, 0.222)], felt, seg=36, smooth=50)
    m.torus(0.368, 0.0085, C['greyDark'], (0, 0.008, 0), seg=44, sides=5)
    band(m, 0.214, 0.213, 0.024, 0.07, C['redDark'])
    m.torus(0.18, 0.0048, C['greyDark'], (0, 0.226, 0), seg=36, sides=4)
    # hatband flower and the chin cord
    flower5(m, (sin(0.75) * 0.222, 0.048, cos(0.75) * 0.222), 0.04, C['red'], C['yellow'], yaw=0.75)
    leaf(m, (sin(0.75) * 0.22, 0.045, cos(0.75) * 0.22), (sin(1.15) * 0.222, 0.075, cos(1.15) * 0.222), 0.018, C['greenDark'], lift=0.006, up=(0.8, 0.2, 0.6), rib=False, thick=0.004)
    m.tube([(-0.215, 0.038, 0.01), (-0.265, 0.026, 0.03), (-0.385, 0.006, 0.05), (-0.386, -0.07, 0.055), (-0.36, -0.13, 0.05)], 0.006, C['redDark'], sides=5, steps=4)
    m.lathe([(0.022, -0.04), (0.012, 0.0), (0.0, 0.012)], C['redDark'], (-0.36, -0.14, 0.05), seg=8)
    lining(m, C['greyDark'])
    return m


@hat
def policecap():
    m = M()
    blue = C['navy']; dk = dark(blue, 0.78)
    m.lathe([(0.202, 0.0), (0.204, 0.085), (0.214, 0.12), (0.262, 0.165), (0.268, 0.185), (0.244, 0.204), (0.16, 0.228), (0.07, 0.236), (0.0, 0.234)], blue, seg=36, smooth=45)
    n = 36
    for i in range(n):
        a0, a1 = i / n * 2 * PI, (i + 1) / n * 2 * PI
        for k, (y0, y1) in enumerate(((0.018, 0.047), (0.047, 0.076))):
            pts = [(sin(a) * 0.2085, y, cos(a) * 0.2085) for a, y in ((a0, y0), (a1, y0), (a1, y1), (a0, y1))]
            m.raw(pts, [(0, 1, 2, 3)], C['white'] if (i + k) % 2 else C['blue'], 0)
    for y in (0.016, 0.078):
        m.torus(0.208, 0.0048, dk, (0, y, 0), seg=40, sides=4)
    visor(m, 0.205, 0.095, 0.04, C['black'], dk, y=0.012, edge=C['greyDark'])
    m.torus(0.267, 0.006, C['blue'], (0, 0.176, 0), seg=40, sides=4)
    # gold star badge
    m.cyl(0.05, 0.05, 0.012, C['gold'], (0, 0.125, 0.224), (PI / 2 - 0.55, 0, 0), seg=18, bevel=0.003)
    q = M(); q.star(0.04, 0.012, mix('gold', 'white', 0.45), bevel=0.002)
    m.put(q, (0, 0.128, 0.233), r=(-0.55, 0, 0))
    for s in (1, -1):
        dot(m, (sin(s * 1.05) * 0.212, 0.082, cos(s * 1.05) * 0.212), 0.016, C['gold'])
    m.tube([(sin(a) * 0.214, 0.088, cos(a) * 0.214) for a in [lerp(-1.05, 1.05, i / 14) for i in range(15)]], 0.0065, C['gold'], sides=5, curve=False)
    lining(m, dk)
    return m


@hat
def chefhat():
    m = M()
    white = C['white']; pleat = mix('white', 'sky', 0.38); shade = mix('white', 'sky', 0.22)
    n = 40

    def wall(u, v):
        a = u * 2 * PI
        k = int(round(u * n))
        r = 0.204 + (0.01 if k % 4 in (1, 2) else -0.002) * (1 if v > 0 else 0.3) + 0.012 * v
        return (sin(a) * r, 0.03 + v * 0.19, cos(a) * r)
    surf(m, wall, n, 3, lambda i, j: pleat if i % 4 == 3 else white, smooth=40)
    # blue band so the hat does not melt into pale backgrounds
    m.lathe([(0.205, 0.0), (0.216, 0.008), (0.218, 0.062), (0.207, 0.07)], C['blue'], seg=36, smooth=40)
    for y in (0.014, 0.056):
        m.torus(0.218, 0.0042, C['white'], (0, y, 0), seg=40, sides=4)
    # separate puffs, so the creases between them read
    m.ball(0.17, shade, (0, 0.255, 0), s=(1.18, 0.62, 1.18), seg=20)
    for i in range(7):
        a = i / 7 * 2 * PI + 0.3
        m.ball(0.108, white if i % 2 else mix('white', 'cream', 0.6), (sin(a) * 0.162, 0.285 + 0.014 * (i % 2), cos(a) * 0.162), s=(1, 0.94, 1), seg=16)
    m.ball(0.122, white, (0.014, 0.35, -0.008), s=(1, 0.86, 1), seg=18)
    lining(m, shade, 0.2)
    return m

@hat
def flowercrown():
    m = M()
    R = 0.205
    vine = C['woodDark']
    for k in range(2):
        pts = [(sin(a) * (R + 0.009 * cos(a * 9 + k * PI)), 0.016 + 0.012 * sin(a * 9 + k * PI), cos(a) * (R + 0.009 * cos(a * 9 + k * PI))) for a in [i / 60 * 2 * PI for i in range(60)]]
        m.tube(pts, 0.0095, vine if k == 0 else C['greenDeep'], sides=5, closed=True, curve=False)
    for i in range(14):
        a = i / 14 * 2 * PI + 0.22
        t = V(cos(a), 0, -sin(a)); o = V(sin(a), 0, cos(a))
        for s in (1, -1):
            base = o * R + V(0, 0.02, 0)
            tip = o * (R + 0.03 + 0.012 * s) + t * 0.062 * s + V(0, 0.045 if s > 0 else 0.0, 0)
            leaf(m, tuple(base), tuple(tip), 0.022, C['greenDark'] if (i + s) % 3 else C['green'], lift=0.01, up=tuple(o + V(0, 0.6, 0)), rib=False, thick=0.0045)
    cols = [(C['magenta'], C['yellow']), (C['white'], C['orange']), (C['pink'], C['cream']), (C['purple'], C['yellow']), (C['yellow'], C['orange'])]
    for i in range(10):
        a = i / 10 * 2 * PI
        c, mid = cols[i % 5]
        o = V(sin(a), 0, cos(a))
        big = 0.047 if i % 2 == 0 else 0.038
        p = o * (R + 0.02) + V(0, 0.036 + 0.008 * (i % 3), 0)
        q = M()
        flower5(q, (0, 0, 0), big, c, mid)
        w = M(); w.put(q, r=(1.0, 0, 0))
        m.put(w, p, ry=a)
    # ribbons trailing behind
    for s, c in ((1, C['yellow']), (-1, C['pink']), (0, C['white'])):
        blade(m, [(s * 0.02, 0.016, -R - 0.012), (s * 0.055, -0.045, -R - 0.042), (s * 0.04, -0.11, -R - 0.034), (s * 0.07, -0.17, -R - 0.05)], 0.014, 0.0045, c, up=(0, 0.2, -1), steps=4)
    return m


@hat
def helmet():
    m = M()
    shell_c = C['red']; vent = C['dark']; white = C['white']

    def pt(u, v):
        a = u * 2 * PI
        k = v * PI / 2
        r, y = cos(k) ** 0.85, sin(k)
        back = max(0.0, -cos(a))
        x = sin(a) * 0.232 * r
        z = cos(a) * 0.245 * r * (1 + 0.1 * back * sin(v * PI))
        yy = y * 0.242 - 0.045 * back ** 2 * (1 - v) ** 3
        return (x, yy + 0.012, z)
    n = 32
    vs = [0, 0.12, 0.26, 0.4, 0.55, 0.7, 0.84, 0.95, 1]
    surf(m, pt, n, vs, lambda i, j: white if i in (31, 0) else shell_c, smooth=65)
    # vents: dark slots that run front to back
    for x0, z0, z1, w in ((0.07, -0.14, 0.13, 0.017), (-0.07, -0.14, 0.13, 0.017), (0.145, -0.11, 0.08, 0.015), (-0.145, -0.11, 0.08, 0.015)):
        path = []
        for i in range(9):
            z = lerp(z0, z1, i / 8)
            q = 1 - (x0 / 0.232) ** 2 - (z / 0.248) ** 2
            path.append((x0, math.sqrt(max(q, 0.02)) * 0.243 + 0.012, z))
        blade(m, path, [0.003] + [w] * 7 + [0.003], 0.011, vent, up=(x0 * 3, 1, 0), sides=8, curve=False)
    rim = [V(*pt(i / n, 0)) for i in range(n)]
    m.tube(rim, 0.015, vent, sides=8, closed=True, curve=False)
    visor(m, 0.232, 0.055, 0.008, C['yellow'], None, th=0.016, span=0.85, y=0.045)
    for s in (1, -1):
        q = M(); q.star(0.042, 0.01, C['yellow'], bevel=0.003)
        m.put(q, (s * 0.214, 0.1, 0.02), ry=s * PI / 2, r=(0, s * PI / 2, 0))
        m.tube([(s * 0.212, 0.012, 0.075), (s * 0.19, -0.11, 0.055), (s * 0.165, -0.165, 0.045)], 0.008, vent, sides=5, curve=False)
        m.tube([(s * 0.21, 0.012, -0.07), (s * 0.165, -0.165, 0.045)], 0.008, vent, sides=5, curve=False)
    m.tube([(-0.165, -0.165, 0.045), (-0.09, -0.205, 0.075), (0, -0.215, 0.085), (0.09, -0.205, 0.075), (0.165, -0.165, 0.045)], 0.009, vent, sides=5, steps=4)
    m.box(0.045, 0.028, 0.022, C['yellow'], (0.04, -0.213, 0.083), bevel=0.008)
    lining(m, vent, 0.22, 0.008)
    return m


@hat
def beret():
    m = M()
    red = C['red']; dk = C['redDark']
    prof = [(0.202, 0.004), (0.212, 0.05), (0.256, 0.095), (0.278, 0.13), (0.268, 0.162), (0.215, 0.198), (0.12, 0.222), (0.0, 0.228)]

    def pt(u, v):
        x, y, z = _lp(prof, u, v)
        # slouched to one side
        k = smoothstep(0.02, 0.14, y)
        return (x * (1 + 0.04 * k) + 0.035 * k, y - 0.16 * x * k * 0.5, z)
    surf(m, pt, 32, len(prof) - 1, red, smooth=65)
    band(m, 0.204, 0.21, -0.002, 0.034, dk)
    m.tube([V(*pt(0, 1)) + V(0, -0.004, 0), V(*pt(0, 1)) + V(0.006, 0.042, 0)], [0.012, 0.009], dk, sides=7)
    flower5(m, (-0.18, 0.1, 0.19), 0.042, C['white'], C['yellow'], yaw=-0.75)
    lining(m, dk)
    return m


@hat
def wizard():
    m = M()
    blue = mix('blueDark', 'purple', 0.3); gold = C['yellow']
    brim(m, 0.198, 0.345, blue, under=C['purple'], droop=0.014, wave=0.01, k=3)
    spine = [(0.01, 0.208), (0.1, 0.196), (0.19, 0.162), (0.29, 0.118), (0.39, 0.075), (0.47, 0.046), (0.53, 0.022), (0.565, 0.004)]

    def centre(y):
        t = clamp01((y - 0.24) / 0.33)
        return (0.13 * t ** 2.2, -0.04 * t ** 2)

    def rad(y):
        return float(np.interp(y, [p[0] for p in spine], [p[1] for p in spine]))

    def pt(u, v):
        y = [0.01, 0.08, 0.15, 0.22, 0.29, 0.36, 0.43, 0.49, 0.535, 0.565][int(round(v * 9))]
        r = rad(y); cx, cz = centre(y)
        a = u * 2 * PI
        return (cx + sin(a) * r, y - (cx * 0.5 if y > 0.5 else 0), cz + cos(a) * r)
    surf(m, pt, 28, 9, blue, smooth=60)
    end = pt(0, 1)
    cx, cz = centre(0.565)
    m.ball(0.026, gold, (cx, 0.565 - cx * 0.5, cz), seg=10)
    band(m, 0.212, 0.206, 0.02, 0.07, gold)
    m.box(0.06, 0.055, 0.016, C['orange'], (0, 0.045, 0.214), bevel=0.008)
    m.box(0.03, 0.026, 0.02, gold, (0, 0.045, 0.215), bevel=0.004)

    def stuck(y, a, size, c, moon=False):
        r = rad(y); cx, cz = centre(y)
        slope = math.atan((rad(y - 0.03) - rad(y + 0.03)) / 0.06)
        q = M()
        if moon:
            pts = [(cos(t) * size, sin(t) * size) for t in [lerp(0.55, 2 * PI - 0.55, i / 14) for i in range(15)]]
            pts += [(size * 0.45 + cos(t) * size * 0.72, sin(t) * size * 0.72) for t in [lerp(2 * PI - 0.8, 0.8, i / 10) for i in range(11)]]
            q.prism(pts, 0.014, c)
        else:
            q.star(size, 0.014, c, bevel=0.003)
        w = M(); w.put(q, r=(-slope, 0, 0))
        m.put(w, (cx + sin(a) * (r + 0.002), y, cz + cos(a) * (r + 0.002)), ry=a)
    stuck(0.15, 0.25, 0.05, gold)
    stuck(0.3, -0.45, 0.036, gold)
    stuck(0.24, 0.95, 0.026, C['white'])
    stuck(0.41, 0.3, 0.026, gold)
    stuck(0.13, -1.1, 0.03, C['white'])
    stuck(0.2, 2.2, 0.046, gold)
    stuck(0.33, -2.3, 0.04, gold, True)
    stuck(0.15, 3.3, 0.038, C['white'])
    stuck(0.27, -1.45, 0.032, gold, True)
    lining(m, C['purple'])
    return m


@hat
def sunglasses():
    m = M()
    frame = C['pink']; lens = mix('navy', 'purple', 0.35)
    Y, Z = -0.12, 0.2

    def heart(k):
        pts = []
        for i in range(28):
            t = i / 28 * 2 * PI
            pts.append((k * sin(t) ** 3, k * (0.81 * cos(t) - 0.31 * cos(2 * t) - 0.125 * cos(3 * t) - 0.06 * cos(4 * t)) + k * 0.1))
        return pts
    for s in (1, -1):
        cx = s * 0.092
        q = M()
        q.prism(heart(0.092), 0.026, frame, holes=(heart(0.062),), bevel=0.006)
        q.prism(heart(0.066), 0.012, lens, (0, 0, -0.002), bevel=0.002)
        q.tube([(-0.036, 0.014, 0.0075), (-0.028, 0.032, 0.0075), (-0.012, 0.035, 0.0075)], [0.004, 0.0085, 0.004], C['white'], sides=5, steps=3)
        dot(q, (0.03, -0.012, 0.0075), 0.0065, C['white'], (1, 1, 0.3))
        m.put(q, (cx, Y, Z), r=(0, s * 0.2, 0))
        # arms reach back round the head to the ears
        m.tube([(s * 0.178, Y + 0.035, Z - 0.012), (s * 0.208, Y + 0.035, 0.11), (s * 0.208, Y + 0.035, -0.01), (s * 0.2, Y + 0.012, -0.055), (s * 0.19, Y - 0.028, -0.072)], 0.0095, frame, sides=6, steps=4)
        dot(m, (s * 0.178, Y + 0.035, Z + 0.002), 0.012, C['yellow'], (1, 1, 0.6))
    m.tube([(-0.026, Y + 0.022, Z + 0.015), (0, Y + 0.045, Z + 0.022), (0.026, Y + 0.022, Z + 0.015)], 0.009, frame, sides=6, steps=4)
    return m


@hat
def watermelonHat():
    m = M()
    R = 0.24
    us = _melon_stripes()

    def pt(u, v):
        a = _melon_wob(u, v * 0.5 + 0.5) * 2 * PI; b = v * PI / 2
        return (sin(a) * cos(b) * R, sin(b) * R * 1.02 + 0.012, cos(a) * cos(b) * R)
    surf(m, pt, us, [0, 0.09, 0.2, 0.33, 0.47, 0.61, 0.75, 0.88, 1], lambda i, j: C['greenDeep'] if i % 2 == 0 else C['green'], smooth=75)
    # the cut edge: pale rind then a scalloped line of red flesh
    m.lathe([(0.212, -0.004), (R - 0.006, -0.004), (R, 0.012)], mix('cream', 'lime', 0.25), seg=40)
    n = 48
    red = mix('red', 'pink', 0.25)
    rim = [(sin(a) * (R + 0.003), 0.012 + 0.0, cos(a) * (R + 0.003)) for a in [i / n * 2 * PI for i in range(n)]]
    m.tube(rim, 0.012, mix('cream', 'lime', 0.25), sides=6, closed=True, curve=False)
    for i in range(20):
        a = i / 20 * 2 * PI
        q = M()
        q.prism([(-0.033, 0.0), (0.033, 0.0), (0.018, -0.03), (0.0, -0.04), (-0.018, -0.03)], 0.016, red, bevel=0.005)
        dot(q, (0, -0.017, 0.009), 0.0085, C['black'], (0.7, 1.2, 0.5))
        m.put(q, (sin(a) * (R + 0.0), 0.012, cos(a) * (R + 0.0)), ry=a)
    m.tube([(0, 0.25, 0), (0.004, 0.285, 0), (0.028, 0.302, 0.004)], [0.02, 0.013, 0.014], C['olive'], sides=7, steps=4)
    m.tube([(0.006, 0.27, 0), (0.045, 0.285, 0.01), (0.062, 0.268, -0.004), (0.045, 0.262, 0.004), (0.05, 0.278, 0.006)], [0.0055, 0.005, 0.0045, 0.004, 0.003], C['greenDark'], sides=4, steps=3)
    lining(m, red, 0.212, -0.004)
    return m


# ---- big and draggable things ----------------------------------------------
# The ones that replace first-version props are built in its coordinates; anchors['v1'] records where that origin was.

def v1(m):
    m.anchors = {'v1': (0, 0, 0)}
    return m


def sq(a, hx, hz, power):
    e = 2.0 / power; sn, cn = sin(a), cos(a)
    return math.copysign(abs(sn) ** e, sn) * hx, math.copysign(abs(cn) ** e, cn) * hz


def tubby(m, rings, seg=40, power=7.0, at=(0, 0, 0), smooth=45):
    """A hollow (or solid) rounded-rectangle vessel: rings [(y, half_x, half_z, colour)] go up the outside,
    over the rim and down the inside. The first and last rings are closed with flat floors."""
    def pt(u, v):
        y, hx, hz = rings[int(v)][:3]
        x, z = sq(u * 2 * PI, hx, hz, power)
        return (x, y, z)
    surf(m, pt, seg, list(range(len(rings))), lambda i, j: rings[j + 1][3], smooth=smooth, at=at)
    first = [pt(i / seg, 0) for i in range(seg)]
    last = [pt(i / seg, len(rings) - 1) for i in range(seg)]
    fan(m, first[::-1], rings[0][3], at=at)
    fan(m, last, rings[-1][3], at=at)
    return m


def loop(m, y, hx, z0, z1, rad, c, sides=5):
    """A bent wire round a rectangle with soft corners."""
    zc, hz = (z0 + z1) / 2, (z1 - z0) / 2
    pts = []
    for i in range(20):
        x, z = sq(i / 20 * 2 * PI + 0.05, hx, hz, 8)
        pts.append((x, y, z + zc))
    m.tube(pts, rad, c, sides=sides, closed=True, curve=False)


@model
def chair():
    m = v1(M())
    blue = C['blue']; bd = C['blueDark']; straw = C['sand']
    for sx in (1, -1):
        m.tube([(sx * 0.19, -0.415, -0.205), (sx * 0.19, -0.1, -0.195), (sx * 0.188, 0.2, -0.21), (sx * 0.185, 0.46, -0.24)], [0.028, 0.031, 0.029, 0.027], blue, sides=8, steps=3)
        m.ball(0.037, bd, (sx * 0.185, 0.487, -0.244), seg=10)
        m.cyl(0.031, 0.024, 0.43, blue, (sx * 0.19, -0.215, 0.195), seg=10)
        m.ball(0.035, bd, (sx * 0.19, 0.016, 0.195), seg=10)
        m.box(0.045, 0.052, 0.38, blue, (sx * 0.19, -0.002, 0), bevel=0.012, seg=1)
        m.cyl(0.016, 0.016, 0.39, bd, (sx * 0.19, -0.27, 0), (PI / 2, 0, 0), seg=8)
    for z in (0.195, -0.195):
        m.box(0.36, 0.052, 0.045, blue, (0, -0.002, z), bevel=0.012, seg=1)
    m.cyl(0.016, 0.016, 0.38, bd, (0, -0.22, 0.195), (0, 0, PI / 2), seg=8)
    # woven rush seat
    m.box(0.36, 0.02, 0.36, C['sandDark'], (0, -0.002, 0), bevel=0.004, seg=1)
    n = 6; step = 0.345 / n
    for i in range(n):
        for j in range(n):
            x, z = (i - (n - 1) / 2) * step, (j - (n - 1) / 2) * step
            if (i + j) % 2:
                m.box(step * 0.98, 0.022, step * 0.7, straw, (x, 0.012, z), bevel=0.009, seg=1)
            else:
                m.box(step * 0.7, 0.022, step * 0.98, light(straw, 0.2), (x, 0.012, z), bevel=0.009, seg=1)
    # ladder back
    for y, z, h in ((0.22, -0.212, 0.038), (0.38, -0.229, 0.055)):
        blade(m, [(-0.185, y, z), (-0.09, y + 0.008, z - 0.022), (0, y + 0.012, z - 0.028), (0.09, y + 0.008, z - 0.022), (0.185, y, z)], h, 0.014, blue, up=(0, 0, 1), sides=8, steps=2)
    flower5(m, (0, 0.392, -0.237), 0.032, C['white'], C['yellow'], yaw=0)
    return m


@model
def table():
    m = v1(M())
    frame = C['greenDark']; top = C['cream']
    m.lathe([(0, 0.296), (0.5, 0.296), (0.545, 0.31), (0.55, 0.33), (0.542, 0.35), (0.52, 0.355), (0, 0.355)], top, seg=36, smooth=45)
    m.torus(0.549, 0.017, frame, (0, 0.327, 0), seg=40, sides=6)
    # a tiled ring and a tiled sun in the middle
    surf(m, lambda u, v: (sin(u * 2 * PI) * lerp(0.47, 0.37, v), 0.357, cos(u * 2 * PI) * lerp(0.47, 0.37, v)), 40, 1,
         lambda i, j: [C['blue'], C['white'], C['teal'], C['white']][i % 4], smooth=0)
    for i in range(8):
        a = i / 8 * 2 * PI
        fan(m, [(sin(a - 0.2) * 0.11, 0.3575, cos(a - 0.2) * 0.11), (sin(a) * 0.23, 0.3575, cos(a) * 0.23), (sin(a + 0.2) * 0.11, 0.3575, cos(a + 0.2) * 0.11)], C['orange'] if i % 2 else C['yellow'])
    m.lathe([(0.1, 0.355), (0.085, 0.362), (0, 0.364)], C['yellow'], seg=20)
    m.lathe([(0, -0.31), (0.075, -0.3), (0.05, -0.25), (0.036, -0.18), (0.036, 0.18), (0.052, 0.22), (0.05, 0.25), (0.13, 0.297)], frame, seg=14, smooth=50)
    m.ball(0.06, frame, (0, -0.04, 0), (1, 0.6, 1), seg=12)
    for i in range(3):
        a = i / 3 * 2 * PI + 0.5
        o = V(sin(a), 0, cos(a))
        m.tube([(0, -0.21, 0), tuple(o * 0.11 + V(0, -0.24, 0)), tuple(o * 0.21 + V(0, -0.315, 0)), tuple(o * 0.31 + V(0, -0.335, 0))], [0.034, 0.03, 0.027, 0.027], frame, sides=7, steps=3)
        lump(m, tuple(o * 0.315 + V(0, -0.337, 0)), 0.034, dark(frame, 0.8), (1, 0.75, 1))
    return m


@model
def crate():
    m = v1(M())
    w1 = C['wood']; w2 = C['woodPale']; post = C['woodDark']
    for k, z in enumerate((-0.152, 0, 0.152)):
        m.box(0.68, 0.03, 0.146, w1 if k != 1 else mix('wood', 'woodPale', 0.4), (0, -0.162, z), bevel=0.006, seg=1)
    for sx in (1, -1):
        for sz in (1, -1):
            m.box(0.052, 0.36, 0.052, post, (sx * 0.31, 0, sz * 0.199), bevel=0.012, seg=1)
    for sz in (1, -1):
        for y, c, t in ((-0.11, w2, 0.012), (0.04, w1, -0.008), (0.14, w2, 0.006)):
            h = 0.12 if y < 0 else 0.078
            m.box(0.7, h, 0.026, c, (0, y, sz * 0.237), (0, 0, t * sz), bevel=0.008, seg=1)
            for sx in (1, -1):
                dot(m, (sx * 0.31, y, sz * 0.253), 0.011, C['dark'])
    for sx in (1, -1):
        for y, c in ((-0.11, w1), (0.04, w2), (0.14, w1)):
            m.box(0.026, 0.12 if y < 0 else 0.078, 0.448, c, (sx * 0.348, y, 0), bevel=0.008, seg=1)
    # painted orange on the front
    m.lathe([(0.066, 0.0), (0.06, 0.007), (0, 0.008)], C['white'], (0, -0.075, 0.251), (PI / 2, 0, 0), seg=20)
    m.lathe([(0.05, 0.0), (0.045, 0.007), (0, 0.008)], C['orange'], (0, -0.08, 0.256), (PI / 2, 0, 0), seg=18)
    leaf(m, (0, -0.033, 0.267), (0.058, -0.008, 0.267), 0.02, C['green'], lift=0.004, up=(0, 0, 1), rib=False)
    return m


@model
def barrel():
    m = v1(M())
    a1 = C['wood']; a2 = mix('wood', 'woodDark', 0.3); hoop = C['dark']

    def prof(y):
        return 0.27 + 0.058 * cos(y / 0.4 * 1.25)

    def wall(u, v):
        k = int(round(u * 64))
        y = lerp(-0.4, 0.4, v)
        r = prof(y) - (0.009 if k % 4 == 0 else 0)
        return (sin(u * 2 * PI) * r, y, cos(u * 2 * PI) * r)
    surf(m, wall, 64, 8, lambda i, j: a1 if (i // 4) % 2 else a2, smooth=45)
    r0 = prof(0.4)
    for s in (1, -1):
        for y in (0.315, 0.14):
            m.tube([(sin(i / 32 * 2 * PI) * (prof(y) + 0.002), s * y, cos(i / 32 * 2 * PI) * (prof(y) + 0.002)) for i in range(32)], 0.014, hoop, sides=6, closed=True, curve=False)
    m.lathe([(r0, 0.4), (r0 - 0.014, 0.41), (r0 - 0.032, 0.4), (r0 - 0.038, 0.372)], a2, seg=32, smooth=40)
    m.lathe([(r0 - 0.038, 0.372), (0, 0.372)], C['woodPale'], seg=32)
    m.lathe([(0, -0.4), (r0, -0.4)], C['woodDark'], seg=32)
    for x in (-0.09, 0.0, 0.09):
        h = math.sqrt((r0 - 0.04) ** 2 - x * x) * 2
        m.box(0.008, 0.004, h, C['woodDark'], (x + 0.045, 0.374, 0), bevel=0)
    m.cyl(0.03, 0.033, 0.03, C['woodDark'], (-0.04, 0.382, 0.1), seg=10)
    m.cyl(0.034, 0.038, 0.03, C['woodDark'], (0, -0.02, prof(0) - 0.002), (PI / 2, 0, 0), seg=12)
    m.cyl(0.018, 0.018, 0.03, C['gold'], (0, -0.02, prof(0) + 0.022), (PI / 2, 0, 0), seg=10)
    return m


@model
def bin_():
    m = v1(M())
    body = C['green']; dk = C['greenDark']

    def wall(u, v):
        k = int(round(u * 48))
        r = lerp(0.245, 0.288, v) - (0.008 if (k % 6 in (0, 1) and 0.05 < v < 0.9) else 0)
        return (sin(u * 2 * PI) * r, lerp(-0.375, 0.36, v), cos(u * 2 * PI) * r)
    surf(m, wall, 48, [0, 0.04, 0.1, 0.5, 0.85, 0.92, 1], body, smooth=50)
    m.lathe([(0, -0.375), (0.245, -0.375)], dk, seg=32)
    m.torus(0.252, 0.014, dk, (0, -0.355, 0), seg=32, sides=6)
    m.lathe([(0.284, 0.35), (0.31, 0.362), (0.315, 0.392), (0.3, 0.41), (0.21, 0.445), (0.1, 0.462), (0, 0.466)], dk, seg=32, smooth=50)
    m.torus(0.21, 0.008, body, (0, 0.446, 0), seg=28, sides=5)
    m.lathe([(0.03, 0.46), (0.028, 0.478), (0.055, 0.492), (0.05, 0.508), (0, 0.514)], C['dark'], seg=14, smooth=50)
    for sx in (1, -1):
        m.tube([(sx * 0.275, 0.2, -0.07), (sx * 0.308, 0.22, -0.06), (sx * 0.312, 0.22, 0.06), (sx * 0.275, 0.2, 0.07)], 0.016, C['dark'], sides=6, steps=3)
    # a leaf badge that follows the curve of the body
    def on_body(x, y, out):
        r = lerp(0.245, 0.288, (y + 0.375) / 0.735)
        return (x, y, math.sqrt(r * r - x * x) + out)
    surf(m, lambda u, v: on_body(cos(u * 2 * PI) * 0.1 * (1 - v * 0.98), 0.04 + sin(u * 2 * PI) * 0.1 * (1 - v * 0.98), 0.006), 24, [0, 0.35, 0.7, 1], C['white'], smooth=60)
    blade(m, [on_body(x, y, 0.014) for x, y in ((-0.058, -0.012), (-0.02, 0.024), (0.02, 0.064), (0.062, 0.095))], [0.008, 0.044, 0.034, 0.002], 0.007, C['grass'], up=(0, 0, 1), sides=6, steps=3)
    m.tube([on_body(x, y, 0.023) for x, y in ((-0.062, -0.016), (-0.02, 0.022), (0.025, 0.065))], 0.005, C['greenDeep'], sides=4)
    return m


BUILD['bin'] = BUILD.pop('bin_')


@model
def wagon():
    m = v1(M())
    red = C['red']; rd = C['redDark']; trim = C['yellow']
    tubby(m, [(-0.108, 0.475, 0.29, red), (-0.085, 0.495, 0.308, red), (0.16, 0.502, 0.315, red),
              (0.165, 0.512, 0.325, trim), (0.19, 0.505, 0.318, trim), (0.19, 0.468, 0.28, trim), (0.172, 0.462, 0.274, trim),
              (-0.05, 0.445, 0.258, rd), (-0.052, 0.43, 0.245, rd)], seg=44, power=9)
    for sz in (1, -1):
        m.box(0.74, 0.026, 0.012, C['white'], (0, 0.035, sz * 0.316), bevel=0.004, seg=1)
        for x in (-0.23, 0, 0.23):
            m.star(0.045, 0.01, trim, (x, 0.095, sz * 0.318), bevel=0.003)
    for x in (0.33, -0.33):
        m.cyl(0.016, 0.016, 0.66, C['metalDark'], (x, -0.17, 0), (PI / 2, 0, 0), seg=8)
        m.box(0.09, 0.07, 0.4, C['dark'], (x, -0.135, 0), bevel=0.012, seg=1)
        for z in (0.355, -0.355):
            wheel(m, (x, -0.17, z), 0.13, 0.065, C['dark'], trim, seg=18, axis='z')
    m.tube([(0.4, -0.13, 0), (0.56, -0.135, 0), (0.7, -0.05, 0), (1.06, 0.27, 0)], 0.022, C['dark'], sides=7, steps=4)
    m.cyl(0.028, 0.028, 0.24, trim, (1.075, 0.29, 0), (PI / 2, 0, 0), seg=10)
    for z in (0.125, -0.125):
        m.ball(0.035, rd, (1.075, 0.29, z), seg=10)
    return m


@model
def barrow():
    m = v1(M())
    g = C['green']; gd = C['greenDark']; wood = C['wood']
    tubby(m, [(-0.045, 0.335, 0.19, g), (-0.02, 0.36, 0.215, g), (0.24, 0.435, 0.285, g),
              (0.248, 0.448, 0.298, gd), (0.275, 0.44, 0.29, gd), (0.275, 0.405, 0.255, gd), (0.255, 0.398, 0.248, gd),
              (0.01, 0.335, 0.192, gd), (0.005, 0.31, 0.17, gd)], seg=44, power=6)
    for sz in (1, -1):
        m.tube([(-0.93, -0.035, sz * 0.23), (-0.3, -0.07, sz * 0.2), (0.25, -0.085, sz * 0.14), (0.53, -0.17, sz * 0.075)], 0.028, wood, sides=8, steps=4)
        m.tube([(-0.95, -0.034, sz * 0.231), (-0.76, -0.044, sz * 0.219)], 0.037, C['orange'], sides=8)
        m.tube([(-0.29, -0.07, sz * 0.2), (-0.3, -0.315, sz * 0.215)], 0.022, C['dark'], sides=7)
        m.box(0.085, 0.035, 0.06, C['dark'], (-0.3, -0.325, sz * 0.215), bevel=0.012, seg=1)
    m.cyl(0.018, 0.018, 0.19, C['metalDark'], (0.52, -0.17, 0), (PI / 2, 0, 0), seg=8)
    m.cyl(0.016, 0.016, 0.4, C['dark'], (-0.3, -0.25, 0), (PI / 2, 0, 0), seg=8)
    wheel(m, (0.52, -0.17, 0), 0.17, 0.085, C['dark'], C['orange'], seg=20, axis='z')
    return m


@model
def parasol():
    m = v1(M())
    red = C['red']; white = C['cream']

    def canopy(u, v, drop=0.0):
        a = u * 2 * PI
        sag = sin(PI * ((u * 8) % 1.0))
        r = 1.25 * (1 - v) * (1 - 0.05 * sag * (1 - v))
        y = 0.99 + 0.44 * sin(v * PI / 2) ** 0.85 - 0.045 * sag * (1 - v) ** 4 + 0.035 * sag * sin(v * PI) - drop
        return (sin(a) * r, y, cos(a) * r)
    vs = [0, 0.1, 0.28, 0.48, 0.68, 0.86, 1]
    col = lambda i, j: red if (i // 6) % 2 == 0 else white
    surf(m, canopy, 48, vs, col, smooth=35)
    surf(m, lambda u, v: canopy(-u, v, 0.018), 48, vs, lambda i, j: C['redDark'] if ((47 - i) // 6) % 2 == 0 else C['sand'], smooth=35)

    def flap(u, v, inset=0.0):
        sag = sin(PI * ((u * 8) % 1.0))
        x, y, z = canopy(u, 0)
        k = 1 - inset
        return (x * k * (1 + 0.012 * (1 - v)), y - (0.035 + 0.075 * sag ** 0.6) * (1 - v) + (0.0 if v < 1 else 0.004), z * k * (1 + 0.012 * (1 - v)))
    surf(m, flap, 64, 1, lambda i, j: red if (i // 8) % 2 == 0 else white, smooth=30)
    surf(m, lambda u, v: flap(-u, v, 0.012), 64, 1, lambda i, j: C['redDark'] if ((63 - i) // 8) % 2 == 0 else C['sand'], smooth=30)
    for i in range(8):
        pts = [canopy(i / 8, v, 0.028) for v in (0.0, 0.3, 0.65, 0.95)]
        m.tube(pts, 0.011, C['white'], sides=4, steps=2)
        dot(m, canopy(i / 8, 0.0, 0.005), 0.028, C['yellow'])
    m.cyl(0.036, 0.036, 2.34, C['white'], (0, 0.2, 0), seg=12)
    m.cyl(0.05, 0.05, 0.09, C['red'], (0, 0.18, 0), seg=14)
    m.cyl(0.048, 0.048, 0.06, C['metalDark'], (0, 0.82, 0), seg=14)
    m.lathe([(0.05, 1.42), (0.035, 1.46), (0, 1.465)], C['yellow'], seg=12)
    m.ball(0.062, C['yellow'], (0, 1.49, 0), seg=14)
    st = C['stone']
    m.lathe([(0, -1.085), (0.295, -1.085), (0.322, -1.065), (0.31, -1.0), (0.275, -0.968), (0.1, -0.955), (0.07, -0.9), (0.055, -0.87), (0, -0.87)], st, seg=28, smooth=45)
    m.torus(0.21, 0.01, C['stoneDark'], (0, -0.962, 0), seg=28, sides=5)
    return m


@model
def deckchair():
    m = v1(M())
    wood = C['woodPale']; wd = C['wood']
    for sx in (1, -1):
        m.tube([(sx * 0.272, -0.34, 0.24), (sx * 0.272, 0.43, -0.49)], 0.026, wood, sides=8)
        m.tube([(sx * 0.243, -0.34, -0.46), (sx * 0.243, -0.055, 0.53)], 0.024, wd, sides=8)
        m.cyl(0.032, 0.032, 0.02, C['gold'], (sx * 0.29, -0.185, 0.095), (0, 0, PI / 2), seg=10)
    for y, z, hw, c in ((0.43, -0.49, 0.3, wd), (-0.055, 0.525, 0.27, wood), (-0.34, 0.24, 0.29, wood), (-0.34, -0.46, 0.26, wd), (-0.19, 0.06, 0.24, wd)):
        m.cyl(0.022, 0.022, hw * 2, c, (0, y, z), (0, 0, PI / 2), seg=8)
    path = [(0.45, -0.5), (0.43, -0.45), (0.17, -0.31), (-0.09, -0.12), (-0.175, 0.09), (-0.13, 0.3), (-0.042, 0.52), (-0.06, 0.553)]
    cols = [C['blue'], C['white'], C['orange'], C['white'], C['blue']]
    for k, c in enumerate(cols):
        x = (k - 2) * 0.091
        blade(m, [(x, y, z) for y, z in path], 0.0468, 0.011, c, up=(0, 1, 0.3), sides=6, steps=3)
    blade(m, [(0, 0.405, -0.405), (0, 0.33, -0.36), (0, 0.26, -0.318)], [0.15, 0.17, 0.15], 0.038, C['yellow'], up=(0, 0.5, 0.87), sides=10, steps=3)
    return m


@model
def flamingo():
    m = v1(M())
    pink = C['pink']; pl = C['pinkLight']; hot = mix('pink', 'magenta', 0.45)
    m.torus(0.42, 0.172, pink, (0, 0, 0), seg=36, sides=16)
    m.tube([(0, 0.02, 0.44), (0, 0.22, 0.6), (0, 0.41, 0.53), (0, 0.55, 0.39), (0, 0.7, 0.39), (0, 0.76, 0.49)], [0.12, 0.072, 0.056, 0.053, 0.06, 0.082], pink, sides=12, steps=4)
    m.ball(0.12, pink, (0, 0.762, 0.51), (1, 0.98, 1.08), seg=16)
    m.tube([(0, 0.755, 0.6), (0, 0.75, 0.68), (0, 0.715, 0.73)], [0.056, 0.048, 0.037], C['white'], sides=10, steps=4)
    m.tube([(0, 0.722, 0.726), (0, 0.678, 0.75), (0, 0.63, 0.74)], [0.041, 0.028, 0.01], C['black'], sides=10, steps=4)
    for sx in (1, -1):
        eye(m, (sx * 0.09, 0.8, 0.585), 0.026, (sx * 0.65, 0.15, 0.75), white=True)
        lump(m, (sx * 0.093, 0.745, 0.585), 0.03, hot, (0.4, 0.8, 1), (0, sx * 0.6, 0), smooth=70)
        blade(m, [(sx * 0.47, 0.11, 0.2), (sx * 0.525, 0.16, -0.04), (sx * 0.49, 0.2, -0.25), (sx * 0.34, 0.27, -0.44)], [0.04, 0.115, 0.08, 0.01], 0.04, hot, up=(sx * 0.6, 1, 0), steps=4)
        blade(m, [(sx * 0.48, 0.15, 0.15), (sx * 0.52, 0.215, -0.05), (sx * 0.43, 0.27, -0.24)], [0.03, 0.065, 0.008], 0.028, pl, up=(sx * 0.6, 1, 0), steps=4)
    for x, c, h in ((-0.1, pl, 0.27), (0.0, hot, 0.34), (0.1, pl, 0.27)):
        blade(m, [(x * 0.6, 0.1, -0.47), (x * 1.1, 0.2, -0.58), (x * 1.7, h, -0.66)], [0.06, 0.075, 0.008], 0.03, c, up=(0, 1, 0.8), steps=4)
    m.cyl(0.028, 0.033, 0.06, C['white'], (0.36, 0.155, -0.24), (-0.1, 0, -0.1), seg=10)
    m.lathe([(0.02, 0.0), (0.022, 0.018), (0, 0.024)], C['grey'], (0.362, 0.182, -0.242), seg=8)
    return m


@model
def trolley():
    m = M()
    wire = C['metal']; frame = C['metalDark']; red = C['red']
    yb, yt = 0.36, 0.69
    b = (0.19, -0.25, 0.27)   # half width, back z, front z at the floor of the basket
    t = (0.25, -0.31, 0.37)   # and at the rim
    lv = lambda f: (lerp(b[0], t[0], f), lerp(b[1], t[1], f), lerp(b[2], t[2], f))
    loop(m, yt, *t, 0.019, red, sides=7)
    loop(m, yb, *b, 0.014, wire)
    for f in (0.34, 0.67):
        loop(m, lerp(yb, yt, f), *lv(f), 0.008, wire, sides=4)
    for i in range(8):
        f = i / 7
        for sx in (1, -1):
            m.tube([(sx * b[0], yb, lerp(b[1] + 0.015, b[2] - 0.015, f)), (sx * t[0], yt, lerp(t[1] + 0.015, t[2] - 0.015, f))], 0.008, wire, sides=4, caps=False)
    for i in range(1, 5):
        f = i / 5 * 2 - 1
        for k in (1, 2):
            m.tube([(f * b[0], yb, b[k]), (f * t[0], yt, t[k])], 0.008, wire, sides=4, caps=False)
        m.tube([(f * b[0], yb, b[1]), (f * b[0], yb, b[2])], 0.008, wire, sides=4, caps=False)
    for i in range(1, 5):
        z = lerp(b[1], b[2], i / 5)
        m.tube([(-b[0], yb, z), (b[0], yb, z)], 0.008, wire, sides=4, caps=False)
    for sx in (1, -1):
        m.tube([(sx * 0.25, 0.805, -0.415), (sx * 0.248, 0.69, -0.315), (sx * 0.2, 0.36, -0.27), (sx * 0.205, 0.11, -0.28)], 0.018, frame, sides=7, curve=False)
        m.tube([(sx * 0.19, 0.36, 0.22), (sx * 0.205, 0.11, 0.3)], 0.018, frame, sides=7)
        m.tube([(sx * 0.205, 0.14, -0.28), (sx * 0.205, 0.14, 0.29)], 0.014, frame, sides=6)
        for z in (-0.285, 0.305):
            m.box(0.03, 0.07, 0.05, frame, (sx * 0.205, 0.09, z), bevel=0.008, seg=1)
            wheel(m, (sx * 0.232, 0.055, z), 0.055, 0.032, C['dark'], C['yellow'], seg=12)
            m.cyl(0.009, 0.009, 0.05, C['dark'], (sx * 0.215, 0.055, z), (0, 0, PI / 2), seg=6)
        m.ball(0.032, C['yellow'], (sx * 0.25, 0.69, 0.365), seg=10)
    for i in range(1, 6):
        z = lerp(-0.26, 0.26, i / 6)
        m.tube([(-0.205, 0.14, z), (0.205, 0.14, z)], 0.008, wire, sides=4, caps=False)
    for z in (-0.285, 0.29):
        m.tube([(-0.205, 0.14, z), (0.205, 0.14, z)], 0.012, frame, sides=6, caps=False)
    m.cyl(0.028, 0.028, 0.54, red, (0, 0.808, -0.418), (0, 0, PI / 2), seg=12)
    for sx in (1, -1):
        m.ball(0.033, C['yellow'], (sx * 0.28, 0.808, -0.418), seg=10)
    m.box(0.36, 0.13, 0.02, red, (0, 0.615, -0.275), (-0.18, 0, 0), bevel=0.008, seg=1)
    return m


@model
def cooler():
    m = M()
    blue = C['blue']; white = C['white']
    m.loft([(0.0, 0.245, 0.155), (0.016, 0.266, 0.173), (0.26, 0.283, 0.19), (0.276, 0.275, 0.182)], blue, curve=False, power=6, seg=36, smooth=45)
    m.loft([(0.268, 0.292, 0.199), (0.282, 0.298, 0.205), (0.335, 0.295, 0.202), (0.358, 0.27, 0.178), (0.364, 0.22, 0.135)], white, curve=False, power=6, seg=36, smooth=50)
    m.loft([(0.362, 0.2, 0.115), (0.376, 0.19, 0.105)], C['blueLight'], curve=False, power=6, seg=28)
    for sx in (1, -1):
        m.cyl(0.04, 0.04, 0.035, C['blueDark'], (sx * 0.29, 0.25, 0), (0, 0, PI / 2), seg=12)
    m.tube([(0.315, 0.25, 0), (0.315, 0.39, 0), (0.25, 0.475, 0), (-0.25, 0.475, 0), (-0.315, 0.39, 0), (-0.315, 0.25, 0)], 0.022, C['red'], sides=8, steps=3)
    m.cyl(0.031, 0.031, 0.19, white, (0, 0.477, 0), (0, 0, PI / 2), seg=12)
    m.box(0.085, 0.085, 0.03, C['red'], (0, 0.275, 0.203), bevel=0.012)
    y = 0.13; z = 0.19
    for i in range(3):
        a = i / 3 * PI
        m.box(0.17, 0.018, 0.012, white, (0, y, z), (0, 0, a), bevel=0.004, seg=1)
    for i in range(6):
        a = i / 3 * PI
        dot(m, (cos(a) * 0.09, y + sin(a) * 0.09, z + 0.004), 0.018, white, (1, 1, 0.6))
    for sx in (1, -1):
        for sz in (1, -1):
            m.box(0.06, 0.025, 0.05, C['dark'], (sx * 0.19, 0.0, sz * 0.11), bevel=0.008, seg=1)
    return m


@model
def menuboard():
    m = M()
    wood = C['wood']; board = mix('greenDeep', 'black', 0.45)

    def panel(art):
        p = M()
        for sx in (1, -1):
            p.box(0.055, 0.92, 0.04, wood, (sx * 0.272, -0.46, 0), bevel=0.012, seg=1)
        p.box(0.6, 0.075, 0.048, C['woodDark'], (0, -0.04, 0), bevel=0.018)
        p.box(0.55, 0.06, 0.042, C['woodDark'], (0, -0.755, 0), bevel=0.012, seg=1)
        p.box(0.5, 0.66, 0.018, board, (0, -0.4, -0.004), bevel=0)
        art(p)
        return p

    chalk = C['white']; z = 0.01

    def disc(p, x, y, r, c, zz=z):
        p.lathe([(r, 0.0), (r * 0.8, 0.006), (0, 0.007)], c, (x, y, zz), (PI / 2, 0, 0), seg=16)

    def front(p):
        p.text('MENÚ', 0.075, chalk, (0, -0.15, z + 0.003), depth=0.008)
        p.tube([(-0.16, -0.215, z), (-0.05, -0.205, z), (0.06, -0.222, z), (0.17, -0.21, z)], 0.007, C['yellow'], sides=4, steps=3)
        fan(p, [(-0.11, -0.52, z + 0.002), (-0.062, -0.385, z + 0.002), (-0.158, -0.385, z + 0.002)], C['sandDark'])
        disc(p, -0.135, -0.36, 0.047, C['pink']); disc(p, -0.085, -0.36, 0.045, C['cream'], z + 0.004); disc(p, -0.11, -0.305, 0.046, C['lime'], z + 0.007)
        dot(p, (-0.11, -0.262, z + 0.012), 0.018, C['red'])
        ring = [(0.04 + 0.0 + x, -0.38 + y, z + 0.002) for x, y in ((0, 0), (0.05, 0.045), (0.11, 0.035), (0.145, 0.0), (0.185, 0.038), (0.185, -0.038), (0.145, 0.0), (0.11, -0.035), (0.05, -0.045))]
        p.tube(ring, 0.009, C['blueLight'], sides=4, closed=True, curve=False)
        dot(p, (0.085, -0.37, z + 0.004), 0.012, chalk)
        for k, (y, w) in enumerate(((-0.6, 0.34), (-0.665, 0.28))):
            p.tube([(-w / 2 + i * w / 8, y + 0.006 * (i % 2), z) for i in range(9)], 0.0055, chalk, sides=4, curve=False)
        for x, y in ((0.12, -0.5), (0.17, -0.3)):
            p.star(0.028, 0.008, C['yellow'], (x, y, z + 0.002))

    def back(p):
        disc(p, 0, -0.34, 0.09, C['yellow'])
        for i in range(8):
            a = i / 8 * 2 * PI
            p.tube([(cos(a) * 0.12, -0.34 + sin(a) * 0.12, z), (cos(a) * 0.175, -0.34 + sin(a) * 0.175, z)], 0.01, C['orange'], sides=5)
        for y in (-0.58, -0.64):
            p.tube([(-0.18 + i * 0.045, y + 0.022 * (i % 2), z) for i in range(9)], 0.008, C['blueLight'], sides=4, steps=3)

    m.put(panel(front), (0, 0.9, 0.012), r=(-0.2, 0, 0))
    b = M(); b.put(panel(back), ry=PI)
    m.put(b, (0, 0.9, -0.012), r=(0.2, 0, 0))
    for sx in (1, -1):
        m.cyl(0.026, 0.026, 0.085, C['gold'], (sx * 0.23, 0.905, 0), (0, 0, PI / 2), seg=10)
        m.tube([(sx * 0.272, 0.27, 0.125), (sx * 0.272, 0.27, -0.125)], 0.008, C['metalDark'], sides=5)
    return m


@model
def mannequin():
    m = M()
    skin = C['cream']; dress = C['yellow']; wood = C['woodDark']
    m.lathe([(0, 0), (0.215, 0), (0.23, 0.018), (0.22, 0.04), (0.19, 0.052), (0.06, 0.06), (0.04, 0.09), (0, 0.09)], wood, seg=28, smooth=45)
    m.cyl(0.026, 0.026, 0.5, C['wood'], (0, 0.31, 0), seg=12)
    m.ball(0.045, wood, (0, 0.33, 0), (1, 0.7, 1), seg=12)

    def skirt(u, v, k=1.0):
        a = u * 2 * PI
        r = lerp(0.31, 0.115, v ** 0.75) * (1 + 0.11 * (1 - v) * sin(u * 2 * PI * 9)) * k
        return (sin(a) * r, lerp(0.49, 0.97, v), cos(a) * r * 0.86)
    surf(m, skirt, 72, [0, 0.07, 0.3, 0.65, 1], lambda i, j: C['white'] if j == 0 else dress, smooth=60)
    fan(m, [skirt(i / 72, 0, 0.99) for i in range(72)][::-1], C['orange'], centre=(0, 0.56, 0))
    m.loft([(0.95, 0.117, 0.098), (1.05, 0.135, 0.11), (1.13, 0.157, 0.118), (1.2, 0.152, 0.098)], dress, seg=24, steps=3)
    m.loft([(1.19, 0.15, 0.094), (1.245, 0.12, 0.074), (1.275, 0.058, 0.052), (1.38, 0.047, 0.045)], skin, seg=20, steps=3)
    m.lathe([(0.052, 1.372), (0.058, 1.385), (0.052, 1.4), (0.022, 1.41), (0.02, 1.428), (0.034, 1.44), (0.024, 1.458), (0, 1.462)], wood, seg=16, smooth=45)
    for sx in (1, -1):
        m.ball(0.062, dress, (sx * 0.162, 1.165, 0), (1, 0.9, 1), seg=14)
        m.torus(0.04, 0.01, C['white'], (sx * 0.196, 1.128, 0), (0, 0, sx * 0.7), seg=16, sides=5)
    m.torus(0.064, 0.013, C['white'], (0, 1.262, 0), seg=24, sides=6, s=(1.05, 1, 0.95))
    m.torus(0.119, 0.022, C['red'], (0, 0.962, 0), seg=30, sides=7, s=(1, 1, 0.86))
    bow(m, (0.0, 0.962, 0.122), C['red'], s=0.62)
    for v, n, off in ((0.22, 12, 0.0), (0.45, 9, 0.5), (0.7, 7, 0.0)):
        for i in range(n):
            u = (i + off) / n
            p = skirt(u, v, 1.012)
            lump(m, p, 0.022, C['white'], (1, 1, 0.35), (0, u * 2 * PI, 0), smooth=60)
    for y, z in ((1.04, 0.112), (1.11, 0.12)):
        lump(m, (0, y, z), 0.017, C['white'], (1, 1, 0.5))
    return m


@model
def stool():
    m = M()
    wood = C['wood']; wd = C['woodDark']
    for i in range(4):
        a = i / 4 * 2 * PI + PI / 4
        o = V(sin(a), 0, cos(a))
        m.tube([tuple(o * 0.12 + V(0, 0.36, 0)), tuple(o * 0.185 + V(0, 0.02, 0))], [0.03, 0.025], wood, sides=8)
        m.cyl(0.031, 0.031, 0.032, wd, tuple(o * 0.187 + V(0, 0.014, 0)), seg=10)
    m.torus(0.162, 0.016, wd, (0, 0.14, 0), seg=28, sides=6)
    m.lathe([(0, 0.335), (0.17, 0.335), (0.19, 0.35), (0.19, 0.375), (0.175, 0.39), (0, 0.39)], wood, seg=28, smooth=45)
    m.lathe([(0.175, 0.385), (0.19, 0.405), (0.182, 0.432), (0.14, 0.452), (0.07, 0.462), (0.015, 0.455), (0, 0.45)], C['red'], seg=28, smooth=60)
    m.torus(0.178, 0.008, C['yellow'], (0, 0.394, 0), seg=30, sides=5)
    m.ball(0.022, C['yellow'], (0, 0.453, 0), (1, 0.5, 1), seg=10)
    for i in range(8):
        a = i / 8 * 2 * PI
        dot(m, (sin(a) * 0.105, 0.459, cos(a) * 0.105), 0.013, C['white'], (1, 0.5, 1))
    return m


@model
def bigpot():
    m = M()
    rnd = random.Random(21)
    terra = C['terra']; td = C['terraDark']
    m.lathe([(0, 0), (0.16, 0), (0.19, 0.02), (0.235, 0.16), (0.27, 0.36), (0.272, 0.39)], terra, seg=28, smooth=50)
    m.lathe([(0.272, 0.385), (0.305, 0.395), (0.31, 0.45), (0.295, 0.468), (0.265, 0.468), (0.248, 0.452), (0.245, 0.42)], mix('terra', 'sand', 0.15), seg=28, smooth=40)
    m.lathe([(0.246, 0.43), (0.12, 0.447), (0, 0.45)], C['woodDark'], seg=24)
    m.torus(0.243, 0.011, C['white'], (0, 0.215, 0), seg=40, sides=5)
    m.tube([(sin(i / 48 * 2 * PI) * 0.259, 0.29 + 0.022 * sin(i / 48 * 2 * PI * 8), cos(i / 48 * 2 * PI) * 0.259) for i in range(48)], 0.009, C['blue'], sides=5, closed=True, curve=False)
    bark = mix('wood', 'greyDark', 0.35)
    m.tube([(0, 0.43, 0), (0.035, 0.56, 0.012), (-0.028, 0.68, -0.008), (0.015, 0.82, 0.004), (0.02, 0.98, 0)], [0.062, 0.047, 0.043, 0.038, 0.025], bark, sides=9, steps=4)
    clusters = [((0.02, 1.08, 0.0), 0.19), ((-0.21, 0.9, 0.05), 0.14), ((0.21, 0.93, -0.03), 0.145), ((0.04, 0.92, 0.17), 0.12), ((-0.03, 0.93, -0.17), 0.125)]
    for k, (p, r) in enumerate(clusters):
        if k:
            m.tube([(0.0, 0.72 + 0.02 * k, 0), tuple(V(*p) * V(0.55, 1, 0.55) + V(0, -0.08, 0)), p], [0.028, 0.022, 0.012], bark, sides=6, steps=3)
        core = mix('olive', 'greenDeep', 0.45)
        m.ball(r * 0.72, core, p, (1, 0.85, 1), seg=10)
        n = int(2100 * r * r)
        for i in range(n):
            y = 1 - 2 * (i + 0.5) / n
            a = i * 2.39996 + k
            d = V(cos(a) * math.sqrt(1 - y * y), y * 0.85, sin(a) * math.sqrt(1 - y * y))
            c = [C['olive'], mix('olive', 'white', 0.22), C['greenDark'], C['olive']][rnd.randrange(4)]
            dot(m, V(*p) + d * r * (0.86 + 0.24 * rnd.random()), 0.058, c, (0.95, 0.24, 0.46), (rnd.uniform(-0.9, 0.9), a + rnd.uniform(-0.6, 0.6), rnd.uniform(-0.9, 0.9)))
        for i in range(3):
            a = rnd.uniform(-1.3, 1.3); y = rnd.uniform(-0.5, 0.45)
            d = V(sin(a) * math.sqrt(1 - y * y), y, cos(a) * math.sqrt(1 - y * y))
            lump(m, V(*p) + d * r * 1.05, 0.026, C['purple'] if i % 2 else mix('greenDeep', 'black', 0.3), (0.85, 1.2, 0.85))
    return m


@model
def surfboard():
    m = M()
    L = 0.85

    def half(t):
        if t >= 0: return max(0.255 * (1 - t ** 2.1) ** 0.75, 0.004)
        return 0.255 * (1 - 0.66 * (-t) ** 2.6)

    def thick(t):
        return 0.042 * (1 - 0.65 * abs(t) ** 3)

    def rise(t):
        return 0.09 * max(t - 0.35, 0) ** 2 / 0.42 + 0.02 * max(-t - 0.6, 0) ** 2 / 0.16

    def pt(a, t):
        sn, cn = sin(a), cos(a)
        return (math.copysign(abs(sn) ** 0.75, sn) * half(t), rise(t) - math.copysign(abs(cn) ** 0.8, cn) * thick(t), t * L)
    ts = [-1, -0.98, -0.93, -0.84, -0.7, -0.5, -0.3, -0.1, 0.1, 0.3, 0.5, 0.66, 0.79, 0.88, 0.94, 0.98, 1]
    nu = 40

    def col(i, j):
        a = (i + 0.5) / nu * 2 * PI
        sn, top = sin(a), cos(a) < 0
        if abs(sn) > 0.93: return C['orange']
        if not top: return C['teal']
        if abs(sn) < 0.17: return C['red']
        if abs(sn) < 0.42: return C['yellow']
        return C['cream']
    surf(m, lambda u, v: pt(u * 2 * PI, ts[int(v)]), nu, list(range(len(ts))), col, smooth=60)
    fan(m, [pt(i / nu * 2 * PI, -1) for i in range(nu)][::-1], C['orange'])
    fan(m, [pt(i / nu * 2 * PI, 1) for i in range(nu)], C['orange'])
    flower5(m, (0, thick(0.3) + 0.004, 0.27), 0.085, C['white'], C['orange'])
    flower5(m, (0.02, thick(0.05) + 0.003, 0.05), 0.045, C['pink'], C['yellow'])
    # fin under the tail and a leash plug on top
    m.prism([(-0.12, 0.0), (0.075, 0.0), (-0.035, -0.07), (-0.11, -0.13), (-0.135, -0.11), (-0.11, -0.065)], 0.022, C['blue'], (0, -0.028, -0.62), (0, -PI / 2, 0), bevel=0.007)
    m.cyl(0.022, 0.022, 0.012, C['dark'], (0, thick(-0.82) + 0.006, -0.7), seg=10)
    return m


@model
def lounger():
    m = M()
    wood = C['woodPale']; wd = C['wood']
    for sx in (1, -1):
        m.box(0.055, 0.07, 1.68, wood, (sx * 0.305, 0.24, 0), bevel=0.018)
        for z in (0.72, -0.2):
            m.box(0.06, 0.24, 0.065, wd, (sx * 0.29, 0.12, z), bevel=0.016)
        wheel(m, (sx * 0.34, 0.085, -0.7), 0.085, 0.045, C['dark'], C['white'], seg=16)
        m.box(0.045, 0.16, 0.06, wd, (sx * 0.29, 0.16, -0.7), bevel=0.012, seg=1)
        # arm that holds the raised back
        m.tube([(sx * 0.285, 0.25, -0.58), (sx * 0.285, 0.5, -0.56)], 0.018, wd, sides=7)
    for z in (0.8, 0.45, 0.1, -0.25, -0.6, -0.81):
        m.box(0.6, 0.035, 0.085, wd, (0, 0.235, z), bevel=0.01, seg=1)
    cols = [C['blue'], C['white']]
    for k in range(6):
        m.box(0.56, 0.095, 0.174, cols[k % 2], (0, 0.305, -0.17 + k * 0.173), bevel=0.035)
    back = M()
    for k in range(4):
        back.box(0.56, 0.095, 0.166, cols[(k + 1) % 2], (0, 0, -0.083 - k * 0.165), bevel=0.035)
    for sx in (1, -1):
        back.box(0.04, 0.045, 0.66, wd, (sx * 0.26, -0.055, -0.33), bevel=0.012, seg=1)
    back.box(0.42, 0.1, 0.2, C['red'], (0, 0.075, -0.52), (0.08, 0, 0), bevel=0.048)
    m.put(back, (0, 0.315, -0.245), r=(0.66, 0, 0))
    return m


@model
def pouffe():
    m = M()
    prof = [(0.2, 0.0), (0.285, 0.028), (0.335, 0.11), (0.33, 0.19), (0.27, 0.268), (0.17, 0.305), (0.08, 0.31), (0.015, 0.302)]
    nu = 48

    def pt(u, k, out=0.0):
        a = u * 2 * PI
        r, y = prof[k]
        seam = 1 - 0.075 * (1 - min(abs(sin(4 * a)) * 2.2, 1)) ** 2
        rr = (r + out) * seam
        return (sin(a) * rr, y * (0.985 + 0.015 * seam), cos(a) * rr)
    pans = [C['terra'], C['orange']]
    surf(m, lambda u, v: pt(u, int(v)), nu, list(range(len(prof))), lambda i, j: pans[(i // 6) % 2], smooth=60)
    fan(m, [pt(i / nu, 0) for i in range(nu)][::-1], C['terraDark'])
    fan(m, [pt(i / nu, len(prof) - 1) for i in range(nu)], C['cream'])
    for i in range(8):
        path = [V(*pt(i / 8, k, 0.004)) for k in range(1, 7)]
        stitches(m, path, C['cream'], 0.008, 0.62)
    m.lathe([(0.135, 0.302), (0.122, 0.318), (0, 0.322)], C['yellow'], seg=28)
    m.star(0.105, 0.012, C['red'], (0, 0.323, 0), (-PI / 2, 0, 0), n=8, inner=0.55, bevel=0.003)
    m.lathe([(0.036, 0.326), (0.028, 0.338), (0, 0.342)], C['teal'], seg=14)
    for i in range(8):
        a = i / 8 * 2 * PI + PI / 8
        dot(m, (sin(a) * 0.105, 0.321, cos(a) * 0.105), 0.017, C['teal'], (1, 0.5, 1))
    for i in range(16):
        a = i / 16 * 2 * PI
        r = 0.34 * (1 - 0.075 * (1 - min(abs(sin(4 * a)) * 2.2, 1)) ** 2)
        if i % 4: dot(m, (sin(a) * r, 0.15, cos(a) * r), 0.032, C['yellow'] if i % 2 else C['teal'], (1, 1, 0.3), (0, a, 0))
    return m


@model
def rug():
    m = M()
    R = 0.13
    us = [0.0, 0.015] + [i / 28 for i in range(1, 28)] + [0.985, 0.999]
    ys = [-0.6, -0.55, -0.535, -0.485, -0.47, -0.42, -0.405, -0.22, 0.0, 0.22, 0.405, 0.42, 0.47, 0.485, 0.535, 0.55, 0.6]
    bands = [C['cream'], C['blue'], C['blue'], C['yellow'], C['yellow'], C['cream'], C['red'], C['red'], C['red'], C['red'], C['cream'], C['yellow'], C['yellow'], C['blue'], C['blue'], C['cream']]

    def rad(u):
        return R + 0.028 * min(u / 0.985, 1.0) if u < 0.999 else R + 0.028

    def pt(u, y, out=0.0):
        a = u * 2 * PI - 0.9
        r = rad(u) + out
        return (y, cos(a) * r, sin(a) * r)     # the roll lies along x, its loose edge to the front
    surf(m, lambda u, v: pt(u, v), us, ys, lambda i, j: bands[j], smooth=50)
    for x, sg in ((-0.6, -1), (0.6, 1)):
        ring = [pt(u, x) for u in us]
        fan(m, ring if sg < 0 else ring[::-1], C['terraDark'], centre=(x, 0, 0))
        spiral = []
        for i in range(46):
            t = i / 45; a = t * 2.6 * 2 * PI - 0.9 - 2.6 * 2 * PI
            rr = 0.02 + (R + 0.016) * t
            spiral.append((x + sg * 0.008, cos(a) * rr, sin(a) * rr))
        m.tube(spiral, 0.011, C['cream'], sides=4, curve=False)
    for i in range(7):
        x = -0.33 + i * 0.11
        for u, k in ((0.1, 0), (0.32, 1), (0.54, 0), (0.76, 1)):
            a = u * 2 * PI - 0.9
            dot(m, pt(u, x + 0.02 * k, 0.001), 0.04, C['yellow'] if (i + k) % 2 else C['teal'], (1, 0.22, 1), (a, 0, 0))
    for k in range(14):
        y = -0.58 + k * 1.16 / 13
        m.tube([pt(0.999, y, -0.004), pt(1.035, y, 0.004), pt(1.06, y, 0.022)], 0.008, C['cream'], sides=4, steps=2) if (k < 3 or k > 10) else None
    for x in (-0.31, 0.31):
        cord = C['sandDark']
        m.tube([pt(u, x, 0.012) for u in [i / 30 for i in range(30)] + [0.999]], 0.012, cord, sides=6, closed=True, curve=False)
        bow(m, pt(0.14, x, 0.028), cord, s=0.52, r=(-0.8, 0, 0))
    return m


def drumpiece(m, R, d, col, at, r=(0, 0, 0), lugs=6, seg=20):
    q = M()
    q.lathe([(R * 0.97, -d / 2), (R, -d / 2 + 0.01), (R, d / 2 - 0.01), (R * 0.97, d / 2)], col, seg=seg, smooth=40)
    for s in (1, -1):
        q.torus(R, 0.017, C['metal'], (0, s * d / 2, 0), seg=seg, sides=6)
        q.lathe([(R - 0.01, s * d / 2), (0, s * (d / 2 + 0.004))] if s > 0 else [(0, s * (d / 2 + 0.004)), (R - 0.01, s * d / 2)], C['cream'], seg=seg)
    for i in range(lugs):
        a = i / lugs * 2 * PI + 0.3
        q.tube([(sin(a) * (R + 0.008), -d / 2 + 0.01, cos(a) * (R + 0.008)), (sin(a) * (R + 0.008), d / 2 - 0.01, cos(a) * (R + 0.008))], 0.008, C['white'], sides=4)
    m.put(q, at, r=r)


@model
def drumkit():
    m = M()
    steel = C['metalDark']
    drumpiece(m, 0.26, 0.25, C['red'], (0, 0.285, 0), r=(PI / 2, 0, 0), lugs=8, seg=28)
    m.star(0.135, 0.012, C['yellow'], (0, 0.285, 0.133), bevel=0.003)
    m.torus(0.19, 0.011, C['blue'], (0, 0.285, 0.131), (PI / 2, 0, 0), seg=32, sides=5)
    for sx in (1, -1):
        m.tube([(sx * 0.19, 0.16, 0.08), (sx * 0.32, 0.015, 0.13)], 0.015, steel, sides=6)
    for sx, c in ((-1, C['blue']), (1, C['green'])):
        m.tube([(sx * 0.04, 0.52, -0.03), (sx * 0.15, 0.64, -0.03)], 0.017, steel, sides=6)
        drumpiece(m, 0.12, 0.13, c, (sx * 0.15, 0.66, -0.02), r=(0.42, 0, -sx * 0.22))
    drumpiece(m, 0.135, 0.09, C['yellow'], (-0.43, 0.43, 0.06), r=(0.18, 0, -0.1))
    drumpiece(m, 0.15, 0.21, C['purple'], (0.45, 0.33, 0.04), r=(0.1, 0, 0.06))
    for i in range(3):
        a = i / 3 * 2 * PI
        m.tube([(-0.43, 0.2, 0.06), (-0.43 + sin(a) * 0.14, 0.012, 0.06 + cos(a) * 0.14)], 0.012, steel, sides=5)
        m.tube([(0.45 + sin(a) * 0.14, 0.29, 0.04 + cos(a) * 0.14), (0.45 + sin(a) * 0.19, 0.012, 0.04 + cos(a) * 0.19)], 0.014, steel, sides=5)
    m.tube([(-0.43, 0.2, 0.06), (-0.43, 0.38, 0.06)], 0.015, steel, sides=6)
    for sx, y in ((-1, 0.86), (1, 0.8)):
        x = sx * 0.47
        for i in range(3):
            a = i / 3 * 2 * PI + 0.5
            m.tube([(x, 0.14, -0.17), (x + sin(a) * 0.13, 0.012, -0.17 + cos(a) * 0.13)], 0.011, steel, sides=5)
        m.tube([(x, 0.12, -0.17), (x, y, -0.17)], 0.012, steel, sides=6)
        q = M()
        q.lathe([(0.0, -0.004), (0.165, -0.018), (0.17, -0.008), (0.06, 0.016), (0.04, 0.034), (0, 0.036)], C['gold'], seg=24, smooth=40)
        for rr in (0.09, 0.13):
            q.torus(rr, 0.003, dark(C['gold'], 0.82), (0, 0.012 - (rr - 0.06) * 0.22, 0), seg=24, sides=4)
        q.ball(0.018, steel, (0, 0.045, 0), seg=8)
        m.put(q, (x, y, -0.17), r=(0.22, 0, -sx * 0.14))
    for k, (a, b) in enumerate((((-0.56, 0.49, 0.07), (-0.34, 0.49, 0.2)), ((-0.33, 0.515, 0.04), (-0.55, 0.515, 0.19)))):
        m.tube([a, b], 0.011, C['woodPale'], sides=6)
        lump(m, b, 0.022, C['wood'], (1, 1, 1))
    return m


@model
def xylophone():
    m = M()
    cols = [C['red'], C['orange'], C['yellow'], C['grass'], C['teal'], C['blue'], C['purple'], C['pink']]
    n = len(cols)
    x0, x1 = -0.343, 0.343
    zr = lambda x: lerp(0.135, 0.072, (x - x0) / (x1 - x0))
    ang = math.atan((0.135 - 0.072) / (x1 - x0))
    for sz in (1, -1):
        m.box(0.8, 0.055, 0.042, C['wood'], (0, 0.092, sz * (zr(0))), (0, sz * ang, 0), bevel=0.015)
    for x, s in ((-0.385, 1), (0.385, -1)):
        m.box(0.045, 0.06, 2 * zr(x) + 0.06, C['woodDark'], (x, 0.09, 0), bevel=0.018)
    for i, c in enumerate(cols):
        x = lerp(x0, x1, i / (n - 1))
        ln = lerp(0.4, 0.23, i / (n - 1))
        m.box(0.079, 0.034, ln, c, (x, 0.135, 0), bevel=0.012)
        for sz in (1, -1):
            m.lathe([(0.016, 0.0), (0.012, 0.007), (0, 0.009)], C['metal'], (x, 0.151, sz * zr(x)), seg=10)
    for x in (-0.33, 0.33):
        for sz in (1, -1):
            wheel(m, (x, 0.055, sz * (zr(x) + 0.062)), 0.055, 0.032, C['red'], C['yellow'], seg=14, axis='z')
        m.cyl(0.012, 0.012, 2 * zr(x) + 0.12, C['metalDark'], (x, 0.055, 0), (PI / 2, 0, 0), seg=6)
    for a, b, c in (((-0.3, 0.166, 0.27), (-0.1, 0.172, -0.03), C['red']), ((0.36, 0.166, 0.22), (0.11, 0.172, 0.02), C['blue'])):
        m.tube([a, b], 0.011, C['woodPale'], sides=6)
        m.ball(0.038, c, b, seg=12)
    return m


@model
def hay():
    m = M()
    rnd = random.Random(8)
    base = mix('yellow', 'sandDark', 0.45)
    straws = [C['yellow'], C['sand'], C['sandDark'], mix('yellow', 'white', 0.35)]
    W, H, D = 0.8, 0.42, 0.46
    m.box(W, H, D, base, (0, 0, 0), bevel=0.07)
    for i in range(330):
        f = rnd.choices(range(6), weights=[34, 34, 20, 20, 8, 8])[0]
        u, v = rnd.uniform(-0.43, 0.43), rnd.uniform(-0.43, 0.43)
        tilt = rnd.uniform(-0.28, 0.28)
        c = straws[rnd.randrange(4)]
        rad = rnd.uniform(0.055, 0.09)
        if f in (0, 1):
            s = 1 if f == 0 else -1
            dot(m, (u * W, v * H, s * (D / 2 + 0.002)), rad, c, (1, 0.11, 0.1), (0, 0, tilt))
        elif f in (2, 3):
            s = 1 if f == 2 else -1
            dot(m, (u * W, s * (H / 2 + 0.002), v * D), rad, c, (1, 0.1, 0.11), (0, tilt, 0))
        else:
            s = 1 if f == 4 else -1
            dot(m, (s * (W / 2 + 0.01), v * H, u * D), rad * 0.7, c, (1, 0.12, 0.12), (0, s * tilt, s * rnd.uniform(-0.4, 0.4)))
    for x in (-0.2, 0.2):
        pts = []
        for k in range(28):
            z, y = sq(k / 28 * 2 * PI, D / 2 + 0.006, H / 2 + 0.006, 8)
            pts.append((x, y, z))
        m.tube(pts, 0.012, C['red'], sides=6, closed=True, curve=False)
    for p, d in (((0.33, 0.21, 0.12), (0.5, 1, 0.3)), ((-0.08, 0.21, -0.1), (-0.3, 1, -0.2)), ((-0.39, 0.12, 0.2), (-1, 0.6, 0.6)), ((0.39, -0.02, -0.18), (1, 0.4, -0.5))):
        for k in range(3):
            e = V(*p) + V(*d) * 0.055 + V(rnd.uniform(-0.05, 0.05), rnd.uniform(-0.01, 0.03), rnd.uniform(-0.05, 0.05))
            m.tube([p, tuple(e)], [0.006, 0.0025], straws[k % 4], sides=3)
    return m


@model
def scarecrow():
    m = M()
    rnd = random.Random(15)
    wood = C['woodDark']; straw = C['yellow']; straw2 = C['sand']
    red = C['red']; rd = C['redDark']; pl = mix('red', 'white', 0.62)

    def tuft(p, d, n=11, ln=0.11, spread=0.55):
        p, d = V(*p), V(*d); d = d / np.linalg.norm(d)
        for i in range(n):
            e = d + V(rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)) * spread
            e /= np.linalg.norm(e)
            m.tube([tuple(p), tuple(p + e * ln * rnd.uniform(0.65, 1.15))], [0.011, 0.0015], straw if i % 3 else straw2, sides=4, caps=False)

    check = lambda i, j: rd if (i % 2 and j % 2) else (red if (i % 2 or j % 2) else pl)
    for a in (0.5, 0.5 + PI / 2):
        m.box(0.52, 0.055, 0.085, C['wood'], (0, 0.028, 0), (0, a, 0), bevel=0.016)
    m.cyl(0.034, 0.038, 0.74, wood, (0, 0.4, 0), seg=10)
    tuft((0, 0.05, 0), (0, 1, 0), n=16, ln=0.1, spread=1.3)
    # patched blue trousers hanging loose
    for sx in (1, -1):
        m.tube([(sx * 0.07, 0.7, 0.0), (sx * 0.1, 0.53, 0.015), (sx * 0.115, 0.36, 0.01)], [0.075, 0.066, 0.062], C['blueDark'], sides=10, steps=4)
        m.torus(0.058, 0.014, C['blue'], (sx * 0.116, 0.365, 0.01), (0, 0, sx * 0.1), seg=18, sides=5)
        tuft((sx * 0.116, 0.36, 0.01), (sx * 0.2, -1, 0.05), n=12, ln=0.1)
    m.box(0.065, 0.07, 0.016, C['orange'], (0.105, 0.51, 0.077), (0.08, 0.1, 0.2), bevel=0.005, seg=1)

    def shirt(u, v):
        a = u * 2 * PI
        y = [0.66, 0.73, 0.8, 0.87, 0.94, 1.0, 1.05][int(v)]
        hx = [0.165, 0.15, 0.148, 0.16, 0.172, 0.16, 0.09][int(v)]
        hz = [0.115, 0.108, 0.11, 0.115, 0.115, 0.1, 0.07][int(v)]
        x, z = sq(a, hx, hz, 2.6)
        return (x, y, z)
    surf(m, shirt, 24, list(range(7)), check, smooth=60)
    fan(m, [shirt(i / 24, 0) for i in range(24)][::-1], C['blueDark'])
    fan(m, [shirt(i / 24, 6) for i in range(24)], rd)
    for sx in (1, -1):
        def arm(u, v, sx=sx):
            a = u * 2 * PI
            x = lerp(0.1, 0.47, v)
            r = lerp(0.072, 0.056, v) + 0.006 * sin(v * PI * 3)
            droop = -0.055 * v * v
            return (x, 0.975 + droop - sin(a) * r, cos(a) * r)
        q = M()
        surf(q, arm, 12, 6, check, smooth=60)
        m.put(q, s=(sx, 1, 1))
        m.torus(0.055, 0.014, rd, (sx * 0.47, 0.92, 0), (0, 0, PI / 2 - sx * 0.3), seg=16, sides=5)
        tuft((sx * 0.45, 0.925, 0), (sx, -0.3, 0), n=15, ln=0.13)
    m.torus(0.152, 0.017, C['sandDark'], (0, 0.715, 0), seg=30, sides=6, s=(1, 1, 0.73))
    tuft((0.07, 0.71, 0.11), (0.3, -1, 0.3), n=4, ln=0.09, spread=0.3)
    for y in (0.79, 0.87, 0.95):
        lump(m, (0, y, 0.117), 0.02, C['white'], (1, 1, 0.5))
    # sack head with button eyes, carrot nose and a stitched smile
    sack = mix('sand', 'white', 0.18)
    tuft((0, 1.07, 0), (0, -0.2, 1), n=14, ln=0.13, spread=1.6)
    m.ball(0.158, sack, (0, 1.205, 0), (1, 1.0, 0.94), seg=22)
    m.torus(0.072, 0.014, C['sandDark'], (0, 1.064, 0), seg=20, sides=5)
    for sx in (1, -1):
        m.lathe([(0.033, 0.0), (0.03, 0.009), (0, 0.011)], C['black'], (sx * 0.058, 1.235, 0.136), (PI / 2 - 0.18, sx * 0.0, -sx * 0.0), seg=14)
        dot(m, (sx * 0.058 + 0.011, 1.249, 0.151), 0.009, C['white'])
        lump(m, (sx * 0.092, 1.165, 0.118), 0.027, C['pink'], (1, 0.75, 0.35), (0, sx * 0.62, 0), smooth=70)
    m.tube([(0, 1.19, 0.14), (0.004, 1.183, 0.215), (0.012, 1.17, 0.262)], [0.031, 0.022, 0.006], C['orange'], sides=8, steps=3)
    smile = [(x, 1.135 + 4.5 * x * x, 0.137 - 3.0 * x * x + 0.004) for x in (-0.072, -0.036, 0.0, 0.036, 0.072)]
    m.tube(smile, 0.0075, wood, sides=5, steps=3)
    for p in smile[1:4]:
        m.tube([(p[0], p[1] - 0.018, p[2] - 0.002), (p[0], p[1] + 0.018, p[2] - 0.004)], 0.005, wood, sides=4)
    hat = M()
    hat.lathe([(0.0, 0.004), (0.135, 0.004), (0.29, -0.018), (0.305, -0.006), (0.29, 0.008), (0.15, 0.03)], straw2, seg=30, smooth=45)
    hat.lathe([(0.148, 0.022), (0.14, 0.09), (0.128, 0.145), (0.095, 0.172), (0, 0.18)], mix('sand', 'yellow', 0.35), seg=26, smooth=50)
    hat.lathe([(0.1555, 0.032), (0.1495, 0.075)], C['red'], seg=30)
    for rr in (0.2, 0.25):
        hat.torus(rr, 0.006, C['sandDark'], (0, 0.022 - (rr - 0.15) * 0.22, 0), seg=30, sides=4)
    flower5(hat, (0.075, 0.06, 0.135), 0.038, C['white'], C['orange'], yaw=0.5)
    m.put(hat, (0, 1.31, -0.012), r=(-0.12, 0, 0.09))
    for sx in (1, -1):
        tuft((sx * 0.13, 1.29, 0.01), (sx * 0.8, -0.75, 0.1), n=9, ln=0.11, spread=0.4)
    # a little bird has made friends
    bx, by = -0.36, 1.01
    m.ball(0.055, C['blue'], (bx, by + 0.035, 0), (1, 0.95, 1.1), seg=14)
    m.ball(0.04, C['blue'], (bx, by + 0.092, 0.025), seg=12)
    m.ball(0.034, C['blueLight'], (bx, by + 0.026, 0.035), seg=10)
    m.cyl(0.001, 0.014, 0.034, C['orange'], (bx, by + 0.09, 0.075), (PI / 2, 0, 0), seg=8)
    for sx in (1, -1):
        dot(m, (bx + sx * 0.022, by + 0.103, 0.056), 0.008, C['black'])
        blade(m, [(bx + sx * 0.048, by + 0.05, 0.015), (bx + sx * 0.062, by + 0.038, -0.025), (bx + sx * 0.04, by + 0.045, -0.07)], [0.018, 0.026, 0.004], 0.008, C['blueDark'], up=(sx, 0, 0), sides=6, steps=2)
    blade(m, [(bx, by + 0.035, -0.045), (bx, by + 0.055, -0.095), (bx, by + 0.085, -0.125)], [0.02, 0.026, 0.008], 0.007, C['blueDark'], sides=6, steps=2)
    return m


# ==== MORE MODELS ====


def _cache(name): return os.path.join(ROOT, 'art', 'tmp', 'props_cache', name + '.npz')


def main():
    want = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    os.makedirs(os.path.dirname(_cache('x')), exist_ok=True)
    models = {}
    for name, fn in BUILD.items():
        if not want or any(fnmatch(name, w) for w in want) or not os.path.exists(_cache(name)):
            m = fn()
            if name not in HATS:
                lo, hi = m.bounds(); o = (lo + hi) / 2
                if hasattr(m, 'anchors'): m.meta = {k: [round(float(x), 4) for x in np.asarray(v, float) - o] for k, v in m.anchors.items()}
                m.center()
            elif hasattr(m, 'anchors'): m.meta = {k: [round(float(x), 4) for x in v] for k, v in m.anchors.items()}
            np.savez(_cache(name), p=np.concatenate(m.p), n=np.concatenate(m.n), c=np.concatenate(m.c), meta=json.dumps(getattr(m, 'meta', None)))
            if want: print('built', name, m.tris)
        else:
            z = np.load(_cache(name)); m = M(); m.p, m.n, m.c = [z['p']], [z['n']], [z['c']]
            meta = json.loads(str(z['meta']))
            if meta is not None: m.meta = meta
        models[name] = m
    save('props', models)


main()
