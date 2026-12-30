"""
Organic, animal, nature, boat, and food/prop 3D models for the Berlin level.
Imported by art/berlin.py via `build_life(OUT, META)`.
Game space: metres, +x right, +y up, +z towards the camera. Animals & boats face +z.
"""
import math
import random
import bpy
import numpy as np
from lib import M, C, PI, rgb, mix, dark, light, rot

X90 = (PI / 2, 0, 0)
Z90 = (0, 0, PI / 2)

# Clean warm palette (never pure black 0x000000 or pure white 0xffffff)
WHITE = 0xf7f1e4
CREAM = 0xefe2c6
PAPER = 0xf5f0e6
PAPER_IN = 0xe8e1d3
INK = 0x323038
CHARCOAL = 0x2c363e
SALT = 0xf6f2e9


# ====================================================================== helpers
def V(*a):
    return np.array(a, float)


def unit(v):
    v = np.asarray(v, float)
    l = np.linalg.norm(v)
    return v / l if l > 1e-9 else v


def lerp(a, b, t):
    return a + (b - a) * t


def clamp01(t):
    return max(0.0, min(1.0, t))


def smoothstep(a, b, t):
    t = clamp01((t - a) / (b - a))
    return t * t * (3.0 - 2.0 * t)


def tone(lo, mid, hi, a=-0.25, b=0.5):
    """Normal-based warm shading: deeper underneath, sunlit on top."""
    return lambda p, n: hi if n[1] > b else (lo if n[1] < a else mid)


def dot(m, p, r, c, s=(1, 1, 1), rr=(0, 0, 0)):
    """Compact 8-triangle octahedron bead for salt, curry flecks, and blossoms."""
    v = [(r, 0, 0), (-r, 0, 0), (0, r, 0), (0, -r, 0), (0, 0, r), (0, 0, -r)]
    f = [
        (0, 2, 4), (4, 2, 1), (1, 2, 5), (5, 2, 0),
        (0, 4, 3), (4, 1, 3), (1, 5, 3), (5, 0, 3),
    ]
    R = rot(*rr)
    return m.raw(np.array(v, float) * np.asarray(s, float) @ R.T, f, c, 65, p)


def surf(m, fn, nu, nv, col, wrap=True, smooth=65, at=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1), wrap_v=False):
    """Parametric grid surface: u around (CCW seen from +y), v along profile."""
    us = list(nu) if hasattr(nu, '__len__') else [i / nu for i in range(nu + (0 if wrap else 1))]
    vs = list(nv) if hasattr(nv, '__len__') else [j / nv for j in range(nv + (0 if wrap_v else 1))]
    n, k = len(us), len(vs)
    pts = [fn(u, v) for v in vs for u in us]
    f, cols = [], []
    for j in range(k if wrap_v else k - 1):
        for i in range(n if wrap else n - 1):
            i2, j2 = (i + 1) % n, (j + 1) % k
            f.append((j * n + i, j * n + i2, j2 * n + i2, j2 * n + i))
            cols.append(col(i, j) if callable(col) else col)
    return m.raw(pts, f, cols, smooth, at, r, s)


def blade(m, pts, widths, thick, c, drop=0.25, up=(0, 1, 0), smooth=45, curve=True, steps=3):
    """Solid tapered curved blade (feathers, ears, dough slash, petals) with diamond cross-section."""
    P = [np.asarray(q, float) for q in pts]
    W = list(widths) if hasattr(widths, '__len__') else [widths] * len(P)
    Th = list(thick) if hasattr(thick, '__len__') else [thick] * len(P)
    if curve and len(P) > 2:
        Q, SW, ST = [], [], []
        n0 = len(P)
        g = lambda i: P[i] if 0 <= i < n0 else (2 * P[0] - P[1] if i < 0 else 2 * P[-1] - P[-2])
        for i in range(n0 - 1):
            a, b, d, e = g(i - 1), g(i), g(i + 1), g(i + 2)
            for k in range(steps):
                t = k / steps
                Q.append(0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
                SW.append(lerp(W[i], W[i + 1], t))
                ST.append(lerp(Th[i], Th[i + 1], t))
        Q.append(P[-1]); SW.append(W[-1]); ST.append(Th[-1])
        P, W, Th = Q, SW, ST
    n = len(P)
    v, f = [], []
    up_v = np.asarray(up, float)
    for i in range(n):
        T = unit(P[min(i + 1, n - 1)] - P[max(i - 1, 0)])
        S = np.cross(T, up_v)
        if np.linalg.norm(S) < 1e-6:
            S = np.cross(T, (0, 0, 1)) if abs(T[2]) < 0.9 else np.cross(T, (1, 0, 0))
        S = unit(S)
        N = unit(np.cross(S, T))
        v += [
            P[i] + S * W[i] - N * drop * W[i],
            P[i] + N * Th[i],
            P[i] - S * W[i] - N * drop * W[i],
            P[i] - N * Th[i] * 0.65,
        ]
    for i in range(n - 1):
        for k in range(4):
            l = (k + 1) % 4
            f.append((i * 4 + k, (i + 1) * 4 + k, (i + 1) * 4 + l, i * 4 + l))
    f.append((0, 1, 2, 3))
    e = (n - 1) * 4
    f.append((e + 3, e + 2, e + 1, e))
    return m.raw(v, f, c, smooth)


def leaf(m, base, d, nrm, L, W, c, t=None, cup=0.0):
    """Chunky diamond leaf or fur tuft (8 triangles)."""
    base = np.asarray(base, float)
    d = unit(d)
    nrm = unit(np.asarray(nrm, float) - d * np.dot(nrm, d))
    s = np.cross(d, nrm)
    t = L * 0.09 if t is None else t
    mid = base + d * L * 0.45
    v = [
        base,
        mid + s * W / 2 + nrm * cup * W,
        base + d * L,
        mid - s * W / 2 + nrm * cup * W,
        mid + nrm * t,
        mid - nrm * t * 0.6,
    ]
    f = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)]
    return m.raw(v, f, c, 32)


def heart_leaf(m, base, d, nrm, L, W, c, t=None, cup=0.14):
    """Stylized chunky heart-shaped linden (Tilia) leaf: 12 triangles with cordate lobes."""
    base = np.asarray(base, float)
    d = unit(d)
    nrm = unit(np.asarray(nrm, float) - d * np.dot(nrm, d))
    s = np.cross(d, nrm)  # s x d = +nrm
    t = L * 0.085 if t is None else t
    ctr = base + d * L * 0.42
    v = [
        base + d * L * 0.08,                                         # 0: stem notch
        base + d * L * 0.02 + s * W * 0.44 + nrm * cup * W * 0.7,    # 1: right lobe base
        base + d * L * 0.45 + s * W * 0.52 + nrm * cup * W,          # 2: right shoulder
        base + d * L * 1.00 - nrm * cup * W * 0.2,                   # 3: pointed tip
        base + d * L * 0.45 - s * W * 0.52 + nrm * cup * W,          # 4: left shoulder
        base + d * L * 0.02 - s * W * 0.44 + nrm * cup * W * 0.7,    # 5: left lobe base
        ctr + nrm * t,                                               # 6: top crown
        ctr - nrm * t * 0.6,                                         # 7: bottom keel
    ]
    f = [
        (0, 1, 6), (1, 2, 6), (2, 3, 6), (3, 4, 6), (4, 5, 6), (5, 0, 6),
        (1, 0, 7), (2, 1, 7), (3, 2, 7), (4, 3, 7), (5, 4, 7), (0, 5, 7),
    ]
    return m.raw(v, f, c, 34)


def locks(m, base, d, n, c, k=3, L=0.07, W=0.03, spread=0.5):
    """Little splayed tuft of bristles or fur."""
    d = unit(d)
    n = unit(n)
    side = np.cross(d, n)
    if np.linalg.norm(side) < 1e-6:
        side = np.cross(d, (1, 0, 0))
    side = unit(side)
    for i in range(k):
        u = (i - (k - 1) / 2.0) * spread
        leaf(m, V(*base) + side * u * W * 1.25, d + side * u, n, L * (1.0 - 0.16 * abs(u)), W, c, t=W * 0.34)


def eye(m, at, rad, look=(0, 0, 1), white=True, second_glint=False):
    """Expressive glossy toy eye with dark iris and warm-white sparkle catchlight."""
    look = unit(look)
    at = np.asarray(at, float)
    side = np.cross(V(0, 1, 0), look)
    side = unit(side) if np.linalg.norm(side) > 1e-6 else V(1, 0, 0)
    upv = unit(np.cross(look, side))
    if white:
        m.ball(rad * 1.32, WHITE, at - look * rad * 0.46, seg=10)
    m.ball(rad, INK, at, seg=10)
    m.ball(rad * 0.36, WHITE, at + look * rad * 0.85 + upv * rad * 0.36 + side * rad * 0.28, seg=6)
    if second_glint:
        m.ball(rad * 0.18, WHITE, at + look * rad * 0.90 - upv * rad * 0.26 - side * rad * 0.22, seg=5)


def sculpt(m, parts, c, voxel, tris, smooth=5, at=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1)):
    """Voxel-remesh + smooth + decimate overlapping forms into one plump seamless sculpted mesh."""
    t = M()
    for q in parts:
        if isinstance(q, M):
            t.p += q.p; t.n += q.n; t.c += q.c
        elif q[0] == 'ball':
            t.ball(q[1], 0, q[2], q[3] if len(q) > 3 else (1, 1, 1), q[4] if len(q) > 4 else (0, 0, 0), seg=18)
        elif q[0] == 'tube':
            t.tube(q[1], q[2], 0, sides=12, steps=q[3] if len(q) > 3 else 4)
        elif q[0] == 'box':
            t.box(*q[1], 0, q[2], q[3] if len(q) > 3 else (0, 0, 0), bevel=min(q[1]) * 0.28)
    ob = t.to_object()
    md = ob.modifiers.new('r', 'REMESH')
    md.mode = 'VOXEL'
    md.voxel_size = voxel
    md.use_smooth_shade = True
    if smooth:
        md = ob.modifiers.new('s', 'SMOOTH')
        md.factor = 0.5
        md.iterations = smooth
    bpy.context.view_layer.update()
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me = ev.to_mesh()
    n = sum(len(p.vertices) - 2 for p in me.polygons)
    ev.to_mesh_clear()
    if tris > 0 and n > tris:
        md = ob.modifiers.new('d', 'DECIMATE')
        md.ratio = tris / n
    bpy.context.view_layer.update()
    part = M()
    part.obj(ob, c, 85, at, r, s)
    m.put(part)
    return part


