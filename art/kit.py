"""
kit.pak: vehicles, market stalls, street furniture and plaza monuments.
  Blender -b --factory-startup -P art/kit.py                  # build everything
  Blender -b --factory-startup -P art/kit.py -- car_* lamp    # rebuild some; the rest comes from art/tmp/kit_cache
  KIT_PREVIEW=1 ...  then  node tools/shot.mjs x.png "pak=../art/tmp/preview"   # cars with wheels on
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
reset()
import fnmatch, json, math, random
import numpy as np

BUILD = {}


def reg(fn):
    BUILD[fn.__name__] = fn
    return fn


def reg_as(name, fn, *a, **k):
    BUILD[name] = lambda: fn(*a, **k)


X90 = (PI / 2, 0, 0)          # cylinder axis along z
Z90 = (0, 0, PI / 2)          # cylinder axis along x
RED = 'red'                   # car paint: the game recolours exactly this colour


def lerp(a, b, t): return a + (b - a) * t
def V(*a): return np.array(a, float)


# ------------------------------------------------------------------ leaner primitives (this file only; lib.py is untouched)
# Triangle budgets are tight, so round things get fewer segments and lean on smooth normals instead.

_lathe, _tube, _box = M.lathe, M.tube, M.box


def _lean_lathe(self, prof, c, at=(0, 0, 0), r=(0, 0, 0), seg=18, smooth=40, s=(1, 1, 1), arc=2 * PI):
    if seg > 9: seg = max(9, int(seg * 0.74 + 0.5))
    return _lathe(self, prof, c, at, r, seg, max(smooth, 46) if smooth >= 34 else smooth, s, arc)


def _lean_ball(self, rad, c, at=(0, 0, 0), s=(1, 1, 1), r=(0, 0, 0), seg=None):
    n = seg if seg and seg <= 8 else int((seg or (22 if rad > 0.6 else 16 if rad > 0.14 else 11 if rad > 0.04 else 8)) * 0.8 + 0.5)
    m = max(4, int(n * 0.6 + 0.5))
    return _lathe(self, [(math.sin(PI * j / m) * rad, -math.cos(PI * j / m) * rad) for j in range(m + 1)], c, at, r, n, 80, s)


def _lean_tube(self, pts, rad, c, at=(0, 0, 0), r=(0, 0, 0), sides=8, closed=False, curve=True, steps=5, s=(1, 1, 1), flat=1.0, up=(0, 1, 0), caps=True, smooth=60):
    if sides > 5: sides = max(5, int(sides * 0.72 + 0.5))
    big = max(rad) if hasattr(rad, '__len__') else rad
    return _tube(self, pts, rad, c, at, r, sides, closed, curve, min(steps, 3), s, flat, up, caps and big >= 0.017, max(smooth, 76))


def _lean_box(self, w, h, d, c, at=(0, 0, 0), r=(0, 0, 0), bevel=None, seg=1, smooth=50):
    return _box(self, w, h, d, c, at, r, bevel, seg, smooth)


M.lathe, M.ball, M.tube, M.box = _lean_lathe, _lean_ball, _lean_tube, _lean_box

_P = (1 + 5 ** 0.5) / 2
_ICO = np.array([(-1, _P, 0), (1, _P, 0), (-1, -_P, 0), (1, -_P, 0), (0, -1, _P), (0, 1, _P), (0, -1, -_P), (0, 1, -_P), (_P, 0, -1), (_P, 0, 1), (-_P, 0, -1), (-_P, 0, 1)], float) / math.hypot(1, _P)
_ICOF = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]


def bead(m, rad, c, at, s=(1, 1, 1), r=(0, 0, 0), smooth=180):
    """A 20-triangle ball for the many tiny things: beads, bulbs, leaves, popcorn."""
    return m.raw(_ICO * rad, _ICOF, c, smooth, at, r, s)


# ------------------------------------------------------------------ mesh helpers

def mesh(m, verts, faces, color, smooth=50, out=None):
    """raw() with faces turned to point away from `out(centre)`."""
    v = np.asarray(verts, float); ff = []
    for f in faces:
        if out is not None:
            q = v[list(f)]; c = q.mean(0); n = np.zeros(3)
            for k in range(len(q)): n += np.cross(q[k], q[(k + 1) % len(q)])
            if np.dot(n, c - out(c)) < 0: f = f[::-1]
        ff.append(tuple(f))
    return m.raw(v, ff, color, smooth)


class Hull:
    """A car body made of cross-sections along z, with rounded ends, wheel arches and optional open tubs."""

    def __init__(self, zr, zf, W, top, base=0.25, arches=(), R=0.40, wy=0.31, rt=0.13, rb=0.09, er=0.26, ef=0.24, ev=0.5,
                 open_=None, bulge=0.025, crown=0.035):
        self.zr, self.zf, self.arches, self.R, self.wy, self.rt, self.rb, self.er, self.ef, self.ev = zr, zf, arches, R, wy, rt, rb, er, ef, ev
        self.Wf = W if callable(W) else (lambda z: W)
        self.topf = top if callable(top) else (lambda z, p=top: float(np.interp(z, [a for a, _ in p], [b for _, b in p])))
        self.basef = base if callable(base) else (lambda z: base)
        self.open_, self.bulge, self.crown = open_ or (), bulge, crown

    def inset(self, z):
        for end, e in ((self.zr, self.er), (self.zf, self.ef)):
            d = abs(z - end)
            if d < e: return e - math.sqrt(max(e * e - (e - d) ** 2, 0))
        return 0.0

    def dims(self, z):
        i = self.inset(z); w = self.Wf(z) - i; t = self.topf(z) - i * self.ev; b = self.basef(z) + i * self.ev
        for za in self.arches:
            d = abs(z - za)
            if d < self.R: b = max(b, self.wy + math.sqrt(self.R ** 2 - d * d))
        return w, min(b, t - 0.06), t

    def tub(self, z):
        for (a, b, floor, th) in self.open_:
            if a <= z <= b: return floor, th
        return None

    def sx(self, z, y):
        """x of the right hand side of the body at (z, y)."""
        w, b, t = self.dims(z); h = t - b; rt = min(self.rt, h * 0.48); rb = min(self.rb, h * 0.4)
        k = (y - b - rb) / max(h - rb - rt, 1e-4)
        return w + self.bulge * math.sin(PI * min(max(k, 0), 1))

    def front(self, x, end=1):
        """z of the front (end=1) or rear (end=-1) surface at sideways position x."""
        lo, hi = (self.zf - self.ef, self.zf) if end > 0 else (self.zr, self.zr + self.er)
        a, b = (lo, hi) if end > 0 else (hi, lo)          # a inner, b outer
        if self.Wf(b) - self.inset(b) >= abs(x): return b
        for _ in range(24):
            mid = (a + b) / 2
            if self.Wf(mid) - self.inset(mid) >= abs(x): a = mid
            else: b = mid
        return a

    def ring(self, z):
        w, b, t = self.dims(z); h = t - b; op = self.tub(z)
        rt = min(self.rt, h * 0.48, w * 0.6); rb = min(self.rb, h * 0.4, w * 0.5)
        b0 = min(b, self.basef(z) + self.inset(z) * self.ev); xin = max(min(0.56, w - rb - 0.04), 0.02)
        p, tag = [(0, b0), (xin, b0), (xin + 0.004, b), (w - rb, b)], ['under', 'under', 'under']
        for k in (1, 2):
            a = -PI / 2 + PI / 2 * k / 2; p.append((w - rb + math.cos(a) * rb, b + rb + math.sin(a) * rb)); tag.append('under' if k == 1 else 'side')
        for k in (1, 2, 3):
            u = k / 3; p.append((w + self.bulge * math.sin(PI * u), lerp(b + rb, t - rt, u))); tag.append('side')
        for k in (1, 2, 3):
            a = PI / 2 * k / 3; p.append((w - rt + math.cos(a) * rt, t - rt + math.sin(a) * rt)); tag.append('side')
        if op:
            floor, th = op; xi = max(w - th, 0.05); fl = min(floor, t - 0.02)
            p += [(xi, t), (xi - 0.015, fl), (0, fl)]; tag += ['rim', 'inner', 'inner']
        else:
            for f in (0.6, 0.3, 0):
                p.append(((w - rt) * f, t + self.crown * (1 - f * f))); tag.append('top')
        full = p + [(-x, y) for x, y in p[-2:0:-1]]
        tags = tag + tag[::-1]
        return [(x, y, z) for x, y in full], tags, op

    def zs(self):
        s = set()
        for end, e, d in ((self.zr, self.er, 1), (self.zf, self.ef, -1)):
            for k in range(5):
                a = PI / 2 * k / 4; s.add(end + d * e * (1 - math.cos(a)))
        n = max(2, int((self.zf - self.zr - self.er - self.ef) / 0.4))
        for k in range(n + 1): s.add(lerp(self.zr + self.er, self.zf - self.ef, k / n))
        for za in self.arches:
            for k in range(0, 9):
                z = za - math.cos(PI * k / 8) * self.R
                if self.zr < z < self.zf: s.add(z)
            for z in (za - self.R - 0.004, za + self.R + 0.004):
                if self.zr < z < self.zf: s.add(z)
        for (a, b, _, _) in self.open_:
            s.update([a - 0.006, a, b, b + 0.006])
        out = []
        for z in sorted(s):
            if not out or z - out[-1] > 0.0025: out.append(z)
        return out

    def add(self, m, paint, under='black', inner='dark', colf=None, smooth=50):
        rings = [self.ring(z) for z in self.zs()]
        n = len(rings[0][0]); v = [q for r in rings for q in r[0]]; f, cols = [], []
        for i in range(len(rings) - 1):
            tags, op, op2 = rings[i][1], rings[i][2], rings[i + 1][2]
            for k in range(n):
                l = (k + 1) % n
                q = (i * n + k, i * n + l, (i + 1) * n + l, (i + 1) * n + k); tg = tags[k]
                if tg in ('under',): c = under
                elif (op or op2) and tg in ('inner',): c = inner
                elif bool(op) != bool(op2) and tg in ('top', 'rim'): c = inner
                else: c = paint
                if colf and c == paint: c = colf(np.mean([v[j] for j in q], 0), tg) or paint
                f.append(q); cols.append(c)
        for i, flip in ((0, True), (len(rings) - 1, False)):
            pts = np.array(rings[i][0]); v.append(tuple((pts.min(0) + pts.max(0)) / 2)); ce = len(v) - 1
            for k in range(n):
                l = (k + 1) % n; q = (i * n + k, i * n + l, ce); q = q[::-1] if flip else q
                c = under if rings[i][1][k] == 'under' else paint
                if colf and c == paint: c = colf(np.mean([v[j] for j in q], 0), 'end') or paint
                f.append(q); cols.append(c)
        m.raw(v, f, cols, smooth)
        return self


class Cab:
    """Greenhouse of a car. surf(u, y): u runs round from the front middle (0) over the right side (2..3) to the back middle (5)."""

    def __init__(self, y0, y1, w, zf, zr, c=0.22, rr=0.14, bowf=0.035, bows=0.015, bowr=0.02):
        self.y0, self.y1, self.w, self.zf, self.zr, self.c, self.rr = y0, y1, w, zf, zr, c, rr
        self.bowf, self.bows, self.bowr = bowf, bows, bowr

    def sect(self, y):
        k = min(max((y - self.y0) / (self.y1 - self.y0), 0), 1)
        w, zf, zr = lerp(*self.w, k), lerp(*self.zf, k), lerp(*self.zr, k); c = self.c
        d = y - (self.y1 - self.rr)
        if d > 0:
            a = math.asin(min(d / self.rr, 1)); i = self.rr * (1 - math.cos(a)); w -= i; zf -= i; zr += i; c = max(c - i * 0.4, 0.05)
        return w, zf, zr, c

    def surf(self, u, y):
        u = ((u + 5) % 10) - 5; sg = 1
        if u < 0: u, sg = -u, -1
        w, zf, zr, c = self.sect(y); c = min(c, w * 0.8, (zf - zr) * 0.45)
        if u <= 1: x = (w - c) * u; z = zf + self.bowf * (1 - u * u)
        elif u <= 2: a = (u - 1) * PI / 2; x = w - c + c * math.sin(a); z = zf - c + c * math.cos(a)
        elif u <= 3: k = u - 2; x = w + self.bows * math.sin(PI * k); z = lerp(zf - c, zr + c, k)
        elif u <= 4: a = PI / 2 + (u - 3) * PI / 2; x = w - c + c * math.sin(a); z = zr + c + c * math.cos(a)
        else: k = 5 - u; x = (w - c) * k; z = zr - self.bowr * (1 - k * k)
        return V(sg * x, y, z)

    def normal(self, u, y):
        du = self.surf(u + 0.01, y) - self.surf(u - 0.01, y)
        dy = self.surf(u, min(y + 0.006, self.y1)) - self.surf(u, max(y - 0.006, self.y0))
        n = np.cross(du, dy); l = np.linalg.norm(n)
        if l < 1e-9: return V(0, 1, 0)
        n /= l; _, zf, zr, _ = self.sect(y)
        p = self.surf(u, y); o = V(0, y - 0.3, (zf + zr) / 2)
        return n if np.dot(n, p - o) > 0 else -n

    def add(self, m, paint, colf=None):
        hi = self.y1 - self.rr
        ys = [self.y0 + (hi - self.y0) * k / 2 for k in range(2)] + [hi + self.rr * math.sin(PI / 2 * k / 4) for k in range(5)]
        half = [0, 0.5, 1, 1.33, 1.67, 2, 2.33, 2.67, 3, 3.33, 3.67, 4, 4.5, 5]
        us = half + [10 - u for u in half[-2:0:-1]]
        n = len(us); v = [self.surf(u, y) for y in ys for u in us]; f, cols = [], []
        for j in range(len(ys) - 1):
            for k in range(n):
                l = (k + 1) % n; q = (j * n + k, j * n + l, (j + 1) * n + l, (j + 1) * n + k)
                c = paint
                if colf: c = colf(np.mean([v[i] for i in q], 0)) or paint
                f.append(q); cols.append(c)
        w, zf, zr, _ = self.sect(self.y1); v.append(V(0, self.y1 + 0.035, (zf + zr) / 2)); ce = len(v) - 1; j = len(ys) - 1
        for k in range(n):
            l = (k + 1) % n; f.append((j * n + k, j * n + l, ce))
            cols.append((colf and colf(V(0, self.y1, 0))) or paint)
        m.raw(v, f, cols, 55)
        return self

    def loop(self, u0, u1, v0, v1, r=0.07, skew0=0.0, skew1=0.0):
        """Rows [(y, ulo, uhi)] of a rounded window shape. skew leans the two upright edges (u per metre of height)."""
        um = (u0 + u1) / 2; vm = (v0 + v1) / 2
        mpu = max(np.linalg.norm(self.surf(um + 0.05, vm) - self.surf(um - 0.05, vm)) / 0.1, 0.05)
        def mpu_at(u): return max(np.linalg.norm(self.surf(u + 0.04, vm) - self.surf(u - 0.04, vm)) / 0.08, 0.05)
        r = min(r, (v1 - v0) * 0.45, (u1 - u0) * mpu * 0.45)
        # rows bunched near the two edges so that the corners come out round
        ys = [v0 + r * k for k in (0, 0.07, 0.29, 1)] + [(v0 + v1) / 2] + [v1 - r * k for k in (1, 0.29, 0.07, 0)]
        rows = []
        for y in ys:
            d = min(y - v0, v1 - y); ins = r - math.sqrt(max(r * r - (r - d) ** 2, 0)) if d < r else 0
            a = u0 + skew0 * (y - v0); b = u1 + skew1 * (y - v0)
            rows.append((y, a + ins / mpu_at(a), b - ins / mpu_at(b)))
        return rows

    def window(self, m, u0, u1, v0, v1, glass='glass', frame='white', ft=0.018, r=0.08, off=0.012, skew0=0.0, skew1=0.0, shine=True):
        rows = self.loop(u0, u1, v0, v1, r, skew0, skew1)
        self.patch(m, rows, glass, off)
        if frame:
            pts = [self.surf(a, y) + self.normal(a, y) * off for y, a, b in rows]
            y, a, b = rows[-1]; n = max(2, int((b - a) * 3))
            pts += [self.surf(lerp(a, b, k / n), y) + self.normal(lerp(a, b, k / n), y) * off for k in range(1, n)]
            pts += [self.surf(b, y) + self.normal(b, y) * off for y, a, b in rows[::-1]]
            y, a, b = rows[0]
            pts += [self.surf(lerp(b, a, k / n), y) + self.normal(lerp(b, a, k / n), y) * off for k in range(1, n)]
            clean = [pts[0]]
            for p in pts[1:]:
                if np.linalg.norm(p - clean[-1]) > 0.008: clean.append(p)
            if np.linalg.norm(clean[0] - clean[-1]) < 0.008: clean.pop()
            m.tube(clean, ft * 1.12, frame, sides=4, closed=True, curve=False, smooth=100)
        if shine:
            du = u1 - u0; vh = v1 - v0; side = 2 <= abs((u0 + u1) / 2) <= 3
            for (at, wd) in ((0.16, 0.13), (0.36, 0.055)):
                lo = v0 + vh * 0.13; hi = v1 - vh * 0.13; sl = du * 0.17
                rr = [(lerp(lo, hi, k / 2), u0 + du * at + sl * k / 2, u0 + du * (at + wd) + sl * k / 2) for k in range(3)]
                self.patch(m, rr, 'sky', off + 0.004, walls=False)
        return self

    def patch(self, m, rows, color, off=0.012, walls=True):
        span = max(b - a for _, a, b in rows); nu = max(3 if walls else 2, int(span * 3.6) + 1)
        v, ns = [], []
        for y, a, b in rows:
            for i in range(nu):
                u = lerp(a, b, i / (nu - 1)); n = self.normal(u, y); v.append(self.surf(u, y) + n * off); ns.append(n)
        f = []
        for j in range(len(rows) - 1):
            for i in range(nu - 1): f.append((j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i))
        nsm = np.mean(ns, 0); cen = np.mean(v, 0)
        mesh(m, v, f, color, 60, out=lambda c: c - nsm)
        if walls:
            edge = [j * nu for j in range(len(rows))] + [(len(rows) - 1) * nu + i for i in range(1, nu)] + \
                   [j * nu + nu - 1 for j in range(len(rows) - 2, -1, -1)] + [i for i in range(nu - 2, 0, -1)]
            vv = [v[i] for i in edge] + [v[i] - ns[i] * (off + 0.01) for i in edge]; k = len(edge)
            ff = [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)]
            mesh(m, vv, ff, color, 30, out=lambda c: cen)


def wheel(R=0.31, w=0.22, hub='white', cap='metal', wall='cream', lite=False):
    """A toy wheel, axle along x, origin in the middle."""
    m = M(); h = w / 2
    tire = [(R * 0.6, -h * 0.82), (R * 0.8, -h), (R * 0.94, -h * 0.9), (R, -h * 0.55), (R, -h * 0.17), (R * 0.945, -h * 0.1), (R * 0.945, h * 0.1),
            (R, h * 0.17), (R, h * 0.55), (R * 0.94, h * 0.9), (R * 0.8, h), (R * 0.6, h * 0.82)]
    seg = 18 if lite else 24 if R > 0.25 else 20
    if lite: tire = [tire[i] for i in (0, 1, 2, 3, 8, 9, 10, 11)]
    m.lathe(tire, 'black', r=Z90, seg=seg, smooth=50)
    m.lathe([(0, -h * 0.8), (R * 0.62, -h * 0.84), (R * 0.62, h * 0.84), (0, h * 0.8)], hub, r=Z90, seg=seg)
    for s in (-1, 1):
        if wall: m.torus(R * 0.7, R * 0.045, wall, at=(s * h * 0.97, 0, 0), r=Z90, seg=seg, sides=4)
        m.torus(R * 0.55, R * 0.06, cap, at=(s * h * 0.84, 0, 0), r=Z90, seg=seg, sides=4)
        m.ball(R * 0.22, cap, (s * h * 0.84, 0, 0), s=(0.55, 1, 1), seg=8 if lite else 10)
        for k in range(0 if lite else 5):
            a = k / 5 * 2 * PI + (0.3 if s > 0 else 0)
            m.ball(R * 0.09, 'greyDark', (s * h * 0.87, math.sin(a) * R * 0.38, math.cos(a) * R * 0.38), s=(0.5, 1, 1), seg=6)
    return m


def arc_pts(x, zc, yc, R, a0=0.0, a1=PI, n=14):
    """Arc over a wheel in the yz plane."""
    return [(x, yc + math.sin(lerp(a0, a1, k / n)) * R, zc + math.cos(lerp(a0, a1, k / n)) * R) for k in range(n + 1)]


def bx(m, w, h, d, c, at=(0, 0, 0), r=(0, 0, 0), bevel=None):
    """A small box: one bevel segment, or none."""
    return m.box(w, h, d, c, at, r, bevel=bevel, seg=1)


LETTERS = {  # strokes in a 1 x 1.5 cell
    'P': [(0, 0, 0, 1.5), (0, 1.5, 1, 1.5), (1, 1.5, 1, 0.75), (1, 0.75, 0, 0.75)], 'O': [(0, 0, 0, 1.5), (0, 1.5, 1, 1.5), (1, 1.5, 1, 0), (1, 0, 0, 0)],
    'L': [(0, 1.5, 0, 0), (0, 0, 0.9, 0)], 'I': [(0, 0, 0, 1.5)], 'C': [(1, 1.5, 0, 1.5), (0, 1.5, 0, 0), (0, 0, 1, 0)],
    'A': [(0, 0, 0.28, 1.5), (0.28, 1.5, 0.72, 1.5), (0.72, 1.5, 1, 0), (0.15, 0.55, 0.85, 0.55)], 'T': [(0, 1.5, 1, 1.5), (0.5, 1.5, 0.5, 0)],
    'X': [(0, 0, 1, 1.5), (0, 1.5, 1, 0)], '7': [(0, 1.5, 1, 1.5), (1, 1.5, 0.3, 0)], '5': [(1, 1.5, 0, 1.5), (0, 1.5, 0, 0.8), (0, 0.8, 1, 0.8), (1, 0.8, 1, 0), (1, 0, 0, 0)],
    'H': [(0, 0, 0, 1.5), (1, 0, 1, 1.5), (0, 0.75, 1, 0.75)], 'U': [(0, 1.5, 0, 0), (0, 0, 1, 0), (1, 0, 1, 1.5)],
    'R': [(0, 0, 0, 1.5), (0, 1.5, 1, 1.5), (1, 1.5, 1, 0.75), (1, 0.75, 0, 0.75), (0.35, 0.75, 1, 0)],
    'S': [(1, 1.5, 0, 1.5), (0, 1.5, 0, 0.75), (0, 0.75, 1, 0.75), (1, 0.75, 1, 0), (1, 0, 0, 0)],
    '2': [(0, 1.5, 1, 1.5), (1, 1.5, 1, 0.8), (1, 0.8, 0, 0.8), (0, 0.8, 0, 0), (0, 0, 1, 0)]}


def letters(txt, hh, color, depth=0.016, weight=0.2):
    """Cheap block lettering centred on the origin, facing +z. hh = letter height."""
    g = M(); u = hh / 1.5; t = hh * weight; x = 0.0; gap = t * 1.9
    spans = [0.0 if c == 'I' else u for c in txt]
    total = sum(spans) + gap * (len(txt) - 1)
    for c, wd in zip(txt, spans):
        for x0, y0, x1, y1 in LETTERS[c]:
            ax, ay, bx_, by = x + x0 * u, y0 * u - hh / 2, x + x1 * u, y1 * u - hh / 2
            g.box(math.hypot(bx_ - ax, by - ay) + t, t, depth, color, ((ax + bx_) / 2 - total / 2, (ay + by) / 2, 0), (0, 0, math.atan2(by - ay, bx_ - ax)), bevel=0)
        x += wd + gap
    return g


def arches(m, h, color, t=0.05, dx=0.0, flat=1.0, R=None):
    R = (R or h.R) + 0.012
    for za in h.arches:
        for s in (-1, 1):
            pts = arc_pts(0, za, h.wy, R, 0.0, PI, 10)
            pts = [(s * (h.sx(min(max(z, h.zr + 0.05), h.zf - 0.05), min(y + 0.03, h.topf(z) - 0.1)) + dx - t * 0.3), y, z) for _, y, z in pts]
            m.tube(pts, t, color, sides=6, curve=False, up=(1, 0, 0), flat=flat, smooth=75)


def headlight(m, x, y, z, r=0.11, rim='metal'):
    m.cyl(r * 1.22, r * 1.28, 0.08, rim, (x, y, z - 0.01), X90, seg=12, bevel=0.025)
    m.ball(r, 'lemon', (x, y, z + 0.025), s=(1, 1, 0.5), seg=10 if r < 0.2 else None)
    m.ball(r * 0.3, 'white', (x - r * 0.35, y + r * 0.38, z + 0.025 + r * 0.43), s=(1, 1, 0.45), seg=8)


def tail(m, h, x, y, w=0.14, hh=0.2):
    for s in (-1, 1):
        z = h.front(x + w / 2, -1)
        bx(m, w + 0.035, hh + 0.035, 0.07, 'metal', (s * x, y, z + 0.012), bevel=0.03)
        bx(m, w, hh * 0.62, 0.05, 'redDark', (s * x, y + hh * 0.19, z - 0.018), bevel=0.022)
        bx(m, w, hh * 0.34, 0.05, 'orange', (s * x, y - hh * 0.31, z - 0.018), bevel=0.018)


def plate(m, y, z, ry=0):
    g = M()
    bx(g, 0.4, 0.12, 0.03, 'white', bevel=0.012)
    bx(g, 0.045, 0.1, 0.012, 'blue', (-0.165, 0, 0.016), bevel=0)
    for i, w in enumerate((0.03, 0.022, 0.03, 0.026, 0.02, 0.03)):
        bx(g, w, 0.055, 0.012, 'black', (-0.1 + i * 0.047 + (0.02 if i > 2 else 0), 0, 0.016), bevel=0)
    m.put(g, at=(0, y, z), ry=ry)


def bumper(m, h, y, end=1, color='metal', rad=0.065, wrap=0.3, out=0.035):
    W = h.Wf(h.zf if end > 0 else h.zr); pts = []
    zend = h.zf if end > 0 else h.zr
    for k in (-1, -0.9, -0.72, -0.4, 0, 0.4, 0.72, 0.9, 1):
        x = k * (W - 0.02)
        pts.append((x, y, h.front(x, end) + end * out * (1 - 0.3 * abs(k))))
    z0 = zend - end * wrap
    pts = [(-W - 0.01, y, z0)] + pts + [(W + 0.01, y, z0)]
    m.tube(pts, rad, color, sides=8, steps=2, smooth=75)


def seam(m, h, path, color='black', t=0.008, both=True):
    """A thin line along the side of a body: path = [(z, y), ...]."""
    fine = []
    for (z0, y0), (z1, y1) in zip(path[:-1], path[1:]):
        n = max(1, int(math.hypot(z1 - z0, y1 - y0) / 0.17))
        fine += [(lerp(z0, z1, k / n), lerp(y0, y1, k / n)) for k in range(n)]
    fine.append(path[-1])
    for s in ((-1, 1) if both else (1,)):
        m.tube([(s * (h.sx(z, y) + 0.002), y, z) for z, y in fine], t, color, sides=3, curve=False, caps=False, smooth=30)


def handle(m, h, z, y, color='metal'):
    for s in (-1, 1):
        x = h.sx(z, y)
        m.tube([(s * (x - 0.01), y, z - 0.085), (s * (x + 0.035), y, z - 0.048), (s * (x + 0.035), y, z + 0.048), (s * (x - 0.01), y, z + 0.085)], 0.023, color, sides=6, curve=False, smooth=75)


def mirror(m, x, y, z, paint=RED, stalk='black'):
    for s in (-1, 1):
        m.tube([(s * (x - 0.07), y - 0.07, z + 0.03), (s * (x + 0.1), y, z)], 0.028, stalk, sides=6, curve=False)
        bx(m, 0.11, 0.17, 0.13, paint, (s * (x + 0.14), y + 0.04, z), (0, s * 0.18, 0), bevel=0.048)
        bx(m, 0.08, 0.12, 0.02, 'glass', (s * (x + 0.125), y + 0.04, z - 0.064), (0, s * 0.18, 0), bevel=0.008)


def wipers(m, cab, y):
    for u0, u1 in ((-0.95, -0.15), (0.05, 0.85)):
        pts = []
        for k in range(3):
            u = lerp(u0, u1, k / 2); yy = y + 0.11 * k / 2
            pts.append(cab.surf(u, yy) + cab.normal(u, yy) * 0.03)
        m.tube(pts, 0.012, 'black', sides=3, curve=False, caps=False)


def car_meta(m, x, y, zf, zr, wr):
    m.meta = dict(wheels=[[x, y, zf], [-x, y, zf], [x, y, zr], [-x, y, zr]], wr=wr)
    return m


AX = 1.02      # axle distance from the middle of a car
TX = 0.72      # wheel centre sideways


def dress(m, h, paint=RED, lights_y=0.66, lx=0.47, grille=True, bump='metal', plate_y=0.44, tail_y=0.7, tail_x=0.55, exhaust=True):
    """Everything a car's nose and tail need."""
    for s in (-1, 1):
        headlight(m, s * lx, lights_y, h.front(abs(lx) + 0.08) - 0.0, r=0.105)
        z = h.front(0.66)
        m.ball(0.045, 'orange', (s * 0.665, lights_y - 0.02, z - 0.005), s=(0.9, 1.2, 0.7), seg=8)
    if grille:
        z = h.zf
        bx(m, 0.46, 0.2, 0.06, 'metal', (0, lights_y - 0.04, z - 0.008), bevel=0.028)
        bx(m, 0.41, 0.155, 0.04, 'black', (0, lights_y - 0.04, z + 0.014), bevel=0.018)
        for k in range(3):
            bx(m, 0.38, 0.018, 0.025, 'metal', (0, lights_y - 0.09 + k * 0.048, z + 0.033), bevel=0)
    bumper(m, h, 0.4, 1, bump); bumper(m, h, 0.4, -1, bump)
    plate(m, plate_y, h.zf + 0.085)
    plate(m, plate_y + 0.04, h.zr - 0.08, ry=PI)
    tail(m, h, tail_x, tail_y)
    if exhaust:
        m.cyl(0.055, 0.055, 0.22, 'metalDark', (0.42, 0.29, h.zr + 0.05), X90, seg=8)
        m.cyl(0.032, 0.032, 0.02, 'black', (0.42, 0.29, h.zr - 0.062), X90, seg=8, bevel=0)


def side_windows(m, cab, spans, v0, v1, frame='white', **k):
    for (a, b) in spans:
        cab.window(m, a, b, v0, v1, frame=frame, **k)
        cab.window(m, -b, -a, v0, v1, frame=frame, **k)


# ------------------------------------------------------------------ cars

@reg
def car_hatch():
    m = M()
    h = Hull(-1.57, 1.57, 0.775, [(-1.57, 0.97), (-1.15, 0.99), (0.53, 0.96), (0.96, 0.88), (1.57, 0.78)], arches=(-AX, AX))
    h.add(m, RED)
    cab = Cab(0.88, 1.47, w=(0.735, 0.635), zf=(0.68, 0.19), zr=(-1.51, -1.28), c=0.24, rr=0.15).add(m, RED)
    cab.window(m, -1.55, 1.55, 1.02, 1.36, r=0.1)
    side_windows(m, cab, [(2.03, 2.46), (2.56, 2.97)], 1.02, 1.345)
    cab.window(m, 3.75, 6.25, 1.03, 1.34, r=0.1)
    wipers(m, cab, 1.04)
    arches(m, h, RED, 0.055); dress(m, h, tail_y=0.74)
    seam(m, h, [(0.6, 0.93), (0.64, 0.7), (0.55, 0.36), (-0.55, 0.36), (-0.62, 0.72), (-0.6, 0.93)])
    seam(m, h, [(0.0, 0.94), (-0.02, 0.37)])
    handle(m, h, 0.14, 0.78); handle(m, h, -0.45, 0.78)
    mirror(m, 0.76, 1.02, 0.55)
    m.cyl(0.07, 0.07, 0.03, 'metal', (-(h.sx(-1.35, 0.82)), 0.82, -1.35), Z90, seg=14)   # fuel cap
    m.tube([(-0.35, 1.45, -1.05), (-0.35, 1.68, -1.26)], 0.012, 'black', curve=False, sides=4)
    m.ball(0.03, 'black', (-0.35, 1.68, -1.26), seg=8)
    return car_meta(m, TX, 0.31, AX, -AX, 0.31)


@reg
def car_sedan():
    m = M()
    h = Hull(-1.62, 1.6, 0.775, [(-1.62, 0.9), (-1.3, 0.95), (-0.86, 0.96), (0.53, 0.95), (0.96, 0.87), (1.6, 0.76)], arches=(-AX, AX), er=0.22)
    h.add(m, RED)
    cab = Cab(0.88, 1.44, w=(0.735, 0.62), zf=(0.66, 0.14), zr=(-1.06, -0.65), c=0.24, rr=0.14).add(m, RED)
    cab.window(m, -1.55, 1.55, 1.0, 1.335, r=0.1)
    side_windows(m, cab, [(2.02, 2.47), (2.57, 2.97)], 1.0, 1.32)
    cab.window(m, 3.6, 6.4, 1.01, 1.31, r=0.09)
    wipers(m, cab, 1.02)
    arches(m, h, RED, 0.055); dress(m, h, tail_y=0.68, grille=True)
    seam(m, h, [(0.6, 0.93), (0.64, 0.7), (0.55, 0.36), (-0.55, 0.36), (-0.66, 0.6), (-0.72, 0.93)])
    seam(m, h, [(-0.08, 0.94), (-0.1, 0.37)])
    handle(m, h, 0.08, 0.77); handle(m, h, -0.52, 0.77)
    mirror(m, 0.76, 1.0, 0.54)
    # chrome strip along the sides
    seam(m, h, [(0.66, 0.6), (-0.66, 0.6)], 'metal', 0.022)
    return car_meta(m, TX, 0.31, AX, -AX, 0.31)


@reg
def car_van():
    m = M()
    h = Hull(-1.62, 1.57, 0.8, [(-1.62, 1.0), (0.85, 1.0), (1.13, 0.94), (1.57, 0.82)], arches=(-AX, AX), er=0.16, ef=0.24)
    h.add(m, RED)
    cab = Cab(0.9, 1.81, w=(0.775, 0.71), zf=(1.13, 0.68), zr=(-1.58, -1.54), c=0.2, rr=0.2, bows=0.012, bowr=0.015).add(m, RED)
    cab.window(m, -1.55, 1.55, 1.12, 1.55, r=0.12)
    wipers(m, cab, 1.14)
    for sg in (1, -1):
        cab.window(m, *sorted((sg * 2.02, sg * 2.32)), 1.11, 1.52, r=0.09)
    cab.window(m, 4.35, 4.93, 1.16, 1.47, r=0.07); cab.window(m, 5.07, 5.65, 1.16, 1.47, r=0.07)
    arches(m, h, RED, 0.06); dress(m, h, lights_y=0.68, tail_y=0.72, tail_x=0.58)
    seam(m, h, [(0.92, 0.93), (0.94, 0.7), (0.6, 0.38), (0.32, 0.36), (0.32, 0.98)])
    handle(m, h, 0.45, 0.82)
    mirror(m, 0.8, 1.13, 0.92)
    for s in (-1, 1):
        # sliding door groove and a painted sign: a parcel tied with ribbon
        bx(m, 0.03, 0.035, 1.45, 'black', (s * 0.775, 1.05, -0.68), bevel=0.008)
        bx(m, 0.035, 0.56, 1.14, 'white', (s * 0.772, 1.4, -0.62), bevel=0.016)
        bx(m, 0.03, 0.33, 0.4, 'woodPale', (s * 0.79, 1.37, -0.62), bevel=0.012)
        bx(m, 0.02, 0.335, 0.065, 'teal', (s * 0.806, 1.37, -0.62), bevel=0)
        bx(m, 0.02, 0.055, 0.405, 'teal', (s * 0.807, 1.42, -0.62), bevel=0)
        for k in (-1, 1):
            m.torus(0.052, 0.019, 'teal', at=(s * 0.81, 1.57, -0.62 + k * 0.058), r=(k * 0.5, 0, PI / 2), seg=10, sides=4)
        for dz, dy in ((-0.38, 0.11), (-0.44, -0.02), (-0.36, -0.12)):
            bx(m, 0.02, 0.035, 0.15, 'metalDark', (s * 0.79, 1.37 + dy, -0.62 + dz), bevel=0)
    # roof rack with a christmas tree tied on top
    for s in (-1, 1):
        m.tube([(s * 0.52, 1.83, -1.3), (s * 0.52, 1.9, -1.25), (s * 0.52, 1.9, 0.3), (s * 0.52, 1.83, 0.35)], 0.026, 'metalDark', sides=6, curve=False)
    for z in (-1.05, -0.43, 0.19):
        m.tube([(-0.52, 1.9, z), (0.52, 1.9, z)], 0.022, 'metalDark', curve=False, sides=6, caps=False)
    m.cyl(0.05, 0.065, 0.26, 'woodDark', (0.02, 2.02, 0.36), X90, seg=8)
    for i, (z, r, l) in enumerate(((0.05, 0.23, 0.48), (-0.26, 0.19, 0.44), (-0.54, 0.145, 0.38), (-0.78, 0.1, 0.32))):
        m.cyl(0.02, r, l, ('greenDeep', 'greenDark')[i % 2], (0.02, 2.05, z), (-PI / 2, 0, 0), seg=10, bevel=0.015, smooth=30)
    m.torus(0.19, 0.02, 'woodPale', at=(0.02, 2.05, -0.26), r=X90, seg=14, sides=4)
    return car_meta(m, TX, 0.31, AX, -AX, 0.31)


@reg
def car_pickup():
    m = M()
    bed = (-1.5, -0.44, 0.74, 0.11)
    h = Hull(-1.63, 1.59, 0.79, [(-1.63, 1.04), (-0.37, 1.04), (-0.33, 0.98), (0.58, 0.97), (1.0, 0.92), (1.59, 0.83)], arches=(-AX, AX), er=0.12, rt=0.07, open_=(bed,), crown=0.02)
    h.add(m, RED, inner='greyDark')
    cab = Cab(0.9, 1.6, w=(0.745, 0.66), zf=(0.72, 0.3), zr=(-0.36, -0.31), c=0.2, rr=0.15).add(m, RED)
    cab.window(m, -1.55, 1.55, 1.08, 1.47, r=0.1)
    side_windows(m, cab, [(2.06, 2.9)], 1.08, 1.45)
    cab.window(m, 4.1, 5.9, 1.14, 1.43, r=0.07)
    wipers(m, cab, 1.1)
    # ribbed bed floor and a chrome rail round the tub
    for k in range(-2, 3):
        bx(m, 0.07, 0.025, 1.0, 'grey', (k * 0.22, 0.742, -0.97), bevel=0.008)
    for s in (-1, 1):
        m.tube([(s * 0.73, 1.045, -1.48), (s * 0.73, 1.045, -0.44)], 0.033, 'metal', curve=False, sides=6)
    m.tube([(-0.7, 1.045, -1.56), (0.7, 1.045, -1.56)], 0.033, 'metal', curve=False, sides=6)
    arches(m, h, 'black', 0.065); dress(m, h, lights_y=0.69, tail_y=0.75, tail_x=0.6, plate_y=0.45)
    seam(m, h, [(0.6, 0.95), (0.62, 0.7), (0.52, 0.36), (-0.3, 0.36), (-0.34, 0.5), (-0.34, 0.96)])
    handle(m, h, -0.14, 0.8)
    seam(m, h, [(-0.44, 0.98), (-0.44, 0.74)], 'black', 0.007)
    for s in (-1, 1):
        bx(m, 0.17, 0.05, 0.84, 'black', (s * 0.77, 0.31, 0.1), bevel=0.02)
    m.tube([(-0.32, 0.98, -1.655), (0.32, 0.98, -1.655)], 0.018, 'metal', curve=False, sides=6)
    mirror(m, 0.77, 1.12, 0.55)
    return car_meta(m, TX, 0.31, AX, -AX, 0.31)


@reg
def car_round():
    m = M()
    h = Hull(-1.54, 1.52, lambda z: float(np.interp(z, [-1.54, -0.95, -0.3, 0.6, 1.08, 1.52], [0.52, 0.64, 0.65, 0.58, 0.47, 0.38])),
             [(-1.54, 0.72), (-1.24, 0.93), (-0.76, 1.02), (0.53, 1.0), (1.05, 0.93), (1.52, 0.74)], base=0.29, rt=0.3, rb=0.14, er=0.4, ef=0.36, ev=0.45, bulge=0.03, crown=0.05)
    h.add(m, RED)
    cab = Cab(0.86, 1.56, w=(0.675, 0.52), zf=(0.6, 0.2), zr=(-1.18, -0.7), c=0.34, rr=0.3, bowf=0.06, bows=0.035, bowr=0.05).add(m, RED)
    cab.window(m, -1.45, -0.06, 1.07, 1.36, r=0.1); cab.window(m, 0.06, 1.45, 1.07, 1.36, r=0.1)
    side_windows(m, cab, [(2.0, 2.46), (2.56, 2.96)], 1.07, 1.36, r=0.13)
    cab.window(m, 4.2, 5.8, 1.1, 1.34, r=0.12)
    wipers(m, cab, 1.09)
    for s in (-1, 1):
        for z, a0, a1 in ((AX, 0.1, PI + 0.05), (-AX, -0.05, PI - 0.1)):
            pts = arc_pts(s * 0.665, z, 0.31, 0.43, a0, a1, 12)
            rads = [0.06 + 0.035 * math.sin(PI * k / 12) for k in range(13)]
            m.tube(pts, rads, RED, sides=10, curve=False, up=(1, 0, 0), flat=1.9, smooth=75)
        bx(m, 0.24, 0.07, 1.22, RED, (s * 0.66, 0.31, 0), bevel=0.03)
        bx(m, 0.2, 0.03, 1.12, 'black', (s * 0.67, 0.355, 0), bevel=0.012)
        # headlamps standing on the front wings
        m.ball(0.15, RED, (s * 0.6, 0.83, 1.23), s=(1, 1, 1.15), seg=12)
        headlight(m, s * 0.6, 0.83, 1.39, r=0.105)
        m.ball(0.05, 'orange', (s * 0.66, 0.79, -1.31), s=(1, 1.2, 0.9), seg=8)
        m.ball(0.035, 'redDark', (s * 0.66, 0.7, -1.365), s=(1, 1.2, 0.9), seg=8)
    # smiling chrome nose
    m.tube([(0, 0.93, 1.24), (0, 0.84, 1.45), (0, 0.72, 1.525)], 0.022, 'metal', sides=6, steps=3)
    for k in range(5):
        y = 0.5 + k * 0.048
        w = 0.14 + 0.02 * k
        m.tube([(-w, y, h.front(w) + 0.0), (0, y, h.front(0) + 0.022), (w, y, h.front(w))], 0.013, 'metal', sides=4, steps=3)
    bumper(m, h, 0.38, 1, 'metal', 0.05, wrap=0.12, out=0.09); bumper(m, h, 0.38, -1, 'metal', 0.05, wrap=0.12, out=0.09)
    plate(m, 0.4, 1.67); plate(m, 0.55, -1.565, ry=PI)
    seam(m, h, [(0.52, 0.95), (0.55, 0.6), (0.45, 0.42), (-0.5, 0.42), (-0.6, 0.6), (-0.58, 0.95)])
    seam(m, h, [(-0.02, 0.97), (-0.04, 0.43)])
    handle(m, h, 0.13, 0.82); handle(m, h, -0.45, 0.82)
    seam(m, h, [(0.62, 0.9), (-0.66, 0.9)], 'metal', 0.016)
    mirror(m, 0.67, 1.06, 0.5)
    m.cyl(0.03, 0.03, 0.2, 'metalDark', (0.3, 0.33, -1.48), X90, seg=8)
    return car_meta(m, TX, 0.31, AX, -AX, 0.31)


def steering_wheel(m, at, r=0.17, tilt=-0.45, color='black', t=0.028):
    g = M()
    g.torus(r, t, color, r=X90, seg=16, sides=5)
    for a in (PI / 2, PI * 7 / 6, -PI / 6):
        g.tube([(0, 0, 0), (math.cos(a) * r, math.sin(a) * r, 0)], t * 0.6, color, curve=False, sides=4, caps=False)
    g.ball(t * 1.9, 'metal', s=(1, 1, 0.7), seg=8)
    g.tube([(0, 0, 0), (0, 0, r * 1.3)], t * 0.8, 'metalDark', curve=False, sides=6, caps=False)
    m.put(g, at=at, r=(tilt, 0, 0))


@reg
def car_jeep():
    m = M()
    tub = (-1.39, 0.3, 0.6, 0.1)
    h = Hull(-1.53, 1.53, 0.76, [(-1.53, 1.08), (-0.52, 1.08), (-0.4, 0.92), (0.1, 0.92), (0.24, 1.08), (0.68, 1.05), (1.53, 0.93)], arches=(-AX, AX), base=0.33, R=0.42,
             er=0.08, ef=0.1, rt=0.06, rb=0.05, open_=(tub,), bulge=0.008, crown=0.015)
    h.add(m, RED, inner='greyDark')
    # windscreen
    tilt = -0.14
    fr = [(-0.66, 1.08, 0.46), (-0.63, 1.62, 0.38), (0.63, 1.62, 0.38), (0.66, 1.08, 0.46)]
    m.tube(fr, 0.045, 'black', curve=False, sides=10)
    m.tube([(-0.65, 1.11, 0.456), (0.65, 1.11, 0.456)], 0.04, RED, curve=False, sides=10)
    m.box(1.22, 0.44, 0.025, 'glass', (0, 1.36, 0.418), (tilt, 0, 0), bevel=0.008)
    for x, w in ((-0.4, 0.1), (-0.25, 0.035)):
        m.box(w, 0.34, 0.01, 'sky', (x, 1.36, 0.434), (tilt, 0, -0.5), bevel=0.003)
    m.tube([(0.03, 1.62, 0.38), (0.03, 1.12, 0.46)], 0.018, 'black', curve=False)
    # roll bar
    m.tube([(-0.65, 1.0, -0.78), (-0.65, 1.55, -0.8), (-0.5, 1.64, -0.8), (0.5, 1.64, -0.8), (0.65, 1.55, -0.8), (0.65, 1.0, -0.78)], 0.052, 'black', curve=False, sides=10)
    for s in (-1, 1):
        m.tube([(s * 0.6, 1.57, -0.8), (s * 0.66, 1.05, -1.34)], 0.035, 'black', curve=False, sides=6)
        # seats
        bx(m, 0.48, 0.14, 0.46, 'woodPale', (s * 0.33, 0.67, -0.22), bevel=0.06)
        bx(m, 0.48, 0.55, 0.14, 'woodPale', (s * 0.33, 0.99, -0.52), (-0.16, 0, 0), bevel=0.065)
        bx(m, 0.3, 0.035, 0.012, 'wood', (s * 0.33, 1.05, -0.455), (-0.16, 0, 0), bevel=0)
        bx(m, 0.3, 0.035, 0.012, 'wood', (s * 0.33, 0.95, -0.438), (-0.16, 0, 0), bevel=0)
    bx(m, 1.1, 0.13, 0.34, 'woodPale', (0, 0.67, -1.07), bevel=0.055)
    bx(m, 1.1, 0.4, 0.12, 'woodPale', (0, 0.9, -1.29), (-0.12, 0, 0), bevel=0.055)
    m.box(1.3, 0.14, 0.16, 'dark', (0, 0.99, 0.24), bevel=0.05)
    for x in (0.1, 0.45):
        m.cyl(0.05, 0.05, 0.03, 'white', (x, 1.0, 0.155), X90, seg=12)
    steering_wheel(m, (0.33, 1.04, 0.05), 0.17, -0.5)
    # flat black wings
    for s in (-1, 1):
        for za in (AX, -AX):
            pts = [(s * 0.75, y, z) for y, z in ((0.42, za - 0.54), (0.7, za - 0.33), (0.79, za - 0.14), (0.79, za + 0.14), (0.7, za + 0.33), (0.45, za + 0.5))]
            m.tube(pts, 0.048, 'black', sides=8, curve=False, up=(1, 0, 0), flat=2.1, smooth=75)
        bx(m, 0.16, 0.07, 0.9, 'black', (s * 0.75, 0.34, 0), bevel=0.028)
    # flat face with round lamps and slots
    for s in (-1, 1):
        headlight(m, s * 0.5, 0.75, h.zf + 0.0, r=0.11)
        m.ball(0.04, 'orange', (s * 0.66, 0.6, h.zf - 0.01), s=(1, 1, 0.7), seg=10)
    m.box(0.56, 0.36, 0.05, RED, (0, 0.71, h.zf - 0.012), bevel=0.022)
    for k in range(-2, 3):
        bx(m, 0.052, 0.27, 0.035, 'black', (k * 0.095, 0.71, h.zf + 0.012), bevel=0.016)
    for end, z in ((1, h.zf + 0.05), (-1, h.zr - 0.05)):
        m.box(1.62, 0.16, 0.14, 'black', (0, 0.42, z), bevel=0.055)
    plate(m, 0.42, h.zf + 0.138); plate(m, 0.6, h.zr - 0.04, ry=PI)
    tail(m, h, 0.56, 0.82, 0.13, 0.19)
    # spare wheel
    m.put(wheel(0.29, 0.18, hub='metal'), at=(0.0, 0.9, h.zr - 0.12), ry=PI / 2)
    # hood: centre crease, latches and a star
    m.tube([(0, 1.078, 0.66), (0, 0.95, 1.46)], 0.016, RED, curve=False, sides=5)
    for s in (-1, 1):
        bx(m, 0.06, 0.05, 0.14, 'black', (s * 0.66, 1.01, 0.96), (0.14, 0, 0), bevel=0.02)
        m.star(0.14, 0.02, 'white', at=(s * (h.sx(0.6, 0.78) + 0.008), 0.78, 0.6), r=(0, s * PI / 2, 0), bevel=0.004)
    seam(m, h, [(0.14, 0.9), (0.14, 0.42), (-0.42, 0.42), (-0.46, 0.9)])
    handle(m, h, -0.3, 0.78, 'black')
    mirror(m, 0.74, 1.2, 0.42)
    m.tube([(-0.64, 1.08, -1.42), (-0.64, 2.0, -1.47)], 0.011, 'black', curve=False, sides=4)
    m.prism([(0, 0), (0.24, -0.07), (0, -0.15)], 0.012, 'orange', at=(-0.64, 2.0, -1.47), r=(0, PI / 2, 0))
    return car_meta(m, 0.73, 0.31, AX, -AX, 0.31)


def saloon_body(m, paint, colf=None, zr=(-1.06, -0.65)):
    h = Hull(-1.62, 1.6, 0.775, [(-1.62, 0.9), (-1.3, 0.95), (-0.86, 0.96), (0.53, 0.95), (0.96, 0.87), (1.6, 0.76)], arches=(-AX, AX), er=0.22)
    h.add(m, paint, colf=colf)
    cab = Cab(0.88, 1.44, w=(0.735, 0.62), zf=(0.66, 0.14), zr=zr, c=0.24, rr=0.14).add(m, paint)
    fr = 'black'
    cab.window(m, -1.55, 1.55, 1.0, 1.335, r=0.1, frame=fr)
    side_windows(m, cab, [(2.02, 2.47), (2.57, 2.97)], 1.0, 1.32, frame=fr)
    cab.window(m, 3.6, 6.4, 1.01, 1.31, r=0.09, frame=fr)
    wipers(m, cab, 1.02)
    return h, cab


@reg
def car_police():
    m = M()

    def two_tone(p, tag):
        if tag == 'side' and -0.66 < p[2] < 0.62 and p[1] < 0.9: return 'blue'
    h, cab = saloon_body(m, 'white', colf=two_tone)
    arches(m, h, 'blue', 0.052); dress(m, h, paint='white', tail_y=0.68, bump='blueDark')
    seam(m, h, [(0.62, 0.93), (0.64, 0.7), (0.62, 0.36), (-0.66, 0.36), (-0.68, 0.6), (-0.72, 0.93)], 'black')
    seam(m, h, [(-0.02, 0.94), (-0.03, 0.37)])
    seam(m, h, [(1.42, 0.64), (0.62, 0.66)], 'blue', 0.032); seam(m, h, [(-0.68, 0.66), (-1.44, 0.66)], 'blue', 0.032)
    seam(m, h, [(0.62, 0.88), (-0.68, 0.88)], 'lemon', 0.022)
    handle(m, h, 0.14, 0.79); handle(m, h, -0.54, 0.79)
    mirror(m, 0.76, 1.0, 0.54, paint='blue')
    for s in (-1, 1):
        x = h.sx(-0.03, 0.6) + 0.01
        m.put(letters('POLICIA', 0.19, 'white'), at=(s * x, 0.6, -0.03), ry=s * PI / 2)
    # hood and boot stripes
    m.tube([(0, h.topf(z) + 0.03, z) for z in (0.66, 0.96, 1.22, 1.46)], 0.085, 'blue', sides=8, flat=0.2, steps=2)
    # light bar
    zc = -0.27
    m.box(1.02, 0.06, 0.27, 'black', (0, 1.49, zc), bevel=0.022)
    for s in (-1, 1):
        m.box(0.34, 0.13, 0.24, 'blue', (s * 0.3, 1.575, zc), bevel=0.06, seg=3)
        m.box(0.07, 0.07, 0.245, 'blueLight', (s * 0.26, 1.58, zc), bevel=0.02)
    m.box(0.24, 0.11, 0.22, 'white', (0, 1.565, zc), bevel=0.045)
    return car_meta(m, TX, 0.31, AX, -AX, 0.31)


@reg
def car_taxi():
    m = M()
    h, cab = saloon_body(m, 'white')
    arches(m, h, 'white', 0.055); dress(m, h, paint='white', tail_y=0.68)
    seam(m, h, [(0.6, 0.93), (0.64, 0.7), (0.55, 0.36), (-0.55, 0.36), (-0.66, 0.6), (-0.72, 0.93)])
    seam(m, h, [(-0.08, 0.94), (-0.1, 0.37)])
    handle(m, h, 0.1, 0.78); handle(m, h, -0.52, 0.78)
    mirror(m, 0.76, 1.0, 0.54, paint='white')
    for s in (-1, 1):
        for k, col in ((0, 'greenDark'), (1, 'green')):
            seam2 = [(0.36 - k * 0.14, 0.9), (0.18 - k * 0.14, 0.42)]
            pts = [(s * (h.sx(lerp(seam2[0][0], seam2[1][0], i / 6), lerp(seam2[0][1], seam2[1][1], i / 6)) + 0.004), lerp(seam2[0][1], seam2[1][1], i / 6), lerp(seam2[0][0], seam2[1][0], i / 6)) for i in range(7)]
            m.tube(pts, 0.04, col, sides=8, curve=False, up=(1, 0, 0), flat=0.25)
        m.cyl(0.085, 0.085, 0.02, 'greenDark', (s * (h.sx(-0.3, 0.6) + 0.004), 0.6, -0.34), Z90, seg=18)
        m.put(letters('7', 0.09, 'white', 0.008), at=(s * (h.sx(-0.3, 0.6) + 0.018), 0.6, -0.34), ry=s * PI / 2)
    # roof sign with a green lamp
    zc = -0.27
    m.box(0.62, 0.05, 0.24, 'black', (0, 1.488, zc), bevel=0.018)
    m.box(0.56, 0.18, 0.16, 'white', (0, 1.6, zc), bevel=0.05)
    for s in (-1, 1):
        m.put(letters('TAXI', 0.095, 'black', 0.012), at=(0, 1.6, zc + s * 0.083), ry=0 if s > 0 else PI)
        m.ball(0.032, 'lime', (s * 0.222, 1.6, zc + 0.078), s=(1, 1, 0.5), seg=8)
    m.cyl(0.095, 0.105, 0.04, 'black', (0, 1.7, zc), seg=14)
    m.dome(0.085, 'lime', (0, 1.715, zc), s=(1, 1.2, 1), seg=14)
    m.ball(0.022, 'white', (-0.035, 1.79, zc + 0.045), seg=8)
    return car_meta(m, TX, 0.31, AX, -AX, 0.31)


@reg
def wheel_car():
    return wheel(0.31, 0.22)


@reg
def wheel_small():
    return wheel(0.17, 0.12, hub='cream', cap='metal', wall=None)