def cloud(m, balls, c, tris=380, voxel=0.06, smooth=4):
    """One soft sculpted foliage cloud from overlapping balls [(x, y, z, r[, sy])]."""
    parts = [('ball', q[3], q[:3], (1.0, q[4] if len(q) > 4 else 1.0, 1.0)) for q in balls]
    return sculpt(m, parts, c, voxel, tris, smooth)


def surface(part, k, rnd, keep=None):
    """k evenly spaced (point, normal) samples across a sculpted mesh."""
    P = np.concatenate(part.p).reshape(-1, 3, 3)
    fn = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0])
    ar = np.linalg.norm(fn, axis=1)
    fn = fn / np.maximum(ar, 1e-12)[:, None]
    cum = np.cumsum(ar)
    if len(cum) == 0 or cum[-1] <= 1e-12:
        return []
    out, got = [], []
    md = math.sqrt(cum[-1] / 2.0 / max(k, 1)) * 0.72
    for _ in range(k * 32):
        if len(out) >= k:
            break
        i = min(int(np.searchsorted(cum, rnd.random() * cum[-1])), len(P) - 1)
        a, b = rnd.random(), rnd.random()
        if a + b > 1.0:
            a, b = 1.0 - a, 1.0 - b
        p = P[i, 0] + (P[i, 1] - P[i, 0]) * a + (P[i, 2] - P[i, 0]) * b
        if keep and not keep(p, fn[i]):
            continue
        if got and np.min(np.linalg.norm(np.array(got) - p, axis=1)) < md:
            continue
        got.append(p)
        out.append((p, fn[i]))
    return out


def _ray_hit_tris(tris_p, origin, direction, fallback):
    """Vectorized Moller-Trumbore ray-mesh hit returning outermost surface point and outward normal."""
    v0, v1, v2 = tris_p[:, 0], tris_p[:, 1], tris_p[:, 2]
    e1, e2 = v1 - v0, v2 - v0
    d = unit(direction)
    o = np.asarray(origin, float)
    h = np.cross(d, e2)
    a = np.einsum('ij,ij->i', e1, h)
    ok = np.abs(a) > 1e-8
    f = np.zeros_like(a)
    f[ok] = 1.0 / a[ok]
    s = o - v0
    u = f * np.einsum('ij,ij->i', s, h)
    q = np.cross(s, e1)
    v = f * np.einsum('ij,j->i', q, d)
    t = f * np.einsum('ij,ij->i', e2, q)
    hit = ok & (u >= -1e-4) & (v >= -1e-4) & (u + v <= 1.0001) & (t > 0.01)
    if not np.any(hit):
        return np.asarray(fallback, float), d
    idx = np.flatnonzero(hit)
    best = idx[int(np.argmax(t[idx]))]
    pt = o + d * float(t[best])
    fn = unit(np.cross(e1[best], e2[best]))
    if np.dot(fn, d) < 0:
        fn = -fn
    return pt, fn


# ====================================================================== 1. BREZEL
def make_brezel():
    """Sculpted Bavarian/Berlin Laugenbrezel with glossy golden-brown crust,
    tapered double-twisted arms, plump belly with pale scored slash, and coarse rock salt."""
    m = M()
    crust_hi = 0x9c4f1f   # deep glossy mahogany-brown lye top
    crust_mid = 0xb8662a  # warm caramelized pretzel amber
    crust_lo = 0xc98242   # lighter baked underside

    def crust_col(p, n):
        # Richer mahogany on upper crest, slightly warmer golden-tan underneath
        t = smoothstep(-0.4, 0.75, float(n[1]))
        base = mix(crust_lo, crust_mid, smoothstep(-0.7, 0.15, float(n[1])))
        return mix(base, crust_hi, t * 0.72)

    # Single continuous dough rope with an authentic 360-degree double-twist in the middle!
    # Strand runs: left arm tip -> double-twist helix (A) -> left ear -> plump bottom belly -> right ear -> double-twist helix (B) -> right arm tip.
    # Helix A and Helix B stay 180 deg out of phase along z in [-0.056, +0.014], zero clipping.
    rx, ry = 0.0175, 0.0135
    yc = 0.022

    def helix_pt(s, phase):
        z = lerp(-0.056, 0.014, s)
        phi = phase + s * 2.0 * PI
        return (math.cos(phi) * rx, yc + math.sin(phi) * ry, z)

    # Left arm (pinned on left belly shoulder -> helix A going back into left ear)
    pts_a = [
        (-0.114, 0.029, 0.044),
        (-0.072, 0.026, 0.024),
        helix_pt(1.00, PI),
        helix_pt(0.75, PI),
        helix_pt(0.50, PI),
        helix_pt(0.25, PI),
        helix_pt(0.00, PI),
        (-0.058, 0.010, -0.088),
        (-0.118, 0.004, -0.092),
        (-0.154, 0.000, -0.040),
        (-0.146, -0.003, 0.032),
        (-0.092, -0.005, 0.088),
        (0.000, -0.006, 0.108),  # plumpest belly center (Bauch)
        (0.092, -0.005, 0.088),
        (0.146, -0.003, 0.032),
        (0.154, 0.000, -0.040),
        (0.118, 0.004, -0.092),
        (0.058, 0.010, -0.088),
        helix_pt(0.00, 0.0),
        helix_pt(0.25, 0.0),
        helix_pt(0.50, 0.0),
        helix_pt(0.75, 0.0),
        helix_pt(1.00, 0.0),
        (0.072, 0.026, 0.024),
        (0.114, 0.029, 0.044),
    ]
    rads = [
        0.012, 0.0145,
        0.0145, 0.0145, 0.0145, 0.0145, 0.015,
        0.0165, 0.0195, 0.024, 0.030, 0.036,
        0.041,
        0.036, 0.030, 0.024, 0.0195, 0.0165,
        0.015, 0.0145, 0.0145, 0.0145, 0.0145,
        0.0145, 0.012,
    ]
    m.tube(pts_a, rads, crust_col, sides=11, steps=3, flat=0.82, smooth=75)

    # Little pressed pinched dough tabs where the arm tips meet the shoulders
    for sx in (-1, 1):
        m.ball(0.015, crust_mid, (sx * 0.117, 0.027, 0.047), (1.15, 0.65, 1.3), (0.15, sx * 0.35, 0), seg=8)

    # Subtle pale scored dough slash (Ausbund) nestled into the plump bottom belly crest
    slash_pts = [
        (-0.082, 0.019, 0.090),
        (-0.044, 0.025, 0.104),
        (0.000, 0.0275, 0.110),
        (0.044, 0.025, 0.104),
        (0.082, 0.019, 0.090),
    ]
    blade(m, slash_pts, [0.002, 0.011, 0.014, 0.011, 0.002], [0.002, 0.0055, 0.0065, 0.0055, 0.002],
          0xf2deb5, drop=0.08, up=(0, 0.85, 0.52), smooth=55, steps=3)
    # Golden baked split lips framing the pale crumb slash
    for dz, dy in ((-0.010, 0.0015), (0.010, -0.0035)):
        lip = [(x, y + dy, z + dz) for (x, y, z) in slash_pts]
        m.tube(lip, [0.0025, 0.0052, 0.0060, 0.0052, 0.0025], 0xd99f54, sides=5, steps=3)

    # Crisp white coarse Bavarian rock-salt crystals nestled half-embedded into the dough surface
    rnd = random.Random(19)
    salts = [
        (-0.058, 0.025, 0.092), (-0.018, 0.027, 0.098), (0.022, 0.027, 0.099), (0.062, 0.025, 0.090),
        (-0.104, 0.024, 0.075), (0.106, 0.024, 0.073), (-0.138, 0.021, 0.038), (0.140, 0.021, 0.034),
        (-0.150, 0.019, -0.012), (0.150, 0.019, -0.016), (-0.134, 0.019, -0.064), (0.132, 0.019, -0.066),
        (-0.092, 0.0195, -0.091), (0.090, 0.0195, -0.091),
        (-0.080, 0.0365, 0.028), (0.082, 0.0365, 0.027),
        (-0.034, 0.034, 0.013), (0.032, 0.034, 0.012),
        (0.001, 0.0455, -0.004), (-0.002, 0.0455, -0.037),
        (-0.026, 0.025, 0.120), (0.030, 0.025, 0.118),
    ]
    for i, (x, y, z) in enumerate(salts):
        sz = rnd.uniform(0.0075, 0.0115)
        rr = (rnd.uniform(-0.5, 0.5), rnd.uniform(0, 6.28), rnd.uniform(-0.5, 0.5))
        c = SALT if i % 3 else CREAM
        m.box(sz, sz * rnd.uniform(0.68, 0.95), sz * rnd.uniform(0.85, 1.15), c, (x, y, z), rr, bevel=0.0012, seg=1)

    return m.center()