def pedalcar(paint, trim, num):
    m = M()
    W = lambda z: float(np.interp(z, [-0.74, -0.45, -0.1, 0.3, 0.55, 0.76], [0.25, 0.31, 0.32, 0.27, 0.2, 0.13]))
    h = Hull(-0.74, 0.76, W, [(-0.74, 0.44), (-0.55, 0.47), (-0.4, 0.45), (0.22, 0.44), (0.4, 0.43), (0.76, 0.31)], base=0.14, rt=0.11, rb=0.07, er=0.17, ef=0.13, ev=0.55,
             open_=((-0.37, 0.19, 0.2, 0.065),), bulge=0.015, crown=0.025)
    h.add(m, paint, inner='dark')
    # seat: cushion top at y 0.28, backrest behind
    m.box(0.36, 0.08, 0.3, 'woodPale', (0, 0.24, -0.19), bevel=0.035)
    m.box(0.36, 0.26, 0.08, 'woodPale', (0, 0.39, -0.355), (-0.18, 0, 0), bevel=0.037)
    # coaming round the cockpit
    rim = []
    for z in (-0.36, -0.22, -0.08, 0.06, 0.18):
        rim.append((W(z) - 0.035, h.topf(z) - 0.005, z))
    loop = rim + [(0.1, h.topf(0.19) + 0.025, 0.205), (-0.1, h.topf(0.19) + 0.025, 0.205)] + [(-x, y, z) for x, y, z in rim[::-1]] + [(-0.11, 0.47, -0.385), (0.11, 0.47, -0.385)]
    m.tube(loop, 0.026, 'black', closed=True, steps=3, sides=8)
    # headrest fairing
    m.loft([(0.42, 0.13, 0.16, 0, -0.52), (0.52, 0.11, 0.13, 0, -0.535), (0.585, 0.07, 0.085, 0, -0.54), (0.6, 0.02, 0.03, 0, -0.545)], paint, seg=16)
    # little windscreen
    ws = [(-0.17, 0.455, 0.215), (-0.12, 0.54, 0.19), (0.12, 0.54, 0.19), (0.17, 0.455, 0.215)]
    m.prism([(-0.155, 0.0), (0.155, 0.0), (0.11, 0.08), (-0.11, 0.08)], 0.016, 'glass', at=(0, 0.458, 0.206), r=(-0.3, 0, 0), bevel=0.005)
    m.tube(ws, 0.014, 'metal', curve=False, sides=6)
    steering_wheel(m, (0, 0.44, 0.09), 0.1, -0.5, t=0.018)
    # stripes down the nose, number discs
    for x in (-0.055, 0.055):
        m.tube([(x, h.topf(z) + 0.022 - (0.012 if z > 0.6 else 0), z) for z in (0.24, 0.4, 0.55, 0.68)], 0.03, trim, sides=8, flat=0.3)
    for s in (-1, 1):
        x = h.sx(0.0, 0.3) + 0.008
        m.cyl(0.1, 0.1, 0.02, trim, (s * x, 0.3, -0.02), Z90, seg=18)
        m.put(letters(num, 0.11, 'black', 0.008), at=(s * (x + 0.014), 0.3, -0.02), ry=s * PI / 2)
        m.tube([(s * (W(0.5) + 0.02), 0.29, 0.4), (s * (h.sx(-0.55, 0.32) + 0.035), 0.29, -0.55)], 0.028, 'metal', sides=8, curve=False)
        # axles and cycle wings
        for z, zz in ((0.48, 0.48), (-0.48, -0.48)):
            m.tube([(s * 0.1, 0.17, z), (s * 0.41, 0.17, z)], 0.028, 'metalDark', curve=False, sides=8)
            m.tube(arc_pts(s * 0.405, zz, 0.17, 0.215, 0.55, PI - 0.55, 10), 0.022, paint, sides=8, curve=False, up=(1, 0, 0), flat=2.9)
            m.tube([(s * (W(z) - 0.05), 0.35, z), (s * 0.37, 0.385, z)], 0.024, paint, curve=False, sides=6)
    # front bar and nose lamp
    m.tube([(-0.3, 0.17, 0.66), (-0.14, 0.19, 0.75), (0.14, 0.19, 0.75), (0.3, 0.17, 0.66)], 0.028, 'metal', sides=8)
    headlight(m, 0, 0.245, 0.75, r=0.048)
    m.cyl(0.038, 0.038, 0.14, 'metalDark', (0.13, 0.22, -0.76), X90, seg=10)
    return car_meta(m, 0.41, 0.17, 0.48, -0.48, 0.17)


reg_as('pedalcar_red', pedalcar, 'red', 'white', '5')
reg_as('pedalcar_blue', pedalcar, 'blue', 'lemon', '2')

# ------------------------------------------------------------------ shared decorations

def shell(m, fn, nu, nv, th, color, edge=None, smooth=50):
    """A curved sheet with thickness. fn(u, v) -> point, u and v in 0..1; the thickness goes to the side of d/du x d/dv."""
    P = np.array([[fn(i / nu, j / nv) for i in range(nu + 1)] for j in range(nv + 1)], float)
    du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0); N = np.cross(du, dv); N /= np.maximum(np.linalg.norm(N, axis=2, keepdims=True), 1e-9)
    Q = P + N * th; n = nu + 1
    ix = lambda i, j: j * n + i
    f = [(ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1)) for j in range(nv) for i in range(nu)]
    m.raw(Q.reshape(-1, 3), f, color, smooth)
    m.raw(P.reshape(-1, 3), [q[::-1] for q in f], color, smooth)
    loop = [ix(i, 0) for i in range(nu)] + [ix(nu, j) for j in range(nv)] + [ix(i, nv) for i in range(nu, 0, -1)] + [ix(0, j) for j in range(nv, 0, -1)]
    a = P.reshape(-1, 3); b = Q.reshape(-1, 3); k = len(loop)
    v = [a[i] for i in loop] + [b[i] for i in loop]
    m.raw(v, [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)], edge or color, 30)
    return m


def awning(m, x0, x1, back, front, cols, n=8, th=0.035, sag=0.05, drop=0.19, puff=0.02):
    """Striped canopy from the line back=(y, z) out to front=(y, z), with a scalloped edge."""
    dx = (x1 - x0) / n
    for i in range(n):
        a = x0 + i * dx; c = cols[i % len(cols)]

        def fn(u, v, a=a):
            y = lerp(back[0], front[0], v) - sag * math.sin(PI * v) + puff * math.sin(PI * u)
            return (a + dx * u, y, lerp(back[1], front[1], v))
        # u x v must point upwards, so that the thickness goes up
        if front[1] > back[1]: shell(m, lambda u, v: fn(u, 1 - v), 2, 3, th, c, smooth=60)
        else: shell(m, fn, 2, 3, th, c, smooth=60)
        out = 1 if front[1] > back[1] else -1
        pts = [(0.002, 0.05), (dx - 0.002, 0.05)]
        for k in range(9):
            t = PI * k / 8
            pts.append((dx / 2 + math.cos(t) * (dx / 2 - 0.002), -drop * 0.42 - math.sin(t) * drop * 0.58))
        m.prism(pts, 0.03, c, at=(a, front[0] - 0.005, front[1] + out * 0.012))
    return m


def bulbs(m, a, b, sag=0.1, n=8, r=0.035, cols=('lemon', 'red', 'sea', 'pink', 'lime'), wire='greenDeep'):
    """A string of fairy lights hanging between two points."""
    a, b = V(*a), V(*b)
    at = lambda t: a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0)
    m.tube([at(k / 8) for k in range(9)], 0.008, wire, sides=3, curve=False, caps=False)
    for i in range(n):
        p = at((i + 0.5) / n)
        m.cyl(r * 0.42, r * 0.42, r * 0.6, wire, p - V(0, r * 0.35, 0), seg=6, bevel=0)
        bead(m, r * 1.05, cols[i % len(cols)], p - V(0, r * 1.25, 0), (0.85, 1.15, 0.85))


def garland(m, pts, rad=0.055, baubles=('red', 'gold', 'blueLight'), every=0.3, green=('greenDeep', 'greenDark'), seed=1):
    """A bushy christmas garland along a path, with baubles."""
    rnd = random.Random(seed)
    P = [V(*p) for p in pts]; L = [0.0]
    for a, b in zip(P[:-1], P[1:]): L.append(L[-1] + np.linalg.norm(b - a))

    def at(s):
        i = max(0, min(len(P) - 2, int(np.searchsorted(L, s, side='right')) - 1))
        t = (s - L[i]) / max(L[i + 1] - L[i], 1e-6); return P[i] + (P[i + 1] - P[i]) * t
    step = rad * 1.25; n = max(2, int(L[-1] / step))
    for k in range(n + 1):
        p = at(L[-1] * k / n)
        d = V(rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)) * rad * 0.25
        r = rad * rnd.uniform(0.85, 1.12)
        bead(m, r * 1.08, green[k % 2], p + d, (1.15, 0.95, 1.05), (rnd.uniform(-1, 1), rnd.uniform(0, 3), 0), smooth=30)
    if baubles:
        nb = max(1, int(L[-1] / every))
        for k in range(nb):
            p = at(L[-1] * (k + 0.5) / nb)
            bead(m, rad * 0.7, baubles[k % len(baubles)], p + V(0, -rad * 0.45, rad * 0.85))


def bow(m, at, s=1.0, c='red'):
    g = M()
    for k in (-1, 1):
        g.prism([(0, 0.012), (k * 0.1, 0.065), (k * 0.11, -0.04), (0, -0.015)][::1 if k > 0 else -1], 0.035, c)
        g.prism([(0.0, -0.01), (k * 0.075, -0.15), (k * 0.03, -0.14), (-k * 0.012, -0.015)][::1 if k < 0 else -1], 0.02, c, at=(0, 0, -0.008))
    g.ball(0.03, c, (0, 0, 0.012), seg=8)
    m.put(g, at=at, s=s)


def spoked(m, at, R=0.3, w=0.08, rim='black', spoke='cream', hub='gold', axis='z', n=8):
    """A big cart wheel; its face points along `axis`."""
    g = M()
    g.torus(R - w * 0.4, w * 0.45, rim, r=X90, seg=22, sides=6)
    g.torus(R - w * 0.95, w * 0.2, spoke, r=X90, seg=20, sides=4)
    for k in range(n):
        a = k / n * 2 * PI
        g.tube([(0, 0, 0), (math.cos(a) * (R - w), math.sin(a) * (R - w), 0)], w * 0.17, spoke, sides=5, curve=False, caps=False)
    g.cyl(R * 0.17, R * 0.17, w * 1.25, hub, r=X90, seg=12)
    g.ball(R * 0.085, 'metalDark', (0, 0, w * 0.65), s=(1, 1, 0.7), seg=8)
    m.put(g, at=at, ry=PI / 2 if axis == 'x' else 0)


# ------------------------------------------------------------------ the other vehicles

@reg
def moped():
    m = M(); body, trim = 'seaLight', 'cream'
    R = 0.25; zf, zr = 0.6, -0.55
    w = wheel(R, 0.13, hub='cream', wall='cream')
    m.put(w, at=(0, R, zf)); m.put(w, at=(0, R, zr))
    # front mudguard and fork
    m.tube(arc_pts(0, zf, R, R + 0.055, 0.45, PI - 0.25, 10), [0.035, 0.05, 0.06, 0.062, 0.064, 0.064, 0.062, 0.06, 0.055, 0.045, 0.035], body, sides=10, curve=False, up=(1, 0, 0), flat=1.9)
    for s in (-1, 1):
        m.tube([(s * 0.095, R, zf), (s * 0.085, 0.62, zf - 0.11)], 0.026, 'metal', curve=False, sides=8)
        m.ball(0.04, 'metal', (s * 0.1, R, zf), seg=8)
    m.tube([(0, 0.58, zf - 0.1), (0, 0.98, zf - 0.22)], 0.06, body, curve=False, sides=12)
    # curved leg shield
    def shield(u, v):
        y = lerp(0.29, 0.86, v); half = float(np.interp(v, [0, 0.25, 0.65, 1], [0.2, 0.25, 0.22, 0.09]))
        x = lerp(-half, half, u); k = (2 * u - 1) ** 2
        return (x, y, lerp(0.36, 0.4, v) + 0.07 * (1 - k) - 0.03 * v * v * 2)
    shell(m, shield, 10, 8, 0.035, body)
    edge = [shield(0, k / 8) for k in range(9)] + [shield(k / 6, 1) for k in range(1, 6)] + [shield(1, k / 8) for k in range(8, -1, -1)]
    m.tube([(x, y, z + 0.018) for x, y, z in edge], 0.02, trim, curve=False, sides=6)
    m.tube([(0, 0.52, 0.475), (0, 0.66, 0.487), (0, 0.8, 0.46)], 0.022, trim, sides=8)
    # floor
    m.box(0.36, 0.07, 0.6, body, (0, 0.27, 0.11), bevel=0.03)
    for x in (-0.09, 0, 0.09): bx(m, 0.035, 0.015, 0.42, 'metalDark', (x, 0.31, 0.12), bevel=0.005)
    # rounded rear body with side pods
    m.loft([(0.27, 0.12, 0.2, 0, -0.33), (0.36, 0.2, 0.34, 0, -0.42), (0.5, 0.225, 0.4, 0, -0.49), (0.62, 0.19, 0.37, 0, -0.5), (0.7, 0.13, 0.31, 0, -0.48), (0.73, 0.06, 0.22, 0, -0.45)],
           body, seg=20, power=2.3, steps=2)
    for s in (-1, 1):
        m.ball(0.19, body, (s * 0.11, 0.47, -0.55), s=(0.7, 0.82, 1.4), seg=16)
        for k in range(3):
            bx(m, 0.02, 0.018, 0.16, 'metalDark', (s * 0.245, 0.43 + k * 0.042, -0.57), bevel=0)
        m.tube([(s * 0.17, 0.62, -0.18), (s * 0.235, 0.57, -0.5), (s * 0.19, 0.55, -0.8)], 0.016, 'metal', sides=6)
    # seat
    m.loft([(0.72, 0.1, 0.27, 0, -0.38), (0.76, 0.15, 0.33, 0, -0.39), (0.81, 0.14, 0.32, 0, -0.39), (0.845, 0.08, 0.25, 0, -0.39)], 'woodDark', seg=18, power=2.6, steps=2)
    m.tube([(-0.12, 0.815, -0.34), (0, 0.85, -0.34), (0.12, 0.815, -0.34)], 0.012, 'woodPale', sides=5)
    # rear rack with a basket holding a little present
    m.tube([(-0.13, 0.7, -0.7), (-0.15, 0.75, -0.95), (0.15, 0.75, -0.95), (0.13, 0.7, -0.7)], 0.018, 'metal', sides=6, curve=False)
    m.loft([(0.76, 0.14, 0.12, 0, -0.87), (0.98, 0.18, 0.155, 0, -0.87)], 'woodPale', seg=16, power=3.2, curve=False, caps=True)
    for y, k in ((0.8, 0), (0.87, 0.012), (0.975, 0.036)):
        hw, hd = 0.146 + k, 0.127 + k
        m.tube([(math.copysign(abs(math.sin(a)) ** 0.62, math.sin(a)) * hw, y, -0.87 + math.copysign(abs(math.cos(a)) ** 0.62, math.cos(a)) * hd) for a in np.linspace(0, 2 * PI, 17)[:-1]], 0.015, 'wood', closed=True, curve=False, sides=5)
    bx(m, 0.18, 0.12, 0.15, 'red', (0.02, 1.02, -0.87), (0, 0.3, 0), bevel=0.02)
    bx(m, 0.035, 0.127, 0.157, 'gold', (0.02, 1.02, -0.87), (0, 0.3, 0), bevel=0)
    bow(m, (0.02, 1.1, -0.87), 0.55, 'gold')
    # handlebars, lamp, mirrors
    m.ball(0.115, body, (0, 1.0, 0.37), s=(1.1, 0.95, 1.05), seg=16)
    headlight(m, 0, 1.0, 0.485, r=0.068)
    for s in (-1, 1):
        m.tube([(s * 0.08, 1.02, 0.35), (s * 0.22, 1.07, 0.31), (s * 0.31, 1.07, 0.27)], 0.022, 'metal', sides=8)
        m.tube([(s * 0.29, 1.07, 0.275), (s * 0.39, 1.07, 0.25)], 0.036, 'woodDark', curve=False, sides=10)
        m.tube([(s * 0.2, 1.06, 0.32), (s * 0.27, 1.23, 0.3)], 0.011, 'metal', curve=False, sides=5)
        m.ball(0.062, 'metal', (s * 0.275, 1.255, 0.3), s=(1, 1, 0.45), seg=12)
        m.ball(0.048, 'glass', (s * 0.275, 1.255, 0.283), s=(1, 1, 0.3), seg=10)
    # tail lamp, plate, exhaust, stand
    m.ball(0.045, 'redDark', (0, 0.62, -0.875), s=(1.3, 1, 0.8), seg=10)
    m.tube([(0, 0.62, -0.83), (0, 0.62, -0.87)], 0.035, 'metal', curve=False, sides=8)
    g = M(); bx(g, 0.2, 0.12, 0.02, 'white', bevel=0.008)
    for i in range(4): bx(g, 0.022, 0.055, 0.008, 'black', (-0.054 + i * 0.036, 0, 0.012), bevel=0)
    m.put(g, at=(0, 0.45, -0.91), ry=PI)
    m.tube([(0.09, 0.25, -0.2), (0.14, 0.23, -0.55), (0.15, 0.25, -0.86)], [0.03, 0.035, 0.055], 'metalDark', sides=10)
    for s in (-1, 1):
        m.tube([(s * 0.1, 0.27, -0.08), (s * 0.2, 0.018, -0.02)], 0.022, 'black', curve=False, sides=6)
        bx(m, 0.07, 0.025, 0.08, 'black', (s * 0.205, 0.0125, -0.02), bevel=0.008)
    return m


@reg
def camper():
    paint, top = 'orange', 'cream'
    m = M()
    ax, R = 1.5, 0.37
    h = Hull(-2.42, 2.42, 0.95, lambda z: 1.34, base=0.37, arches=(-ax, ax), R=0.47, wy=R, rt=0.05, rb=0.14, er=0.3, ef=0.36, ev=0.45, bulge=0.035, crown=0.0)
    h.add(m, paint)
    cab = Cab(1.3, 2.36, w=(0.945, 0.86), zf=(2.38, 2.12), zr=(-2.4, -2.28), c=0.36, rr=0.34, bowf=0.07, bows=0.02, bowr=0.04).add(m, top)
    # trim strip where the two colours meet
    ring = [cab.surf(u, 1.335) + cab.normal(u, 1.335) * 0.012 for u in np.linspace(-5, 5, 45)[:-1]]
    m.tube(ring, 0.028, 'metal', closed=True, curve=False, sides=6)
    fr = 'cream'
    cab.window(m, -1.55, -0.05, 1.5, 2.0, r=0.1, frame='metal'); cab.window(m, 0.05, 1.55, 1.5, 2.0, r=0.1, frame='metal')
    wipers(m, cab, 1.53)
    for sg in (1, -1):
        for a, b in ((2.02, 2.21), (2.29, 2.47), (2.55, 2.73), (2.81, 2.98)):
            u0, u1 = sorted((sg * a, sg * b))
            cab.window(m, u0, u1, 1.5, 1.98, r=0.1, frame='metal', shine=False)
            if a > 2.1:                                   # gathered curtains
                for k0, k1, lean in ((u0 + 0.008, u0 + 0.055, -0.07), (u1 - 0.055, u1 - 0.008, 0.07)):
                    cab.patch(m, [(1.54, k0, k1 + lean * 0.2 * (lean < 0) - 0.012 * (lean > 0)), (1.72, k0 + 0.012, k1 - 0.012), (1.94, k0, k1)], 'terra', 0.022, walls=False)
    cab.window(m, 4.15, 5.85, 1.55, 1.95, r=0.12, frame='metal')
    for s in (-1, 1):
        headlight(m, s * 0.6, 0.95, h.front(0.68) - 0.005, r=0.13)
        m.ball(0.055, 'orange', (s * 0.62, 0.69, h.front(0.66) + 0.005), s=(1.3, 1, 0.7), seg=10)
    # the pointed two-tone nose
    m.prism([(-0.56, 1.3), (-0.47, 1.14), (0, 0.66), (0.47, 1.14), (0.56, 1.3)], 0.03, top, at=(0, 0, h.zf + 0.0), bevel=0.01)
    m.torus(0.11, 0.022, 'metal', at=(0, 1.05, h.zf + 0.025), r=X90, seg=18, sides=6)
    m.star(0.075, 0.025, 'orange', at=(0, 1.05, h.zf + 0.026), bevel=0.006)
    bumper(m, h, 0.56, 1, 'white', 0.085, wrap=0.35, out=0.05); bumper(m, h, 0.56, -1, 'white', 0.085, wrap=0.35, out=0.05)
    plate(m, 0.56, h.zf + 0.135); plate(m, 0.75, h.zr - 0.04, ry=PI)
    tail(m, h, 0.56, 0.95, 0.13, 0.24)
    arches(m, h, top, 0.06)
    wh = wheel(R, 0.25, hub='cream', cap='metal', wall='cream', lite=True)
    for z in (-ax, ax):
        for s in (-1, 1): m.put(wh, at=(s * 0.86, R, z))
    # door, handles, mirrors
    seam(m, h, [(1.02, 1.32), (1.02, 0.5), (0.3, 0.46), (0.28, 1.32)], 'black', 0.01)
    handle(m, h, 0.45, 1.1); mirror(m, 0.98, 1.6, 2.02, paint=paint)
    # roof: rack, suitcases and a surfboard
    for s in (-1, 1):
        m.tube([(s * 0.6, 2.33, -1.65), (s * 0.6, 2.46, -1.55), (s * 0.6, 2.46, 0.55), (s * 0.6, 2.33, 0.65)], 0.028, 'metalDark', sides=6, curve=False)
    for z in (-1.4, -0.55, 0.35):
        m.tube([(-0.6, 2.46, z), (0.6, 2.46, z)], 0.024, 'metalDark', sides=6, curve=False, caps=False)
    for (x, z, w_, hh, d, col, ry) in ((-0.12, -1.15, 0.75, 0.26, 0.5, 'teal', 0.1), (0.1, -1.12, 0.55, 0.2, 0.38, 'terra', -0.15)):
        y = 2.61 if col == 'teal' else 2.84
        m.box(w_, hh, d, col, (x, y, z), (0, ry, 0), bevel=0.07)
        for k in (-0.22, 0.22):
            bx(m, 0.05, hh + 0.012, d + 0.012, 'woodDark', (x + math.cos(ry) * k * w_, y, z - math.sin(ry) * k * w_), (0, ry, 0), bevel=0)
        m.torus(0.07, 0.016, 'woodDark', at=(x, y + hh / 2, z), r=(PI / 2, ry, 0), arc=2 * PI, seg=12, sides=4)
    m.ball(0.5, 'lemon', (0.05, 2.53, 0.0), s=(0.5, 0.11, 1.75), seg=18)
    m.ball(0.5, 'sea', (0.05, 2.548, 0.0), s=(0.12, 0.09, 1.7), seg=14)
    m.prism([(0, 0), (0.22, 0), (0.05, 0.2)], 0.025, 'sea', at=(0.05, 2.56, -0.72), r=(0, -PI / 2, 0), bevel=0.008)

    # turn it to lie along x, then hang the awning on the +z side
    g = M(); g.put(m, ry=PI / 2)
    x0, x1 = -1.55, 1.05
    awning(g, x0, x1, (2.16, 0.9), (1.93, 2.2), ('orange', 'cream'), n=8, sag=0.045, drop=0.18)
    g.tube([(x0, 2.18, 0.93), (x1, 2.18, 0.93)], 0.04, 'metal', curve=False, sides=8)
    for x in (x0 + 0.04, x1 - 0.04):
        g.tube([(x, 0.02, 2.17), (x, 1.92, 2.17)], 0.028, 'metal', curve=False, sides=8)
        g.cyl(0.07, 0.085, 0.04, 'metalDark', (x, 0.02, 2.17), seg=10)
        g.tube([(x, 1.3, 2.16), (x, 2.02, 1.35)], 0.018, 'metal', curve=False, sides=6)
    for a, b in ((x0, (x0 + x1) / 2), ((x0 + x1) / 2, x1)):
        bulbs(g, (a, 1.79, 2.25), (b, 1.79, 2.25), sag=0.09, n=7, r=0.045)
    # step under the door
    g.box(0.62, 0.09, 0.3, 'metalDark', (0.66, 0.28, 1.08), bevel=0.03)
    for x in (0.42, 0.9): g.tube([(x, 0.3, 1.0), (x, 0.44, 0.82)], 0.022, 'metalDark', curve=False, sides=6)
    return grounded_van(g, 0.95)


def grounded_van(m, half):
    """ground(), remembering where the body itself ended up (for collision): body = [centre z, half depth]."""
    lo, hi = m.bounds(); dz = -(lo[2] + hi[2]) / 2; m.ground(); m.meta = dict(body=[round(float(dz), 3), half])
    return m


def churro(m, pts, rad, color, flutes=7, depth=0.2, steps=6, closed=False, color2=None, dip=0.0):
    """Ridged fried dough along a path: a tube with a star-shaped section."""
    P = [V(*p) for p in pts]; Q = []; n = len(P)
    g = lambda i: P[i % n] if closed else P[min(max(i, 0), n - 1)]
    for i in range(n if closed else n - 1):
        a, b, d, e = g(i - 1), g(i), g(i + 1), g(i + 2)
        for k in range(steps):
            t = k / steps; Q.append(0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
    if not closed: Q.append(P[-1])
    m_ = len(Q); sides = flutes * 4; v = []; ref = V(0, 0, 1); T = []
    for i in range(m_):
        a = Q[(i - 1) % m_] if closed or i else Q[0]; b = Q[(i + 1) % m_] if closed or i < m_ - 1 else Q[-1]
        t = b - a; T.append(t / np.linalg.norm(t))
    for i in range(m_):
        N = ref - T[i] * np.dot(ref, T[i]); N /= np.linalg.norm(N); B = np.cross(T[i], N)
        for k in range(sides):
            a = k / sides * 2 * PI; r = rad * (1 + depth * math.cos(a * flutes))
            v.append(Q[i] + (N * math.cos(a) + B * math.sin(a)) * r)
    f, cols = [], []
    for i in range(m_ if closed else m_ - 1):
        j = (i + 1) % m_
        for k in range(sides):
            l = (k + 1) % sides; f.append((i * sides + k, i * sides + l, j * sides + l, j * sides + k))
            cols.append(color2 if color2 and i > m_ * (1 - dip) else color)
    if not closed:
        for e, flip in ((0, True), (m_ - 1, False)):
            v.append(Q[e] + T[e] * rad * 0.5 * (-1 if flip else 1)); c = len(v) - 1
            for k in range(sides):
                l = (k + 1) % sides; q = (e * sides + k, e * sides + l, c); f.append(q[::-1] if flip else q)
                cols.append(color2 if color2 and not flip else color)
    m.raw(v, f, cols, 48)
    return m


@reg
def churrovan():
    m = M(); body, band = 'teal', 'cream'
    R, ax = 0.34, 1.3
    # built along x directly: cab at +x
    h = Hull(-1.93, 1.93, 0.86, lambda z: 1.2, base=0.36, arches=(-ax, ax), R=0.43, wy=R, rt=0.04, rb=0.1, er=0.14, ef=0.3, ev=0.4, bulge=0.015, crown=0.0)
    low = M(); h.add(low, body)
    bumper(low, h, 0.48, 1, 'metal', 0.07, wrap=0.25); bumper(low, h, 0.48, -1, 'metal', 0.07, wrap=0.25)
    arches(low, h, band, 0.055)
    for s in (-1, 1):
        headlight(low, s * 0.55, 0.84, h.front(0.62) - 0.005, r=0.11)
    tail(low, h, 0.56, 0.82, 0.13, 0.22); plate(low, 0.48, h.zf + 0.12); plate(low, 0.64, h.zr - 0.03, ry=PI)
    bx(low, 0.6, 0.18, 0.05, 'metal', (0, 0.8, h.zf - 0.005), bevel=0.022)
    for k in range(3): bx(low, 0.52, 0.022, 0.03, 'black', (0, 0.745 + k * 0.055, h.zf + 0.022), bevel=0)
    # upper body: the kitchen box and the driver's cab in one shell
    cab = Cab(1.17, 2.3, w=(0.855, 0.82), zf=(1.9, 1.5), zr=(-1.92, -1.88), c=0.2, rr=0.22, bowf=0.03, bows=0.0, bowr=0.015).add(low, band)
    cab.window(low, -1.5, 1.5, 1.45, 2.0, r=0.11, frame='metal'); wipers(low, cab, 1.47)
    for sg in (1, -1):
        u0, u1 = sorted((sg * 2.015, sg * 2.19)); cab.window(low, u0, u1, 1.43, 1.96, r=0.09, frame='metal')
    cab.window(low, 4.35, 5.65, 1.5, 1.9, r=0.1, frame='metal')
    seam(low, h, [(1.55, 1.18), (1.55, 0.62), (0.95, 0.5), (0.95, 1.18)], 'black', 0.01)
    handle(low, h, 1.08, 1.02); mirror(low, 0.88, 1.5, 1.66, paint=body)
    wh = wheel(R, 0.22, hub='cream', cap=body, wall='cream', lite=True)
    for z in (-ax, ax):
        for s in (-1, 1): low.put(wh, at=(s * 0.77, R, z))
    m.put(low, ry=PI / 2)
    z0 = 0.86
    # serving hatch on +z
    hx0, hx1 = -1.55, 0.55; hc = (hx0 + hx1) / 2; hw = hx1 - hx0
    m.box(hw, 0.9, 0.06, 'woodDark', (hc, 1.53, z0 - 0.02), bevel=0.012)
    for x, y, w_, hh in ((hc, 2.01, hw + 0.14, 0.09), (hx0 - 0.03, 1.53, 0.09, 0.96), (hx1 + 0.03, 1.53, 0.09, 0.96)):
        m.box(w_, hh, 0.1, body, (x, y, z0 + 0.015), bevel=0.028)
    # shelf with cups and bottles inside
    m.box(hw - 0.1, 0.045, 0.14, 'wood', (hc, 1.62, z0 + 0.04), bevel=0.012)
    for i, (x, col) in enumerate(((-1.3, 'white'), (-1.12, 'white'), (-0.94, 'white'))):
        m.cyl(0.062, 0.045, 0.13, col, (x, 1.71, z0 + 0.075), seg=12); m.cyl(0.048, 0.048, 0.014, 'woodDark', (x, 1.773, z0 + 0.075), seg=12, bevel=0)
    for x, col in ((-0.55, 'redDark'), (-0.38, 'gold'), (-0.21, 'greenDark')):
        m.cyl(0.052, 0.058, 0.17, col, (x, 1.725, z0 + 0.07), seg=10); m.cyl(0.02, 0.03, 0.07, col, (x, 1.845, z0 + 0.07), seg=8); m.cyl(0.024, 0.024, 0.025, 'white', (x, 1.885, z0 + 0.07), seg=8)
    # churros standing in a cone basket
    for i in range(6):
        a = -0.5 + i * 0.2
        churro(m, [(0.2 + i * 0.02 - 0.05, 1.2, z0 + 0.09), (0.2 + a * 0.28, 1.45 + 0.02 * (i % 2), z0 + 0.1)], 0.028, 'orange', flutes=5, steps=2)
    m.cyl(0.14, 0.09, 0.22, 'red', (0.19, 1.19, z0 + 0.1), seg=14)
    m.cyl(0.147, 0.147, 0.035, 'white', (0.19, 1.27, z0 + 0.1), seg=14)
    # counter: top at exactly 1.0
    m.box(hw + 0.16, 0.08, 0.4, 'woodPale', (hc, 0.96, z0 + 0.17), bevel=0.022)
    for x in (hx0 + 0.15, hx1 - 0.15):
        m.tube([(x, 0.93, z0 + 0.28), (x, 0.68, z0 + 0.02)], 0.03, 'metal', curve=False, sides=6)
    awning(m, hx0 - 0.14, hx1 + 0.14, (2.16, z0 - 0.02), (1.99, z0 + 0.62), ('red', 'white'), n=8, sag=0.03, drop=0.16)
    bulbs(m, (hx0 - 0.1, 1.83, z0 + 0.65), (hc, 1.83, z0 + 0.65), sag=0.05, n=5, r=0.033)
    bulbs(m, (hc, 1.83, z0 + 0.65), (hx1 + 0.1, 1.83, z0 + 0.65), sag=0.05, n=5, r=0.033)
    # menu painted below the counter
    m.box(1.55, 0.3, 0.035, band, (hc, 0.7, z0 + 0.012), bevel=0.012)
    m.put(letters('CHURROS', 0.17, 'redDark'), at=(hc, 0.7, z0 + 0.036))
    # the great big churro on the roof: a looped one, its end dipped in chocolate
    gold = mix('orange', 'woodPale', 0.45)
    loop = [(-0.34, 2.43, 0.0), (-0.62, 2.75, 0.02), (-0.95, 3.12, 0.03), (-0.82, 3.52, 0.02), (-0.4, 3.62, 0.0), (0.0, 3.5, -0.02), (0.1, 3.12, -0.02), (-0.22, 2.8, 0.05), (-0.62, 2.55, 0.12), (-0.98, 2.42, 0.14)]
    churro(m, loop, 0.14, gold, flutes=7, depth=0.17, steps=4, color2='woodDark', dip=0.14)
    rnd = random.Random(7)
    for i in range(46):
        k = rnd.randrange(0, len(loop) - 2); t = rnd.random(); p = V(*loop[k]) * (1 - t) + V(*loop[k + 1]) * t
        a = rnd.uniform(-1.3, 1.3)
        off = V(math.sin(a) * rnd.uniform(-1, 1) * 0.1, math.sin(a) * 0.12, math.cos(a) * 0.155)
        if off[2] > 0.05: m.box(0.028, 0.028, 0.02, 'white', p + off, (rnd.random(), rnd.random(), rnd.random()), bevel=0)
    for x in (-0.95, -0.3):
        m.box(0.14, 0.14, 0.26, 'metal', (x, 2.36, 0.04), bevel=0.04)
    return grounded_van(m, 0.86)

@reg
def train_engine():
    m = M(); white, blue = 'white', 'blue'
    # chassis and running boards
    m.box(1.06, 0.18, 2.36, 'blueDark', (0, 0.42, -0.06), bevel=0.06)
    for s in (-1, 1):
        m.box(0.2, 0.07, 1.5, 'metalDark', (s * 0.56, 0.5, 0.38), bevel=0.025)
    wb = wheel(0.3, 0.2, hub=blue, cap='gold', wall=None, lite=True); ws = wheel(0.22, 0.18, hub=blue, cap='gold', wall=None, lite=True)
    for s in (-1, 1):
        m.put(wb, at=(s * 0.58, 0.3, -0.72)); m.put(ws, at=(s * 0.56, 0.22, 0.24)); m.put(ws, at=(s * 0.56, 0.22, 0.83))
        m.tube(arc_pts(s * 0.57, -0.72, 0.3, 0.35, 0.15, PI - 0.15, 10), 0.035, white, sides=8, curve=False, up=(1, 0, 0), flat=3.2)
        # connecting rod
        m.tube([(s * 0.685, 0.22, 0.24), (s * 0.685, 0.22, 0.83)], 0.028, 'metal', curve=False, sides=6)
    # boiler, lying along z
    r, cy = 0.39, 0.93
    m.lathe([(0, -0.14), (r * 0.96, -0.14), (r, -0.1), (r, 0.82), (r * 0.99, 0.84), (0, 0.84)], white, at=(0, cy, 0), r=X90, seg=22)
    m.lathe([(r * 1.02, 0.84), (r * 1.06, 0.87), (r * 1.06, 1.08), (r * 0.98, 1.13), (0, 1.14)], blue, at=(0, cy, 0), r=X90, seg=22)
    for z in (-0.06, 0.34, 0.78):
        m.torus(r + 0.004, 0.028, 'gold' if z > 0.7 else blue, at=(0, cy, z), r=X90, seg=26, sides=6)
    m.box(0.6, 0.3, 1.2, blue, (0, 0.6, 0.45), bevel=0.08)
    # smokebox door with a round lamp
    m.cyl(0.25, 0.28, 0.06, 'metal', (0, cy, 1.15), X90, seg=22)
    m.torus(0.19, 0.016, blue, at=(0, cy, 1.182), r=X90, seg=22, sides=5)
    headlight(m, 0, cy, 1.19, r=0.11, rim='gold')
    # chimney
    m.lathe([(0.13, 0), (0.105, 0.06), (0.095, 0.3), (0.12, 0.36), (0.19, 0.46), (0.19, 0.52), (0.15, 0.55), (0.1, 0.53), (0, 0.53)], [blue] * 3 + [white] + ['black'] * 4, at=(0, cy + r - 0.05, 0.82), seg=18)
    # steam dome and bell
    m.lathe([(0.17, 0), (0.15, 0.05), (0.15, 0.12), (0.11, 0.2), (0.04, 0.235), (0, 0.24)], 'gold', at=(0, cy + r - 0.06, 0.4), seg=18)
    by = cy + r + 0.02
    m.tube([(-0.14, by - 0.06, 0.05), (-0.14, by + 0.22, 0.05), (-0.08, by + 0.29, 0.05), (0.08, by + 0.29, 0.05), (0.14, by + 0.22, 0.05), (0.14, by - 0.06, 0.05)], 0.022, 'metalDark', curve=False, sides=6)
    m.lathe([(0, 0.02), (0.105, 0.0), (0.108, 0.025), (0.08, 0.06), (0.065, 0.14), (0.03, 0.175), (0, 0.18)], 'gold', at=(0, by + 0.07, 0.05), seg=16)
    m.ball(0.028, 'dark', (0, by + 0.07, 0.05), seg=8)
    # buffer beam, buffers and cowcatcher
    m.box(1.12, 0.17, 0.14, 'red', (0, 0.43, 1.17), bevel=0.045)
    for s in (-1, 1):
        m.cyl(0.04, 0.04, 0.1, 'metalDark', (s * 0.38, 0.43, 1.26), X90, seg=8)
        m.cyl(0.085, 0.085, 0.04, 'metal', (s * 0.38, 0.43, 1.31), X90, seg=14)
    for k in range(-3, 4):
        x = k * 0.16
        m.tube([(x * 0.85, 0.36, 1.19), (x * 1.0, 0.08, 1.3 - abs(k) * 0.035)], 0.026, 'gold', curve=False, sides=6)
    m.tube([(-0.5, 0.08, 1.19), (0, 0.08, 1.31), (0.5, 0.08, 1.19)], 0.03, 'gold', curve=False, sides=6)
    # open driver's cab
    m.box(1.14, 0.1, 1.06, 'woodPale', (0, 0.54, -0.72), bevel=0.03)
    m.box(1.14, 0.62, 0.1, blue, (0, 0.88, -1.22), bevel=0.035)
    for s in (-1, 1):
        m.box(0.09, 0.45, 0.34, blue, (s * 0.53, 0.8, -1.06), bevel=0.035)
        m.box(0.09, 0.62, 0.22, blue, (s * 0.53, 0.89, -0.27), bevel=0.035)
        m.box(0.02, 0.05, 1.0, white, (s * 0.583, 0.56, -0.72), bevel=0.008)
        for z in (-1.2, -0.22):
            m.tube([(s * 0.52, 0.58, z), (s * 0.52, 1.82, z)], 0.035, white, curve=False, sides=8)
    m.box(0.96, 0.42, 0.1, blue, (0, 0.78, -0.2), bevel=0.035)
    m.loft([(1.8, 0.66, 0.66, 0, -0.71), (1.86, 0.67, 0.67, 0, -0.71), (1.9, 0.62, 0.62, 0, -0.71)], white, power=5, seg=28, curve=False)
    m.loft([(1.88, 0.61, 0.61, 0, -0.71), (1.96, 0.52, 0.55, 0, -0.71), (2.02, 0.34, 0.42, 0, -0.71), (2.04, 0.05, 0.1, 0, -0.71)], blue, power=3.4, seg=24, steps=2)
    m.ball(0.06, 'gold', (0, 2.07, -0.71), seg=10)
    # driver's seat, wheel and a gauge
    m.box(0.42, 0.11, 0.32, 'woodDark', (0, 0.9, -0.93), bevel=0.045)
    m.cyl(0.06, 0.09, 0.3, 'metalDark', (0, 0.72, -0.93), seg=10)
    m.box(0.42, 0.34, 0.08, 'woodDark', (0, 1.13, -1.12), (-0.1, 0, 0), bevel=0.035)
    steering_wheel(m, (0, 1.13, -0.42), 0.15, -0.55)
    m.cyl(0.07, 0.07, 0.03, 'gold', (0.28, 0.92, -0.255), X90, seg=14); m.cyl(0.052, 0.052, 0.012, 'white', (0.28, 0.92, -0.272), X90, seg=14, bevel=0)
    bulbs(m, (-0.56, 1.8, -0.05), (0.56, 1.8, -0.05), sag=0.08, n=6, r=0.035)
    return m


@reg
def train_wagon():
    m = M(); white, blue = 'white', 'blue'
    m.box(1.2, 0.14, 2.24, 'blueDark', (0, 0.36, 0), bevel=0.05)
    m.box(1.1, 0.05, 2.14, 'woodPale', (0, 0.44, 0), bevel=0.015)
    wh = wheel(0.24, 0.18, hub=blue, cap='gold', wall=None, lite=True)
    for s in (-1, 1):
        for z in (-0.68, 0.68):
            m.put(wh, at=(s * 0.62, 0.24, z))
            m.tube(arc_pts(s * 0.62, z, 0.24, 0.285, 0.25, PI - 0.25, 8), 0.032, white, sides=8, curve=False, up=(1, 0, 0), flat=3.3)
    # low sides with a way in between the benches, painted white panels
    for s in (-1, 1):
        for z, d in ((-0.76, 0.7), (0.76, 0.7)):
            m.box(0.09, 0.42, d, blue, (s * 0.6, 0.66, z), bevel=0.04)
            m.box(0.025, 0.24, d - 0.16, white, (s * 0.648, 0.64, z), bevel=0.012)
            m.star(0.07, 0.015, 'gold', at=(s * 0.662, 0.645, z), r=(0, s * PI / 2, 0), bevel=0.004)
            m.tube([(s * 0.6, 0.89, z - d / 2 + 0.03), (s * 0.6, 0.89, z + d / 2 - 0.03)], 0.03, 'gold', curve=False, sides=8)
    for z in (-1.08, 1.08):
        m.box(1.28, 0.42, 0.09, blue, (0, 0.66, z), bevel=0.04)
        m.box(0.9, 0.24, 0.025, white, (0, 0.64, z + (0.048 if z > 0 else -0.048)), bevel=0.012)
    # two benches across, both facing forwards: seat top at 0.62
    for z in (-0.7, 0.4):
        m.box(1.06, 0.07, 0.36, 'wood', (0, 0.585, z), bevel=0.022)
        for x in (-0.4, 0.4): m.box(0.1, 0.12, 0.26, 'metalDark', (x, 0.5, z), bevel=0.02)
        for y in (0.77, 0.93):
            m.box(1.06, 0.11, 0.055, 'wood', (0, y, z - 0.215 - (y - 0.77) * 0.12), (-0.12, 0, 0), bevel=0.02)
        for x in (-0.48, 0.48):
            m.tube([(x, 0.56, z - 0.19), (x, 0.99, z - 0.265)], 0.022, 'metalDark', curve=False, sides=6)
    # roof on four posts
    for s in (-1, 1):
        for z in (-1.06, 1.06):
            m.tube([(s * 0.59, 0.8, z), (s * 0.59, 1.93, z)], 0.035, white, curve=False, sides=8)
    n = 8
    for i in range(n):
        z0 = -1.2 + i * 0.3; c = (blue, white)[i % 2]
        shell(m, lambda u, v, z0=z0: (lerp(0.7, -0.7, u), 1.92 + 0.19 * math.sin(PI * lerp(0.06, 0.94, u)) , z0 + 0.3 * v), 8, 1, 0.045, c)
        for s in (-1, 1):
            pts = [(-0.148, 0.05), (0.148, 0.05)] + [(math.cos(PI * k / 6) * 0.148, -0.03 - math.sin(PI * k / 6) * 0.095) for k in range(7)]
            m.prism(pts, 0.03, c, at=(s * 0.695, 1.945, z0 + 0.15), r=(0, PI / 2, 0), bevel=0.006)
    for z in (-1.19, 1.19):
        m.prism([(-0.69, 0.0)] + [(lerp(-0.69, 0.69, k / 10), 0.175 * math.sin(PI * lerp(0.06, 0.94, k / 10)) + 0.03) for k in range(11)] + [(0.69, 0.0)], 0.035, white, at=(0, 1.93, z), bevel=0.008)
        m.star(0.085, 0.02, 'gold', at=(0, 2.02, z + (0.026 if z > 0 else -0.026)), bevel=0.005)
    # tow bar
    m.tube([(0, 0.36, 1.1), (0, 0.36, 1.2)], 0.035, 'metalDark', curve=False, sides=6)
    m.torus(0.05, 0.02, 'metalDark', at=(0, 0.36, 1.235), seg=10, sides=5)
    return m

# ------------------------------------------------------------------ market

def canopy(m, at, R, h, cols, n=8, drop=0.1, th=0.022, sub=4):
    """A striped umbrella: n gores with scalloped edge; `at` is the middle of the rim."""
    at = V(*at)
    for i in range(n):
        c = cols[i % len(cols)]

        def fn(u, v, i=i):
            a = (i + u) / n * 2 * PI
            flat = math.cos((u - 0.5) * 2 * PI / n) / math.cos(PI / n)       # a little flatter between the ribs
            r = R * v / (1 + (flat - 1) * 0.6)
            y = h * (1 - v ** 1.7) - (drop * math.sin(PI * u)) * max(v - 0.8, 0) / 0.2 * 0.5 + 0.02 * math.sin(PI * u) * v
            return at + V(math.sin(a) * r, y, math.cos(a) * r)
        shell(m, lambda u, v, fn=fn: fn(u, 0.02 + 0.98 * v), sub, 5, th, c, smooth=45)
        pts = []
        for k in range(sub + 1): pts.append(fn(k / sub, 1.0))
        # valance hanging from the rim of this gore
        low = [p - V(0, drop * (0.45 + 0.55 * math.sin(PI * k / sub)), 0) for k, p in enumerate(pts)]
        v = pts + low; k = sub + 1
        out = lambda cc: at + V(0, cc[1] - at[1], 0)
        mesh(m, v, [(j, j + 1, j + 1 + k, j + k) for j in range(sub)], c, 45, out=out)
        inner = [at + (p - at) * V(0.965, 1, 0.965) for p in v]
        mesh(m, inner, [(j, j + 1, j + 1 + k, j + k) for j in range(sub)], c, 45, out=lambda cc: at + (cc - at) * 3)
        m.tube(low, 0.011, c, sides=4, curve=False, caps=False)
    for i in range(n):
        a = i / n * 2 * PI
        m.ball(0.022, 'gold', at + V(math.sin(a) * R, -0.01, math.cos(a) * R), seg=6)
    m.ball(0.05, 'gold', at + V(0, h + 0.035, 0), seg=10)


def stall(col, emblem, seed):
    m = M(); wood, post, pale = 'wood', 'woodDark', 'woodPale'
    px, zf, zb = 1.73, 0.62, -0.62
    for s in (-1, 1):
        for z, top in ((zf, 2.22), (zb, 2.42)):
            m.box(0.1, top, 0.1, post, (s * px, top / 2, z), bevel=0.022)
            bx(m, 0.16, 0.1, 0.16, 'stoneDark', (s * px, 0.05, z), bevel=0.028)
            bx(m, 0.135, 0.05, 0.135, pale, (s * px, 0.86, z), bevel=0.015)
        m.tube([(s * px, 2.19, zf), (s * px, 2.4, zb)], 0.042, post, curve=False, sides=6)
        m.tube([(s * px, 0.5, zf), (s * px, 0.5, zb)], 0.035, post, curve=False, sides=6)
        for z, d in ((zf, 1), (zb, 1)):                      # corner braces
            m.tube([(s * (px - 0.02), 1.86 if z > 0 else 2.06, z), (s * (px - 0.3), 2.18 if z > 0 else 2.38, z)], 0.028, post, curve=False, sides=6)
    m.tube([(-px, 2.19, zf), (px, 2.19, zf)], 0.045, post, curve=False, sides=6)
    m.tube([(-px, 2.4, zb), (px, 2.4, zb)], 0.045, post, curve=False, sides=6)
    # counter: planks, top exactly 0.82, 3.4 x 1.1
    for i in range(5):
        bx(m, 3.4, 0.07, 0.217, pale if i % 2 == 0 else mix('woodPale', 'wood', 0.3), (0, 0.785, -0.4415 + i * 0.22075), bevel=0.01)
    bx(m, 3.34, 0.09, 1.02, wood, (0, 0.71, 0), bevel=0.02)
    # boarded front and sides
    n = 14; bw = 3.3 / n
    for i in range(n):
        bx(m, bw - 0.012, 0.6, 0.05, wood if i % 2 else mix('wood', 'woodPale', 0.45), (-1.65 + bw * (i + 0.5), 0.37, 0.47), bevel=0.015)
    for s in (-1, 1):
        for i in range(4):
            bx(m, 0.05, 0.6, 0.24, wood if i % 2 else mix('wood', 'woodPale', 0.45), (s * 1.63, 0.37, -0.375 + i * 0.25), bevel=0.015)
    bx(m, 3.36, 0.07, 0.08, post, (0, 0.085, 0.485), bevel=0.02)
    # a scalloped cloth band under the counter edge
    nn = 14; dx = 3.34 / nn
    for i in range(nn):
        pts = [(0.001, 0.0), (dx - 0.001, 0.0)] + [(dx / 2 + math.cos(PI * k / 6) * (dx / 2 - 0.001), -0.1 - math.sin(PI * k / 6) * 0.085) for k in range(7)]
        m.prism(pts, 0.026, (col, 'cream')[i % 2], at=(-1.67 + i * dx, 0.745, 0.53))
    # painted shield with the stall's own picture
    m.cyl(0.19, 0.19, 0.04, 'white', (0, 0.34, 0.51), X90, seg=24, bevel=0.012)
    m.torus(0.19, 0.022, col, at=(0, 0.34, 0.53), r=X90, seg=26, sides=6)
    emblem(m, 0.0, 0.34, 0.54)
    for s in (-1, 1):
        for k, c in ((0, col), (1, col)):
            m.star(0.075, 0.025, c, at=(s * (0.6 + k * 0.62), 0.38 - 0.05 * k, 0.505), r=(0, 0, k * 0.5), bevel=0.006)
    # roof
    awning(m, -1.82, 1.82, (2.46, -0.74), (2.22, 0.72), (col, 'cream'), n=12, th=0.035, sag=-0.035, drop=0.2, puff=0.022)
    bx(m, 3.66, 0.06, 0.06, post, (0, 2.45, -0.74), bevel=0.02)
    # garland swags with bows along the front
    for x0, x1 in ((-1.73, -0.58), (-0.58, 0.58), (0.58, 1.73)):
        pts = [(lerp(x0, x1, k / 8), 2.235 - 0.17 * math.sin(PI * k / 8), 0.79) for k in range(9)]
        garland(m, pts, 0.067, baubles=('gold', 'white', col if col != 'green' else 'red'), every=0.38, seed=seed)
    for x in (-1.73, -0.58, 0.58, 1.73):
        bow(m, (x, 2.22, 0.87), 1.0, 'red' if col != 'red' else 'gold')
    for s in (-1, 1):                                        # little pennants on the back posts
        m.tube([(s * px, 2.42, zb), (s * px, 2.62, zb)], 0.014, post, curve=False, sides=5)
        m.prism([(0, 0), (-s * 0.2, -0.05), (0, -0.11)][::1 if s > 0 else -1], 0.016, col, at=(s * px, 2.62, zb), bevel=0.004)
        m.ball(0.026, 'gold', (s * px, 2.63, zb), seg=6)
    return m


def em_star(m, x, y, z): m.star(0.135, 0.025, 'gold', at=(x, y - 0.008, z), bevel=0.007)


def em_snow(m, x, y, z):
    for k in range(6):
        a = k * PI / 3
        m.tube([(x, y, z), (x + math.cos(a) * 0.125, y + math.sin(a) * 0.125, z)], 0.016, 'blue', curve=False, sides=5)
        for j in (-1, 1):
            b = a + j * 0.8
            p = (x + math.cos(a) * 0.075, y + math.sin(a) * 0.075, z)
            m.tube([p, (p[0] + math.cos(b) * 0.042, p[1] + math.sin(b) * 0.042, z)], 0.012, 'blue', curve=False, sides=4)


def em_bell(m, x, y, z):
    m.prism([(-0.12, -0.07), (-0.085, -0.035), (-0.07, 0.05), (-0.04, 0.1), (0, 0.115), (0.04, 0.1), (0.07, 0.05), (0.085, -0.035), (0.12, -0.07)], 0.03, 'gold', at=(x, y, z), bevel=0.01)
    m.ball(0.03, 'orange', (x, y - 0.1, z), seg=10)
    bow(m, (x, y + 0.125, z + 0.012), 0.6, 'red')


def em_fish(m, x, y, z):
    pts = [(-0.13, 0), (-0.08, 0.06), (0.0, 0.08), (0.06, 0.05), (0.09, 0.012), (0.14, 0.07), (0.14, -0.07), (0.09, -0.012), (0.06, -0.05), (0.0, -0.08), (-0.08, -0.06)]
    m.prism(pts, 0.03, 'teal', at=(x, y, z), bevel=0.01)
    m.ball(0.018, 'black', (x - 0.075, y + 0.018, z + 0.018), s=(1, 1, 0.5), seg=8)
    m.tube([(x - 0.035, y + 0.055, z + 0.018), (x - 0.015, y, z + 0.02), (x - 0.035, y - 0.055, z + 0.018)], 0.008, 'seaLight', sides=4)


def em_heart(m, x, y, z):
    pts = []
    for k in range(20):
        t = k / 20 * 2 * PI
        pts.append((0.0082 * 16 * math.sin(t) ** 3, 0.0082 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))))
    m.prism(pts[::-1], 0.03, 'magenta', at=(x, y + 0.02, z), bevel=0.01)


def em_tree(m, x, y, z):
    for i, (w, b) in enumerate(((0.12, -0.085), (0.095, -0.015), (0.07, 0.05))):
        m.prism([(-w, b), (w, b), (0, b + 0.11)], 0.028 + i * 0.004, 'greenDark', at=(x, y, z), bevel=0.008)
    bx(m, 0.04, 0.05, 0.028, 'woodDark', (x, y - 0.11, z), bevel=0.006)
    m.star(0.035, 0.035, 'gold', at=(x, y + 0.165, z))


for i, (c, e) in enumerate((('red', em_star), ('blue', em_snow), ('yellow', em_bell), ('teal', em_fish), ('pink', em_heart), ('green', em_tree))):
    reg_as('stall_' + c, stall, c, e, i + 1)


def garment_outline(m, outline, col, depth=0.075):
    m.prism(outline, depth, col, bevel=min(0.028, depth * 0.38))


def hanger(g):
    g.tube([(-0.17, -0.11, 0), (-0.02, -0.055, 0), (0.02, -0.055, 0), (0.17, -0.11, 0)], 0.016, 'woodPale', curve=False, sides=6)
    g.tube([(0, -0.055, 0), (0, -0.008, 0), (0.028, 0.012, 0), (0.014, 0.038, 0), (-0.018, 0.028, 0)], 0.008, 'metal', sides=5, steps=3)


@reg
def rack():
    m = M()
    for s in (-1, 1):
        x = s * 0.73
        m.tube([(x, 0.075, -0.3), (x, 1.46, -0.02)], 0.028, 'metalDark', curve=False, sides=8)
        m.tube([(x, 0.075, 0.3), (x, 1.46, 0.02)], 0.028, 'metalDark', curve=False, sides=8)
        m.tube([(x, 0.3, -0.255), (x, 0.3, 0.255)], 0.022, 'metalDark', curve=False, sides=6)
        for z in (-0.3, 0.3):
            m.cyl(0.045, 0.045, 0.045, 'black', (x, 0.045, z), Z90, seg=12)
        m.ball(0.048, 'gold', (x, 1.47, 0), seg=10)
    m.tube([(-0.73, 1.46, 0), (0.73, 1.46, 0)], 0.027, 'metal', curve=False, sides=8)
    m.tube([(-0.73, 0.3, 0), (0.73, 0.3, 0)], 0.022, 'metalDark', curve=False, sides=6)
    body = [(-0.075, -0.09), (-0.19, -0.12), (-0.27, -0.42), (-0.19, -0.45), (-0.14, -0.29), (-0.15, -0.66), (0.15, -0.66), (0.14, -0.29), (0.19, -0.45), (0.27, -0.42), (0.19, -0.12), (0.075, -0.09), (0, -0.135)]
    items = []
    # 1 christmas jumper
    g = M(); garment_outline(g, body, 'red')
    for s in (-1, 1):
        for y in (-0.29,):
            g.box(0.288, 0.075, 0.084, 'cream', (0, y, 0), bevel=0)
        for k in range(-2, 3):
            g.star(0.03, 0.012, 'white', at=(k * 0.058, -0.42, s * 0.04), n=4, inner=0.35)
        for k in range(5):
            g.prism([(-0.028, 0), (0.028, 0), (0, 0.04)], 0.01, 'greenDark', at=(-0.116 + k * 0.058, -0.31, s * 0.045))
    g.box(0.3, 0.05, 0.088, 'cream', (0, -0.635, 0), bevel=0.012)
    items.append(g)
    # 2 yellow raincoat with a hood
    g = M(); garment_outline(g, [(-0.08, -0.08), (-0.18, -0.13), (-0.155, -0.4), (-0.21, -0.88), (0.21, -0.88), (0.155, -0.4), (0.18, -0.13), (0.08, -0.08), (0, -0.12)], 'yellow', 0.09)
    for s in (-1, 1):
        g.tube([(s * 0.14, -0.16, 0), (s * 0.215, -0.34, 0), (s * 0.245, -0.55, 0)], [0.05, 0.047, 0.044], 'yellow', sides=8, steps=3)
        g.tube([(s * 0.243, -0.53, 0), (s * 0.247, -0.565, 0)], 0.05, 'orange', sides=8, curve=False)
    for s in (-1, 1):
        bx(g, 0.018, 0.68, 0.012, 'orange', (0, -0.52, s * 0.047), bevel=0)
        for y in (-0.25, -0.4, -0.55, -0.7): g.ball(0.022, 'navy', (0.035, y, s * 0.048), s=(1, 1, 0.6), seg=8)
        for x in (-0.11, 0.11): bx(g, 0.09, 0.09, 0.012, 'orange', (x, -0.69, s * 0.047), bevel=0.004)
    g.ball(0.085, 'yellow', (0, -0.13, -0.05), s=(1.2, 1.1, 0.5), seg=12)
    items.append(g)
    # 3 teal party dress
    g = M(); garment_outline(g, [(-0.07, -0.09), (-0.16, -0.11), (-0.21, -0.23), (-0.14, -0.26), (-0.1, -0.38), (-0.26, -0.82), (-0.13, -0.85), (0, -0.83), (0.13, -0.85), (0.26, -0.82), (0.1, -0.38), (0.14, -0.26), (0.21, -0.23), (0.16, -0.11), (0.07, -0.09), (0, -0.13)], 'teal', 0.08)
    g.box(0.21, 0.04, 0.092, 'pink', (0, -0.38, 0), bevel=0.008)
    for s in (-1, 1):
        bow(g, (0.05, -0.39, s * 0.052), 0.45, 'pink')
        for x, y in ((-0.12, -0.6), (0.02, -0.54), (0.13, -0.66), (-0.04, -0.71), (-0.16, -0.76), (0.1, -0.77)):
            g.ball(0.022, 'white', (x, y, s * 0.038), s=(1, 1, 0.4), seg=6)
    items.append(g)
    # 4 striped shirt
    g = M()
    tee = [(-0.075, -0.09), (-0.19, -0.11), (-0.28, -0.24), (-0.2, -0.3), (-0.15, -0.24), (-0.15, -0.62), (0.15, -0.62), (0.15, -0.24), (0.2, -0.3), (0.28, -0.24), (0.19, -0.11), (0.075, -0.09), (0, -0.14)]
    garment_outline(g, tee, 'white', 0.07)
    for y in (-0.3, -0.39, -0.48, -0.57): g.box(0.305, 0.042, 0.078, 'blueDark', (0, y, 0), bevel=0)
    for s in (-1, 1): bx(g, 0.07, 0.07, 0.012, 'red', (0.07, -0.2, s * 0.038), bevel=0.006)
    items.append(g)
    # 5 dungarees
    g = M()
    garment_outline(g, [(-0.1, -0.26), (0.1, -0.26), (0.1, -0.42), (0.17, -0.43), (0.19, -0.86), (0.035, -0.86), (0, -0.6), (-0.035, -0.86), (-0.19, -0.86), (-0.17, -0.43), (-0.1, -0.42)], 'blue', 0.085)
    for s in (-1, 1):
        g.tube([(s * 0.085, -0.28, 0), (s * 0.13, -0.095, 0)], 0.022, 'blue', curve=False, sides=6)
        for z in (-0.048, 0.048):
            g.ball(0.022, 'gold', (s * 0.075, -0.3, z), s=(1, 1, 0.5), seg=8)
    for s in (-1, 1): bx(g, 0.1, 0.08, 0.012, 'blueDark', (0, -0.37, s * 0.046), bevel=0.004)
    items.append(g)
    # 6 purple winter coat with a furry collar
    g = M(); garment_outline(g, body[:5] + [(-0.18, -0.78), (0.18, -0.78)] + body[7:], 'purple', 0.095)
    g.box(0.37, 0.055, 0.105, 'white', (0, -0.77, 0), bevel=0.022)
    for s in (-1, 1):
        bx(g, 0.035, 0.63, 0.012, 'white', (0, -0.45, s * 0.05), bevel=0.004)
        for x in (-0.23, 0.23): g.box(0.085, 0.05, 0.105, 'white', (x, -0.43, 0), (0, 0, -0.34 if x > 0 else 0.34), bevel=0.02)
    g.tube([(-0.11, -0.11, 0.035), (0, -0.155, 0.05), (0.11, -0.11, 0.035)], 0.034, 'white', sides=8)
    items.append(g)
    for i, g in enumerate(items):
        hanger(g)
        m.put(g, at=(-0.575 + i * 0.23, 1.455, 0), ry=-0.72 + 0.06 * (i % 3 - 1))
    return m.ground()