# ====================================================================== 2. CURRYWURST
def make_currywurst():
    """Authentic Berlin Currywurst mit Pommes in a fluted white Pappschale paper tray,
    grilled sausage slices with charred marks, glossy pooled red curry-ketchup, golden
    curry dusting, crisp golden fries, and a carved two-pronged wooden Pommesgabel."""
    m = M()

    # 1. Fluted white paper tray (Pappschale) with rounded-beveled folded corners & rolled rim
    # Parametric superellipse boat traced from outer base -> flared wall -> rolled rim -> inner wall -> floor
    profile = [
        (0.00, 0.000, 0.0),   # bottom center
        (0.76, 0.000, 0.0),   # flat base edge
        (0.82, 0.006, 0.0),   # lower crease
        (0.95, 0.046, 1.0),   # flared outer wall
        (1.00, 0.052, 1.0),   # rolled outer lip
        (0.99, 0.056, 1.0),   # rim top
        (0.95, 0.054, 1.0),   # inner lip
        (0.82, 0.012, 0.0),   # inner floor corner
        (0.74, 0.009, 0.0),   # inner floor edge
        (0.00, 0.009, 0.0),   # inner floor center
    ]
    hx0, hz0 = 0.192, 0.106
    p_exp = 2.0 / 4.2  # crisp rounded-rectangle tray corners

    def tray_pt(u, v_idx):
        a = u * 2.0 * PI
        rad_k, y, flute_w = profile[int(v_idx)]
        sn, cn = math.sin(a), math.cos(a)
        # Subtle pleated/fluted crimping along the flared rim and corner folds
        flute = 1.0 + 0.016 * flute_w * math.sin(a * 28.0)
        corner_fold = 1.0 + 0.032 * flute_w * (abs(sn * cn) ** 1.4)
        x = math.copysign(abs(sn) ** p_exp, sn) * hx0 * rad_k * flute * corner_fold
        z = math.copysign(abs(cn) ** p_exp, cn) * hz0 * rad_k * flute * corner_fold
        return (x, y, z)

    def tray_col(i, j):
        # Soft shaded paper inside bottom, crisp warm paper white outside, subtle red imbiss accent on outer rim
        if j == 4:
            return 0xe6ddd0
        if j >= 7:
            return PAPER_IN
        return PAPER

    surf(m, tray_pt, 44, list(range(len(profile))), tray_col, smooth=38)

    # Folded paper corner gusset tabs on the 4 corners for authentic Pappschale craft
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.box(0.032, 0.036, 0.007, 0xeee8dc,
                  (sx * 0.162, 0.031, sz * 0.088),
                  (sz * 0.24, sx * sz * -0.58, -sx * 0.22), bevel=0.002, seg=1)

    # 2. Plump sliced grilled Currywurst sausage medallions (left & center)
    casing = 0xa85130
    casing_hi = 0xbe643d
    char_c = 0x522a1b
    meat_outer = 0xd98f70
    meat_core = 0xe8ab8e

    # 7 plump angled slices nestled in two cozy overlapping rows
    slices = [
        (-0.122, 0.030, -0.022, (0.28, 0.25, 1.38), True),   # rounded left end-piece
        (-0.088, 0.032,  0.014, (0.18, -0.22, 1.32), False),
        (-0.056, 0.035, -0.024, (0.25, 0.18, 1.42), False),
        (-0.025, 0.036,  0.018, (0.15, -0.15, 1.30), False),
        ( 0.006, 0.035, -0.016, (0.22, 0.30, 1.36), False),
        (-0.068, 0.052,  0.002, (0.35, -0.10, 1.24), False), # top perched slice
        (-0.016, 0.052, -0.004, (0.32, 0.20, 1.28), True),   # rounded right end-piece
    ]
    for idx, (sx, sy, sz, sr, is_end) in enumerate(slices):
        s_m = M()
        r_s = 0.0265
        h_s = 0.030
        if is_end:
            prof = [
                (0, -h_s * 0.5), (r_s * 0.65, -h_s * 0.5), (r_s * 0.94, -h_s * 0.46),
                (r_s * 1.03, -h_s * 0.15), (r_s * 1.02, h_s * 0.2),
                (r_s * 0.86, h_s * 0.46), (r_s * 0.52, h_s * 0.62), (0, h_s * 0.68),
            ]
            cols = [meat_core, meat_outer, casing, casing_hi, casing, casing, casing]
        else:
            prof = [
                (0, -h_s * 0.5), (r_s * 0.62, -h_s * 0.5), (r_s * 0.92, -h_s * 0.46),
                (r_s * 1.03, -h_s * 0.22), (r_s * 1.04, 0.0), (r_s * 1.03, h_s * 0.22),
                (r_s * 0.92, h_s * 0.46), (r_s * 0.62, h_s * 0.5), (0, h_s * 0.5),
            ]
            cols = [meat_core, meat_outer, casing, casing_hi, casing, casing_hi, meat_outer, meat_core]
        s_m.lathe(prof, cols, seg=12, smooth=50)
        # Subtle charred grill mark across the outer casing
        s_m.torus(r_s * 1.02, 0.0032, char_c, (0, 0.002 if idx % 2 else -0.003, 0),
                  (0.22, idx * 0.9, 0.15), arc=1.9, seg=8, sides=4)
        m.put(s_m, (sx, sy, sz), r=sr)

    # 3. Glossy curved pooled red Curry-Ketchup sauce glaze draped over the sausage
    sauce_lo = 0xa8211b
    sauce_mid = 0xc62d24
    sauce_hi = 0xde4335

    def sauce_col(p, n):
        return mix(sauce_lo, sauce_hi, smoothstep(-0.1, 0.92, float(n[1])))

    sculpt(m, [
        ('ball', 0.044, (-0.095, 0.044, -0.004), (1.35, 0.45, 1.15)),
        ('ball', 0.048, (-0.048, 0.056,  0.006), (1.30, 0.48, 1.10)),
        ('ball', 0.044, (-0.008, 0.052, -0.006), (1.20, 0.46, 1.05)),
        ('ball', 0.036, (-0.066, 0.030,  0.032), (1.30, 0.42, 0.95)),
        ('ball', 0.034, (-0.032, 0.026, -0.036), (1.25, 0.40, 0.90)),
    ], sauce_col, voxel=0.007, tris=340, smooth=5)

    # Extra glossy sauce drizzle ribbon across the top
    m.tube([(-0.115, 0.058, -0.012), (-0.072, 0.074, 0.012), (-0.036, 0.076, -0.008), (0.006, 0.068, 0.010)],
           [0.006, 0.010, 0.011, 0.007], sauce_hi, sides=6, flat=0.55, steps=3)

    # 4. Golden Curry powder dusting across the sauce & sausage
    rnd = random.Random(42)
    curry_cols = (0xe8a824, 0xd8901c, 0xf2bf3c)
    for i in range(26):
        fx = rnd.uniform(-0.125, 0.018)
        fz = rnd.uniform(-0.042, 0.044)
        # Approximate dome height of sauce pool
        dist2 = ((fx + 0.052) / 0.095) ** 2 + (fz / 0.058) ** 2
        fy = 0.077 - dist2 * 0.026 + rnd.uniform(-0.003, 0.004)
        dot(m, (fx, max(0.044, fy), fz), rnd.uniform(0.0042, 0.0072),
            curry_cols[i % 3], (1.2, 0.52, 1.0), (0, rnd.uniform(0, 6.28), 0))

    # 5. Crisp golden tapered/crinkle Pommes Frites piled casually on the right side
    fries = [
        (0.056, 0.026, -0.010, 0.115, (0.16,  0.18,  0.08), 0xf2c244),
        (0.076, 0.028,  0.012, 0.122, (0.20, -0.24, -0.06), 0xe8b236),
        (0.098, 0.026, -0.006, 0.118, (0.12,  0.32,  0.10), 0xf5cd58),
        (0.118, 0.032,  0.006, 0.124, (0.28, -0.14, -0.14), 0xf0be3e),
        (0.136, 0.034, -0.008, 0.112, (0.22,  0.12, -0.22), 0xe6ad32),
        (0.066, 0.044,  0.004, 0.118, (0.30,  0.42,  0.16), 0xf5cf5c),
        (0.092, 0.046, -0.016, 0.120, (0.34, -0.35, -0.10), 0xf2c042),
        (0.112, 0.048,  0.016, 0.116, (0.24,  0.22,  0.14), 0xebb63a),
        (0.082, 0.058,  0.002, 0.114, (0.38, -0.08,  0.26), 0xf6d464),
        (0.126, 0.052,  0.004, 0.110, (0.32, -0.45, -0.18), 0xf0bc3c),
        (0.044, 0.038,  0.026, 0.105, (0.22,  0.65,  0.12), 0xedb83a),
    ]
    for fx, fy, fz, fl, fr, fc in fries:
        f_m = M()
        # Slightly tapered golden fry with subtle crinkle waves via 5-point tube
        pts_f = [
            (0, 0, -fl * 0.50),
            (0.0018, 0.0015, -fl * 0.25),
            (-0.0018, -0.001, 0.0),
            (0.0018, 0.0015, fl * 0.25),
            (0, 0, fl * 0.50),
        ]
        f_m.tube(pts_f, [0.0082, 0.0102, 0.0106, 0.0102, 0.0078], fc, sides=4, curve=False, smooth=20)
        # Slightly toasted golden-brown tips
        for sgn in (-1, 1):
            f_m.ball(0.0072, dark(fc, 0.86), (0, 0, sgn * fl * 0.49), (1.0, 0.9, 0.7), seg=6)
        m.put(f_m, (fx, fy, fz), r=fr)

    # 6. Carved two-pronged wooden Currywurst pick (Pommesgabel) stuck jauntily into a slice
    fork = M()
    birch = 0xdfb988
    birch_d = 0xc99f6b
    # Tapered flat wooden handle
    blade(fork, [(0, 0, 0.042), (0, 0, 0.095), (0, 0, 0.155)],
          [0.0115, 0.0085, 0.0055], [0.0032, 0.0028, 0.0022], birch, drop=0.0, smooth=25)
    # Shoulder bridge
    fork.box(0.023, 0.005, 0.018, birch_d, (0, 0, 0.036), bevel=0.0015, seg=1)
    # Two pointed wooden prongs
    for px in (-0.0072, 0.0072):
        blade(fork, [(px, 0, 0.032), (px * 1.05, 0, 0.005), (px * 0.92, 0, -0.022)],
              [0.0038, 0.0032, 0.0006], [0.0025, 0.0022, 0.0008], birch, drop=0.0, smooth=20)
    m.put(fork, (-0.022, 0.062, 0.014), r=(-0.58, -0.45, 0.15))

    return m.center()