@reg
def shelfbooth():
    m = M()
    tops, zc, d = (0.46, 0.71, 0.96), (0.28, 0.0, -0.28), 0.28
    for i, (t, z) in enumerate(zip(tops, zc)):
        bx(m, 1.34, 0.055, d + 0.02, 'woodPale', (0, t - 0.0275, z), bevel=0.014)
        bx(m, 1.3, 0.025, 0.05, 'wood', (0, t - 0.066, z + d / 2 - 0.02), bevel=0.008)
        # cloth riser under each step
        low = 0.1 if i == 0 else tops[i - 1]
        bx(m, 1.3, t - 0.05 - low, 0.04, ('teal', 'cream', 'teal')[i], (0, (t - 0.05 + low) / 2, z + d / 2 - 0.045), bevel=0.01)
    side = [(0.45, 0.0), (0.45, 0.43), (0.14, 0.43), (0.14, 0.68), (-0.14, 0.68), (-0.14, 0.93), (-0.42, 0.93), (-0.42, 0.0), (-0.32, 0.0), (-0.24, 0.14), (0.24, 0.14), (0.34, 0.0)]
    for s in (-1, 1):
        m.prism([(-z, y) for z, y in side], 0.055, 'wood', at=(s * 0.675, 0, 0), r=(0, PI / 2, 0), bevel=0.016)
        for t, z in zip(tops, zc):
            m.cyl(0.03, 0.03, 0.02, 'gold', (s * 0.707, t - 0.1, z), Z90, seg=10)
        m.tube([(s * 0.66, 0.9, -0.41), (s * 0.66, 1.42, -0.41)], 0.025, 'woodDark', curve=False, sides=6)
        m.ball(0.04, 'gold', (s * 0.66, 1.45, -0.41), seg=10)
    bx(m, 1.3, 0.07, 0.04, 'woodDark', (0, 0.14, -0.4), bevel=0.012)
    # scalloped cloth along the lowest step
    n = 8; dx = 1.3 / n
    for i in range(n):
        pts = [(0.001, 0.0), (dx - 0.001, 0.0)] + [(dx / 2 + math.cos(PI * k / 6) * (dx / 2 - 0.001), -0.11 - math.sin(PI * k / 6) * 0.08) for k in range(7)]
        m.prism(pts, 0.024, ('red', 'cream')[i % 2], at=(-0.65 + i * dx, 0.4, 0.437), bevel=0.005)
    for i in range(4):
        m.star(0.055, 0.016, 'gold', at=(-0.45 + i * 0.3, 0.14, 0.42), bevel=0.004)
    bulbs(m, (-0.66, 1.4, -0.41), (0.66, 1.4, -0.41), sag=0.14, n=9, r=0.032)
    m.meta = dict(steps=[[0, t, z] for t, z in zip(tops, zc)], width=1.3, depth=d)
    return m


def heap(m, at, rx, ry, rz, n, r, cols, seed=3):
    """A pile of little lumps (popcorn, sweets)."""
    rnd = random.Random(seed)
    for i in range(n):
        u = rnd.random() ** 0.5; a = rnd.uniform(0, 2 * PI); x, z = math.cos(a) * u, math.sin(a) * u
        y = (1 - u * u) * rnd.uniform(0.55, 1.0)
        p = V(at[0] + x * rx, at[1] + y * ry, at[2] + z * rz)
        bead(m, r * rnd.uniform(0.85, 1.25), cols[rnd.randrange(len(cols))], p, (1.1, 0.85, 1), (rnd.random() * 2, rnd.random() * 3, 0), smooth=40)


@reg
def popcorncart():
    m = M()
    # cabinet on two big wheels and two legs
    m.box(1.05, 0.52, 0.66, 'red', (0, 0.66, 0), bevel=0.07)
    for y in (0.42, 0.9):
        bx(m, 1.09, 0.05, 0.7, 'gold', (0, y, 0), bevel=0.018)
    bx(m, 0.82, 0.32, 0.03, 'cream', (0, 0.66, 0.335), bevel=0.012)
    m.put(letters('POP', 0.17, 'redDark', 0.02, 0.24), at=(0, 0.66, 0.357))
    for s in (-1, 1): m.star(0.055, 0.016, 'gold', at=(s * 0.31, 0.66, 0.355), bevel=0.004)
    for s in (-1, 1):
        spoked(m, (s * 0.6, 0.34, -0.14), 0.34, 0.085, rim='redDark', spoke='gold', hub='gold', axis='x')
        m.tube([(s * 0.42, 0.42, 0.22), (s * 0.44, 0.02, 0.25)], 0.035, 'gold', curve=False, sides=8)
        m.cyl(0.055, 0.065, 0.035, 'black', (s * 0.44, 0.018, 0.25), seg=10)
    m.tube([(-0.56, 0.34, -0.14), (0.56, 0.34, -0.14)], 0.025, 'metalDark', curve=False, sides=6)
    # glass case: corner posts, rails, popcorn and a kettle
    bx(m, 1.0, 0.05, 0.62, 'metal', (0, 0.935, 0), bevel=0.015)
    for x in (-0.47, 0.47):
        for z in (-0.28, 0.28):
            m.tube([(x, 0.93, z), (x, 1.6, z)], 0.026, 'gold', curve=False, sides=8)
    for y in (1.05, 1.57):
        for z in (-0.28, 0.28): m.tube([(-0.47, y, z), (0.47, y, z)], 0.014, 'gold', curve=False, sides=5, caps=False)
        for x in (-0.47, 0.47): m.tube([(x, y, -0.28), (x, y, 0.28)], 0.014, 'gold', curve=False, sides=5, caps=False)
    bx(m, 0.93, 0.6, 0.02, 'glass', (0, 1.27, -0.285), bevel=0.006)
    for x, w in ((0.27, 0.07), (0.38, 0.025)): bx(m, w, 0.46, 0.006, 'sky', (x, 1.3, -0.272), (0, 0, -0.45), bevel=0)
    heap(m, (0, 0.96, 0.02), 0.42, 0.24, 0.24, 120, 0.05, ('cream', 'white', 'cream', 'lemon'))
    m.tube([(0, 1.6, 0), (0, 1.5, 0)], 0.012, 'metalDark', curve=False, sides=5)
    m.lathe([(0, 0), (0.09, 0.0), (0.13, 0.05), (0.14, 0.11), (0.12, 0.13), (0, 0.13)], 'metal', at=(0, 1.37, 0), seg=14)
    m.torus(0.14, 0.014, 'metalDark', at=(0, 1.48, 0), seg=16, sides=5)
    heap(m, (0, 1.49, 0), 0.11, 0.08, 0.11, 14, 0.036, ('cream', 'white'), 9)
    # roof
    bx(m, 1.12, 0.1, 0.72, 'red', (0, 1.66, 0), bevel=0.035)
    n = 9
    for i in range(n):
        x = -0.54 + i * 0.12
        pts = [(0.001, 0.02), (0.119, 0.02)] + [(0.06 + math.cos(PI * k / 6) * 0.059, -0.02 - math.sin(PI * k / 6) * 0.055) for k in range(7)]
        for z in (0.37, -0.37):
            m.prism(pts, 0.022, ('cream', 'gold')[i % 2], at=(x, 1.635, z), bevel=0.004)
    m.loft([(1.7, 0.53, 0.33), (1.8, 0.46, 0.29), (1.9, 0.3, 0.19), (1.95, 0.1, 0.07)], 'red', power=2.6, seg=24)
    m.ball(0.065, 'gold', (0, 1.98, 0), seg=12)
    # push handle and a striped box of popcorn on a side shelf
    m.tube([(-0.5, 0.86, -0.3), (-0.45, 0.93, -0.5), (0.45, 0.93, -0.5), (0.5, 0.86, -0.3)], 0.026, 'gold', curve=False, sides=8)
    m.tube([(-0.25, 0.93, -0.5), (0.25, 0.93, -0.5)], 0.038, 'woodDark', curve=False, sides=10)
    bx(m, 0.26, 0.045, 0.32, 'woodPale', (0.66, 0.9, 0.12), bevel=0.014)
    m.loft([(0.92, 0.065, 0.065), (1.12, 0.095, 0.095)], 'white', at=(0.66, 0, 0.14), power=6, seg=16, curve=False, smooth=30)
    for k in (-1, 1):
        for axis in (0, 1):
            off = k * 0.033
            pos = (0.66 + off, 1.02, 0.14 + 0.082) if axis == 0 else (0.66 + 0.082, 1.02, 0.14 + off)
            bx(m, 0.03 if axis == 0 else 0.008, 0.19, 0.008 if axis == 0 else 0.03, 'red', pos, (-0.15 if axis == 0 else 0, 0, -0.15 if axis == 1 else 0), bevel=0)
    heap(m, (0.66, 1.1, 0.14), 0.085, 0.08, 0.085, 18, 0.038, ('cream', 'white', 'lemon'), 5)
    return m.ground()


def fluff(m, at, r, color, seed=1, n=9, keep=0.35):
    """Candy floss: a lumpy cloud."""
    rnd = random.Random(seed)
    parts = [('ball', r, at, (1, 1.12, 1))]
    for i in range(n):
        d = V(rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)); d /= np.linalg.norm(d)
        parts.append(('ball', r * rnd.uniform(0.45, 0.62), tuple(V(*at) + d * r * 0.72)))
    m.clay(parts, color, voxel=r * 0.17, smooth_iter=2, keep=keep)


@reg
def cottoncandycart():
    m = M()
    m.loft([(0.36, 0.43, 0.29), (0.42, 0.5, 0.34), (0.82, 0.55, 0.38), (0.9, 0.53, 0.36)], 'pink', power=4, seg=28, curve=False)
    m.loft([(0.88, 0.575, 0.405), (0.92, 0.59, 0.42), (0.96, 0.575, 0.405)], 'white', power=4, seg=28, curve=False)
    for i in range(5):
        x = -0.36 + i * 0.18
        z = 0.383 - 0.012 * abs(i - 2)
        bx(m, 0.085, 0.38, 0.025, 'white', (x, 0.62, z), (0.075, 0, 0), bevel=0.01)
    m.cyl(0.17, 0.17, 0.035, 'white', (0, 0.63, 0.41), X90, seg=22)
    m.torus(0.17, 0.02, 'magenta', at=(0, 0.63, 0.428), r=X90, seg=24, sides=6)
    m.ball(0.085, 'pink', (-0.02, 0.665, 0.435), s=(1.15, 1, 0.35), seg=12); m.ball(0.06, 'pink', (0.06, 0.64, 0.437), s=(1, 1, 0.35), seg=10)
    m.tube([(0.015, 0.6, 0.438), (0.05, 0.49, 0.438)], 0.012, 'woodPale', curve=False, sides=5)
    for s in (-1, 1):
        spoked(m, (s * 0.63, 0.32, -0.05), 0.32, 0.075, rim='magenta', spoke='white', hub='gold', axis='x')
        m.tube([(s * 0.36, 0.4, 0.24), (s * 0.4, 0.02, 0.28)], 0.032, 'white', curve=False, sides=8)
        m.cyl(0.05, 0.06, 0.035, 'magenta', (s * 0.4, 0.018, 0.28), seg=10)
    m.tube([(-0.58, 0.32, -0.05), (0.58, 0.32, -0.05)], 0.025, 'metalDark', curve=False, sides=6)
    # the spinning drum with fresh floss
    bx(m, 1.0, 0.04, 0.68, 'woodPale', (0, 0.975, 0), bevel=0.014)
    m.lathe([(0, 0.99), (0.21, 0.99), (0.31, 1.06), (0.34, 1.17), (0.35, 1.19), (0.325, 1.2), (0.3, 1.17), (0.27, 1.08), (0, 1.08)], 'metal', at=(-0.14, 0, 0), seg=26)
    m.torus(0.335, 0.017, 'magenta', at=(-0.14, 1.11, 0), seg=28, sides=5)
    m.cyl(0.075, 0.085, 0.14, 'metalDark', (-0.14, 1.14, 0), seg=14)
    for k, (a, rr) in enumerate(((0.3, 0.1), (1.9, 0.085), (3.3, 0.095), (4.7, 0.075))):
        fluff(m, (-0.14 + math.cos(a) * 0.17, 1.14, math.sin(a) * 0.17), rr, 'pinkLight', seed=20 + k, n=6, keep=0.3)
    # three finished ones standing in a holder
    bx(m, 0.2, 0.09, 0.42, 'magenta', (0.37, 1.04, 0.0), bevel=0.03)
    for i, (z, col, h_, lean) in enumerate(((0.14, 'pinkLight', 1.5, 0.05), (0.0, 'sky', 1.68, 0.02), (-0.14, 'lilac', 1.52, 0.09))):
        x = 0.37
        m.tube([(x, 1.04, z), (x + lean, h_ - 0.08, z * 1.25)], 0.012, 'woodPale', curve=False, sides=5)
        fluff(m, (x + lean * 1.3, h_, z * 1.35), 0.13, col, seed=i + 2, n=9, keep=0.3)
    # little roof on two posts
    for x in (-0.5, 0.5):
        m.tube([(x, 0.95, -0.34), (x, 1.98, -0.34)], 0.022, 'white', curve=False, sides=8)
    awning(m, -0.66, 0.66, (2.12, -0.46), (1.98, 0.28), ('magenta', 'white'), n=8, th=0.028, sag=-0.04, drop=0.14)
    m.tube([(-0.44, 0.9, -0.36), (-0.4, 0.93, -0.53), (0.4, 0.93, -0.53), (0.44, 0.9, -0.36)], 0.024, 'magenta', curve=False, sides=8)
    return m.ground()


def cone(m, at, r=0.07, h=0.2, scoops=('pinkLight',), tilt=(0, 0, 0)):
    g = M()
    g.lathe([(0.004, 0), (r, h)], 'woodPale', seg=12, smooth=60)
    g.torus(r, r * 0.13, 'wood', at=(0, h, 0), seg=14, sides=5)
    for k in (0.33, 0.62):
        g.torus(r * k + 0.002, r * 0.055, 'wood', at=(0, h * k, 0), seg=12, sides=4)
    y = h + r * 0.55
    for i, c in enumerate(scoops):
        g.ball(r * (1.08 - i * 0.1), c, (0, y, 0), s=(1, 0.92, 1), seg=12)
        for k in range(6):
            a = k / 6 * 2 * PI + i
            g.ball(r * 0.32, c, (math.sin(a) * r * 0.82, y - r * 0.42, math.cos(a) * r * 0.82), seg=7)
        y += r * 1.35
    if scoops: g.ball(r * 0.25, 'redDark', (0, y - r * 0.4, 0), seg=8)
    m.put(g, at=at, r=tilt)


@reg
def icecart():
    m = M()
    m.box(1.34, 0.58, 0.66, 'pink', (0, 0.67, 0), bevel=0.09)
    bx(m, 1.38, 0.06, 0.7, 'white', (0, 0.44, 0), bevel=0.022)
    bx(m, 1.42, 0.07, 0.74, 'white', (0, 0.965, 0), bevel=0.025)
    for i in range(10):
        x = -0.65 + i * 0.13
        pts = [(0.001, 0.0), (0.129, 0.0)] + [(0.065 + math.cos(PI * k / 6) * 0.064, -0.04 - math.sin(PI * k / 6) * 0.06) for k in range(7)]
        for z in (0.355, -0.355):
            m.prism(pts, 0.022, 'white', at=(x, 0.94, z), bevel=0.004)
    # big cone painted on the customers' side
    m.cyl(0.2, 0.2, 0.025, 'white', (0, 0.66, 0.338), X90, seg=26)
    m.prism([(-0.07, 0.0), (0.07, 0.0), (0, -0.16)], 0.02, 'woodPale', at=(0, 0.66, 0.36), bevel=0.005)
    for x, y, c in ((-0.045, 0.685, 'magenta'), (0.045, 0.685, 'seaLight'), (0, 0.75, 'lemon')):
        m.ball(0.058, c, (x, y, 0.358), s=(1, 1, 0.4), seg=12)
    for s in (-1, 1):
        for k in range(2):
            bx(m, 0.07, 0.4, 0.022, 'white', (s * (0.34 + k * 0.16), 0.69, 0.332), bevel=0.01)
        spoked(m, (s * 0.77, 0.34, 0.02), 0.34, 0.085, rim='magenta', spoke='white', hub='gold', axis='x')
        m.tube([(s * 0.52, 0.42, -0.2), (s * 0.54, 0.02, -0.26)], 0.032, 'white', curve=False, sides=8)
        m.cyl(0.05, 0.06, 0.035, 'magenta', (s * 0.54, 0.018, -0.26), seg=10)
    m.tube([(-0.72, 0.34, 0.02), (0.72, 0.34, 0.02)], 0.024, 'metalDark', curve=False, sides=6)
    # tubs of ice cream sunk in the top
    for i, c in enumerate(('magenta', 'lemon', 'seaLight', 'woodDark')):
        x = -0.5 + i * 0.235
        m.torus(0.095, 0.02, 'metal', at=(x, 1.005, -0.08), seg=18, sides=5)
        m.dome(0.095, c, (x, 0.995, -0.08), s=(1, 0.55, 1), seg=16)
        m.ball(0.048, c, (x + 0.025, 1.045, -0.06), s=(1, 0.8, 1), seg=10)
    # a rack of waiting cones and one tall one as a sign
    bx(m, 0.3, 0.1, 0.18, 'white', (0.48, 1.05, -0.06), bevel=0.025)
    for i in range(2):
        for j in range(2):
            x, z = 0.42 + i * 0.13, -0.1 + j * 0.1
            m.lathe([(0.004, 0), (0.05, 0.14)], 'woodPale', at=(x, 1.02, z), seg=10); m.torus(0.05, 0.008, 'wood', at=(x, 1.16, z), seg=12, sides=4)
    cone(m, (0.47, 1.0, 0.22), 0.08, 0.22, ('pinkLight', 'lemon'))
    cone(m, (-0.55, 1.0, 0.22), 0.065, 0.17, ('seaLight',))
    # parasol
    m.tube([(0.02, 0.98, 0.16), (0.02, 2.22, 0.16)], 0.026, 'white', curve=False, sides=8)
    canopy(m, (0.02, 2.04, 0.16), 0.95, 0.34, ('pink', 'white'), n=10, drop=0.11)
    # push handle on the serving side
    m.tube([(-0.55, 0.82, -0.32), (-0.5, 0.9, -0.55), (0.5, 0.9, -0.55), (0.55, 0.82, -0.32)], 0.026, 'metal', curve=False, sides=8)
    m.tube([(-0.28, 0.9, -0.55), (0.28, 0.9, -0.55)], 0.038, 'magenta', curve=False, sides=10)
    return m.ground()

# ------------------------------------------------------------------ street furniture

IRON = 'greenDeep'


def lantern(m, at, s=1.0, col=IRON):
    """Four-sided street lantern standing on `at`; about 0.66 high at s=1."""
    g = M(); bw, tw, h = 0.115, 0.19, 0.34
    g.loft([(0.0, 0.05, 0.05), (0.035, 0.1, 0.1), (0.07, bw + 0.025, bw + 0.025), (0.095, bw + 0.02, bw + 0.02)], col, power=7, seg=16, curve=False, smooth=30)
    y0, y1 = 0.095, 0.095 + h
    # glass, then the iron frame round it
    g.loft([(y0, bw - 0.008, bw - 0.008), (y1, tw - 0.008, tw - 0.008)], 'lemon', power=12, seg=16, curve=False, smooth=20, caps=False)
    for sx in (-1, 1):
        for sz in (-1, 1):
            g.tube([(sx * bw, y0, sz * bw), (sx * tw, y1, sz * tw)], 0.019, col, curve=False, sides=6)
    for y, w in ((y0 + 0.01, bw + 0.003), (y1 - 0.005, tw)):
        for k in (-1, 1):
            g.tube([(-w, y, k * w), (w, y, k * w)], 0.018, col, curve=False, sides=4, caps=False)
            g.tube([(k * w, y, -w), (k * w, y, w)], 0.018, col, curve=False, sides=4, caps=False)
    for k in range(4):                                       # little highlight on each pane
        p = M(); bx(p, 0.028, 0.2, 0.006, 'white', (-0.055, y0 + h * 0.55, (bw + tw) / 2 - 0.004), (math.atan2(tw - bw, h), 0, 0), bevel=0)
        g.put(p, ry=k * PI / 2)
    # roof
    g.loft([(y1, tw + 0.05, tw + 0.05), (y1 + 0.03, tw + 0.052, tw + 0.052)], col, power=8, seg=16, curve=False, smooth=30)
    g.loft([(y1 + 0.028, tw + 0.025, tw + 0.025), (y1 + 0.1, 0.13, 0.13), (y1 + 0.14, 0.075, 0.075), (y1 + 0.15, 0.085, 0.085), (y1 + 0.175, 0.06, 0.06)], col, power=5, seg=16, curve=False, smooth=35)
    g.ball(0.04, col, (0, y1 + 0.2, 0), seg=8)
    g.lathe([(0.018, 0), (0.006, 0.05), (0, 0.06)], 'gold', at=(0, y1 + 0.225, 0), seg=8)
    for sx in (-1, 1):
        for sz in (-1, 1): g.ball(0.022, 'gold', (sx * (tw + 0.038), y1 + 0.038, sz * (tw + 0.038)), seg=6)
    m.put(g, at=at, s=s)


@reg
def lamp():
    m = M()
    m.lathe([(0, 0), (0.21, 0.0), (0.22, 0.04), (0.2, 0.09), (0.15, 0.12), (0.14, 0.34), (0.165, 0.38), (0.13, 0.43), (0.085, 0.52), (0.07, 0.6), (0.082, 0.63), (0.062, 0.68)], IRON, seg=10, smooth=25)
    m.lathe([(0.062, 0.66), (0.052, 1.5), (0.044, 2.38)], IRON, seg=10, smooth=25)
    for y, r in ((1.32, 0.075), (2.16, 0.068), (2.38, 0.072)):
        m.torus(r - 0.02, 0.022, 'gold' if y == 1.32 else IRON, at=(0, y, 0), seg=14, sides=6)
    m.lathe([(0.044, 2.38), (0.038, 2.48), (0.07, 2.52), (0.045, 2.56)], IRON, seg=10)
    # ladder bar and two scrolls under the lantern
    m.tube([(-0.24, 2.3, 0), (0.24, 2.3, 0)], 0.022, IRON, curve=False, sides=6)
    for s in (-1, 1):
        m.ball(0.035, IRON, (s * 0.25, 2.3, 0), seg=8)
        m.tube([(s * 0.04, 2.14, 0), (s * 0.13, 2.22, 0), (s * 0.19, 2.32, 0), (s * 0.15, 2.4, 0), (s * 0.1, 2.37, 0), (s * 0.12, 2.33, 0)], 0.016, IRON, sides=5, steps=3)
    lantern(m, (0, 2.55, 0), 1.08)
    bow(m, (0, 2.15, 0.09), 1.2)
    return m.ground()


@reg
def lantern_wall():
    m = M()
    # plate on the wall at the origin
    m.box(0.13, 0.46, 0.035, IRON, (0, 0, 0.0175), bevel=0.014)
    for y in (-0.18, 0.18): m.ball(0.022, 'gold', (0, y, 0.038), s=(1, 1, 0.6), seg=8)
    m.tube([(0, 0.12, 0.03), (0, 0.15, 0.2), (0, 0.14, 0.34), (0, 0.11, 0.42)], 0.022, IRON, sides=6)
    m.tube([(0, -0.16, 0.035), (0, -0.14, 0.16), (0, -0.02, 0.27), (0, 0.12, 0.34)], 0.018, IRON, sides=6)
    m.tube([(0, -0.02, 0.27), (0, 0.02, 0.19), (0, -0.04, 0.14), (0, -0.07, 0.19), (0, -0.04, 0.215)], 0.013, IRON, sides=5, steps=3)
    m.tube([(0, 0.11, 0.42), (0, 0.06, 0.47), (0, 0.0, 0.45), (0, 0.015, 0.41), (0, 0.04, 0.425)], 0.014, IRON, sides=5, steps=3)
    lantern(m, (0, 0.14, 0.36), 0.82)
    return m


@reg
def bench():
    m = M()
    for s in (-1, 1):
        x = s * 0.8
        m.tube([(x, 0.015, 0.3), (x, 0.1, 0.24), (x, 0.25, 0.2), (x, 0.4, 0.23), (x, 0.43, 0.25)], 0.032, 'white', sides=6, steps=2)
        m.tube([(x, 0.015, -0.34), (x, 0.2, -0.25), (x, 0.42, -0.21), (x, 0.66, -0.27), (x, 0.93, -0.35)], 0.032, 'white', sides=6, steps=2)
        m.tube([(x, 0.405, 0.25), (x, 0.39, -0.21)], 0.03, 'white', curve=False, sides=8)
        # arm rest with a curl
        m.tube([(x, 0.66, -0.27), (x, 0.66, 0.02), (x, 0.665, 0.22), (x, 0.62, 0.3), (x, 0.56, 0.27), (x, 0.59, 0.235)], 0.03, 'white', sides=6, steps=2)
        m.tube([(x, 0.4, 0.2), (x, 0.52, 0.14), (x, 0.66, 0.17)], 0.022, 'white', sides=6, steps=3)
        m.torus(0.07, 0.016, 'white', at=(x, 0.22, -0.02), r=Z90, seg=14, sides=5)
        m.tube([(x, 0.22, 0.05), (x, 0.24, 0.2)], 0.015, 'white', curve=False, sides=5)
        m.tube([(x, 0.22, -0.09), (x, 0.23, -0.24)], 0.015, 'white', curve=False, sides=5)
        for z in (0.3, -0.34): m.cyl(0.045, 0.052, 0.03, 'white', (x, 0.015, z), seg=8)
    for i, z in enumerate((-0.165, -0.06, 0.045, 0.15, 0.248)):
        m.box(1.7, 0.035, 0.088, ('wood', mix('wood', 'woodPale', 0.3))[i % 2], (0, 0.4325 - (0.004 if i == 4 else 0), z), bevel=0.014)
    for i, y in enumerate((0.585, 0.715, 0.845)):
        z = float(np.interp(y, [0.42, 0.66, 0.93], [-0.21, -0.27, -0.35])) + 0.045
        m.box(1.7, 0.1, 0.035, ('wood', mix('wood', 'woodPale', 0.3))[i % 2], (0, y, z), (-0.27, 0, 0), bevel=0.014)
    m.tube([(-0.8, 0.2, -0.25), (0.8, 0.2, -0.25)], 0.02, 'white', curve=False, sides=6)
    return m.ground()