# ====================================================================== 3. PFANDFLASCHE
def make_pfandflasche():
    """Returnable German PET Pfand bottle with 5-petal concave base, multi-ring
    ribbed profile, sky-blue water fill inside clear shoulder, raised bright-green
    Pfand label with white bottle/recycling arrow motif, and ribbed screw cap."""
    m = M()
    pet_clear = 0xdaf0f6
    pet_rim = 0xbfe2ec
    water_lo = 0x6cbcd8
    water_hi = 0x89d1e8
    meniscus = 0xb8eaf6
    pfand_g = 0x2eab5e
    pfand_gd = 0x1e8044
    cap_blue = 0x2874cc
    cap_collar = 0x3b8ce0

    # 1. Crisp multi-ring ribbed PET bottle body via lathe()
    # Concave bottom dimple -> lower rib -> recessed label waist -> 3 shoulder ribs -> clear dome neck -> flange
    prof = [
        (0.000, 0.012),   # concave center dimple
        (0.022, 0.011),
        (0.044, 0.004),   # foot ring touch
        (0.058, 0.012),
        (0.066, 0.026),
        (0.068, 0.040),
        (0.064, 0.046),   # lower strengthening rib groove
        (0.068, 0.054),
        (0.066, 0.062),   # label waist bottom
        (0.066, 0.166),   # label waist top
        (0.0685, 0.173),  # rib 1
        (0.0645, 0.180),
        (0.0685, 0.187),  # rib 2
        (0.0645, 0.194),
        (0.0685, 0.201),  # rib 3
        (0.0655, 0.210),  # water fill level meniscus!
        (0.0675, 0.217),  # clear empty shoulder start
        (0.0630, 0.236),
        (0.0510, 0.258),
        (0.0340, 0.278),
        (0.0245, 0.292),  # neck base
        (0.0305, 0.296),  # neck transfer flange ring
        (0.0305, 0.302),
        (0.0235, 0.305),
        (0.0235, 0.324),
        (0.000, 0.324),
    ]
    cols = [
        pet_rim, pet_rim, water_lo, water_lo, water_lo, water_lo,
        water_hi, water_lo, water_hi, water_hi,
        water_hi, water_lo, water_hi, water_lo, water_hi,
        meniscus,
        pet_clear, pet_clear, pet_clear, pet_clear,
        pet_rim, pet_rim, pet_rim, pet_clear, pet_clear,
    ]
    m.lathe(prof, cols, seg=24, smooth=55)

    # Concave 5-petal PET bottle feet bump ring at the bottom
    for i in range(5):
        a = i / 5.0 * 2.0 * PI
        m.ball(0.021, water_lo, (math.sin(a) * 0.042, 0.015, math.cos(a) * 0.042),
               (0.95, 0.72, 1.05), (0, a, 0), seg=9)

    # Crisp visible water surface meniscus highlight ring & tiny carbonation bubbles inside
    m.torus(0.0658, 0.0034, 0xcff2fa, (0, 0.212, 0), seg=24, sides=5)
    for i in range(7):
        a = i * 0.92 + 0.3
        by = 0.042 + (i % 4) * 0.042
        m.ball(0.0042, 0xd8f4fa, (math.sin(a) * 0.0645, by, math.cos(a) * 0.0645), (0.8, 0.8, 0.4), (0, a, 0), seg=5)

    # 2. Raised contoured bright-green Pfand band label
    lbl_prof = [
        (0.0660, 0.065),
        (0.0695, 0.068),
        (0.0702, 0.075),
        (0.0705, 0.114),
        (0.0702, 0.153),
        (0.0695, 0.160),
        (0.0660, 0.163),
    ]
    lbl_cols = [pfand_gd, pfand_gd, pfand_g, pfand_g, pfand_gd, pfand_gd]
    m.lathe(lbl_prof, lbl_cols, seg=24, smooth=45)

    # White bottle & circular recycling arrow Pfand emblem curved flush on front (+z) and back (-z)
    def wrap_cyl(part, R):
        """Bend a flat XY relief mesh flush around a Y-axis cylinder of radius R (updating normals)."""
        for i in range(len(part.p)):
            p = part.p[i]
            n = part.n[i]
            th = p[:, 0] / R
            r_out = R + p[:, 2]
            sn, cn = np.sin(th), np.cos(th)
            part.p[i] = np.stack([sn * r_out, p[:, 1], cn * r_out], axis=1)
            part.n[i] = np.stack([n[:, 0] * cn + n[:, 2] * sn, n[:, 1], -n[:, 0] * sn + n[:, 2] * cn], axis=1)
        return part

    for ry in (0.0, PI):
        emblem = M()
        # White circular emblem backing disc built flat near z=0, then wrapped flush onto label cylinder
        emblem.cyl(0.035, 0.035, 0.0035, WHITE, (0, 0, 0.0012), X90, seg=20, bevel=0.0008)
        # Green circular recycling arrow ring split into two chasing arcs with arrowheads
        for a0 in (0.35, PI + 0.35):
            arc_pts = [(math.cos(lerp(a0, a0 + 2.35, k / 8.0)) * 0.025,
                        math.sin(lerp(a0, a0 + 2.35, k / 8.0)) * 0.025, 0.0034) for k in range(9)]
            emblem.tube(arc_pts, 0.0032, pfand_gd, sides=5, curve=False, caps=False, flat=0.65, up=(0, 0, 1))
            ae = a0 + 2.35
            ax, ay = math.cos(ae) * 0.025, math.sin(ae) * 0.025
            emblem.prism([(-0.0055, -0.0045), (0.0055, -0.0045), (0.0, 0.0068)], 0.0034,
                         pfand_gd, (ax, ay, 0.0036), (0, 0, ae))
        # Tiny stylized Pfand bottle silhouette in the center of the recycling ring
        emblem.prism([
            (-0.0072, -0.0145), (0.0072, -0.0145),
            (0.0072, 0.003), (0.0034, 0.009),
            (0.0034, 0.0145), (-0.0034, 0.0145),
            (-0.0034, 0.009), (-0.0072, 0.003),
        ], 0.0036, pfand_g, (0, 0, 0.0036), bevel=0.0008)
        wrap_cyl(emblem, 0.0702)
        m.put(emblem, (0, 0.114, 0), ry=ry)

    # 3. Ribbed cobalt-blue screw cap with safety tamper collar ring
    # Tamper-evident safety collar ring right above the neck flange
    m.lathe([
        (0.0235, 0.305), (0.0272, 0.306), (0.0272, 0.312), (0.0235, 0.313),
    ], cap_collar, seg=18, smooth=35)
    # Main screw cap body
    m.lathe([
        (0.0235, 0.314), (0.0268, 0.315), (0.0268, 0.345),
        (0.0242, 0.349), (0.0195, 0.350), (0.000, 0.350),
    ], cap_blue, seg=18, smooth=35)
    # 12 crisp vertical grip ribs around the screw cap
    for i in range(12):
        a = i / 12.0 * 2.0 * PI
        m.box(0.0028, 0.026, 0.0032, light(cap_blue, 0.14),
              (math.sin(a) * 0.0268, 0.330, math.cos(a) * 0.0268), (0, a, 0), bevel=0.0006, seg=1)

    return m.center()


# ====================================================================== 4. MENUBOARD
def make_menuboard():
    """Sturdy A-frame hinged walnut chalkboard overriding Pila's board, with brass hinges,
    side stay chains, dark slate panels, crisp raised CURRY/WURST/BREZEL lettering,
    miniature sculpted pretzel & currywurst-tray chalk icons, and chalk ledge with sticks."""
    m = M()
    walnut = 0x734a2e
    walnut_d = 0x583721
    walnut_hi = 0x875a3a
    slate = 0x2b353d
    brass = 0xd9ad3c
    brass_d = 0xb88b26
    chalk_y = 0xf4c645
    chalk_r = 0xe24d40
    chalk_c = 0xf5eee0

    def build_panel(front=True):
        p = M()
        # Beveled walnut outer stiles (extending down as sturdy legs) & top/bottom rails
        for sx in (-1, 1):
            p.box(0.058, 0.96, 0.042, walnut, (sx * 0.295, -0.48, 0), bevel=0.009, seg=2)
            # Protective dark rubber foot pad
            p.box(0.062, 0.024, 0.046, INK, (sx * 0.295, -0.962, 0), bevel=0.004, seg=1)
        p.box(0.648, 0.062, 0.044, walnut, (0, -0.031, 0), bevel=0.009, seg=2)
        p.box(0.648, 0.058, 0.042, walnut, (0, -0.805, 0), bevel=0.009, seg=2)
        # Inner dark-walnut recessed frame molding
        for sx in (-1, 1):
            p.box(0.016, 0.72, 0.030, walnut_d, (sx * 0.262, -0.418, 0.006), bevel=0.003, seg=1)
        p.box(0.54, 0.016, 0.030, walnut_d, (0, -0.066, 0.006), bevel=0.003, seg=1)
        p.box(0.54, 0.016, 0.030, walnut_d, (0, -0.772, 0.006), bevel=0.003, seg=1)

        # Recessed dark slate chalkboard panel
        p.box(0.525, 0.705, 0.018, slate, (0, -0.418, 0.002), bevel=0)

        if front:
            z = 0.015
            # Decorative top chalk border rule with little corner stars
            p.box(0.42, 0.008, 0.005, chalk_c, (0, -0.102, z), bevel=0)
            for sx in (-1, 1):
                p.star(0.016, 0.006, chalk_y, (sx * 0.228, -0.102, z), n=5, inner=0.45)

            # Raised crisp chalk lettering
            p.text('CURRY', 0.084, chalk_y, (0, -0.188, z + 0.003), depth=0.010, bevel=0.0015)
            p.text('WURST', 0.084, chalk_r, (0, -0.296, z + 0.003), depth=0.010, bevel=0.0015)

            # Dotted chalk divider line
            for k in range(7):
                p.ball(0.006, chalk_c, (-0.165 + k * 0.055, -0.372, z), (1.0, 1.0, 0.45), seg=6)

            p.text('BREZEL', 0.066, chalk_c, (0, -0.448, z + 0.003), depth=0.009, bevel=0.0012)

            # Miniature sculpted pretzel chalk icon (left-bottom on slate, lying flat in XY facing +z)
            px0, py0 = -0.115, -0.605
            p_loop = [
                (px0 - 0.050, py0 - 0.016, z + 0.004),
                (px0 - 0.068, py0 + 0.018, z + 0.004),
                (px0 - 0.042, py0 + 0.048, z + 0.004),
                (px0 + 0.000, py0 + 0.012, z + 0.007),
                (px0 + 0.042, py0 + 0.048, z + 0.004),
                (px0 + 0.068, py0 + 0.018, z + 0.004),
                (px0 + 0.050, py0 - 0.016, z + 0.004),
                (px0 + 0.000, py0 - 0.038, z + 0.004),
                (px0 - 0.050, py0 - 0.016, z + 0.004),
            ]
            p.tube(p_loop, [0.009, 0.008, 0.007, 0.007, 0.007, 0.008, 0.009, 0.0115, 0.009],
                   0xe2a858, sides=6, closed=True, steps=3, flat=0.55, up=(0, 0, 1))
            for sx in (-1, 1):
                p.tube([(px0, py0 + 0.012, z + 0.007), (px0 + sx * 0.048, py0 - 0.014, z + 0.006)],
                       0.0065, 0xd49648, sides=5, flat=0.55, up=(0, 0, 1))
                dot(p, (px0 + sx * 0.022, py0 - 0.036, z + 0.010), 0.0045, chalk_c)
            dot(p, (px0, py0 - 0.038, z + 0.011), 0.005, chalk_c)

            # Miniature sculpted currywurst-tray chalk icon (right-bottom on slate)
            cx0, cy0 = 0.115, -0.608
            # Little white chalk Pappschale outline
            p.prism([
                (-0.072, -0.022), (0.072, -0.022), (0.088, 0.016), (-0.088, 0.016),
            ], 0.007, chalk_c, (cx0, cy0 - 0.012, z + 0.003), bevel=0.0015)
            # 3 little sausage medallions + red sauce swoosh + golden fries + tiny pick
            for k in range(3):
                p.cyl(0.014, 0.014, 0.007, 0xc46b42, (cx0 - 0.040 + k * 0.026, cy0 + 0.012, z + 0.006), X90, seg=8, bevel=0.001)
            p.tube([(cx0 - 0.052, cy0 + 0.020, z + 0.009), (cx0 - 0.016, cy0 + 0.028, z + 0.010),
                    (cx0 + 0.012, cy0 + 0.018, z + 0.009)], [0.005, 0.008, 0.005], chalk_r, sides=5, flat=0.5, up=(0, 0, 1))
            for k in range(3):
                p.box(0.009, 0.044, 0.006, chalk_y, (cx0 + 0.036 + k * 0.013, cy0 + 0.022, z + 0.006),
                      (0, 0, -0.25 + k * 0.18), bevel=0.001, seg=1)
            p.box(0.006, 0.052, 0.005, 0xdfb988, (cx0 - 0.022, cy0 + 0.046, z + 0.008), (0, 0, -0.35), bevel=0.001, seg=1)

            # Bottom chalk ledge & tiny chalk sticks + mini wooden eraser
            p.box(0.54, 0.022, 0.068, walnut_hi, (0, -0.785, 0.044), bevel=0.005, seg=2)
            p.box(0.54, 0.014, 0.012, walnut, (0, -0.774, 0.074), bevel=0.002, seg=1)
            for cx, col, ang in ((-0.16, chalk_c, 0.08), (-0.06, chalk_y, -0.14), (0.04, 0xec8aa2, 0.05)):
                p.cyl(0.0085, 0.0085, 0.068, col, (cx, -0.766, 0.046), (0, ang, Z90[2]), seg=8, bevel=0.0015)
            # Tiny chalkboard eraser on right end of ledge
            p.box(0.082, 0.016, 0.032, INK, (0.175, -0.767, 0.046), (0, -0.12, 0), bevel=0.002, seg=1)
            p.box(0.084, 0.018, 0.034, walnut_hi, (0.175, -0.753, 0.046), (0, -0.12, 0), bevel=0.004, seg=1)
        else:
            # Charming back panel with chalk frame & IMBISS text so it looks great from all angles
            z = 0.015
            p.text('IMBISS', 0.072, chalk_y, (0, -0.24, z + 0.003), depth=0.008)
            p.text('BERLIN', 0.058, chalk_c, (0, -0.38, z + 0.003), depth=0.008)
            for y_l, w_l in ((-0.50, 0.34), (-0.56, 0.26)):
                p.box(w_l, 0.009, 0.005, chalk_c, (0, y_l, z), bevel=0)

        return p

    tilt = 0.21
    y_top = 0.94
    m.put(build_panel(True), (0, y_top, 0.014), r=(-tilt, 0, 0))
    back = M()
    back.put(build_panel(False), ry=PI)
    m.put(back, (0, y_top, -0.014), r=(tilt, 0, 0))

    # Brass top hinges with barrel pins joining front and back frames
    for sx in (-1, 1):
        hx = sx * 0.20
        m.cyl(0.011, 0.011, 0.076, brass, (hx, y_top + 0.006, 0), Z90, seg=10, bevel=0.002)
        for sz in (-1, 1):
            m.box(0.068, 0.024, 0.010, brass_d, (hx, y_top - 0.004, sz * 0.022), (sz * 0.3, 0, 0), bevel=0.002, seg=1)

    # Brass side stay chains (catenary links connecting front and back stiles)
    y_c = y_top - 0.62 * math.cos(tilt)
    z_c = 0.014 + 0.62 * math.sin(tilt)
    for sx in (-1, 1):
        x_ch = sx * 0.326
        # Brass screw eyelets
        for sz in (-1, 1):
            m.ball(0.011, brass, (x_ch - sx * 0.008, y_c, sz * z_c), seg=7)
        # Hanging chain links along catenary curve
        n_links = 9
        for k in range(n_links):
            t = (k + 0.5) / n_links
            zc = lerp(-z_c, z_c, t)
            yc = y_c - 0.044 * (1.0 - (2.0 * t - 1.0) ** 2)
            # Alternating horizontal (XZ) and vertical (YZ) interlocking chain links along Z
            rot_l = (0, 0, 0) if k % 2 == 0 else (0, 0, PI / 2)
            m.torus(0.016, 0.0042, brass if k % 2 == 0 else brass_d, (x_ch, yc, zc), rot_l, seg=10, sides=4)

    return m.center()