@reg
def postbox():
    m = M(); y = 'yellow'
    m.lathe([(0, 0), (0.29, 0.0), (0.3, 0.03), (0.29, 0.14), (0.255, 0.17)], 'dark', seg=24)
    m.lathe([(0.255, 0.16), (0.255, 1.16), (0.27, 1.19), (0.255, 1.22), (0.255, 1.25)], y, seg=24)
    m.lathe([(0.255, 1.24), (0.315, 1.26), (0.32, 1.3), (0.3, 1.33), (0.27, 1.34), (0.245, 1.4), (0.18, 1.47), (0.09, 1.505), (0, 1.515)], y, seg=24)
    m.ball(0.05, y, (0, 1.53, 0), s=(1, 0.8, 1), seg=10)
    m.torus(0.262, 0.016, 'blueDark', at=(0, 0.3, 0), seg=28, sides=5)
    m.torus(0.262, 0.016, 'blueDark', at=(0, 0.36, 0), seg=28, sides=5)
    # mouth with a little hood
    m.box(0.27, 0.09, 0.05, y, (0, 1.05, 0.245), bevel=0.02)
    m.box(0.21, 0.035, 0.03, 'black', (0, 1.045, 0.266), bevel=0.01)
    m.box(0.29, 0.035, 0.09, y, (0, 1.102, 0.262), (0.35, 0, 0), bevel=0.014)
    # envelope badge
    m.box(0.24, 0.16, 0.03, 'white', (0, 0.82, 0.25), bevel=0.012)
    m.tube([(-0.108, 0.887, 0.268), (0, 0.808, 0.27), (0.108, 0.887, 0.268)], 0.01, 'blueDark', curve=False, sides=5)
    for s in (-1, 1):
        m.tube([(s * 0.108, 0.755, 0.268), (s * 0.03, 0.815, 0.269)], 0.007, 'blueDark', curve=False, sides=4)
    # collection door
    m.box(0.26, 0.34, 0.03, y, (0, 0.53, 0.246), bevel=0.012)
    for x, hh in ((-0.135, 0.36), (0.135, 0.36)):
        bx(m, 0.012, hh, 0.02, 'woodDark', (x, 0.53, 0.251), bevel=0)
    bx(m, 0.282, 0.012, 0.02, 'woodDark', (0, 0.708, 0.251), bevel=0); bx(m, 0.282, 0.012, 0.02, 'woodDark', (0, 0.352, 0.251), bevel=0)
    m.ball(0.02, 'dark', (0.085, 0.54, 0.262), s=(1, 1.3, 0.6), seg=8)
    bx(m, 0.13, 0.055, 0.012, 'white', (0, 0.62, 0.264), bevel=0.004)
    bx(m, 0.09, 0.009, 0.006, 'black', (0, 0.63, 0.271), bevel=0); bx(m, 0.065, 0.009, 0.006, 'black', (0, 0.61, 0.271), bevel=0)
    return m


def igloo(col, shade, icon):
    m = M()
    prof = [(0, 0), (0.56, 0.0), (0.6, 0.03), (0.6, 0.1), (0.57, 0.13), (0.62, 0.2), (0.665, 0.45), (0.655, 0.68), (0.6, 0.88), (0.5, 1.04), (0.36, 1.15), (0.2, 1.215), (0, 1.235)]
    m.lathe(prof, [shade, shade, shade, shade] + [col] * 8, seg=24)
    m.torus(0.655, 0.022, shade, at=(0, 0.6, 0), seg=30, sides=4)
    for k in range(4):                                       # seams of the moulded panels
        a = k * PI / 2 + PI / 4
        m.tube([(math.sin(a) * (r + 0.004), y, math.cos(a) * (r + 0.004)) for r, y in prof[4:-1]], 0.016, shade, sides=5, steps=3)
    # crane lug on top
    m.cyl(0.11, 0.14, 0.07, shade, (0, 1.245, 0), seg=14)
    m.torus(0.065, 0.024, 'metalDark', at=(0, 1.29, 0), r=X90, seg=16, sides=6)
    for s in (1, -1):
        # round mouth with a rubber collar
        g = M()
        g.cyl(0.17, 0.2, 0.13, col, (0, 0, -0.04), X90, seg=22, bevel=0.02)
        g.torus(0.15, 0.04, 'black', at=(0, 0, 0.035), r=X90, seg=24, sides=8)
        g.cyl(0.13, 0.13, 0.02, 'black', (0, 0, 0.022), X90, seg=24, bevel=0)
        g.tube([(-0.09, 0.055, 0.035), (0, 0.075, 0.035), (0.09, 0.055, 0.035)], 0.008, 'greyDark', sides=4)
        m.put(g, at=(0, 0.9, s * 0.585), r=(-0.36, 0 if s > 0 else PI, 0) if s > 0 else (0.36, 0, 0))
    g = M()
    g.cyl(0.165, 0.165, 0.04, 'white', (0, 0, 0), X90, seg=26, bevel=0.012)
    icon(g)
    m.put(g, at=(0, 0.42, 0.655), r=(0.02, 0, 0))
    return m


def ic_bottle(g):
    g.prism([(-0.038, -0.11), (0.038, -0.11), (0.038, 0.02), (0.016, 0.055), (0.016, 0.11), (-0.016, 0.11), (-0.016, 0.055), (-0.038, 0.02)], 0.022, 'greenDark', at=(0, 0, 0.022), bevel=0.006)
    bx(g, 0.055, 0.045, 0.012, 'lime', (0, -0.04, 0.036), bevel=0)


def ic_can(g):
    bx(g, 0.072, 0.15, 0.022, 'orange', (-0.045, -0.01, 0.022), bevel=0.012)
    bx(g, 0.074, 0.022, 0.012, 'metalDark', (-0.045, 0.03, 0.036), bevel=0)
    g.prism([(0.018, -0.09), (0.085, -0.09), (0.085, 0.02), (0.067, 0.05), (0.067, 0.085), (0.036, 0.085), (0.036, 0.05), (0.018, 0.02)], 0.022, 'blue', at=(0, 0, 0.022), bevel=0.006)


def ic_paper(g):
    g.prism([(-0.072, -0.1), (0.072, -0.1), (0.072, 0.06), (0.03, 0.102), (-0.072, 0.102)], 0.02, 'sky', at=(0, 0, 0.022), bevel=0.005)
    for y, w in ((0.055, 0.07), (0.015, 0.1), (-0.025, 0.1), (-0.065, 0.07)):
        bx(g, w, 0.014, 0.012, 'blueDark', (-0.05 + w / 2, y, 0.034), bevel=0)


reg_as('igloo_green', igloo, 'green', 'greenDark', ic_bottle)
reg_as('igloo_yellow', igloo, 'yellow', 'orange', ic_can)
reg_as('igloo_blue', igloo, 'blue', 'blueDark', ic_paper)


@reg
def meter():
    m = M()
    m.box(0.36, 0.07, 0.3, 'greyDark', (0, 0.035, 0), bevel=0.025)
    m.box(0.3, 0.88, 0.24, 'blueDark', (0, 0.5, 0), bevel=0.055)
    m.box(0.4, 0.54, 0.3, 'blue', (0, 1.19, 0), bevel=0.085)
    m.box(0.44, 0.06, 0.34, 'metal', (0, 1.485, 0), bevel=0.025)
    m.loft([(1.5, 0.2, 0.15), (1.56, 0.16, 0.13), (1.585, 0.05, 0.05)], 'blueDark', power=4, seg=20)
    # screen, keys and slots
    m.box(0.27, 0.15, 0.035, 'dark', (0, 1.33, 0.145), bevel=0.012)
    bx(m, 0.23, 0.11, 0.012, 'seaLight', (0, 1.33, 0.165), bevel=0.004)
    for x, w in ((-0.05, 0.09), (0.045, 0.05)): bx(m, w, 0.018, 0.008, 'blueDark', (x, 1.35, 0.172), bevel=0)
    bx(m, 0.14, 0.018, 0.008, 'blueDark', (-0.02, 1.31, 0.172), bevel=0)
    for i in range(3):
        for j in range(2):
            m.cyl(0.026, 0.026, 0.03, ('white', 'white', 'lime')[i] if j else 'white', (-0.11 + i * 0.065, 1.2 - j * 0.066, 0.155), X90, seg=10)
    m.box(0.07, 0.13, 0.035, 'metal', (0.12, 1.17, 0.145), bevel=0.012)
    bx(m, 0.012, 0.06, 0.012, 'black', (0.12, 1.175, 0.164), bevel=0)
    m.box(0.26, 0.06, 0.05, 'metal', (0, 1.02, 0.14), bevel=0.018)
    bx(m, 0.2, 0.014, 0.012, 'black', (0, 1.02, 0.166), bevel=0)
    bx(m, 0.13, 0.09, 0.006, 'white', (0, 0.99, 0.17), (0.12, 0, 0), bevel=0)        # a ticket hanging out
    m.box(0.2, 0.14, 0.035, 'metalDark', (0, 0.62, 0.118), bevel=0.014)
    m.ball(0.02, 'gold', (0.06, 0.62, 0.14), s=(1, 1, 0.6), seg=8)
    # P sign
    m.cyl(0.025, 0.025, 0.2, 'metalDark', (0, 1.66, 0), seg=10)
    m.box(0.34, 0.34, 0.07, 'blueDark', (0, 1.9, 0), bevel=0.028)
    m.box(0.29, 0.29, 0.085, 'white', (0, 1.9, 0), bevel=0.018)
    bx(m, 0.265, 0.265, 0.1, 'blue', (0, 1.9, 0), bevel=0.01)
    for s in (-1, 1): m.put(letters('P', 0.18, 'white', 0.02, 0.22), at=(0.006 * s, 1.9, s * 0.055), ry=0 if s > 0 else PI)
    return m.ground()


@reg
def barrier_post():
    m = M()
    m.box(0.46, 0.08, 0.46, 'stoneDark', (0, 0.04, 0), bevel=0.028)
    m.box(0.34, 0.92, 0.3, 'yellow', (0, 0.54, 0), bevel=0.07)
    m.box(0.37, 0.07, 0.33, 'dark', (0, 0.16, 0), bevel=0.025)
    m.box(0.37, 0.09, 0.33, 'dark', (0, 1.03, 0), bevel=0.035)
    m.loft([(1.06, 0.14, 0.12), (1.11, 0.11, 0.1), (1.13, 0.03, 0.03)], 'dark', power=3, seg=16)
    m.ball(0.055, 'orange', (0, 1.16, 0), s=(1, 1.1, 1), seg=12)
    m.cyl(0.13, 0.13, 0.04, 'metalDark', (0, 0.88, 0.16), X90, seg=20)
    m.cyl(0.05, 0.05, 0.1, 'metal', (0, 0.88, 0.19), X90, seg=12)
    bx(m, 0.2, 0.28, 0.025, 'metal', (0, 0.46, 0.152), bevel=0.01)
    for y in (0.54, 0.5, 0.46): bx(m, 0.13, 0.015, 0.012, 'greyDark', (0, y, 0.167), bevel=0)
    m.ball(0.018, 'dark', (0.05, 0.38, 0.168), s=(1, 1, 0.6), seg=8)
    m.meta = dict(pivot=[0, 0.88, 0.26])
    return m


@reg
def barrier_arm():
    m = M()
    m.cyl(0.11, 0.11, 0.07, 'dark', (0, 0, 0), X90, seg=20)
    m.cyl(0.04, 0.04, 0.09, 'metal', (0, 0, 0), X90, seg=12)
    n = 8; x0, x1 = 0.08, 3.0; w = (x1 - x0) / n
    for i in range(n):
        m.box(w + 0.002, 0.11, 0.055, ('red', 'white')[i % 2], (x0 + w * (i + 0.5), 0, 0), bevel=0.012)
    m.box(0.06, 0.135, 0.075, 'dark', (3.0, 0, 0), bevel=0.022)
    for x in (0.92, 1.65, 2.38):
        m.cyl(0.032, 0.032, 0.02, 'orange', (x, 0, 0.03), X90, seg=10)
    # stub and counterweight behind the pivot
    m.box(0.3, 0.07, 0.045, 'metalDark', (-0.14, 0, 0), bevel=0.012)
    m.box(0.18, 0.18, 0.09, 'dark', (-0.3, 0, 0), bevel=0.035)
    return m


def arrow_board(m, y, ang, col, length=0.62, seed=0):
    g = M(); h = 0.19
    pts = [(-0.14, -h / 2), (length - 0.15, -h / 2), (length - 0.15, -h / 2 - 0.035), (length + 0.06, 0.0), (length - 0.15, h / 2 + 0.035), (length - 0.15, h / 2), (-0.14, h / 2), (-0.11, 0.0)]
    g.prism(pts, 0.052, col, bevel=0.012)
    for x in (-0.03, 0.03):
        for s in (-1, 1): g.ball(0.016, 'metalDark', (x, 0, s * 0.028), s=(1, 1, 0.6), seg=6)
    for s in (-1, 1):                                        # painted border lines
        for yy in (-0.058, 0.058):
            bx(g, length - 0.34, 0.012, 0.006, 'woodDark', (length * 0.5 - 0.06, yy, s * 0.027), bevel=0)
    m.put(g, at=(0, y, 0), r=(0, ang, 0.02 * (seed % 3 - 1)))


@reg
def signpost():
    m = M()
    m.box(0.11, 2.12, 0.11, 'woodDark', (0, 1.06, 0), bevel=0.028)
    m.loft([(2.1, 0.075, 0.075), (2.13, 0.08, 0.08), (2.2, 0.02, 0.02)], 'woodDark', power=6, seg=16, curve=False, smooth=30)
    m.ball(0.035, 'gold', (0, 2.22, 0), seg=8)
    arrow_board(m, 1.95, 0.12, 'woodPale', 0.66, 0)
    arrow_board(m, 1.7, PI - 0.35, 'seaLight', 0.6, 1)
    arrow_board(m, 1.45, -0.55, 'cream', 0.56, 2)
    for i in range(7):
        a = i / 7 * 2 * PI
        m.ball(0.075 + 0.02 * (i % 2), 'stone' if i % 3 else 'stoneDark', (math.cos(a) * 0.14, 0.03, math.sin(a) * 0.14), s=(1.1, 0.7, 1), seg=8)
    return m.ground()


@reg
def bollard():
    m = M()
    m.lathe([(0, 0), (0.13, 0.0), (0.135, 0.03), (0.12, 0.09), (0.09, 0.11), (0.082, 0.14), (0.064, 0.62), (0.085, 0.65), (0.085, 0.68), (0.055, 0.71), (0.05, 0.74), (0.072, 0.76), (0.095, 0.82), (0.085, 0.89), (0.05, 0.935), (0, 0.95)], IRON, seg=16)
    m.torus(0.075, 0.018, 'gold', at=(0, 0.575, 0), seg=18, sides=6)
    m.torus(0.085, 0.01, 'gold', at=(0, 0.16, 0), seg=18, sides=5)
    return m


@reg
def planter():
    m = M(); rnd = random.Random(5)
    m.loft([(0.05, 0.53, 0.15), (0.1, 0.55, 0.165), (0.34, 0.59, 0.19)], 'white', power=8, seg=32, curve=False, smooth=30)
    m.loft([(0.33, 0.605, 0.205), (0.365, 0.61, 0.21), (0.395, 0.6, 0.2)], 'cream', power=8, seg=32, curve=False, smooth=40)
    for x in (-0.45, 0.45): m.box(0.16, 0.06, 0.3, 'terra', (x, 0.03, 0), bevel=0.018)
    for x in (-0.36, 0, 0.36):
        bx(m, 0.14, 0.14, 0.014, 'blue', (x, 0.2, 0.181), (0.15, 0, PI / 4), bevel=0.004)
        bx(m, 0.065, 0.065, 0.014, 'yellow', (x, 0.2, 0.188), (0.15, 0, PI / 4), bevel=0.003)
    m.box(1.14, 0.03, 0.36, 'woodDark', (0, 0.39, 0), bevel=0.01)
    for i in range(36):
        x = -0.54 + 1.08 * (i + rnd.random()) / 36; z = rnd.uniform(-0.13, 0.13); y = 0.43 + rnd.uniform(0, 0.09)
        bead(m, rnd.uniform(0.065, 0.09), ('green', 'greenDark', 'greenDeep')[i % 3], (x, y, z), (1.15, 0.6, 1.05), (rnd.uniform(-0.5, 0.5), rnd.uniform(0, 3), rnd.uniform(-0.5, 0.5)), smooth=40)
    for i, (x, z, y, c) in enumerate(((-0.46, 0.04, 0.6, 'red'), (-0.27, -0.07, 0.65, 'pink'), (-0.11, 0.08, 0.59, 'red'), (0.08, -0.04, 0.67, 'red'), (0.26, 0.07, 0.6, 'pink'), (0.43, -0.03, 0.63, 'red'), (0.53, 0.09, 0.53, 'red'), (-0.5, -0.09, 0.53, 'pink'))):
        m.tube([(x * 0.96, 0.44, z * 0.6), (x, y - 0.03, z)], 0.009, 'greenDark', curve=False, sides=4, caps=False)
        for k in range(7):
            a = k / 6 * 2 * PI; rr = 0.042 if k < 6 else 0
            p = (x + math.cos(a) * rr, y + (0.022 if k == 6 else 0.0), z + math.sin(a) * rr)
            bead(m, 0.035, c, p, (1, 0.8, 1))
        m.ball(0.011, 'lemon', (x, y + 0.05, z), seg=6)
    return m.ground()


@reg
def menupost():
    m = M()
    m.cyl(0.19, 0.22, 0.05, IRON, (0, 0.025, 0), seg=20)
    m.lathe([(0.09, 0.05), (0.045, 0.1), (0.032, 0.3), (0.028, 0.9)], IRON, seg=12)
    m.ball(0.045, 'gold', (0, 0.55, 0), s=(1, 0.7, 1), seg=10)
    g = M()
    g.box(0.54, 0.7, 0.055, 'woodDark', (0, 0, 0), bevel=0.02)
    bx(g, 0.45, 0.6, 0.03, 'dark', (0, -0.005, 0.022), bevel=0.006)
    bx(g, 0.58, 0.05, 0.09, 'wood', (0, 0.37, 0.005), bevel=0.018)
    # chalk: a cup of chocolate, lines of dishes and prices
    g.prism([(-0.075, 0.2), (0.045, 0.2), (0.032, 0.11), (-0.062, 0.11)], 0.012, 'white', at=(0, 0, 0.038), bevel=0.003)
    g.torus(0.028, 0.009, 'white', at=(0.055, 0.162, 0.04), r=X90, seg=12, sides=4)
    for x in (-0.04, 0.005):
        g.tube([(x, 0.22, 0.04), (x + 0.015, 0.245, 0.04), (x, 0.265, 0.04)], 0.006, 'sky', sides=4, steps=3)
    for i, (y, w, c) in enumerate(((0.04, 0.24, 'white'), (-0.04, 0.2, 'lemon'), (-0.12, 0.25, 'white'), (-0.2, 0.17, 'pinkLight'))):
        bx(g, w, 0.02, 0.008, c, (-0.17 + w / 2, y, 0.039), bevel=0)
        bx(g, 0.055, 0.02, 0.008, c, (0.145, y, 0.039), bevel=0)
    g.star(0.035, 0.012, 'gold', at=(0.14, 0.23, 0.038))
    m.put(g, at=(0, 1.16, 0.03), r=(-0.24, 0, 0))
    return m.ground()


@reg
def hydrant():
    m = M()
    m.lathe([(0, 0), (0.2, 0.0), (0.205, 0.05), (0.17, 0.08), (0.14, 0.1), (0.135, 0.52), (0.165, 0.54), (0.17, 0.59), (0.14, 0.62), (0.135, 0.66), (0.11, 0.73), (0.06, 0.775), (0, 0.79)], 'red', seg=20)
    for k in range(8):
        a = k / 8 * 2 * PI
        m.ball(0.018, 'gold', (math.sin(a) * 0.18, 0.07, math.cos(a) * 0.18), seg=6)
    m.cyl(0.04, 0.05, 0.06, 'gold', (0, 0.81, 0), seg=6, bevel=0.012, smooth=20)
    for s in (-1, 1):
        m.cyl(0.075, 0.085, 0.1, 'red', (s * 0.155, 0.4, 0), Z90, seg=14)
        m.cyl(0.085, 0.085, 0.045, 'gold', (s * 0.22, 0.4, 0), Z90, seg=14)
        m.cyl(0.03, 0.03, 0.03, 'metalDark', (s * 0.25, 0.4, 0), Z90, seg=6, bevel=0.006, smooth=20)
        m.tube([(s * 0.21, 0.33, 0.04), (s * 0.19, 0.24, 0.1), (s * 0.1, 0.27, 0.125)], 0.008, 'metalDark', sides=4)
    m.cyl(0.1, 0.11, 0.09, 'red', (0, 0.36, 0.14), X90, seg=18)
    m.cyl(0.11, 0.11, 0.045, 'gold', (0, 0.36, 0.195), X90, seg=18)
    m.cyl(0.04, 0.04, 0.035, 'metalDark', (0, 0.36, 0.23), X90, seg=6, bevel=0.007, smooth=20)
    m.torus(0.14, 0.016, 'redDark', at=(0, 0.19, 0), seg=22, sides=6)
    return m


@reg
def shopsign_blank():
    m = M()
    m.cyl(0.17, 0.2, 0.06, IRON, (-0.55, 0.03, 0), seg=18)
    m.lathe([(0.09, 0.06), (0.05, 0.12), (0.038, 0.4), (0.032, 2.3)], IRON, at=(-0.55, 0, 0), seg=12)
    m.ball(0.06, 'gold', (-0.55, 2.34, 0), seg=10)
    m.tube([(-0.55, 2.15, 0), (0.5, 2.15, 0)], 0.026, IRON, curve=False, sides=8)
    m.ball(0.042, 'gold', (0.52, 2.15, 0), seg=10)
    m.tube([(-0.55, 1.76, 0), (-0.4, 1.86, 0), (-0.24, 2.02, 0), (-0.02, 2.13, 0)], 0.018, IRON, sides=6)
    m.tube([(-0.4, 1.86, 0), (-0.34, 1.98, 0), (-0.42, 2.07, 0), (-0.48, 2.0, 0), (-0.43, 1.97, 0)], 0.012, IRON, sides=5, steps=3)
    for x in (-0.25, 0.33):
        for y in (2.11, 2.07, 2.03):
            m.torus(0.022, 0.007, 'metalDark', at=(x, y, 0), r=(PI / 2, 0 if y != 2.07 else PI / 2, 0), seg=10, sides=4)
    # the board: frame and a clean face on both sides for the game to write on
    cx, cy, bw, bh = 0.04, 1.73, 0.82, 0.54
    def outline(w, h, k=0.07):
        return [(-w / 2 + k, -h / 2), (w / 2 - k, -h / 2), (w / 2, -h / 2 + k), (w / 2, h / 2 - k), (w / 2 - k, h / 2), (0.12, h / 2), (0, h / 2 + 0.035), (-0.12, h / 2), (-w / 2 + k, h / 2), (-w / 2, h / 2 - k), (-w / 2, -h / 2 + k)]
    m.prism(outline(bw, bh), 0.06, 'woodDark', at=(cx, cy, 0), bevel=0.016)
    m.prism(outline(bw - 0.09, bh - 0.09, 0.05), 0.076, 'cream', at=(cx, cy, 0), bevel=0.008)
    for x in (-0.33, 0.33):
        for y in (-0.19, 0.19):
            for s in (-1, 1): m.ball(0.018, 'gold', (cx + x, cy + y, s * 0.039), s=(1, 1, 0.5), seg=8)
    m.meta = dict(board=[cx, cy, 0.04], size=[0.7, 0.42])
    g = m.ground(); return g


@reg
def container():
    m = M(); c, d = 'greenDark', 'greenDeep'
    m.loft([(0.2, 0.62, 0.4), (0.26, 0.66, 0.44), (1.02, 0.74, 0.52)], c, power=9, seg=28, curve=False, smooth=35)
    m.loft([(1.0, 0.77, 0.55), (1.055, 0.775, 0.555), (1.07, 0.77, 0.55)], d, power=9, seg=28, curve=False, smooth=30)
    m.loft([(1.072, 0.76, 0.545), (1.13, 0.74, 0.53), (1.2, 0.62, 0.44), (1.235, 0.4, 0.28), (1.245, 0.05, 0.05)], d, power=5, seg=24, smooth=60, steps=2)
    for x in (-0.33, 0, 0.33):
        m.box(0.07, 0.035, 0.6, c, (x, 1.228 if x == 0 else 1.212, 0), bevel=0.014)
    for x in (-0.46, 0, 0.46):
        m.box(0.09, 0.68, 0.05, d, (x, 0.62, 0.48), (0.105, 0, 0), bevel=0.02)
        m.box(0.09, 0.68, 0.05, d, (x, 0.62, -0.48), (-0.105, 0, 0), bevel=0.02)
    m.tube([(-0.5, 1.02, 0.56), (-0.45, 1.05, 0.63), (0.45, 1.05, 0.63), (0.5, 1.02, 0.56)], 0.026, 'black', curve=False, sides=8)
    for s in (-1, 1):
        m.cyl(0.045, 0.045, 0.12, 'metalDark', (s * 0.775, 0.88, 0), Z90, seg=12)
        m.box(0.035, 0.18, 0.2, d, (s * 0.72, 0.88, 0), bevel=0.012)
        for z in (-0.3, 0.3):
            m.box(0.11, 0.15, 0.08, 'metalDark', (s * 0.5, 0.2, z), bevel=0.02)
            w = wheel(0.11, 0.09, hub='grey', cap='metalDark', wall=None, lite=True); m.put(w, at=(s * 0.53, 0.11, z), ry=0)
    g = M(); bx(g, 0.34, 0.22, 0.02, 'white', bevel=0.008)
    for k in range(3):
        a = k * 2 * PI / 3 + PI / 2
        g.prism([(-0.035, -0.012), (0.02, -0.012), (0.02, -0.03), (0.058, 0.0), (0.02, 0.03), (0.02, 0.012), (-0.035, 0.012)], 0.01, 'greenDark',
                at=(math.cos(a) * 0.055, math.sin(a) * 0.055 - 0.004, 0.014), r=(0, 0, a + PI / 2), bevel=0)
    m.put(g, at=(0.23, 0.72, 0.507), r=(0.105, 0, 0))
    return m.ground()

# ------------------------------------------------------------------ plaza

def ribbed(m, prof, c, at=(0, 0, 0), seg=48, n=16, depth=0.05, smooth=35):
    """A lathe with scallops round it: prof = [(radius, y, how much of the scallop), ...]."""
    v, f, cols = [], [], []
    for r, y, k in prof:
        for i in range(seg):
            a = i / seg * 2 * PI; rr = r * (1 + depth * k * (abs(math.sin(a * n / 2)) - 0.6))
            v.append((math.sin(a) * rr, y, math.cos(a) * rr))
    for j in range(len(prof) - 1):
        for i in range(seg):
            l = (i + 1) % seg; f.append((j * seg + i, j * seg + l, (j + 1) * seg + l, (j + 1) * seg + i))
            cols.append(c[min(j, len(c) - 1)] if isinstance(c, list) else c)
    m.raw(v, f, cols, smooth, at)


@reg
def fountain():
    m = M(); st, sd = 'stone', 'stoneDark'
    # the basin: nothing inside below the rim, the game puts water at 0.42
    m.lathe([(2.47, 0.0), (2.49, 0.08), (2.41, 0.12), (2.38, 0.17), (2.38, 0.54), (2.45, 0.58), (2.495, 0.63), (2.5, 0.67), (2.46, 0.72),
             (2.14, 0.72), (2.1, 0.69), (2.1, 0.14), (2.04, 0.08), (0, 0.08)],
            [sd, sd, sd, st, st, st, st, st, 'cream', 'cream', st, 'sea', 'seaLight'], seg=48, smooth=35)
    for i in range(16):                                       # blue and yellow tiles round the wall
        a = (i + 0.5) / 16 * 2 * PI
        g = M()
        bx(g, 0.22, 0.22, 0.03, 'blue', (0, 0, 0), (0, 0, PI / 4), bevel=0.01)
        bx(g, 0.12, 0.12, 0.03, 'white', (0, 0, 0.008), (0, 0, PI / 4), bevel=0.006)
        g.ball(0.035, 'yellow', (0, 0, 0.024), s=(1, 1, 0.5), seg=8)
        m.put(g, at=(math.sin(a) * 2.385, 0.355, math.cos(a) * 2.385), ry=a)
        b = i / 16 * 2 * PI
        m.box(0.12, 0.42, 0.07, st, (math.sin(b) * 2.385, 0.355, math.cos(b) * 2.385), (0, b, 0), bevel=0.025)
    # middle pillar and two scalloped bowls
    m.lathe([(0.62, 0.08), (0.64, 0.2), (0.5, 0.27), (0.4, 0.3), (0.27, 0.42), (0.36, 0.66), (0.33, 0.78), (0.19, 0.98), (0.21, 1.1), (0.31, 1.18), (0.27, 1.24)], st, seg=24)
    m.torus(0.37, 0.04, sd, at=(0, 0.66, 0), seg=28, sides=6)
    ribbed(m, [(0.3, 1.2, 0), (0.62, 1.27, 0.6), (1.02, 1.42, 1), (1.17, 1.52, 1), (1.2, 1.58, 1), (1.12, 1.6, 1), (1.04, 1.55, 1), (0.6, 1.47, 0.3), (0, 1.45, 0)], [st] * 5 + ['cream', st, 'sea', 'seaLight'], seg=64, n=16, depth=0.07)
    m.lathe([(0.24, 1.46), (0.15, 1.6), (0.2, 1.76), (0.13, 1.96), (0.15, 2.04), (0.22, 2.1), (0.18, 2.16)], st, seg=20)
    ribbed(m, [(0.18, 2.11, 0), (0.4, 2.17, 0.6), (0.62, 2.28, 1), (0.69, 2.36, 1), (0.63, 2.38, 1), (0.56, 2.33, 1), (0.3, 2.28, 0.2), (0, 2.27, 0)], [st] * 3 + ['cream', st, 'sea', 'seaLight'], seg=48, n=12, depth=0.08)
    m.lathe([(0.14, 2.28), (0.08, 2.42), (0.11, 2.52), (0.07, 2.6), (0.09, 2.63)], st, seg=16)
    m.ball(0.14, sd, (0, 2.74, 0), s=(1, 1.15, 1), seg=16)
    for i in range(6):
        a = i / 6 * 2 * PI
        m.ball(0.055, sd, (math.sin(a) * 0.09, 2.68, math.cos(a) * 0.09), s=(0.8, 1.5, 0.8), seg=8)
    m.cyl(0.035, 0.05, 0.09, 'gold', (0, 2.92, 0), seg=10)
    for i in range(4):                                        # little brass spouts on the pillar
        a = i * PI / 2 + PI / 4
        m.ball(0.09, sd, (math.sin(a) * 0.33, 0.72, math.cos(a) * 0.33), seg=10)
        m.tube([(math.sin(a) * 0.36, 0.72, math.cos(a) * 0.36), (math.sin(a) * 0.55, 0.73, math.cos(a) * 0.55), (math.sin(a) * 0.62, 0.66, math.cos(a) * 0.62)], 0.035, 'gold', sides=8, steps=3)
    m.meta = dict(spout=2.97)
    return m


def fir_tier(m, y, r, h, col, n=11, phase=0.0, seed=0):
    """One skirt of fir branches: drooping points round a cone."""
    rnd = random.Random(seed); N = n * 4
    wave = [0.0, 0.55, 1.0, 0.55]                            # tip .. valley .. tip
    tips = []
    rim, mid = [], []
    for i in range(N):
        a = i / N * 2 * PI + phase; k = wave[i % 4]
        rr = r * (1.0 - 0.2 * k) * (1 + (rnd.uniform(-0.035, 0.035) if i % 4 == 0 else 0))
        yy = y + 0.15 * h * k + (0.07 * h if i % 4 else 0)
        rim.append((math.sin(a) * rr, yy, math.cos(a) * rr))
        mid.append((math.sin(a) * rr * 0.62, y + h * 0.42 + 0.06 * h * k, math.cos(a) * rr * 0.62))
        if i % 4 == 0: tips.append((math.sin(a) * rr, yy, math.cos(a) * rr))
    top = [(math.sin(i / N * 2 * PI + phase) * r * 0.16, y + h, math.cos(i / N * 2 * PI + phase) * r * 0.16) for i in range(N)]
    under = [(x * 0.3, y + 0.34 * h, z * 0.3) for x, _, z in rim]
    v = under + rim + mid + top; f = []
    for j in range(3):
        for i in range(N):
            l = (i + 1) % N; f.append((j * N + i, j * N + l, (j + 1) * N + l, (j + 1) * N + i))
    cols = [dark(col, 0.82)] * N + [col] * (2 * N)
    m.raw(v, f, cols, 50)
    return tips