# ====================================================================== 5. SWAN BOAT
def make_swan_boat():
    """Sculpted plump white fiberglass Berlin Spree swan pedal boat (~1.7w x 2.7l, faces +z):
    seamless sculpted swan hull & recessed cockpit, layered sculpted folded wings, fanned upright
    tail feathers, graceful S-curved swan neck & head with dark lore mask, orange-red swan bill,
    sunny yellow contoured rim bumper, twin teal & pink seats, chrome steering wheel & foot pedals."""
    m = M()
    hull_w = 0xf6f2ea
    hull_sh = 0xe3e8ec
    hull_lo = 0xd6dfe6
    wing_w = 0xf7f3ec
    wing_sh = 0xe9e4d9
    cockpit_floor = 0xdce6ec
    stripe_teal = 0x38a39e
    bumper_y = 0xf4c236
    seat_teal = 0x35b0a8
    seat_teal_d = 0x268a84
    seat_pink = 0xe66096
    seat_pink_d = 0xc2487a
    bill_o = 0xeb642b
    bill_d = 0xcc4a20
    chrome = 0xc8d0d6

    # 1. Sculpted plump white fiberglass hull with recessed open cockpit well via smooth surf()
    # Planform function: wide proud swan-breast bow (+z), plump midship, tapered stern (-z)
    def planform(a):
        sn, cn = math.sin(a), math.cos(a)
        # Forward bow length +1.12, stern length -1.24, max half-width ~0.82
        rx = 0.80 * (1.0 + 0.08 * cn - 0.14 * cn * cn * (0.0 if cn > 0 else 1.0))
        rz = 1.12 if cn >= 0 else 1.24
        # Slight fuller breast at front
        x = sn * rx
        z = cn * rz
        return x, z, cn

    # Cross-section profile from keel -> bilge -> plump fiberglass side -> gunwale -> inner cockpit wall -> floor
    # (scale_r, y, rise_bow, rise_stern)
    hull_v = [
        (0.00, 0.00, 0.00, 0.00),   # 0 keel center
        (0.56, 0.02, 0.02, 0.02),   # 1 flat bottom edge
        (0.84, 0.11, 0.06, 0.05),   # 2 lower bilge
        (0.96, 0.24, 0.09, 0.07),   # 3 waterline stripe lower
        (1.01, 0.31, 0.10, 0.08),   # 4 waterline stripe upper
        (1.02, 0.44, 0.13, 0.09),   # 5 plump side bulge
        (0.97, 0.56, 0.15, 0.10),   # 6 gunwale outer rim
        (0.87, 0.57, 0.12, 0.08),   # 7 deck ledge inner
        (0.76, 0.45, 0.06, 0.04),   # 8 cockpit inner wall upper
        (0.68, 0.24, 0.02, 0.01),   # 9 cockpit floor edge
        (0.00, 0.23, 0.00, 0.00),   # 10 cockpit floor center
    ]

    def hull_pt(u, vi):
        a = u * 2.0 * PI
        x, z, cn = planform(a)
        kr, y0, rb, rs = hull_v[int(vi)]
        # Bow deck rises higher for the swan breast; cockpit dips slightly lower in the middle
        lift = rb * max(0.0, cn) ** 1.6 + rs * max(0.0, -cn) ** 1.8
        # Cockpit well sits slightly shifted toward stern so front breast deck stays solid
        z_shift = -0.06 * (1.0 - kr) if int(vi) >= 8 else 0.0
        return (x * kr, y0 + lift, z * kr + z_shift)

    def hull_col(i, j):
        if j <= 1:
            return hull_lo
        if j == 3:
            return stripe_teal
        if j in (2, 4):
            return hull_sh
        if j >= 8:
            return cockpit_floor if j >= 9 else hull_sh
        return hull_w

    surf(m, hull_pt, 36, list(range(len(hull_v))), hull_col, smooth=70)

    # Smooth forward fiberglass bow-deck cowling closing the bow ahead of the footwell pedals
    m.dome(0.46, hull_w, (0, 0.50, 0.76), (1.05, 0.34, 0.62), seg=16, cut=0.5)

    # 2. Sunny yellow contoured deck rim bumper wrapping the gunwale
    bumper_pts = []
    for k in range(36):
        x, z, cn = planform(k / 36.0 * 2.0 * PI)
        lift = 0.145 * max(0.0, cn) ** 1.6 + 0.095 * max(0.0, -cn) ** 1.8
        bumper_pts.append((x * 1.005, 0.555 + lift, z * 1.005))
    m.tube(bumper_pts, 0.052, bumper_y, sides=8, closed=True, curve=False, smooth=65)

    # 3. Graceful long S-curved swan neck blending seamlessly into breast & head via sculpt()
    neck_parts = [
        # Broad plump fiberglass breast merging cleanly into the bow deck inside the bumper
        ('ball', 0.31, (0, 0.53, 0.78), (1.10, 0.84, 0.96)),
        # Graceful swan S-curve neck
        ('tube', [
            (0, 0.52, 0.82),
            (0, 0.76, 1.00),
            (0, 1.06, 0.96),
            (0, 1.33, 0.87),
            (0, 1.50, 0.95),
            (0, 1.54, 1.06),
        ], [0.21, 0.142, 0.116, 0.104, 0.112, 0.118], 5),
        # Sculpted rounded swan head with gentle crown and plump cheeks
        ('ball', 0.158, (0, 1.535, 1.065), (0.92, 0.94, 1.18)),
        ('ball', 0.095, (0.062, 1.495, 1.085), (0.9, 0.9, 1.05)),
        ('ball', 0.095, (-0.062, 1.495, 1.085), (0.9, 0.9, 1.05)),
    ]
    sculpt(m, neck_parts, tone(hull_sh, hull_w, WHITE, -0.35, 0.45), voxel=0.022, tris=1050, smooth=6)

    # Contoured dark Mute-Swan lore mask & forehead knob (Höcker) + bright eyes
    # Knob on forehead above bill
    m.ball(0.056, INK, (0, 1.565, 1.205), (0.92, 0.88, 1.05), seg=10)
    # Contoured dark lore mask strips curving from forehead knob back to each eye
    for s in (-1, 1):
        m.tube([
            (s * 0.028, 1.555, 1.225),
            (s * 0.072, 1.552, 1.185),
            (s * 0.104, 1.556, 1.128),
        ], [0.036, 0.034, 0.030], INK, sides=8, flat=0.65, up=(s, 0.2, 0.4))
        eye(m, (s * 0.116, 1.558, 1.128), 0.027, (s * 0.85, 0.08, 0.52), white=True, second_glint=True)

    # Sculpted orange-red hooked duck/swan bill (upper mandible, lower mandible, dark nail tip)
    blade(m, [
        (0, 1.525, 1.195),
        (0, 1.512, 1.295),
        (0, 1.490, 1.375),
        (0, 1.462, 1.415),
    ], [0.072, 0.068, 0.052, 0.018], [0.038, 0.030, 0.020, 0.010], bill_o, drop=0.14, smooth=65)
    blade(m, [
        (0, 1.482, 1.195),
        (0, 1.472, 1.285),
        (0, 1.464, 1.358),
    ], [0.058, 0.050, 0.028], [0.016, 0.014, 0.008], bill_d, drop=-0.05, smooth=55)
    # Dark bill tip nail & tiny nostrils
    m.ball(0.024, INK, (0, 1.466, 1.412), (1.05, 0.65, 0.85), seg=8)
    for s in (-1, 1):
        m.ball(0.010, INK, (s * 0.028, 1.530, 1.290), (0.7, 0.6, 1.5), seg=6)

    # 4. Layered sculpted folded feather wings rising gracefully on both sides
    for s in (-1, 1):
        # Sculpted plump fiberglass wing shoulder shell hugging the gunwale
        w_shell = [
            ('ball', 0.24, (s * 0.68, 0.68, 0.26), (0.58, 0.92, 1.55)),
            ('ball', 0.26, (s * 0.72, 0.76, -0.14), (0.54, 1.05, 1.70)),
            ('ball', 0.20, (s * 0.65, 0.72, -0.58), (0.52, 0.90, 1.45)),
        ]
        sculpt(m, w_shell, tone(wing_sh, wing_w, WHITE, -0.3, 0.4), voxel=0.026, tris=340, smooth=5)

        # 5 layered overlapping curved sculpted feather blades sweeping up & back
        for k in range(5):
            t = k / 4.0
            z0 = lerp(0.18, -0.34, t)
            y0 = lerp(0.76, 0.62, t)
            x0 = s * lerp(0.74, 0.68, t)
            z_end = lerp(-0.62, -1.16, t)
            y_end = lerp(1.06, 0.78, t)
            x_end = s * lerp(0.79, 0.56, t)
            p_mid = (lerp(x0, x_end, 0.52) + s * 0.06, lerp(y0, y_end, 0.52) + 0.05, lerp(z0, z_end, 0.52))
            w_col = wing_w if k % 2 == 0 else wing_sh
            blade(m, [(x0, y0, z0), p_mid, (x_end, y_end, z_end)],
                  [0.085, 0.115, 0.012], [0.036, 0.032, 0.010],
                  w_col, drop=0.08, up=(s * 0.85, 0.45, 0.0), smooth=60, steps=3)

    # 5. Fanned sculpted upright tail feathers rising proudly at the stern
    for k in range(5):
        u = (k - 2) / 2.0  # -1 .. +1
        ang = u * 0.42
        x_tip = math.sin(ang) * 0.34
        y_tip = 1.04 - abs(u) * 0.12
        z_tip = -1.36 + abs(u) * 0.08
        t_col = wing_w if k % 2 == 0 else wing_sh
        blade(m, [
            (u * 0.14, 0.58, -0.96),
            (x_tip * 0.55, 0.80 - abs(u) * 0.05, -1.18 + abs(u) * 0.04),
            (x_tip, y_tip, z_tip),
        ], [0.09, 0.115, 0.016], [0.032, 0.028, 0.008],
            t_col, drop=0.10, up=(0, 0.5, 0.85), smooth=60, steps=3)

    # 6. Twin cushioned teal & pink pedal-boat seats with reclined curved backrests
    for sx, c_main, c_trim in ((-0.31, seat_teal, seat_teal_d), (0.31, seat_pink, seat_pink_d)):
        # Molded seat pedestal box
        m.box(0.42, 0.16, 0.42, hull_sh, (sx, 0.31, -0.22), bevel=0.03, seg=2)
        # Plump seat cushion + piping trim
        m.box(0.46, 0.11, 0.48, c_main, (sx, 0.42, -0.20), bevel=0.045, seg=2)
        m.box(0.48, 0.03, 0.50, c_trim, (sx, 0.39, -0.20), bevel=0.012, seg=1)
        # Gently reclined sculpted backrest
        m.box(0.45, 0.38, 0.11, c_main, (sx, 0.62, -0.44), (-0.18, 0, 0), bevel=0.045, seg=2)
        m.box(0.47, 0.08, 0.12, c_trim, (sx, 0.78, -0.47), (-0.18, 0, 0), bevel=0.03, seg=2)

    # 7. Tiny chrome steering wheel/tiller, center console & visible foot pedals
    # Center console pedestal between the two seats
    m.box(0.16, 0.34, 0.52, hull_sh, (0, 0.40, 0.16), bevel=0.04, seg=2)
    # Chrome steering column & steering wheel
    m.tube([(0, 0.54, 0.24), (0, 0.72, 0.15)], 0.024, chrome, sides=8, curve=False)
    wheel = M()
    wheel.torus(0.115, 0.018, chrome, (0, 0, 0), X90, seg=18, sides=6)
    for k in range(3):
        a = k * 2.0 * PI / 3.0 + PI / 2.0
        wheel.tube([(0, 0, 0), (math.cos(a) * 0.108, math.sin(a) * 0.108, 0)], 0.012, chrome, sides=5, curve=False)
    wheel.ball(0.032, 0xd64a40, (0, 0, 0.008), (1, 1, 0.55), seg=8)
    m.put(wheel, (0, 0.72, 0.15), r=(-0.55, 0, 0))

    # Visible pedal-boat crank shaft & twin foot pedals in front of each seat
    m.tube([(-0.48, 0.32, 0.34), (0.48, 0.32, 0.34)], 0.018, 0x626a72, sides=7, curve=False)
    for sx in (-0.31, 0.31):
        for k, (dx, dy, dz) in enumerate(((-0.09, 0.07, 0.04), (0.09, -0.07, -0.04))):
            px = sx + dx
            m.tube([(px, 0.32, 0.34), (px, 0.32 + dy, 0.34 + dz)], 0.012, chrome, sides=5, curve=False)
            m.box(0.095, 0.026, 0.125, INK, (px, 0.32 + dy, 0.34 + dz), (0.35, 0, 0), bevel=0.006, seg=1)
            m.box(0.082, 0.012, 0.095, bumper_y, (px, 0.335 + dy, 0.34 + dz), (0.35, 0, 0), bevel=0.003, seg=1)

    # Chrome stern grab rail behind the seats
    m.tube([(-0.42, 0.56, -0.68), (-0.40, 0.72, -0.70), (0.40, 0.72, -0.70), (0.42, 0.56, -0.68)],
           0.018, chrome, sides=7, steps=3)

    return m.ground()