@reg
def xmastree():
    m = M()
    # big red pot
    m.lathe([(0, 0), (0.66, 0.0), (0.7, 0.04), (0.9, 0.8), (0.99, 0.83), (1.0, 0.99), (0.93, 1.02), (0.86, 0.99), (0.82, 0.9), (0, 0.9)],
            ['red', 'red', 'red', 'red', 'red', 'red', 'red', 'red', 'woodDark'], seg=32, smooth=40)
    m.torus(0.73, 0.04, 'gold', at=(0, 0.16, 0), seg=32, sides=6)
    m.torus(0.985, 0.035, 'gold', at=(0, 0.84, 0), seg=36, sides=6)
    for i in range(10):
        a = (i + 0.5) / 10 * 2 * PI
        m.star(0.14, 0.04, 'gold', at=(math.sin(a) * 0.815, 0.49, math.cos(a) * 0.815), r=(-0.0, a, 0), bevel=0.01)
    bow(m, (0, 0.82, 1.04), 2.4, 'gold')
    m.cyl(0.19, 0.27, 1.0, 'woodDark', (0, 1.3, 0), seg=12)
    tiers = [(1.45, 1.95, 1.25), (2.2, 1.72, 1.2), (2.95, 1.49, 1.15), (3.65, 1.26, 1.1), (4.33, 1.03, 1.02), (4.98, 0.8, 0.95), (5.6, 0.56, 0.9)]
    rnd = random.Random(12)
    baubles = ['red', 'gold', 'blue', 'white', 'magenta', 'orange', 'sky']
    for i, (y, r, h) in enumerate(tiers):
        tips = fir_tier(m, y, r, h, ('greenDeep', 'greenDark')[i % 2], n=13 - i, phase=i * 0.37, seed=i)
        for k, t in enumerate(tips):
            if (k + i) % 2 == 0:
                c = baubles[(k // 2 + i * 3) % len(baubles)]
                p = V(t[0] * 0.97, t[1] - 0.14, t[2] * 0.97)
                m.cyl(0.025, 0.025, 0.05, 'gold', p + V(0, 0.115, 0), seg=6, bevel=0)
                m.ball(0.11, c, p, seg=10)
            else:
                bead(m, 0.042, 'lemon', (t[0], t[1] - 0.01, t[2]))
    # garlands of little balls, swagged between the tiers
    for i, (y, r, h) in enumerate(tiers[:-1]):
        col = ('gold', 'white', 'red', 'sky', 'gold', 'white')[i]
        nsw = 7 - i // 2; per = 7
        for k in range(nsw):
            for j in range(per):
                t = j / per; a = (k + t) / nsw * 2 * PI + i * 0.6
                sag = math.sin(PI * t)
                rr = r * (0.74 + 0.05 * sag); yy = y + h * (0.44 - 0.16 * sag)
                bead(m, 0.054, col, (math.sin(a) * rr, yy, math.cos(a) * rr))
    m.cyl(0.03, 0.06, 0.35, 'greenDeep', (0, 6.5, 0), seg=8)
    big_star(m, (0, 6.69, 0), 0.32)
    return m


def big_star(m, at, R, gem=True):
    """A plump five-pointed star, faceted front and back. R = radius to the tips."""
    pts = []
    for i in range(10):
        a = PI / 2 + i / 10 * 2 * PI; k = R if i % 2 == 0 else R * 0.47
        pts.append((math.cos(a) * k, math.sin(a) * k))
    th, peak = R * 0.09, R * 0.27
    v = [(x, y, th) for x, y in pts] + [(x, y, -th) for x, y in pts] + [(0, 0, peak), (0, 0, -peak)]
    f, cols = [], []
    for i in range(10):
        j = (i + 1) % 10
        f.append((i, j, 20)); cols.append('gold' if i % 2 == 0 else 'yellow')
        f.append((j + 10, i + 10, 21)); cols.append('gold' if i % 2 == 0 else 'yellow')
        f.append((i, i + 10, j + 10, j)); cols.append('gold')
    m.raw(v, f, cols, 0, at)
    edge = [V(x, y, 0) + V(*at) for x, y in pts]
    m.tube(edge, R * 0.045, 'gold', closed=True, curve=False, sides=6)
    if gem:
        for s in (-1, 1): m.ball(R * 0.13, 'lemon', V(0, 0, s * peak) + V(*at), s=(1, 1, 0.55), seg=12)


@reg
def star_big():
    m = M(); big_star(m, (0, 0, 0), 0.63); return m.center()


def doll(m, at, robe, trim, h=0.85, lean=0.0, arms='pray', ry=0.0):
    """A simple wooden-peg figure for the nativity."""
    g = M(); s = h / 0.85
    g.lathe([(0, 0), (0.19, 0.0), (0.2, 0.04), (0.165, 0.25), (0.115, 0.46), (0.11, 0.54), (0.06, 0.61), (0, 0.62)], robe, seg=18, smooth=50)
    g.torus(0.19, 0.022, trim, at=(0, 0.045, 0), seg=22, sides=6)
    g.ball(0.125, 'skin', (0, 0.71, 0.01), seg=16)
    for x in (-0.042, 0.042):
        g.ball(0.016, 'black', (x, 0.73, 0.128), s=(1, 1.2, 0.6), seg=8)
        g.ball(0.022, 'pinkLight', (x * 1.75, 0.69, 0.113), s=(1, 0.8, 0.5), seg=8)
    g.tube([(-0.03, 0.674, 0.128), (0, 0.66, 0.132), (0.03, 0.674, 0.128)], 0.007, 'terraDark', sides=4, steps=3)
    if arms == 'pray':
        for x in (-1, 1):
            g.tube([(x * 0.11, 0.52, 0.02), (x * 0.13, 0.38, 0.11), (x * 0.025, 0.43, 0.175)], [0.05, 0.045, 0.03], robe, sides=8, steps=3)
            g.ball(0.032, 'skin', (x * 0.02, 0.44, 0.18), s=(0.7, 1.3, 1), seg=8)
    m.put(g, at=at, r=(lean, ry, 0), s=s)


@reg
def belen():
    m = M(); wood, wd = 'wood', 'woodDark'
    rnd = random.Random(4)
    # floor of straw on a wooden base
    m.box(2.4, 0.1, 1.5, wd, (0, 0.05, 0), bevel=0.03)
    m.box(2.28, 0.05, 1.38, 'sandDark', (0, 0.11, 0), bevel=0.02)
    for i in range(80):
        x, z = rnd.uniform(-1.08, 1.08), rnd.uniform(-0.64, 0.64); a = rnd.uniform(0, PI)
        m.tube([(x - math.cos(a) * 0.07, 0.14, z - math.sin(a) * 0.07), (x + math.cos(a) * 0.07, 0.143 + rnd.uniform(0, 0.012), z + math.sin(a) * 0.07)], 0.008, ('yellow', 'sand', 'gold')[i % 3], curve=False, sides=3, caps=False)
    # posts, plank back wall and side half walls
    for x in (-1.06, 1.06):
        m.tube([(x, 0.1, 0.5), (x * 0.99, 1.45, 0.52)], 0.06, wd, curve=False, sides=8)
        m.tube([(x, 0.1, -0.6), (x, 1.62, -0.6)], 0.06, wd, curve=False, sides=8)
    for i in range(11):
        x = -1.0 + i * 0.2; hh = 1.82 - abs(x) * 0.42 - 0.1
        m.box(0.185, hh, 0.07, wood if i % 2 else mix('wood', 'woodDark', 0.35), (x, 0.1 + hh / 2, -0.62), (0, 0, rnd.uniform(-0.008, 0.008)), bevel=0.015)
    for s in (-1, 1):
        for y in (0.32, 0.56):
            m.tube([(s * 1.06, y, -0.58), (s * 1.06, y + 0.02, 0.48)], 0.04, wood, curve=False, sides=6)
    m.tube([(-1.1, 1.45, 0.53), (0, 1.94, 0.53), (1.1, 1.45, 0.53)], 0.055, wd, curve=False, sides=8)
    # thatched roof: two slopes with shaggy edges
    for s in (-1, 1):
        def slope(u, v, s=s):
            x = s * lerp(0.0, 1.32, u); y = lerp(2.04, 1.43, u) + 0.025 * math.sin(v * 23 + u * 3) + 0.02 * math.sin(u * 31)
            return (x, y, lerp(-0.76, 0.68, v))
        shell(m, (lambda u, v, f=slope: f(1 - u, v)) if s > 0 else slope, 8, 8, 0.09, 'sandDark', smooth=30)
        for row, u in enumerate((0.98, 0.67, 0.36)):
            for k in range(17):
                v = (k + 0.5 * (row % 2)) / 16.5
                x = s * lerp(0.0, 1.32, u); y = lerp(2.04, 1.43, u) + 0.1; z = lerp(-0.76, 0.68, min(v, 1))
                m.tube([(x - s * 0.22, y + 0.11, z), (x + s * 0.06, y - 0.035 - rnd.uniform(0, 0.03), z + rnd.uniform(-0.02, 0.02))], [0.035, 0.014], ('sand', 'yellow', 'sandDark')[(k + row) % 3], curve=False, sides=4, caps=False)
    m.tube([(0, 2.1, -0.78), (0, 2.1, 0.7)], 0.07, 'sand', curve=False, sides=8)
    big_star(m, (0, 2.32, 0.6), 0.2)
    for k in range(3):
        m.tube([(-0.04 - k * 0.04, 2.2, 0.58), (-0.25 - k * 0.12, 2.1 - k * 0.035, 0.57)], [0.02, 0.006], 'yellow', curve=False, sides=4)
    # manger with the baby
    for x in (-0.19, 0.19):
        m.tube([(x, 0.12, 0.08), (x, 0.42, 0.36)], 0.025, wd, curve=False, sides=6)
        m.tube([(x, 0.12, 0.36), (x, 0.42, 0.08)], 0.025, wd, curve=False, sides=6)
    m.prism([(-0.13, 0.0), (0.13, 0.0), (0.2, 0.16), (-0.2, 0.16)], 0.52, wood, at=(0, 0.3, 0.22), r=(0, PI / 2, 0), bevel=0.02)
    for i in range(34):
        x, z = rnd.uniform(-0.23, 0.23), rnd.uniform(0.07, 0.37)
        m.tube([(x * 0.8, 0.45, z), (x * 1.25, 0.49 + rnd.uniform(-0.02, 0.03), z + rnd.uniform(-0.05, 0.05))], 0.009, ('yellow', 'gold', 'sand')[i % 3], curve=False, sides=3, caps=False)
    m.loft([(-0.17, 0.02, 0.02), (-0.13, 0.075, 0.06), (0.02, 0.095, 0.075), (0.12, 0.07, 0.06), (0.15, 0.02, 0.02)], 'white', at=(-0.03, 0.52, 0.22), r=(0, 0, -PI / 2), seg=14)
    for x in (-0.1, -0.02): m.torus(0.085, 0.01, 'blueLight', at=(x, 0.52, 0.22), r=Z90, seg=14, sides=5)
    m.ball(0.085, 'skin', (0.17, 0.555, 0.22), seg=14)
    for z in (0.19, 0.25): m.ball(0.01, 'black', (0.19, 0.636, z), s=(1, 0.5, 1), seg=6)
    m.torus(0.11, 0.012, 'gold', at=(0.23, 0.56, 0.22), r=(0, 0, PI / 2 - 0.25), seg=22, sides=6)
    # Mary kneeling a little, in blue with a white veil
    g = M()
    doll(g, (0, 0, 0), 'blue', 'gold', 0.82)
    g.loft([(0.53, 0.135, 0.07, 0, -0.09), (0.66, 0.155, 0.11, 0, -0.065), (0.75, 0.155, 0.135, 0, -0.04), (0.83, 0.12, 0.12, 0, -0.01), (0.865, 0.02, 0.02, 0, 0.01)], 'sky', seg=18)
    g.tube([(-0.13, 0.66, 0.06), (-0.11, 0.8, 0.1), (0, 0.85, 0.115), (0.11, 0.8, 0.1), (0.13, 0.66, 0.06)], 0.022, 'white', sides=6)
    m.put(g, at=(-0.62, 0.12, 0.2), ry=0.6, s=1.14)
    # Joseph, taller, with beard and staff
    g = M()
    doll(g, (0, 0, 0), 'terraDark', 'woodPale', 0.98, arms='none')
    g.ball(0.11, 'woodDark', (0, 0.73, -0.03), s=(1.1, 1.1, 1.0), seg=14)
    g.ball(0.085, 'woodDark', (0, 0.64, 0.075), s=(1.15, 0.95, 0.75), seg=12)
    g.ball(0.02, 'terra', (0, 0.695, 0.135), seg=8)
    for x in (-0.035, 0.035): g.ball(0.03, 'woodDark', (x, 0.677, 0.122), s=(1.3, 0.7, 0.8), seg=8)
    g.tube([(0.11, 0.52, 0.0), (0.2, 0.38, 0.06), (0.245, 0.45, 0.14)], [0.052, 0.045, 0.033], 'terraDark', sides=8, steps=3)
    g.tube([(-0.11, 0.52, 0.0), (-0.16, 0.37, 0.07), (-0.04, 0.38, 0.17)], [0.052, 0.045, 0.033], 'terraDark', sides=8, steps=3)
    g.ball(0.035, 'skin', (-0.035, 0.385, 0.175), seg=8); g.ball(0.035, 'skin', (0.25, 0.45, 0.15), seg=8)
    g.tube([(0.26, 0.02, 0.17), (0.25, 0.76, 0.14), (0.23, 0.86, 0.14), (0.17, 0.88, 0.14), (0.14, 0.83, 0.14)], 0.022, wd, sides=6, steps=3)
    g.torus(0.13, 0.025, 'gold', at=(0, 0.4, 0), seg=20, sides=6)
    m.put(g, at=(0.7, 0.12, 0.1), ry=-0.6, s=1.14)
    # the ox, lying behind and looking in
    ox, od = 'woodPale', 'wood'
    g = M()
    g.clay([('ball', 0.23, (0.0, 0.2, 0.0), (1.35, 0.95, 0.95)), ('ball', 0.2, (-0.22, 0.2, 0.0)), ('ball', 0.19, (0.2, 0.23, 0.0))], ox, voxel=0.04, smooth_iter=3, keep=0.25)
    g.tube([(0.24, 0.3, 0.02), (0.34, 0.44, 0.06), (0.38, 0.52, 0.09)], [0.14, 0.11, 0.1], ox, sides=10, steps=3)
    g.ball(0.14, ox, (0.4, 0.56, 0.11), s=(1.0, 0.95, 1.05), seg=16)
    g.ball(0.095, 'pinkLight', (0.45, 0.49, 0.21), s=(1.15, 0.85, 1), seg=14)
    for k in (-1, 1):
        g.ball(0.014, 'terraDark', (0.45 + k * 0.045, 0.505, 0.302), seg=6)
        g.ball(0.02, 'black', (0.4 + k * 0.072, 0.615, 0.222), s=(1, 1.2, 0.7), seg=8)
        g.tube([(0.4 + k * 0.09, 0.65, 0.08), (0.4 + k * 0.17, 0.69, 0.08), (0.4 + k * 0.18, 0.77, 0.1)], [0.032, 0.025, 0.012], 'cream', sides=6, steps=3)
        g.ball(0.055, od, (0.4 + k * 0.165, 0.59, 0.07), s=(1.45, 0.6, 0.8), r=(0, 0, k * -0.35), seg=10)
    g.ball(0.05, od, (0.39, 0.69, 0.14), s=(1.2, 0.6, 0.8), seg=10)
    for x, z in ((0.22, 0.2), (-0.2, 0.2)):
        g.tube([(x, 0.1, z - 0.06), (x + 0.12, 0.05, z + 0.03)], 0.055, od, curve=False, sides=8)
        g.ball(0.048, 'woodDark', (x + 0.15, 0.048, z + 0.05), seg=8)
    g.tube([(-0.38, 0.24, 0.0), (-0.47, 0.14, 0.09), (-0.41, 0.04, 0.2)], 0.022, od, sides=6, steps=3)
    g.ball(0.05, 'woodDark', (-0.4, 0.045, 0.22), seg=8)
    m.put(g, at=(-0.44, 0.12, -0.3), ry=-0.12, s=1.38)
    bulbs(m, (-1.05, 1.4, 0.6), (0.0, 1.85, 0.62), sag=0.08, n=6, r=0.028)
    bulbs(m, (0.0, 1.85, 0.62), (1.05, 1.4, 0.6), sag=0.08, n=6, r=0.028)
    return m.ground()


@reg
def statue():
    m = M()
    br = tuple(mix('woodDark', 'greenDeep', 0.28)); brl = tuple(mix(br, 'gold', 0.3)); brd = tuple(dark(br, 0.78))
    # low stone step
    m.box(0.86, 0.09, 0.74, 'stoneDark', (0, 0.045, 0), bevel=0.025)
    m.box(0.68, 0.08, 0.58, 'stone', (0, 0.128, 0), bevel=0.022)
    y0 = 0.168
    for s, fz, fx in ((-1, 0.02, -0.09), (1, 0.09, 0.14)):    # one foot a little forward: at ease
        m.tube([(fx, y0 + 0.05, fz - 0.02), (s * 0.095, 0.55, 0.01 + fz * 0.3), (s * 0.09, 0.86, 0)], [0.062, 0.075, 0.095], brd, sides=12, steps=4)
        m.tube([(fx, y0 + 0.02, fz - 0.02), (fx, y0 + 0.3, fz - 0.02)], [0.078, 0.082], br, curve=False, sides=12)
        m.torus(0.078, 0.016, brl, at=(fx, y0 + 0.31, fz - 0.02), seg=16, sides=5)
        m.ball(0.08, br, (fx + s * 0.02, y0 + 0.045, fz + 0.07), s=(0.95, 0.65, 1.6), seg=14)
    # long coat, open at the bottom
    m.loft([(0.6, 0.245, 0.165), (0.66, 0.235, 0.16), (0.9, 0.175, 0.125), (1.02, 0.158, 0.11), (1.2, 0.2, 0.128, 0, 0.012), (1.34, 0.232, 0.132), (1.41, 0.19, 0.105), (1.45, 0.08, 0.075)], br, seg=28, power=2.3, steps=2)
    m.torus(0.163, 0.022, brl, at=(0, 1.02, 0), seg=28, sides=6, s=(1, 1, 0.72))
    bx(m, 0.075, 0.06, 0.03, 'gold', (0, 1.02, 0.128), bevel=0.012)
    # front opening, lapels and buttons
    m.tube([(0.012, 0.62, 0.163), (0.008, 0.9, 0.128), (0.006, 1.0, 0.115)], 0.011, brd, sides=4)
    for s in (-1, 1):
        m.tube([(s * 0.025, 1.06, 0.122), (s * 0.085, 1.24, 0.138), (s * 0.09, 1.36, 0.118), (s * 0.045, 1.43, 0.08)], [0.012, 0.028, 0.03, 0.016], brl, sides=6, flat=0.45, up=(0, 0, 1))
        for y, z in ((1.11, 0.122), (1.19, 0.14), (1.27, 0.143)):
            m.ball(0.019, 'gold', (s * 0.052, y, z), s=(1, 1, 0.65), seg=8)
        # shoulder boards
        m.ball(0.07, brl, (s * 0.215, 1.375, 0.0), s=(1.15, 0.42, 1.0), r=(0, 0, -s * 0.3), seg=12)
        for k in range(5):
            m.tube([(s * 0.275, 1.36, -0.05 + k * 0.025), (s * 0.285, 1.31, -0.05 + k * 0.025)], 0.01, 'gold', curve=False, sides=4)
    # sash across the chest
    m.tube([(-0.15, 1.36, 0.09), (-0.04, 1.24, 0.15), (0.07, 1.11, 0.13), (0.14, 1.03, 0.075)], 0.03, 'gold', sides=8, flat=0.35, up=(0, 0, 1))
    m.star(0.045, 0.02, 'gold', at=(0.115, 1.23, 0.135), r=(0, 0.3, 0), bevel=0.004)
    # right hand tucked behind the back, left hand resting on the sword
    m.tube([(-0.215, 1.34, 0), (-0.29, 1.12, -0.02), (-0.22, 0.99, -0.11), (-0.08, 0.99, -0.15)], [0.072, 0.058, 0.048, 0.04], br, sides=10, steps=4)
    m.ball(0.045, br, (-0.05, 0.99, -0.155), seg=10)
    m.tube([(0.215, 1.34, 0), (0.3, 1.14, 0.0), (0.3, 1.02, 0.11)], [0.072, 0.056, 0.042], br, sides=10, steps=4)
    m.torus(0.046, 0.013, brl, at=(0.3, 1.035, 0.098), r=(0.9, 0, 0), seg=14, sides=5)
    m.ball(0.05, br, (0.3, 0.995, 0.14), s=(1, 0.95, 1.05), seg=12)
    # sword: scabbard down to the step
    m.tube([(0.3, 0.955, 0.148), (0.33, 0.6, 0.165), (0.355, y0 + 0.015, 0.16)], [0.03, 0.026, 0.018], brd, sides=8, steps=3, flat=0.6, up=(0, 0, 1))
    m.tube([(0.235, 0.955, 0.148), (0.365, 0.955, 0.148)], 0.018, 'gold', curve=False, sides=8)
    m.tube([(0.245, 0.955, 0.155), (0.235, 1.02, 0.18), (0.29, 1.055, 0.165)], 0.011, 'gold', sides=6, steps=4)
    m.ball(0.026, 'gold', (0.298, 1.05, 0.145), seg=10)
    m.ball(0.022, 'gold', (0.357, y0 + 0.012, 0.16), seg=8)
    # neck, high collar and head
    m.cyl(0.058, 0.064, 0.09, br, (0, 1.475, 0.0), seg=14)
    m.lathe([(0.082, 1.43), (0.076, 1.485), (0.066, 1.49)], brl, seg=18)
    hy = 1.6
    m.ball(0.128, br, (0, hy, 0.0), s=(0.96, 1.06, 0.98), seg=24)
    # hair with a side parting, sideburns
    m.ball(0.128, brd, (0, hy + 0.035, -0.018), s=(1.04, 0.95, 1.04), seg=20)
    m.tube([(-0.09, hy + 0.09, 0.075), (-0.02, hy + 0.135, 0.085), (0.075, hy + 0.105, 0.07), (0.115, hy + 0.06, 0.045)], [0.022, 0.038, 0.034, 0.018], brd, sides=8, steps=4)
    for s in (-1, 1):
        m.ball(0.035, brd, (s * 0.113, hy - 0.015, 0.025), s=(0.55, 1.55, 0.9), seg=10)
        m.ball(0.03, br, (s * 0.124, hy - 0.005, -0.012), s=(0.6, 1.1, 0.9), seg=10)
        m.ball(0.015, brd, (s * 0.042, hy + 0.018, 0.122), s=(1, 1.25, 0.7), seg=8)
        m.ball(0.0055, 'gold', (s * 0.038, hy + 0.024, 0.1335), seg=6)
        m.tube([(s * 0.02, hy + 0.051, 0.12), (s * 0.048, hy + 0.062, 0.12), (s * 0.072, hy + 0.05, 0.108)], 0.008, brd, sides=5, steps=3)
        # the grand curled moustache
        m.tube([(s * 0.006, hy - 0.038, 0.132), (s * 0.04, hy - 0.052, 0.132), (s * 0.075, hy - 0.047, 0.116), (s * 0.095, hy - 0.022, 0.1), (s * 0.085, hy - 0.012, 0.102)], [0.018, 0.022, 0.015, 0.008, 0.005], brl, sides=8, steps=4)
        m.ball(0.022, br, (s * 0.068, hy - 0.022, 0.1), s=(1, 0.85, 0.7), seg=10)
    m.ball(0.028, br, (0, hy - 0.012, 0.128), s=(0.85, 1.05, 0.95), seg=12)
    m.tube([(-0.028, hy - 0.072, 0.112), (0, hy - 0.08, 0.117), (0.028, hy - 0.072, 0.112)], 0.0065, brd, sides=5, steps=3)
    lo, hi = m.bounds(); k = 1.75 / hi[1]
    g = M(); g.put(m, s=(1, k, 1))
    g.meta = dict(head=[0, 1.75, 0])
    return g


@reg
def cannon_base():
    m = M(); w, wd, iron = 'woodDark', 'wood', 'black'
    side = [(-0.6, 0.14), (0.5, 0.14), (0.5, 0.4), (0.36, 0.5), (0.13, 0.5), (0.1, 0.46), (0.03, 0.445), (-0.04, 0.46), (-0.07, 0.5), (-0.16, 0.5), (-0.2, 0.4), (-0.38, 0.4), (-0.38, 0.29), (-0.6, 0.29)]
    for s in (-1, 1):
        m.prism([(-z, y) for z, y in side][::-1], 0.11, wd, at=(s * 0.245, 0, 0), r=(0, PI / 2, 0), bevel=0.018)
        for z, y in ((0.36, 0.33), (0.03, 0.33), (-0.3, 0.25)):
            m.ball(0.03, iron, (s * 0.303, y, z), s=(0.6, 1, 1), seg=8)
        bx(m, 0.014, 0.045, 0.95, iron, (s * 0.303, 0.21, -0.02), bevel=0)
    for z in (0.34, -0.34):
        m.box(0.86, 0.11, 0.13, w, (0, 0.19, z), bevel=0.025)
        for s in (-1, 1):
            g = M()
            g.cyl(0.17, 0.17, 0.12, w, r=Z90, seg=20, bevel=0.025)
            g.torus(0.147, 0.022, iron, at=(s * 0.045, 0, 0), r=Z90, seg=20, sides=5)
            g.cyl(0.05, 0.05, 0.15, iron, r=Z90, seg=10)
            for k in range(4):
                a = k * PI / 4
                bx(g, 0.012, 0.26, 0.022, wd, (s * 0.06, 0, 0), (a, 0, 0), bevel=0)
            g.ball(0.035, 'metalDark', (s * 0.08, 0, 0), s=(0.6, 1, 1), seg=8)
            m.put(g, at=(s * 0.45, 0.17, z))
    m.box(0.38, 0.07, 0.8, w, (0, 0.23, -0.02), bevel=0.02)
    m.box(0.3, 0.08, 0.2, w, (0, 0.28, -0.38), bevel=0.025)
    # a neat pyramid of cannon balls beside it
    for x, y, z in ((0.68, 0.085, -0.02), (0.68, 0.085, 0.15), (0.68, 0.085, 0.32), (0.68, 0.215, 0.065), (0.68, 0.215, 0.235), (0.68, 0.345, 0.15)):
        m.ball(0.085, 'dark', (x, y, z), seg=14)
    m.meta = dict(pivot=[0, 0.53, 0.03])
    return m


@reg
def cannon_barrel():
    m = M(); ir, hi = 'black', 'dark'
    prof = [(0, -0.6), (0.05, -0.595), (0.065, -0.56), (0.045, -0.525), (0.035, -0.505), (0.09, -0.49), (0.16, -0.455), (0.175, -0.43), (0.19, -0.42), (0.19, -0.36), (0.17, -0.35),
            (0.162, -0.1), (0.178, -0.09), (0.178, -0.04), (0.15, -0.025), (0.135, 0.3), (0.15, 0.31), (0.15, 0.35), (0.125, 0.36), (0.108, 0.72), (0.128, 0.79), (0.147, 0.84), (0.147, 0.87), (0.125, 0.9),
            (0.078, 0.9), (0.068, 0.885), (0.068, 0.55), (0, 0.55)]
    cols = [ir] * (len(prof) - 1)
    for i, (r0, z0) in enumerate(prof[:-1]):
        if r0 in (0.19, 0.178) or (r0 == 0.15 and z0 in (0.31, 0.35)) or (r0 == 0.147): cols[i] = hi
        if r0 <= 0.079 and z0 >= 0.54: cols[i] = 'black'
    cols[-4] = 'greyDark'; cols[-5] = 'greyDark'
    cols = ['greyDark' if c == hi else c for c in cols]
    m.lathe(prof, cols, r=X90, seg=28, smooth=40)
    m.cyl(0.066, 0.066, 0.02, (0.06, 0.055, 0.07), (0, 0, 0.56), X90, seg=20, bevel=0)     # the dark bottom of the bore
    m.cyl(0.055, 0.055, 0.52, ir, (0, 0, 0), Z90, seg=16)
    m.torus(0.03, 0.012, hi, at=(0, 0.19, -0.39), r=(0, 0, PI / 2), seg=12, sides=5)
    bx(m, 0.03, 0.04, 0.05, hi, (0, 0.175, -0.28), bevel=0.008)
    return m


@reg
def telescope_base():
    m = M(); c = 'teal'; d = tuple(dark('teal', 0.72))
    m.lathe([(0, 0), (0.27, 0.0), (0.28, 0.035), (0.24, 0.075), (0.15, 0.1), (0.1, 0.16), (0.075, 0.24)], d, seg=24)
    for k in range(6):
        a = k / 6 * 2 * PI
        m.ball(0.02, 'metal', (math.sin(a) * 0.22, 0.082, math.cos(a) * 0.22), seg=8)
    m.lathe([(0.075, 0.22), (0.062, 0.62), (0.072, 0.66)], c, seg=18)
    m.torus(0.07, 0.016, 'metal', at=(0, 0.28, 0), seg=18, sides=6)
    # coin box
    m.box(0.22, 0.27, 0.18, c, (0, 0.78, 0), bevel=0.055)
    m.box(0.13, 0.085, 0.02, 'metal', (0, 0.84, 0.092), bevel=0.008)
    bx(m, 0.014, 0.05, 0.008, 'black', (0, 0.84, 0.103), bevel=0)
    m.cyl(0.042, 0.042, 0.022, 'gold', (0, 0.735, 0.095), X90, seg=18)
    m.cyl(0.026, 0.026, 0.01, 'yellow', (0, 0.735, 0.108), X90, seg=14, bevel=0)
    # neck and yoke that holds the head
    m.lathe([(0.075, 0.9), (0.05, 0.95), (0.05, 1.0), (0.07, 1.02)], d, seg=16)
    m.box(0.4, 0.055, 0.1, d, (0, 1.015, 0), bevel=0.022)
    for s in (-1, 1):
        m.box(0.045, 0.19, 0.09, d, (s * 0.2, 1.095, 0), bevel=0.02)
        m.cyl(0.036, 0.036, 0.04, 'metal', (s * 0.232, 1.16, 0), Z90, seg=14)
    m.meta = dict(pivot=[0, 1.16, 0])
    return m


@reg
def telescope_head():
    m = M(); c = 'metal'; t = 'teal'
    m.box(0.33, 0.21, 0.26, t, (0, 0.015, -0.01), bevel=0.085)
    m.cyl(0.03, 0.03, 0.37, 'metalDark', (0, 0, 0), Z90, seg=12)
    for s in (-1, 1):
        # front lenses
        m.cyl(0.078, 0.078, 0.11, t, (s * 0.082, 0.025, 0.155), X90, seg=20, bevel=0.018)
        m.torus(0.064, 0.017, c, at=(s * 0.082, 0.025, 0.212), r=X90, seg=22, sides=8)
        m.cyl(0.058, 0.058, 0.012, 'glassDark', (s * 0.082, 0.025, 0.21), X90, seg=20, bevel=0)
        m.ball(0.018, 'sky', (s * 0.082 - 0.022, 0.048, 0.217), s=(1, 1, 0.3), seg=8)
        # eyepieces at the back
        m.cyl(0.038, 0.044, 0.08, c, (s * 0.062, 0.04, -0.165), X90, seg=14)
        m.torus(0.037, 0.015, 'black', at=(s * 0.062, 0.04, -0.205), r=X90, seg=16, sides=6)
        m.cyl(0.03, 0.03, 0.01, 'glassDark', (s * 0.062, 0.04, -0.2), X90, seg=14, bevel=0)
    m.box(0.26, 0.03, 0.2, c, (0, 0.128, -0.01), bevel=0.012)
    m.ball(0.035, 'gold', (0, 0.148, -0.01), s=(1.6, 0.8, 1.2), seg=10)
    bx(m, 0.015, 0.02, 0.11, 'metalDark', (0, -0.096, -0.01), bevel=0)
    return m


@reg
def easel():
    m = M(); w, wd = 'wood', 'woodDark'
    for a, b in (((-0.45, 0.02, 0.22), (-0.08, 1.72, -0.06)), ((0.45, 0.02, 0.22), (0.08, 1.72, -0.06)), ((0, 0.02, -0.52), (0, 1.62, -0.11))):
        m.tube([a, b], 0.028, w, curve=False, sides=8)
        m.cyl(0.035, 0.038, 0.045, wd, (a[0], 0.0225, a[2]), seg=8)
    m.box(0.2, 0.09, 0.09, wd, (0, 1.68, -0.055), bevel=0.02)
    m.box(1.0, 0.055, 0.13, wd, (0, 0.66, 0.16), bevel=0.018)
    m.box(1.0, 0.04, 0.025, w, (0, 0.7, 0.222), bevel=0.01)
    m.tube([(-0.31, 0.5, 0.12), (0.31, 0.5, 0.12)], 0.02, w, curve=False, sides=6)
    # the canvas, leaning back
    g = M(); W, H = 0.92, 0.7
    g.box(W, H, 0.045, 'cream', (0, H / 2, 0), bevel=0.012)
    g.box(W - 0.07, H - 0.07, 0.012, 'white', (0, H / 2, 0.022), bevel=0.003)
    def paint(pts, col, lift):
        g.prism(pts, 0.006, col, at=(0, 0, 0.029 + lift))
    wav = lambda y, x0, x1, amp=0.012, n=16: [(lerp(x0, x1, k / n), y + amp * math.sin(k * 1.9)) for k in range(n + 1)]
    paint([(-0.42, 0.34), (-0.05, 0.34), (0.1, 0.36), (0.04, 0.42), (0.18, 0.52), (0.06, 0.56), (0.12, 0.66), (-0.42, 0.66)], 'sky', 0.0)
    paint(wav(0.34, -0.42, 0.3)[::-1][0:] + [(-0.42, 0.22)] + [(0.22, 0.22), (0.3, 0.3)], 'sea', 0.002)
    paint([(-0.42, 0.045), (0.02, 0.045), (0.14, 0.09), (0.06, 0.13), (0.24, 0.17), (0.2, 0.23)] + wav(0.23, -0.42, 0.18)[::-1], 'blue', 0.004)
    paint([(-0.42, 0.045), (-0.04, 0.045), (-0.1, 0.085)] + wav(0.11, -0.42, -0.14, 0.008, 8)[::-1], 'sand', 0.006)
    for x, y, l in ((-0.3, 0.19, 0.09), (-0.1, 0.27, 0.11), (-0.02, 0.15, 0.07)):
        bx(g, l, 0.012, 0.004, 'white', (x, y, 0.04), bevel=0)
    sun = [(-0.27 + math.cos(k / 18 * 2 * PI) * 0.065, 0.52 + math.sin(k / 18 * 2 * PI) * 0.065) for k in range(18)]
    paint(sun, 'yellow', 0.004)
    for k in range(8):
        a = k / 8 * 2 * PI
        g.tube([(-0.27 + math.cos(a) * 0.085, 0.52 + math.sin(a) * 0.085, 0.034), (-0.27 + math.cos(a) * 0.115, 0.52 + math.sin(a) * 0.115, 0.034)], 0.009, 'orange', curve=False, sides=4)
    paint([(-0.14, 0.31), (0.05, 0.31), (0.02, 0.27), (-0.11, 0.27)], 'red', 0.008)
    paint([(-0.045, 0.325), (-0.045, 0.48), (0.05, 0.33)], 'orange', 0.008)
    # the rest is still only pencil lines
    for line in ([(-0.02, 0.34), (0.42, 0.34)], [(0.12, 0.34), (0.22, 0.45), (0.3, 0.42), (0.38, 0.5), (0.42, 0.47)], [(0.24, 0.2), (0.34, 0.23), (0.42, 0.2)], [(0.27, 0.45), (0.27, 0.56)], [(0.27, 0.56), (0.21, 0.54), (0.27, 0.56), (0.33, 0.54)], [(0.14, 0.1), (0.3, 0.14), (0.42, 0.11)]):
        g.tube([(x, y, 0.031) for x, y in line], 0.0045, 'grey', curve=False, sides=3, caps=False)
    m.put(g, at=(0, 0.69, 0.145), r=(-0.17, 0, 0))
    # jar of brushes and a palette on the ledge
    m.cyl(0.05, 0.045, 0.12, 'seaLight', (-0.57, 0.75, 0.16), seg=12)
    m.box(0.17, 0.03, 0.1, wd, (-0.53, 0.672, 0.16), bevel=0.01)
    for dx, dz, c in ((-0.035, 0.0, 'red'), (0.005, 0.02, 'blue'), (0.038, -0.01, 'yellow')):
        m.tube([(-0.57 + dx * 0.4, 0.76, 0.16 + dz), (-0.57 + dx * 1.7, 0.95, 0.16 + dz * 1.5)], 0.009, 'woodPale', curve=False, sides=5)
        m.ball(0.017, c, (-0.57 + dx * 1.78, 0.962, 0.16 + dz * 1.55), s=(0.8, 1.6, 0.8), seg=8)
    g = M()
    pal = [(math.cos(a) * 0.17, math.sin(a) * 0.12 * (1 - 0.3 * max(0, math.cos(a - 0.6)) ** 6)) for a in np.linspace(0, 2 * PI, 22)[:-1]]
    g.prism(pal, 0.025, 'woodPale', bevel=0.007, holes=([(0.07 + math.cos(a) * 0.024, -0.02 + math.sin(a) * 0.022) for a in np.linspace(0, 2 * PI, 9)[:-1]],))
    for x, y, c in ((-0.11, 0.0, 'red'), (-0.075, 0.062, 'yellow'), (-0.005, 0.078, 'blue'), (0.065, 0.058, 'green'), (-0.065, -0.062, 'white'), (0.0, -0.07, 'orange')):
        g.ball(0.026, c, (x, y, 0.014), s=(1.2, 1, 0.45), seg=8)
    m.put(g, at=(0.42, 0.45, 0.24), r=(-0.24, 0.25, -0.9))
    m.tube([(0.36, 0.55, 0.14), (0.45, 0.52, 0.22)], 0.012, wd, curve=False, sides=5)
    return m.ground()


def pot_hanging(m, x, top, y):
    """A terracotta pot with geraniums on three chains."""
    for a in (0, 2.1, 4.2):
        m.tube([(x + math.sin(a) * 0.12, y + 0.12, math.cos(a) * 0.12), (x, top, 0)], 0.008, 'black', curve=False, sides=3, caps=False)
    m.lathe([(0, 0), (0.08, 0.0), (0.09, 0.02), (0.125, 0.13), (0.14, 0.14), (0.138, 0.175), (0.11, 0.17), (0, 0.16)], 'terra', at=(x, y - 0.04, 0), seg=16)
    m.torus(0.112, 0.012, 'white', at=(x, y + 0.04, 0), seg=18, sides=5)
    rnd = random.Random(int(x * 100) + 9)
    for i in range(14):
        a = rnd.uniform(0, 6.3); r = rnd.uniform(0.02, 0.13)
        bead(m, rnd.uniform(0.048, 0.066), ('green', 'greenDark')[i % 2], (x + math.sin(a) * r, y + 0.16 + rnd.uniform(0, 0.06), math.cos(a) * r), (1.1, 0.7, 1.1), smooth=40)
    for a, hh in ((0.3, 0.25), (1.9, 0.29), (3.4, 0.24), (5.0, 0.27), (0.0, 0.32)):
        p = V(x + math.sin(a) * 0.09, y + hh, math.cos(a) * 0.09)
        for k in range(5):
            b = k / 5 * 2 * PI
            bead(m, 0.029, 'red' if a != 1.9 else 'pink', p + V(math.cos(b) * 0.028, 0, math.sin(b) * 0.028))
        bead(m, 0.022, 'red' if a != 1.9 else 'pink', p + V(0, 0.018, 0))
    for s in (-1, 1):                                        # trailing shoots
        m.tube([(x + s * 0.09, y + 0.14, 0.05), (x + s * 0.17, y + 0.09, 0.08), (x + s * 0.18, y - 0.08, 0.09)], 0.008, 'greenDark', sides=4, steps=3)
        for k, (dx, dy) in enumerate(((0.165, 0.09), (0.19, 0.02), (0.165, -0.04), (0.185, -0.09))):
            bead(m, 0.03, ('green', 'greenDark')[k % 2], (x + s * dx, y + dy, 0.085), (1.2, 0.7, 0.8), smooth=40)


@reg
def arch():
    m = M(); wall, mo = 'white', 'cream'
    R, spring = 1.05, 1.85
    pts = [(-1.5, 0.0), (-R, 0.0)] + [(-math.cos(PI * k / 24) * R, spring + math.sin(PI * k / 24) * R) for k in range(25)] + [(R, 0.0), (1.5, 0.0), (1.5, 3.16), (-1.5, 3.16)]
    m.prism(pts, 0.46, wall, bevel=0.012)
    for s in (-1, 1):
        # plinth and impost on the half piers
        m.box(0.47, 0.22, 0.56, 'stone', (s * 1.265, 0.11, 0), bevel=0.025)
        m.box(0.44, 0.05, 0.52, 'stone', (s * 1.265, 0.245, 0), bevel=0.018)
        m.box(0.47, 0.07, 0.54, mo, (s * 1.265, spring - 0.005, 0), bevel=0.02)
        m.box(0.45, 0.05, 0.51, mo, (s * 1.265, spring - 0.085, 0), bevel=0.015)
    for z in (-0.235, 0.235):
        arc = [(-math.cos(PI * k / 24) * (R + 0.075), spring + math.sin(PI * k / 24) * (R + 0.075), z) for k in range(25)]
        m.tube(arc, 0.042, mo, curve=False, sides=8, caps=False)
        m.prism([(-0.09, 0), (0.09, 0), (0.13, 0.27), (-0.13, 0.27)], 0.07, mo, at=(0, spring + R - 0.05, z), bevel=0.016)
        # a little tile in each corner above the arch
        for s in (-1, 1):
            bx(m, 0.2, 0.2, 0.03, 'blue', (s * 1.16, 2.82, z), (0, 0, PI / 4), bevel=0.01)
            bx(m, 0.11, 0.11, 0.045, 'yellow', (s * 1.16, 2.82, z), (0, 0, PI / 4), bevel=0.008)
    # moulded cornice and a row of terracotta tiles
    bx(m, 3.0, 0.07, 0.52, mo, (0, 3.155, 0), bevel=0.02)
    bx(m, 3.0, 0.08, 0.5, wall, (0, 3.23, 0), bevel=0.012)
    bx(m, 3.0, 0.07, 0.6, mo, (0, 3.305, 0), bevel=0.024)
    for i in range(15):
        x = -1.4 + i * 0.2
        m.tube([(x, 3.335, -0.27), (x, 3.335, 0.27)], 0.065, ('terra', 'terraDark')[i % 2], curve=False, sides=8, flat=1.0)
    pot_hanging(m, -0.6, spring + math.sqrt(R * R - 0.6 ** 2), 1.95)
    pot_hanging(m, 0.6, spring + math.sqrt(R * R - 0.6 ** 2), 2.1)
    return m


@reg
def railing():
    m = M(); w = 'white'
    for s in (-1, 1):
        m.box(0.07, 0.98, 0.07, w, (s * 0.965, 0.49, 0), bevel=0.016)
        m.box(0.12, 0.05, 0.12, w, (s * 0.94, 0.025, 0), bevel=0.015)
    for y in (0.14, 0.82, 0.96):
        bx(m, 1.9, 0.035, 0.04, w, (0, y, 0), bevel=0.01)
    for i in range(1, 16):
        x = -0.965 + i * 1.93 / 16
        if i in (7, 8, 9): continue
        m.tube([(x, 0.14, 0), (x, 0.82, 0)], 0.014, w, curve=False, sides=6, caps=False)
        m.ball(0.024, w, (x, 0.5, 0), s=(1, 1.3, 1), seg=8)
    for s in (-1, 1):                                        # heart-shaped scrolls in the middle
        m.tube([(0, 0.155, 0), (s * 0.04, 0.3, 0), (s * 0.15, 0.45, 0), (s * 0.19, 0.62, 0), (s * 0.12, 0.73, 0), (s * 0.04, 0.68, 0), (0, 0.58, 0)], 0.015, w, sides=6, steps=4)
        m.tube([(s * 0.04, 0.3, 0), (s * 0.13, 0.25, 0), (s * 0.18, 0.31, 0), (s * 0.13, 0.35, 0)], 0.012, w, sides=5, steps=3)
    m.tube([(0, 0.58, 0), (0, 0.82, 0)], 0.014, w, curve=False, sides=6)
    m.ball(0.03, 'gold', (0, 0.58, 0), seg=10)
    for i in range(12):
        x = -0.83 + i * 0.151
        m.torus(0.042, 0.009, w, at=(x, 0.89, 0), r=X90, seg=10, sides=4)
    m.box(2.0, 0.075, 0.12, 'wood', (0, 1.012, 0), bevel=0.032)
    return m


@reg
def balustrade():
    m = M(); w, mo = 'white', 'cream'
    m.box(2.0, 0.09, 0.34, 'stone', (0, 0.045, 0), bevel=0.022)
    m.box(2.0, 0.06, 0.27, mo, (0, 0.12, 0), bevel=0.018)
    for s in (-1, 1):
        m.box(0.14, 0.72, 0.25, w, (s * 0.93, 0.5, 0), bevel=0.022)
        for z in (-0.128, 0.128): bx(m, 0.075, 0.52, 0.02, mo, (s * 0.93, 0.5, z), bevel=0.008)
    for i in range(7):
        x = -0.69 + i * 0.23
        m.box(0.16, 0.05, 0.16, mo, (x, 0.175, 0), bevel=0.014)
        m.lathe([(0.052, 0.19), (0.066, 0.21), (0.05, 0.235), (0.072, 0.29), (0.082, 0.36), (0.072, 0.43), (0.04, 0.55), (0.033, 0.68), (0.047, 0.75), (0.062, 0.77), (0.05, 0.8)], w, at=(x, 0, 0), seg=12)
        m.box(0.15, 0.05, 0.15, mo, (x, 0.82, 0), bevel=0.014)
    bx(m, 2.0, 0.055, 0.25, mo, (0, 0.87, 0), bevel=0.018)
    m.box(2.0, 0.11, 0.33, w, (0, 0.945, 0), bevel=0.05)
    return m


def bunting(m, a, b, sag, n, cols=('red', 'yellow', 'sea', 'pink', 'blue', 'lime'), size=0.2):
    a, b = V(*a), V(*b)
    at = lambda t: a + (b - a) * t - V(0, sag * 4 * t * (1 - t), 0)
    m.tube([at(k / 14) for k in range(15)], 0.011, 'cream', sides=4, curve=False, caps=False)
    d = b - a; ang = math.atan2(-d[2], d[0])
    for i in range(n):
        t = (i + 0.5) / n; p = at(t)
        slope = math.atan2((at(t + 0.01) - at(t - 0.01))[1], math.hypot(d[0], d[2]) * 0.02)
        g = M(); g.prism([(-size * 0.42, 0.01), (0, -size), (size * 0.42, 0.01)], 0.014, cols[i % len(cols)], bevel=0.003)
        m.put(g, at=p, r=(0, ang, slope))


@reg
def stage():
    m = M(); rnd = random.Random(8)
    for i in range(12):
        x = -2.0 + (i + 0.5) * 4.0 / 12
        m.box(4.0 / 12 - 0.008, 0.07, 3.0, ('woodPale', tuple(mix('woodPale', 'wood', 0.35)))[i % 2], (x, 0.315, 0), bevel=0.014)
        for z in (-1.35, 1.35): m.ball(0.018, 'woodDark', (x, 0.349, z), s=(1, 0.3, 1), seg=6)
    m.box(3.9, 0.29, 2.9, 'woodDark', (0, 0.145, 0), bevel=0.02)
    n = 16; dx = 3.96 / n
    for i in range(n):
        pts = [(0.001, 0.0), (dx - 0.001, 0.0)] + [(dx / 2 + math.cos(PI * k / 8) * (dx / 2 - 0.001), -0.1 - math.sin(PI * k / 8) * 0.12) for k in range(9)]
        m.prism(pts, 0.03, ('red', 'cream')[i % 2], at=(-1.98 + i * dx, 0.3, 1.47))
        m.star(0.045, 0.012, 'gold', at=(-1.98 + i * dx + dx / 2, 0.21, 1.492), bevel=0)
    for i in range(12):
        dz = 2.96 / 12
        pts = [(0.001, 0.0), (dz - 0.001, 0.0)] + [(dz / 2 + math.cos(PI * k / 6) * (dz / 2 - 0.001), -0.1 - math.sin(PI * k / 6) * 0.11) for k in range(7)]
        for s in (-1, 1):
            m.prism(pts, 0.03, ('red', 'cream')[i % 2], at=(s * 1.98, 0.3, -1.48 + i * dz if s < 0 else -1.48 + (i + 1) * dz), r=(0, s * PI / 2, 0))
    for s in (-1, 1):                                        # two striped poles
        m.lathe([(0.055, 0.35 + k * 0.2) for k in range(13)], [('white', 'red')[k % 2] for k in range(12)], at=(s * 1.86, 0, -1.36), seg=12)
        m.cyl(0.11, 0.13, 0.07, 'woodDark', (s * 1.86, 0.385, -1.36), seg=14)
        m.ball(0.1, 'gold', (s * 1.86, 2.87, -1.36), seg=14)
        big_star(m, (s * 1.86, 3.06, -1.36), 0.13, gem=False)
    bunting(m, (-1.86, 2.76, -1.36), (1.86, 2.76, -1.36), 0.34, 15, size=0.24)
    bulbs(m, (-1.86, 2.3, -1.36), (0.0, 2.45, -1.36), sag=0.22, n=8, r=0.045)
    bulbs(m, (0.0, 2.45, -1.36), (1.86, 2.3, -1.36), sag=0.22, n=8, r=0.045)
    m.meta = dict(top=0.35)
    return m


@reg
def bell():
    m = M(); br, brd = 'gold', tuple(dark('gold', 0.75))
    # wooden headstock round the pivot
    m.box(0.74, 0.15, 0.17, 'woodDark', (0, -0.035, 0), bevel=0.045)
    for s in (-1, 1):
        m.cyl(0.035, 0.035, 0.14, 'metalDark', (s * 0.42, 0, 0), Z90, seg=12)
        bx(m, 0.05, 0.175, 0.19, 'black', (s * 0.22, -0.035, 0), bevel=0.014)
        m.tube([(s * 0.07, -0.1, 0), (s * 0.075, -0.2, 0)], 0.03, brd, curve=False, sides=8)
    m.lathe([(0, -0.8), (0.3, -0.8), (0.33, -0.86), (0.385, -0.875), (0.4, -0.85), (0.375, -0.815), (0.325, -0.76), (0.265, -0.64), (0.225, -0.47), (0.215, -0.34), (0.19, -0.25), (0.13, -0.19), (0.06, -0.17), (0, -0.17)],
            [brd, br, br, br, br, br, br, br, br, br, br, br, br], seg=28, smooth=45)
    for y, r in ((-0.755, 0.325), (-0.705, 0.297), (-0.335, 0.218)):
        m.torus(r, 0.016, brd, at=(0, y, 0), seg=30, sides=6)
    m.star(0.075, 0.025, brd, at=(0, -0.52, 0.232), r=(-0.12, 0, 0), bevel=0.006)
    m.tube([(0, -0.62, 0), (0, -0.87, 0.0)], 0.022, 'metalDark', curve=False, sides=8)
    m.ball(0.07, 'metalDark', (0, -0.9, 0), seg=14)
    # rope
    m.tube([(0.35, -0.03, 0.07), (0.37, -0.3, 0.12), (0.34, -0.7, 0.12), (0.35, -0.98, 0.11)], 0.018, 'sand', sides=6)
    m.lathe([(0, -1.13), (0.04, -1.11), (0.033, -1.02), (0.02, -0.96), (0, -0.95)], 'red', at=(0.35, 0, 0.11), seg=10)
    return m


@reg
def sails():
    m = M()
    tops = [V(-2.5, 2.8, -1.4), V(2.5, 2.45, -1.1), V(0.35, 2.55, 2.1)]
    cen = sum(tops) / 3
    for t in tops:
        out = t - cen; out[1] = 0; out /= np.linalg.norm(out)
        base = V(t[0] + out[0] * 0.02, 0, t[2] + out[2] * 0.02) - out * 0.12
        head = V(t[0], t[1], t[2]) + out * 0.16
        m.tube([base, head], [0.065, 0.048], 'metal', curve=False, sides=10)
        m.cyl(0.14, 0.17, 0.08, 'stoneDark', (base[0], 0.04, base[2]), seg=16)
        m.ball(0.07, 'white', head, seg=12)
    # corners stop a little short of the poles; ropes make up the gap
    A, B, C_ = [t + (cen - t) * 0.07 + V(0, -0.02, 0) for t in tops]
    def pt(u, v):
        w = v
        p0 = A + (B - A) * w; p1 = A + (C_ - A) * w
        p = p0 + (p1 - p0) * u
        la, lb, lc = 1 - w, w * (1 - u), w * u
        belly = 27 * la * lb * lc
        # hollow edges, pulled in towards the middle
        e_ab, e_bc, e_ca = 4 * la * lb, 4 * lb * lc, 4 * lc * la
        near_ab = max(0.0, 1 - lc * 3); near_bc = max(0.0, 1 - la * 3); near_ca = max(0.0, 1 - lb * 3)
        pull = (e_ab * near_ab + e_bc * near_bc + e_ca * near_ca) * 0.09
        p = p + (cen - p) * pull
        p[1] -= belly * 0.22
        return p
    shell(m, lambda u, v: pt(u, 0.02 + 0.98 * v), 16, 16, 0.02, 'white', edge='cream', smooth=50)
    for i, (a, b) in enumerate(((0, 1), (1, 2), (2, 0))):
        def edge_pt(k):
            if a == 0: return pt(0, k)
            if a == 1: return pt(k, 1)
            return pt(1, 1 - k)
        m.tube([edge_pt(0.02 + 0.96 * k / 14) for k in range(15)], 0.024, 'cream', sides=6, curve=False)
    for t, c in zip(tops, (A, B, C_)):
        near = c + (cen - c) * 0.012
        m.torus(0.05, 0.016, 'metalDark', at=near, r=(PI / 2, 0, 0), seg=12, sides=5)
        m.tube([near, t + (t - cen) * 0.035], 0.012, 'stoneDark', curve=False, sides=5)
    return m.ground()


# ------------------------------------------------------------------ build

def cache_path(n): return os.path.join(ROOT, 'art', 'tmp', 'kit_cache', n + '.npz')


def main():
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    os.makedirs(os.path.dirname(cache_path('x')), exist_ok=True)
    out, missing = {}, []
    for name, fn in BUILD.items():
        if not args or any(fnmatch.fnmatch(name, a) for a in args):
            m = fn(); out[name] = m
            lo, hi = m.bounds()
            print(f'BUILT {name}: {m.tris}t  x {lo[0]:.3f}..{hi[0]:.3f}  y {lo[1]:.3f}..{hi[1]:.3f}  z {lo[2]:.3f}..{hi[2]:.3f}')
            np.savez(cache_path(name), p=np.concatenate(m.p), n=np.concatenate(m.n), c=np.concatenate(m.c), meta=json.dumps(getattr(m, 'meta', None)))
        elif os.path.exists(cache_path(name)):
            d = np.load(cache_path(name)); m = M(); m.p, m.n, m.c = [d['p']], [d['n']], [d['c']]
            meta = json.loads(str(d['meta']))
            if meta is not None: m.meta = meta
            out[name] = m
        else: missing.append(name)
    if missing: print('NOT IN PAK:', ' '.join(missing))
    save('kit', out)
    # KIT_PREVIEW=1: also write art/tmp/preview.pak (cars with their wheels on), for pictures only
    if not os.environ.get('KIT_PREVIEW'): return
    pre = {}
    for n, m in out.items():
        meta = getattr(m, 'meta', None) or {}
        if 'wheels' in meta:
            g = M(); g.put(m)
            wm = out['wheel_car' if meta['wr'] > 0.25 else 'wheel_small']
            for p in meta['wheels']: g.put(wm, at=p)
            pre[n] = g
    if pre: save('../../art/tmp/preview', pre)


main()