# ====================================================================== 6. LINDEN
def make_linden():
    """Late-summer Unter den Linden tree (~4.8m tall): organically tapered flared
    root-buttressed bark trunk with 4 spreading main boughs, lush layered multi-cluster
    canopy of sculpted rounded clouds in varied chartreuse/lime/emerald/deep-green tones,
    scattered chunky heart-shaped outer linden leaves, and tiny pale-yellow blossom flecks."""
    rnd = random.Random(73)
    m = M()
    bark = 0x735943
    bark_d = 0x5c4634
    bark_hi = 0x876b52

    # 1. Organically tapered, gently curving trunk with flared root buttresses
    trunk_pts = [
        (0.00, 0.00, 0.00),
        (0.06, 0.65, 0.03),
        (-0.03, 1.35, -0.02),
        (0.03, 2.05, 0.02),
        (0.01, 2.55, 0.00),
    ]
    trunk_r = [0.31, 0.23, 0.195, 0.175, 0.145]
    m.tube(trunk_pts, trunk_r, bark, sides=9, steps=3, smooth=48)

    # 5 organic root buttresses gripping the ground
    for i in range(5):
        a = i / 5.0 * 2.0 * PI + 0.38
        o = V(math.sin(a), 0, math.cos(a))
        r_len = rnd.uniform(0.48, 0.62)
        m.tube([
            o * 0.14 + V(0, 0.44, 0),
            o * (0.28 + r_len * 0.35) + V(0, 0.16, 0),
            o * (0.28 + r_len) + V(0, 0.04, 0),
        ], [0.135, 0.105, 0.048], bark_d if i % 2 else bark, sides=6, steps=2)

    # Subtle bark ridge details along the lower trunk
    for i in range(7):
        a = i * 2.15 + 0.2
        y = 0.45 + i * 0.22
        rr = lerp(0.24, 0.18, y / 2.2)
        n = V(math.sin(a), 0, math.cos(a))
        leaf(m, V(0, y, 0) + n * rr * 0.94, (0, 1, 0), n, 0.26, 0.08, bark_d if i % 2 else bark_hi, t=0.025)

    # 2. 4 visible main boughs spreading cleanly up into the linden crown + secondary forks
    boughs = [
        (0.55, 1.98, (-0.88, 3.02,  0.54)),
        (2.15, 2.06, ( 0.86, 3.10,  0.46)),
        (3.85, 2.12, (-0.74, 3.16, -0.64)),
        (5.40, 2.02, ( 0.82, 3.06, -0.58)),
    ]
    for a, y0, end in boughs:
        p0 = V(0.01, y0, 0.0)
        pe = V(*end)
        pm = lerp(p0, pe, 0.52) + V(0, -0.06, 0)
        m.tube([p0, pm, pe], [0.125, 0.088, 0.045], bark, sides=7, steps=3)
        # Little upward twig off each bough
        twig_tip = pe + V(0, 0.58, 0) + unit(pe - p0) * 0.22
        m.tube([pm, lerp(pm, twig_tip, 0.55), twig_tip], [0.065, 0.045, 0.024], bark_d, sides=5, steps=2)

    # Central leader bough into the sunlit upper dome
    m.tube([(0.01, 2.25, 0.0), (0.06, 2.95, 0.04), (0.08, 3.65, 0.06)], [0.115, 0.080, 0.042], bark, sides=6, steps=3)

    # 3. Lush layered multi-cluster canopy of sculpted rounded clouds (nature.py craft)
    # Late-summer linden greens: shaded deep-green, rich emerald, sunlit lime & chartreuse
    L_DEEP = (0x3b6940, 0x528848, 0x76ad52)
    L_MID  = (0x467645, 0x629b4d, 0x8ec056)
    L_SUN  = (0x508349, 0x76b053, 0xa8cf5c)
    L_TOP  = (0x5c904e, 0x86bd56, 0xb8d964)

    lumps = [
        (( 0.00, 3.42,  0.00), 1.06, 0.86, L_MID),
        ((-0.92, 3.02,  0.56), 0.76, 0.82, L_SUN),
        (( 0.90, 3.08,  0.48), 0.78, 0.84, L_DEEP),
        ((-0.78, 3.16, -0.66), 0.76, 0.84, L_DEEP),
        (( 0.84, 3.06, -0.58), 0.74, 0.82, L_MID),
        (( 0.08, 4.04,  0.06), 0.84, 0.80, L_TOP),
    ]

    parts = []
    for ctr, rad, sq, (lo, mid, hi) in lumps:
        x, y, z = ctr
        balls = [(x, y, z, rad * 0.80, sq)]
        for k in range(8):
            a = k / 8.0 * 2.0 * PI + rnd.random()
            up_a = rnd.uniform(-0.38, 0.72) if k % 2 else rnd.uniform(-0.18, 0.30)
            d = V(math.cos(a) * math.cos(up_a), math.sin(up_a) * sq, math.sin(a) * math.cos(up_a)) * rad * 0.68
            balls.append((x + d[0], y + d[1], z + d[2], rad * rnd.uniform(0.38, 0.50), sq))
        balls.append((x + rnd.uniform(-0.18, 0.18) * rad, y + rad * 0.56 * sq, z + rnd.uniform(-0.18, 0.18) * rad, rad * 0.48, sq))
        parts.append(cloud(m, balls, tone(lo, mid, hi, -0.30, 0.52), tris=340, voxel=0.075, smooth=4))

    # 4. Scattered chunky individual heart-shaped outer linden leaves & tiny yellow blossom flecks
    blossom_cols = (0xf4e89a, 0xeadf82, 0xf7efb0)
    for i, part in enumerate(parts):
        lo, mid, hi = lumps[i][3]

        def exposed(p, n, i=i):
            for j, (c2, r2, s2, _) in enumerate(lumps):
                if j != i and np.linalg.norm((p - V(*c2)) / V(1.0, s2, 1.0)) < r2 * 0.84:
                    return False
            return n[1] > -0.45

        # Chunky heart-shaped outer linden leaves lifting off the crown silhouette
        for p, n in surface(part, 19, rnd, exposed):
            rv = unit(V(rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
            d = unit(rv - n * np.dot(rv, n) + V(0, -0.22, 0))
            d = unit(d + n * 0.36)
            col = (hi if n[1] > 0.25 else mid) if rnd.random() < 0.68 else (lo if n[1] < -0.05 else hi)
            L_leaf = 0.27 * rnd.uniform(0.84, 1.16)
            heart_leaf(m, p - n * 0.025, d, n, L_leaf, L_leaf * 0.88, col, cup=0.14)

        # Tiny pale-yellow late-summer linden blossom clusters (Lindenbluten) on sunlit sides
        for p, n in surface(part, 5, rnd, lambda p, n, ex=exposed: ex(p, n) and n[1] > 0.05):
            bc = rnd.choice(blossom_cols)
            dot(m, p + n * 0.028, 0.044, bc, (1.15, 0.72, 1.15), (0, rnd.uniform(0, 6.28), 0))
            dot(m, p + n * 0.036 + V(0.035, 0.012, -0.02), 0.030, 0xf7f0ba)

    return m.ground()


# ====================================================================== 7. BOAR
def make_boar():
    """Adorable friendly Tiergarten mama wild boar (~1.35m long, facing +z) sculpted seamlessly
    with voxel remesh + smooth + decimate: plump bristly warm-umber torso, dorsal ridge crest,
    sturdy tapered legs with tiny dark cloven hooves, upturned rosy snout disc with nostrils,
    tiny smiling pearly tusks, floppy hairy rounded ears, bright expressive eyes & curly tufted tail."""
    m = M()
    coat_lo = 0x523726
    coat_mid = 0x6f4d36
    coat_hi = 0x845e42
    mane_c = 0x452e20
    snout_c = 0xe5968e
    snout_rim = 0xd27e76
    hoof_c = 0x352d2b
    tusk_c = 0xf5ecd9
    ear_in = 0xd69684

    def boar_coat(p, n):
        # Warmer lighter underside belly, rich umber flanks, sunlit chestnut-umber back
        if p[1] < 0.34 and n[1] < -0.25:
            return mix(coat_mid, 0x9b7454, 0.35)
        return mix(coat_lo, coat_hi, smoothstep(-0.35, 0.65, float(n[1])))

    # 1. Seamless sculpted body + broad shoulder hump + neck + head + tapered snout + sturdy legs
    body_parts = [
        # Broad plump shoulder & chest (classic wild boar silhouette!)
        ('ball', 0.285, (0, 0.505,  0.14), (0.94, 1.06, 1.06)),
        # Plump mid-barrel torso
        ('ball', 0.268, (0, 0.470, -0.07), (0.93, 0.98, 1.14)),
        # Slightly lower rounded rump
        ('ball', 0.238, (0, 0.435, -0.29), (0.92, 0.96, 1.06)),
        # Strong spine connecting chest to rump
        ('tube', [(0, 0.48, 0.14), (0, 0.46, -0.27)], [0.24, 0.21], 3),
        # Thick friendly neck blending seamlessly into head
        ('tube', [(0, 0.52, 0.16), (0, 0.54, 0.38)], [0.225, 0.185], 3),
        # Sculpted head & friendly chubby cheeks
        ('ball', 0.198, (0, 0.545, 0.39), (0.96, 0.96, 1.06)),
        ('ball', 0.105, ( 0.108, 0.485, 0.44), (1.0, 0.95, 1.05)),
        ('ball', 0.105, (-0.108, 0.485, 0.44), (1.0, 0.95, 1.05)),
        # Gently upturned tapered boar snout
        ('tube', [(0, 0.495, 0.42), (0, 0.485, 0.54), (0, 0.502, 0.645)], [0.135, 0.098, 0.086], 4),
        # Upper shoulders/thighs & sturdy tapered legs fused seamlessly into torso
        ('ball', 0.115, ( 0.145, 0.35,  0.19), (0.88, 1.15, 1.0)),
        ('ball', 0.115, (-0.145, 0.35,  0.19), (0.88, 1.15, 1.0)),
        ('ball', 0.115, ( 0.145, 0.33, -0.27), (0.88, 1.15, 1.08)),
        ('ball', 0.115, (-0.145, 0.33, -0.27), (0.88, 1.15, 1.08)),
        ('tube', [( 0.150, 0.34,  0.19), ( 0.155, 0.19,  0.195), ( 0.152, 0.068,  0.205)], [0.082, 0.062, 0.052], 3),
        ('tube', [(-0.150, 0.34,  0.19), (-0.155, 0.19,  0.195), (-0.152, 0.068,  0.205)], [0.082, 0.062, 0.052], 3),
        ('tube', [( 0.148, 0.32, -0.27), ( 0.152, 0.18, -0.295), ( 0.150, 0.068, -0.275)], [0.082, 0.060, 0.050], 3),
        ('tube', [(-0.148, 0.32, -0.27), (-0.152, 0.18, -0.295), (-0.150, 0.068, -0.275)], [0.082, 0.060, 0.050], 3),
    ]
    sculpt(m, body_parts, boar_coat, voxel=0.015, tris=2350, smooth=5)

    # 2. Tiny dark cloven hooves (Schalen) on all 4 feet
    for sx in (-1, 1):
        for z_h in (0.208, -0.272):
            hx = sx * 0.151
            # Two cute parted cloven toes per foot
            for tx in (-0.022, 0.022):
                m.lathe([
                    (0.000, 0.000), (0.029, 0.000), (0.032, 0.018),
                    (0.027, 0.066), (0.020, 0.084), (0.000, 0.086),
                ], hoof_c, (hx + tx, 0.0, z_h + 0.012), seg=8, smooth=40, s=(0.88, 1.0, 1.25))
            # Tiny rear dewclaws
            m.ball(0.016, hoof_c, (hx, 0.048, z_h - 0.042), (1.1, 0.85, 0.9), seg=6)

    # 3. Subtle bristly dorsal mane ridge crest running down the back
    ridge_pts = [
        (0.0, 0.72,  0.42),
        (0.0, 0.76,  0.26),
        (0.0, 0.79,  0.10),
        (0.0, 0.75, -0.08),
        (0.0, 0.69, -0.26),
        (0.0, 0.61, -0.40),
    ]
    blade(m, ridge_pts, [0.022, 0.036, 0.040, 0.034, 0.026, 0.008],
          [0.036, 0.055, 0.058, 0.046, 0.034, 0.012], mane_c, drop=0.18, up=(0, 1, 0), smooth=50)
    for z, y, L_t in ((0.34, 0.74, 0.10), (0.18, 0.79, 0.13), (0.00, 0.77, 0.12), (-0.18, 0.72, 0.10)):
        locks(m, (0, y, z), (0, 0.55, -0.85), (0, 1, 0), mane_c, k=3, L=L_t, W=0.038, spread=0.45)

    # 4. Upturned rosy-pink snout disc with two dark nostrils
    snout = M()
    snout.lathe([
        (0.000, -0.024), (0.082, -0.022), (0.094, -0.008),
        (0.096,  0.012), (0.084,  0.026), (0.052,  0.030), (0.000, 0.030),
    ], [snout_rim, snout_rim, snout_rim, snout_c, snout_c, snout_c], seg=16, smooth=55, s=(1.12, 1.0, 0.90))
    for sx in (-1, 1):
        snout.ball(0.022, 0x3b2626, (sx * 0.036, 0.026, -0.002), (0.82, 0.55, 1.12), (0, 0, sx * 0.18), seg=8)
    m.put(snout, (0, 0.506, 0.652), r=(PI / 2 - 0.24, 0, 0))

    # 5. Friendly smile & cute tiny pearly tusks peeking out
    m.tube([(-0.085, 0.445, 0.545), (-0.042, 0.426, 0.595), (0.0, 0.422, 0.610),
            (0.042, 0.426, 0.595), (0.085, 0.445, 0.545)], 0.008, mane_c, sides=5, steps=3)
    for sx in (-1, 1):
        # Small endearing upward-curving ivory tusks
        m.tube([
            (sx * 0.068, 0.436, 0.555),
            (sx * 0.098, 0.460, 0.585),
            (sx * 0.112, 0.506, 0.598),
        ], [0.020, 0.014, 0.004], tusk_c, sides=7, steps=3)

    # 6. Bright expressive eyes & friendly bristly eyebrows
    for sx in (-1, 1):
        eye(m, (sx * 0.118, 0.595, 0.532), 0.030, (sx * 0.52, 0.08, 0.85), white=True, second_glint=True)
        m.tube([(sx * 0.086, 0.642, 0.525), (sx * 0.125, 0.652, 0.510), (sx * 0.158, 0.632, 0.485)],
               [0.012, 0.015, 0.010], mane_c, sides=5, steps=2)

    # 7. Floppy hairy rounded ears with rosy inner cups & fur tufts
    for sx in (-1, 1):
        ear_pts = [
            (sx * 0.135, 0.665, 0.355),
            (sx * 0.225, 0.720, 0.365),
            (sx * 0.285, 0.692, 0.390),
            (sx * 0.305, 0.630, 0.405),
        ]
        blade(m, ear_pts, [0.056, 0.084, 0.072, 0.014], [0.028, 0.026, 0.020, 0.008],
              0x5a3c29, drop=-0.16, up=(0, 0.35, 0.94), smooth=60, steps=3)
        blade(m, [(x, y - 0.008, z + 0.022) for (x, y, z) in ear_pts[1:]],
              [0.048, 0.042, 0.008], [0.008, 0.007, 0.003],
              ear_in, drop=-0.10, up=(0, 0.35, 0.94), smooth=50, steps=2)
        locks(m, (sx * 0.235, 0.745, 0.355), (sx * 0.65, 0.75, 0.15), (0, 0, 1), mane_c, k=3, L=0.075, W=0.028, spread=0.55)

    # 8. Curly tufted tail at the rump
    tail_pts = [
        (0.000, 0.495, -0.505),
        (0.012, 0.515, -0.585),
        (0.048, 0.560, -0.630),
        (0.022, 0.615, -0.608),
        (-0.012, 0.595, -0.642),
        (0.006, 0.548, -0.678),
    ]
    m.tube(tail_pts, [0.028, 0.022, 0.018, 0.016, 0.015, 0.014], coat_lo, sides=7, steps=3)
    locks(m, (0.006, 0.548, -0.678), (0.05, -0.45, -0.9), (0, 1, 0), mane_c, k=4, L=0.105, W=0.036, spread=0.55)

    return m.ground()


# ====================================================================== 8. BOAR PIGLET
def make_boar_piglet():
    """Irresistibly cute chubby striped baby wild boar (Frischling, ~0.70m long, facing +z)
    sculpted seamlessly with voxel remesh + smooth + decimate: big endearing head-to-body ratio,
    rosy button snout, bright dark eyes with sparkle catchlights, perky rounded ears, stubby
    hooves, wagging tiny tail, and crisp curved cream-tan longitudinal stripes wrapped cleanly
    along the curved back."""
    m = M()
    coat_lo = 0x6b452a
    coat_mid = 0x8b5d3b
    coat_hi = 0xa06e48
    stripe_c = 0xefd7a0
    stripe_c2 = 0xe5c686
    dark_band = 0x563520
    snout_c = 0xee9c9c
    snout_rim = 0xdd8486
    ear_in = 0xf2b5b0
    hoof_c = 0x382f2d

    def piglet_coat(p, n):
        if p[1] < 0.18 and n[1] < -0.25:
            return mix(coat_mid, 0xb88b62, 0.38)
        return mix(coat_lo, coat_hi, smoothstep(-0.30, 0.65, float(n[1])))

    # 1. Seamless sculpted chubby baby body + oversized endearing head + stubby legs
    body_parts = [
        # Chubby jellybean baby torso
        ('ball', 0.148, (0, 0.242,  0.045), (0.98, 0.96, 1.05)),
        ('ball', 0.144, (0, 0.236, -0.075), (0.98, 0.95, 1.08)),
        ('ball', 0.125, (0, 0.228, -0.175), (0.96, 0.94, 1.02)),
        ('tube', [(0, 0.238, 0.045), (0, 0.230, -0.165)], [0.132, 0.118], 3),
        # Short thick baby neck & big endearing round head
        ('tube', [(0, 0.255, 0.065), (0, 0.290, 0.185)], [0.120, 0.118], 3),
        ('ball', 0.145, (0, 0.305, 0.195), (1.02, 0.98, 1.04)),
        # Chubby baby cheeks
        ('ball', 0.078, ( 0.082, 0.268, 0.225), (1.0, 0.94, 1.0)),
        ('ball', 0.078, (-0.082, 0.268, 0.225), (1.0, 0.94, 1.0)),
        # Short upturned baby button snout
        ('tube', [(0, 0.272, 0.225), (0, 0.275, 0.318)], [0.082, 0.056], 3),
        # Short chubby stubby legs seamlessly fused to the body
        ('tube', [( 0.084, 0.195,  0.075), ( 0.088, 0.112,  0.082), ( 0.086, 0.044,  0.086)], [0.052, 0.040, 0.034], 3),
        ('tube', [(-0.084, 0.195,  0.075), (-0.088, 0.112,  0.082), (-0.086, 0.044,  0.086)], [0.052, 0.040, 0.034], 3),
        ('tube', [( 0.084, 0.190, -0.155), ( 0.088, 0.108, -0.168), ( 0.086, 0.044, -0.158)], [0.052, 0.040, 0.034], 3),
        ('tube', [(-0.084, 0.190, -0.155), (-0.088, 0.108, -0.168), (-0.086, 0.044, -0.158)], [0.052, 0.040, 0.034], 3),
    ]
    body_part = sculpt(m, body_parts, piglet_coat, voxel=0.009, tris=1950, smooth=5)

    # 2. Crisp curved cream-tan longitudinal baby piglet stripes wrapped cleanly onto the exact sculpted back!
    tris_p = np.concatenate(body_part.p).reshape(-1, 3, 3)

    def wrap_stripe(theta_rad, z0, z1, r_max, col, lift=0.0022, n_pts=13):
        pts, rads = [], []
        for k in range(n_pts):
            t = k / (n_pts - 1.0)
            z = lerp(z0, z1, t)
            # Subtle natural wave following the shoulder and haunch contour
            th = theta_rad * (1.0 + 0.08 * math.sin(t * PI))
            org = V(0.0, 0.236, z)
            ray = V(math.sin(th), math.cos(th), 0.0)
            pt, fn = _ray_hit_tris(tris_p, org, ray, org + ray * 0.145)
            pts.append(pt + fn * lift)
            # Smoothly tapered ribbon ends at neck and rump
            env = math.sin(PI * t) ** 0.55
            rads.append(max(0.003, r_max * env))
        m.tube(pts, rads, col, sides=6, curve=True, steps=2, flat=0.30,
               up=(math.sin(theta_rad), math.cos(theta_rad), 0.0), smooth=65)

    # Center dark-chocolate dorsal stripe + 3 symmetric pairs of crisp cream-tan Frischling stripes!
    wrap_stripe(0.0, 0.125, -0.245, 0.015, dark_band, lift=0.0028, n_pts=12)
    for sx in (-1, 1):
        wrap_stripe(sx * 0.28, 0.115, -0.240, 0.0185, stripe_c,  lift=0.0026, n_pts=13)
        wrap_stripe(sx * 0.56, 0.095, -0.228, 0.0140, dark_band, lift=0.0020, n_pts=12)
        wrap_stripe(sx * 0.82, 0.085, -0.215, 0.0175, stripe_c2, lift=0.0026, n_pts=13)
        wrap_stripe(sx * 1.15, 0.060, -0.185, 0.0145, stripe_c,  lift=0.0024, n_pts=11)

    # Cute little soft hair tuft on baby forehead
    locks(m, (0, 0.432, 0.215), (0, 0.72, 0.68), (0, 1, 0), dark_band, k=3, L=0.055, W=0.022, spread=0.55)

    # 3. Stubby little dark cloven hooves
    for sx in (-1, 1):
        for z_h in (0.088, -0.156):
            hx = sx * 0.086
            for tx in (-0.014, 0.014):
                m.lathe([
                    (0.000, 0.000), (0.019, 0.000), (0.021, 0.012),
                    (0.018, 0.044), (0.014, 0.054), (0.000, 0.055),
                ], hoof_c, (hx + tx, 0.0, z_h + 0.007), seg=8, smooth=40, s=(0.9, 1.0, 1.2))

    # 4. Rosy button snout with two tiny dark nostrils & happy smile
    snout = M()
    snout.lathe([
        (0.000, -0.016), (0.052, -0.014), (0.060, -0.004),
        (0.061,  0.009), (0.052,  0.018), (0.032,  0.021), (0.000, 0.021),
    ], [snout_rim, snout_rim, snout_rim, snout_c, snout_c, snout_c], seg=14, smooth=55, s=(1.15, 1.0, 0.90))
    for sx in (-1, 1):
        snout.ball(0.013, 0x3e282a, (sx * 0.022, 0.018, -0.001), (0.82, 0.55, 1.15), seg=7)
    m.put(snout, (0, 0.278, 0.326), r=(PI / 2 - 0.26, 0, 0))
    # Cute baby smile crease
    m.tube([(-0.042, 0.232, 0.285), (0.0, 0.222, 0.306), (0.042, 0.232, 0.285)], 0.0055, dark_band, sides=4, steps=3)

    # 5. Big bright dark eyes with double sparkle catchlights & rosy cheek dots
    for sx in (-1, 1):
        eye(m, (sx * 0.088, 0.335, 0.298), 0.026, (sx * 0.45, 0.08, 0.89), white=True, second_glint=True)
        m.ball(0.024, 0xe89c9a, (sx * 0.118, 0.286, 0.272), (0.55, 0.72, 0.85), (0, sx * 0.4, 0), seg=7)

    # 6. Perky little rounded ears
    for sx in (-1, 1):
        ear_pts = [
            (sx * 0.082, 0.392, 0.165),
            (sx * 0.132, 0.458, 0.178),
            (sx * 0.162, 0.478, 0.194),
        ]
        blade(m, ear_pts, [0.042, 0.056, 0.012], [0.022, 0.018, 0.006],
              0x7c5133, drop=-0.18, up=(0, 0.25, 0.96), smooth=60, steps=3)
        blade(m, [(x, y - 0.004, z + 0.015) for (x, y, z) in ear_pts[1:]],
              [0.034, 0.006], [0.006, 0.002],
              ear_in, drop=-0.10, up=(0, 0.25, 0.96), smooth=50, steps=2)

    # 7. Wagging tiny curly tail with fluffy tip
    tail_pts = [
        (0.000, 0.268, -0.280),
        (0.018, 0.292, -0.326),
        (0.042, 0.330, -0.342),
        (0.026, 0.352, -0.320),
    ]
    m.tube(tail_pts, [0.018, 0.014, 0.012, 0.010], coat_lo, sides=6, steps=3)
    locks(m, (0.026, 0.352, -0.320), (0.25, 0.75, -0.6), (0, 1, 0), stripe_c, k=3, L=0.055, W=0.020, spread=0.55)

    return m.ground()


# ====================================================================== entry point
def build_life(OUT, META):
    """Populate OUT with all 8 sculpted Berlin organic, animal, boat, and food/prop models."""
    OUT['brezel'] = make_brezel()
    OUT['currywurst'] = make_currywurst()
    OUT['pfandflasche'] = make_pfandflasche()
    OUT['menuboard'] = make_menuboard()
    OUT['swan_boat'] = make_swan_boat()
    OUT['linden'] = make_linden()
    OUT['boar'] = make_boar()
    OUT['boar_piglet'] = make_boar_piglet()
