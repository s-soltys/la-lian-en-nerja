"""
Plants, beach things, playground equipment and animals -> public/assets/nature.pak

  Blender -b --factory-startup -P art/nature.py                     # everything, from scratch
  Blender -b --factory-startup -P art/nature.py -- palm_a dog_*     # rebuild only some, keep the rest
  Blender -b --factory-startup -P art/nature.py -- --assemble       # also write whole animals to scratch_nature.pak
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import fnmatch, random
reset()

CACHE = os.path.join(ROOT, 'art', 'tmp', 'nature_cache')
MODELS = {}


def model(fn):
    MODELS[fn.__name__] = fn
    return fn


_box = M.box


def box(self, w, h, d, c, at=(0, 0, 0), r=(0, 0, 0), bevel=None, seg=None, smooth=40):
    """Thin boards get a one-step bevel: it looks the same and costs a third."""
    return _box(self, w, h, d, c, at, r, bevel, seg or (1 if min(w, h, d) < 0.15 else 2), smooth)


M.box = box


def V(*a): return np.array(a, float)
def unit(v):
    v = np.asarray(v, float); l = np.linalg.norm(v)
    return v / l if l > 1e-9 else v
def lerp(a, b, t): return a + (b - a) * t


# ----------------------------------------------------------------- shared shapes
def blade(m, pts, widths, thick, c, drop=0.35, up=(0, 1, 0), sweep=None, smooth=25):
    """A solid leaf with a midrib: diamond cross-section along `pts`. widths = half widths, drop = how far the edges hang."""
    P = [np.asarray(q, float) for q in pts]; n = len(P)
    W = widths if hasattr(widths, '__len__') else [widths] * n
    Th = thick if hasattr(thick, '__len__') else [thick] * n
    v, f = [], []
    for i in range(n):
        T = unit(P[min(i + 1, n - 1)] - P[max(i - 1, 0)])
        S = np.cross(T, up)
        if np.linalg.norm(S) < 1e-6: S = np.cross(T, (0, 0, 1))
        S = unit(S); N = unit(np.cross(S, T))
        sw = T * (sweep[i] if sweep else 0)
        v += [P[i] + S * W[i] - N * drop * W[i] + sw, P[i] + N * Th[i], P[i] - S * W[i] - N * drop * W[i] + sw, P[i] - N * Th[i] * 0.6]
    for i in range(n - 1):
        for k in range(4):
            l = (k + 1) % 4; f.append((i * 4 + k, (i + 1) * 4 + k, (i + 1) * 4 + l, i * 4 + l))
    f.append((0, 1, 2, 3)); e = (n - 1) * 4; f.append((e + 3, e + 2, e + 1, e))
    return m.raw(v, f, c, smooth)


def leaf(m, base, d, nrm, L, W, c, t=None, cup=0.0):
    """A small chunky leaf: 8 triangles."""
    base = np.asarray(base, float); d = unit(d); nrm = unit(np.asarray(nrm, float) - d * np.dot(nrm, d)); s = np.cross(d, nrm)
    t = L * 0.09 if t is None else t; mid = base + d * L * 0.45
    v = [base, mid + s * W / 2 + nrm * cup * W, base + d * L, mid - s * W / 2 + nrm * cup * W, mid + nrm * t, mid - nrm * t * 0.6]
    f = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)]
    return m.raw(v, f, c, 30)


def bead(m, at, rad, h, c, seg=5, r=(0, 0, 0)):
    """A cheap oval (dates, berries, buds)."""
    return m.lathe([(0, -h / 2), (rad * 0.85, -h * 0.28), (rad, h * 0.1), (rad * 0.65, h * 0.38), (0, h / 2)], c, at, r, seg, 80)


def cloud(m, balls, c, tris=700, voxel=0.06, smooth=5):
    """One soft sculpted lump from overlapping balls [(x, y, z, r[, sy])]. Returns the part, so leaves can be stuck on it."""
    t = M()
    for q in balls: t.ball(q[3], 0, q[:3], (1, q[4] if len(q) > 4 else 1, 1), seg=16)
    ob = t.to_object()
    md = ob.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = voxel; md.use_smooth_shade = True
    if smooth: md = ob.modifiers.new('s', 'SMOOTH'); md.factor = 0.5; md.iterations = smooth
    bpy.context.view_layer.update()
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh(); n = sum(len(p.vertices) - 2 for p in me.polygons); ev.to_mesh_clear()
    if n > tris: md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = tris / n
    bpy.context.view_layer.update()
    part = M(); part.obj(ob, c, 85); m.put(part)
    return part


def surface(part, k, rnd, keep=None):
    """k random (point, normal) pairs spread over a part."""
    P = np.concatenate(part.p).reshape(-1, 3, 3); fn = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); ar = np.linalg.norm(fn, axis=1)
    fn = fn / np.maximum(ar, 1e-12)[:, None]; cum = np.cumsum(ar); out = []; got = []
    md = math.sqrt(cum[-1] / 2 / max(k, 1)) * 0.75
    for _ in range(k * 30):
        if len(out) >= k: break
        i = min(int(np.searchsorted(cum, rnd.random() * cum[-1])), len(P) - 1)
        a, b = rnd.random(), rnd.random()
        if a + b > 1: a, b = 1 - a, 1 - b
        p = P[i, 0] + (P[i, 1] - P[i, 0]) * a + (P[i, 2] - P[i, 0]) * b
        if keep and not keep(p, fn[i]): continue
        if got and np.min(np.linalg.norm(np.array(got) - p, axis=1)) < md: continue
        got.append(p); out.append((p, fn[i]))
    return out


def tufts(m, part, k, rnd, L, W, cols, keep=None, lift=0.35, down=0.25):
    """Leaves lying on a crown, their tips lifting off, so the outline is leafy instead of round."""
    for p, n in surface(part, k, rnd, keep):
        r = unit(V(rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
        d = unit(r - n * np.dot(r, n) + V(0, -down, 0))
        d = unit(d + n * lift)
        col = cols(p, n) if callable(cols) else rnd.choice(cols)
        leaf(m, p - n * L * 0.08, d, n, L * rnd.uniform(0.85, 1.15), W, col, cup=0.12)
    return m


def tone(lo, mid, hi, a=-0.25, b=0.5):
    """Colour by which way a surface looks: dark underneath, light on top."""
    return lambda p, n: hi if n[1] > b else lo if n[1] < a else mid


# ----------------------------------------------------------------- palms
def palm_trunk(m, H, lean, r0, r1, rings, rnd, sides=9):
    def c(y): return V(lean * (y / H) ** 2, y, 0)
    v, f, cols = [], [], []
    for k in range(rings):
        y0, y1 = H * k / rings, H * (k + 1) / rings; rad = lerp(r0, r1, (k + 0.5) / rings) * (1 + (0.35 * (1 - k / 2) if k < 2 else 0))
        base = len(v); turn = (k % 2) * PI / sides
        for y, rr in ((y0 - 0.015, rad * 0.84), (y1 - 0.075, rad * 1.04), (y1 - 0.02, rad * 1.13), (y1 + 0.015, rad * 0.8)):
            for i in range(sides):
                a = i / sides * 2 * PI + turn; v.append(c(y) + V(math.sin(a) * rr, rnd.uniform(-0.008, 0.008), math.cos(a) * rr))
        for j, col in enumerate(('wood', 'woodPale', 'woodDark')):
            for i in range(sides):
                l = (i + 1) % sides; q = base + j * sides
                f.append((q + i, q + l, q + sides + l, q + sides + i)); cols.append(col)
    m.raw(v, f, cols, 28)
    return c(H)


def frond(m, top, az, e0, e1, L, W, col, ribc, n=10, rnd=None, start=0.0):
    """One palm leaf leaving `top` at elevation e0 and drooping to e1, with a saw-toothed, folded blade."""
    out = V(math.sin(az), 0, math.cos(az)); p = np.asarray(top, float) + out * start; pts = [p]
    K = n * 2 + 1
    for i in range(1, K + 1):
        s = i / K; th = e0 + (e1 - e0) * s ** 1.35
        p = p + (out * math.cos(th) + V(0, math.sin(th), 0)) * L / K; pts.append(p)
    widths, sweep = [], []
    for i in range(K + 1):
        s = i / K
        env = W * max(0.0, math.sin(PI * min(1, s * 0.86 + 0.1))) ** 0.65
        if i == K: env = 0.0
        tip = (i % 2 == 1)
        widths.append(env * (1.0 if tip else 0.34) if i > 1 else W * 0.08)
        sweep.append(L / K * 1.3 if tip and i > 1 else 0.0)
    blade(m, pts, widths, [0.022] * (K + 1), col, drop=0.42, sweep=sweep, smooth=20)
    m.tube([q + V(0, 0.026, 0) for q in pts[0:K - 2:3]] + [pts[K - 2] + V(0, 0.02, 0)],
           [0.042 - 0.028 * i / (len(pts[0:K - 2:3])) for i in range(len(pts[0:K - 2:3]) + 1)], ribc, sides=3, curve=False, caps=False)


def palm(rnd, H, lean, r0, r1, rings, leaves, L, W, bunches, sides=8, seg=7):
    m = M()
    top = palm_trunk(m, H, lean, r0, r1, rings, rnd, sides)
    # the knot of old leaf stalks under the crown
    m.lathe([(0, -0.34), (r1 * 1.15, -0.26), (r1 * 1.9, 0.0), (r1 * 1.55, 0.2), (r1 * 0.7, 0.34), (0, 0.38)], 'woodDark', top, seg=9, smooth=20)
    for i in range(7):
        a = i / 7 * 2 * PI + 0.3; o = V(math.sin(a), 0, math.cos(a))
        leaf(m, top + o * r1 * 1.3 + V(0, -0.2, 0), o * 0.6 + V(0, 0.8, 0), o, 0.42 * L / 2.4, 0.2 * L / 2.4, 'wood', t=0.05)
    # three tiers of leaves: young upright ones, the big arching ring, old drooping ones
    tiers = [(leaves - 9, 0.45, -0.85, 1.0, 'green', 'grass'), (5, -0.02, -1.25, 0.95, 'greenDark', 'green'), (4, 1.08, -0.3, 0.74, 'grass', 'lime')]
    off = rnd.random()
    for t, (cnt, e0, e1, ls, col, rib) in enumerate(tiers):
        for i in range(cnt):
            az = (i + off + t * 0.47) / cnt * 2 * PI + rnd.uniform(-0.12, 0.12)
            frond(m, top + V(0, 0.16 - 0.08 * (t == 1) + 0.06 * (t == 2), 0), az, e0 + rnd.uniform(-0.1, 0.1), e1 + rnd.uniform(-0.12, 0.12), L * ls * rnd.uniform(0.93, 1.06), W, col, rib, seg, rnd, start=r1 * 0.5)
    for b in range(bunches):
        a = b / bunches * 2 * PI + 0.9; o = V(math.sin(a), 0, math.cos(a))
        s0 = top + o * r1 * 1.4 + V(0, -0.05, 0); s1 = top + o * (r1 + 0.42) + V(0, -0.12, 0); s2 = top + o * (r1 + 0.62) + V(0, -0.52, 0)
        m.tube([s0, s1, s2], 0.028, 'gold', sides=4, steps=3)
        for j in range(5):
            u = rnd.uniform(-1, 1); v = rnd.uniform(-1, 1)
            q = s2 + V(u * 0.1, -0.02 - 0.34 * (j / 5), v * 0.1)
            bead(m, q, 0.09 * (1 - j * 0.04), 0.21, ('orange', 'gold', 'terra')[(j + b) % 3])
    return m


@model
def palm_a():
    rnd = random.Random(11)
    return trunk_origin(palm(rnd, 5.35, 0.55, 0.23, 0.17, 14, 16, 2.5, 0.57, 3, seg=6))


def trunk_origin(m):
    """Plants stand on their trunk, not on the middle of their leaves."""
    lo, _ = m.bounds(); m.p = [q - V(0, lo[1], 0) for q in m.p]
    return m


@model
def palm_b():
    rnd = random.Random(23)
    return trunk_origin(palm(rnd, 4.1, -0.42, 0.21, 0.16, 11, 15, 2.25, 0.53, 3, seg=6))


@model
def palm_small():
    rnd = random.Random(5)
    return trunk_origin(palm(rnd, 1.25, 0.1, 0.2, 0.17, 5, 15, 1.45, 0.36, 0, sides=8, seg=6))


# ----------------------------------------------------------------- broadleaf trees
def trunk(m, pts, rads, c='wood', sides=8, roots=5, rnd=None, root_r=0.11):
    m.tube(pts, rads, c, sides=sides, steps=3, smooth=45)
    r0 = rads[0]
    for i in range(roots):
        a = i / roots * 2 * PI + 0.5; o = V(math.sin(a), 0, math.cos(a))
        m.tube([V(*pts[0]) + o * r0 * 0.3 + V(0, root_r * 2.0, 0), V(*pts[0]) + o * (r0 + root_r * 0.25) + V(0, root_r * 0.55, 0), V(*pts[0]) + o * (r0 + root_r * 0.95) + V(0, root_r * 0.3, 0)],
               [root_r * 0.8, root_r * 0.72, root_r * 0.42], c, sides=6, steps=2)


def crown(m, rnd, lumps, leaves, L, W, voxel, tris):
    """lumps: [(centre, radius, squash, colours(lo, mid, hi))]. Each is one sculpted cloud with leaves on it."""
    parts = []
    for i, (ctr, rad, sq, (lo, mid, hi)) in enumerate(lumps):
        x, y, z = ctr; balls = [(x, y, z, rad * 0.8, sq)]
        for k in range(8):
            a = k / 8 * 2 * PI + rnd.random(); up = rnd.uniform(-0.45, 0.75) if k % 2 else rnd.uniform(-0.2, 0.3)
            d = V(math.cos(a) * math.cos(up), math.sin(up) * sq, math.sin(a) * math.cos(up)) * rad * 0.68
            balls.append((x + d[0], y + d[1], z + d[2], rad * rnd.uniform(0.38, 0.5), sq))
        balls.append((x + rnd.uniform(-.2, .2) * rad, y + rad * 0.58 * sq, z + rnd.uniform(-.2, .2) * rad, rad * 0.48, sq))
        parts.append(cloud(m, balls, tone(lo, mid, hi, -0.3, 0.55), tris, voxel, 3))
    # leaves only where no other cloud covers them
    for i, part in enumerate(parts):
        lo, mid, hi = lumps[i][3]
        def free(p, n, i=i):
            for j, (c2, r2, s2, _) in enumerate(lumps):
                if j != i and np.linalg.norm((p - V(*c2)) / V(1, s2, 1)) < r2 * 0.85: return False
            return n[1] > -0.55
        tufts(m, part, leaves, rnd, L, W, lambda p, n: (hi if n[1] > 0.2 else mid) if rnd.random() < 0.65 else (mid if n[1] > 0.3 else lo if n[1] < -0.1 else hi), free)


G1 = ('greenDeep', 'greenDark', 'green')
G2 = ('greenDark', 'green', 'grass')
G3 = ('green', 'grass', 'lime')


@model
def tree_orange():
    rnd = random.Random(3); m = M()
    trunk(m, [(0, 0, 0), (0.03, 0.45, 0), (-0.02, 0.9, 0.01), (0, 1.3, 0)], [0.16, 0.12, 0.11, 0.1], rnd=rnd)
    for a, y in ((0.4, 1.5), (2.5, 1.55), (4.5, 1.6)):
        m.tube([(0, 0.95, 0), (math.cos(a) * 0.45, y, math.sin(a) * 0.45)], [0.09, 0.05], 'wood', sides=6)
    crown(m, rnd, [((0.0, 1.85, -0.05), 0.72, 0.9, G1), ((-0.55, 1.62, 0.2), 0.45, 0.88, G2), ((0.56, 1.66, 0.14), 0.47, 0.88, G1), ((0.06, 2.12, 0.14), 0.44, 0.85, G2), ((-0.05, 1.72, -0.5), 0.45, 0.88, G1)],
          24, 0.21, 0.13, 0.055, 400)
    return trunk_origin(m)


@model
def tree_lemon():
    rnd = random.Random(8); m = M()
    trunk(m, [(0, 0, 0), (-0.04, 0.4, 0), (0.06, 0.85, 0.02), (0.02, 1.2, 0)], [0.14, 0.11, 0.095, 0.085], 'woodPale', rnd=rnd)
    m.tube([(0.02, 0.8, 0), (-0.3, 1.15, 0.05), (-0.55, 1.55, 0.05)], [0.075, 0.055, 0.04], 'woodPale', sides=6)
    m.tube([(0.05, 0.9, 0), (0.32, 1.2, -0.05), (0.5, 1.5, -0.05)], [0.07, 0.05, 0.04], 'woodPale', sides=6)
    Y1 = ('greenDark', 'green', 'grass'); Y2 = ('green', 'grass', 'lime')
    crown(m, rnd, [((-0.55, 1.68, 0.08), 0.52, 0.85, Y1), ((0.52, 1.62, -0.02), 0.5, 0.85, Y1), ((-0.02, 2.02, -0.05), 0.62, 0.85, Y2), ((0.08, 1.56, 0.34), 0.38, 0.85, Y2), ((0.0, 1.66, -0.52), 0.45, 0.85, Y1)],
          25, 0.24, 0.12, 0.05, 400)
    return trunk_origin(m)


@model
def tree_round():
    rnd = random.Random(17); m = M()
    trunk(m, [(0, 0, 0), (0.02, 0.6, 0), (-0.03, 1.2, 0.02), (0, 1.8, 0)], [0.22, 0.16, 0.14, 0.12], 'woodDark', rnd=rnd, root_r=0.14)
    for a, y in ((0.2, 2.0), (2.3, 2.1), (4.2, 1.95)):
        m.tube([(0, 1.3, 0), (math.cos(a) * 0.6, y, math.sin(a) * 0.6)], [0.11, 0.06], 'woodDark', sides=6)
    crown(m, rnd, [((0.0, 2.45, -0.08), 0.95, 0.88, G2), ((-0.75, 2.12, 0.2), 0.58, 0.85, G1), ((0.76, 2.2, 0.12), 0.6, 0.85, G1), ((0.1, 2.85, 0.12), 0.58, 0.82, G3), ((0.05, 2.1, -0.65), 0.52, 0.85, G1)],
          23, 0.28, 0.17, 0.07, 400)
    return trunk_origin(m)


@model
def tree_olive():
    rnd = random.Random(31); m = M()
    O1 = (0x66775a, 0x84956a, 0xa2b184); O2 = (0x748566, 0x95a578, 0xb9c49c)
    # a twisted double trunk with knots and a hollow
    trunk(m, [(0.02, 0, 0), (-0.12, 0.35, 0.03), (0.02, 0.7, -0.02), (-0.2, 1.05, 0), (-0.45, 1.5, 0.02)], [0.27, 0.19, 0.16, 0.12, 0.07], 'stoneDark', sides=9, rnd=rnd, root_r=0.14, roots=6)
    m.tube([(0.05, 0.05, 0.04), (0.17, 0.4, -0.04), (0.06, 0.72, 0.03), (0.3, 1.05, 0.02), (0.52, 1.45, -0.03)], [0.14, 0.11, 0.1, 0.08, 0.055], 'woodPale', sides=7, steps=3)
    m.ball(0.075, 'stoneDark', (-0.13, 0.6, 0.12), (1, 1.2, 0.8)); m.torus(0.06, 0.028, 'stoneDark', (0.02, 0.42, 0.175), (PI / 2, 0, 0), seg=10, sides=5, s=(0.8, 1, 1.35))
    m.ball(0.05, 'woodDark', (0.02, 0.42, 0.15), (0.8, 1.3, 0.6))
    crown(m, rnd, [((-0.55, 1.78, 0.05), 0.55, 0.72, O1), ((0.6, 1.72, -0.02), 0.52, 0.72, O1), ((0.0, 2.1, -0.08), 0.6, 0.72, O2), ((0.05, 1.68, 0.38), 0.36, 0.72, O2), ((0.05, 1.76, -0.5), 0.45, 0.72, O1)],
          24, 0.27, 0.09, 0.052, 300)
    return trunk_origin(m)


@model
def tree_pine():
    rnd = random.Random(41); m = M()
    trunk(m, [(0, 0, 0), (0.1, 1.0, 0), (0.02, 2.2, 0.02), (-0.08, 3.1, 0), (0.0, 3.9, 0)], [0.27, 0.2, 0.17, 0.14, 0.11], 'woodDark', sides=8, rnd=rnd, root_r=0.15)
    for k, (a, rr, y) in enumerate(((0.3, 1.2, 4.0), (2.1, 1.15, 3.95), (3.7, 1.25, 4.05), (5.3, 1.05, 4.0))):
        e = V(math.cos(a) * rr, y, math.sin(a) * rr)
        m.tube([(-0.06, 2.8 + 0.12 * k, 0), e * V(0.45, 0, 0.45) + V(0, y - 0.6, 0), e], [0.11, 0.07, 0.04], 'woodDark', sides=6, steps=3)
    # peeling bark scales
    for i in range(16):
        y = 0.35 + i * 0.17; a = i * 2.4; x = np.interp(y, [0, 1, 2.2, 3.1], [0, 0.1, 0.02, -0.08]); rr = np.interp(y, [0, 1, 2.2, 3.1], [0.26, 0.2, 0.17, 0.14])
        n = V(math.sin(a), 0, math.cos(a))
        leaf(m, V(x, y - 0.11, 0) + n * rr * 0.98, (0, 1, 0), n, 0.24, 0.13, ('terraDark', 'wood')[i % 2], t=0.035)
    crown(m, rnd, [((0.0, 4.4, 0.0), 1.2, 0.5, G1), ((-1.15, 4.12, 0.35), 0.82, 0.5, G2), ((1.18, 4.16, 0.2), 0.8, 0.5, G2), ((0.2, 4.1, -1.05), 0.82, 0.5, G1), ((-0.2, 4.08, 1.05), 0.72, 0.5, G1)],
          19, 0.32, 0.13, 0.09, 370)
    return trunk_origin(m)


# ----------------------------------------------------------------- dog
CARAMEL, CARAMEL_D = 0xcd8b4e, 0x9c6238


def eye(m, at, rad, look=(0, 0, 1), white=True):
    look = unit(look); at = np.asarray(at, float)
    if white: m.ball(rad * 1.32, 'white', at - look * rad * 0.5, seg=10)
    m.ball(rad, 'black', at, seg=10)
    m.ball(rad * 0.34, 'white', at + look * rad * 0.86 + V(rad * 0.3, rad * 0.4, 0), seg=6)


def sculpt(m, parts, c, voxel, tris, smooth=4):
    """Like M.clay, but aiming at a triangle count."""
    t = M()
    for q in parts:
        if q[0] == 'ball': t.ball(q[1], 0, q[2], q[3] if len(q) > 3 else (1, 1, 1), q[4] if len(q) > 4 else (0, 0, 0), seg=18)
        elif q[0] == 'tube': t.tube(q[1], q[2], 0, sides=12)
    ob = t.to_object()
    md = ob.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = voxel; md.use_smooth_shade = True
    if smooth: md = ob.modifiers.new('s', 'SMOOTH'); md.factor = 0.5; md.iterations = smooth
    bpy.context.view_layer.update()
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh(); n = sum(len(p.vertices) - 2 for p in me.polygons); ev.to_mesh_clear()
    if n > tris: md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = tris / n
    bpy.context.view_layer.update()
    part = M(); part.obj(ob, c, 85); m.put(part)
    return part


def locks(m, base, d, n, c, k=3, L=0.07, W=0.03, spread=0.5):
    """A little tuft of fur."""
    d = unit(d); side = unit(np.cross(d, n))
    for i in range(k):
        u = (i - (k - 1) / 2) * spread
        leaf(m, V(*base) + side * u * W * 1.3, d + side * u, n, L * (1 - 0.18 * abs(u)), W, c, t=W * 0.3)


DOG = dict(head=(0, 0.405, 0.17), tail=(0, 0.37, -0.23), legs=[(0.095, 0.24, 0.125), (-0.095, 0.24, 0.125), (0.1, 0.24, -0.165), (-0.1, 0.24, -0.165)])


@model
def dog_body():
    m = M()
    sculpt(m, [('ball', 0.16, (0, 0.30, 0.09), (0.95, 1.0, 1.0)), ('ball', 0.145, (0, 0.30, -0.13), (1, 0.98, 1)), ('tube', [(0, 0.295, 0.08), (0, 0.29, -0.13)], 0.13),
               ('tube', [(0, 0.32, 0.12), (0, 0.42, 0.17)], 0.09)], CARAMEL, 0.014, 900)
    # cream bib and tummy
    sculpt(m, [('ball', 0.112, (0, 0.28, 0.16), (0.95, 1.08, 0.86)), ('ball', 0.085, (0, 0.215, 0.07), (1, 0.8, 1.3))], 'cream', 0.012, 500)
    # saddle patch and scruffy tufts
    m.ball(0.1, CARAMEL_D, (0.02, 0.385, -0.07), (1.15, 0.6, 1.25))
    for z, y in ((0.0, 0.437), (-0.09, 0.443)): locks(m, (0.02, y, z), (0, 0.25, -1), (0, 1, 0), CARAMEL_D, 3, 0.09, 0.04)
    for s in (-1, 1):
        locks(m, (s * 0.135, 0.3, -0.16), (s * 0.25, -0.25, -1), (s, 0, 0), CARAMEL, 3, 0.085, 0.04)
    locks(m, (0, 0.33, 0.235), (0, -1, 0.35), (0, 0.3, 1), 'cream', 5, 0.085, 0.036, 0.42)
    # red collar with a gold tag
    m.torus(0.098, 0.021, 'red', (0, 0.4, 0.165), (0.45, 0, 0), seg=22, sides=7)
    m.ball(0.033, 'gold', (0, 0.338, 0.268), (1, 1, 0.45))
    m.meta = dict(head=list(DOG['head']), tail=list(DOG['tail']), legs=[list(q) for q in DOG['legs']])
    return m


@model
def dog_head():
    m = M()
    sculpt(m, [('ball', 0.158, (0, 0.135, 0.055), (1.05, 0.95, 0.95)), ('tube', [(0, 0.0, 0.0), (0, 0.09, 0.04)], 0.085)], CARAMEL, 0.012, 800)
    sculpt(m, [('ball', 0.08, (0, 0.084, 0.19), (1.15, 0.85, 1.05)), ('ball', 0.064, (0.058, 0.082, 0.145)), ('ball', 0.064, (-0.058, 0.082, 0.145))], 'cream', 0.01, 600)
    m.tube([(0, 0.118, 0.232), (0, 0.16, 0.204), (0, 0.215, 0.185), (0, 0.262, 0.13)], [0.03, 0.02, 0.018, 0.008], 'cream', sides=8, flat=0.5, up=(0, 0.3, 1))
    # nose, mouth, tongue
    m.ball(0.036, 'black', (0, 0.118, 0.272), (1.25, 0.9, 0.85)); m.ball(0.009, 'grey', (0.014, 0.134, 0.297), (1.4, 1, 0.6), seg=6)
    m.tube([(0, 0.092, 0.279), (0, 0.066, 0.272)], 0.006, 'woodDark', sides=4)
    for s in (-1, 1):
        m.tube([(0, 0.066, 0.272), (s * 0.027, 0.052, 0.262), (s * 0.055, 0.065, 0.24)], 0.0065, 'woodDark', sides=4, steps=3)
    m.ball(0.032, 'pink', (0, 0.031, 0.238), (0.95, 0.42, 1.25), (0.45, 0, 0))
    for s in (-1, 1):
        eye(m, (s * 0.066, 0.16, 0.197), 0.026, (s * 0.2, 0.05, 1))
        leaf(m, (s * 0.04, 0.201, 0.185), (s, 0.22, -0.18), (0, 0.45, 1), 0.075, 0.03, CARAMEL_D, t=0.012)
        # floppy ears: one up-and-over, both hanging
        pts = [(s * 0.1, 0.245, 0.025), (s * 0.175, 0.232, 0.03), (s * 0.205, 0.155, 0.045), (s * 0.208, 0.06, 0.062)]
        blade(m, pts, [0.04, 0.058, 0.064, 0.012], [0.028, 0.03, 0.026, 0.012], CARAMEL_D, drop=0.12, up=(s, 0.15, 0), smooth=65)
    locks(m, (0.0, 0.27, 0.075), (0.15, 0.7, 0.5), (0, 0.5, -0.5), CARAMEL, 3, 0.085, 0.036, 0.7)
    for s in (-1, 1):
        locks(m, (s * 0.135, 0.085, 0.1), (s, -0.45, -0.1), (0, 0.2, 1), 'cream', 3, 0.07, 0.032)
    return m


@model
def dog_tail():
    m = M()
    m.tube([(0, 0, 0), (0, 0.05, -0.085), (0, 0.15, -0.12), (0, 0.23, -0.09)], [0.038, 0.048, 0.042, 0.022], CARAMEL, sides=8, steps=4)
    m.ball(0.04, 'cream', (0, 0.228, -0.09), (1, 1.15, 1))
    locks(m, (0, 0.225, -0.095), (0, 0.8, 0.45), (0, 0, -1), 'cream', 3, 0.085, 0.038, 0.55)
    locks(m, (0, 0.11, -0.158), (0, 0.55, -0.75), (0, -0.6, -1), CARAMEL, 3, 0.08, 0.036)
    return m


def paw_leg(c, sock, r_top, r_bot, paw, toe='woodDark', hip=0.24):
    """A stubby leg hanging from its hip, paw flat on the ground `hip` below."""
    m = M()
    m.tube([(0, 0.02, 0), (0, -hip * 0.45, -0.008), (0, -hip + paw * 0.8, 0.004)], [r_top, (r_top + r_bot) / 2, r_bot], c, sides=10, steps=4)
    m.loft([(-hip, paw * 0.82, paw * 1.0, 0, paw * 0.32), (-hip + paw * 0.22, paw * 1.0, paw * 1.22, 0, paw * 0.32), (-hip + paw * 0.62, paw * 0.93, paw * 1.08, 0, paw * 0.28),
            (-hip + paw * 1.05, paw * 0.6, paw * 0.65, 0, paw * 0.1)], sock, seg=12, steps=2)
    if toe:
        for k in (-0.35, 0.35):
            m.tube([(k * paw, -hip + paw * 0.62, paw * 1.34), (k * paw, -hip + paw * 0.22, paw * 1.52)], paw * 0.08, toe, sides=4)
    return m


@model
def dog_leg():
    m = paw_leg(CARAMEL, 'cream', 0.062, 0.04, 0.052)
    locks(m, (0, -0.075, -0.045), (0, -1, -0.35), (0, 0, -1), CARAMEL, 3, 0.065, 0.03)
    return m


# ----------------------------------------------------------------- cat
def patches(part, fn):
    """Crisp painted markings: one colour per triangle, chosen at its middle."""
    for i in range(len(part.p)):
        c = part.p[i].reshape(-1, 3, 3).mean(1)
        col = np.array([rgb(fn(q)) for q in c]); part.c[i][:] = np.repeat(col, 3, 0)


def marked(m, parts, voxel, tris, fn):
    t = M(); q = sculpt(t, parts, 'white', voxel, tris); patches(q, fn); m.put(q)


GINGER, GINGER_D = 0xf09a42, 0xd0702c
CAT = dict(head=(0, 0.29, 0.13), tail=(0, 0.26, -0.18), legs=[(0.07, 0.16, 0.095), (-0.07, 0.16, 0.095), (0.075, 0.16, -0.125), (-0.075, 0.16, -0.125)])


@model
def cat_body():
    m = M()
    def fn(p):
        x, y, z = p
        if y > 0.24 and (x - 0.06) ** 2 + (z + 0.09) ** 2 < 0.105 ** 2: return GINGER
        if y > 0.25 and (x + 0.075) ** 2 + (z - 0.055) ** 2 < 0.07 ** 2: return GINGER
        return 'white'
    marked(m, [('ball', 0.108, (0, 0.215, 0.07)), ('ball', 0.116, (0, 0.215, -0.095), (1.02, 1, 1.05)), ('tube', [(0, 0.215, 0.07), (0, 0.215, -0.09)], 0.098),
               ('tube', [(0, 0.23, 0.09), (0, 0.3, 0.13)], 0.068)], 0.009, 1500, fn)
    for z in (-0.06, -0.105, -0.15):  # stripes over the ginger saddle
        y = 0.215 + math.sqrt(max(0, 0.116 ** 2 - (z + 0.095) ** 2 - 0.05 ** 2))
        m.tube([(0.02, y + 0.001, z), (0.065, y - 0.004, z + 0.006), (0.105, y - 0.052, z)], [0.004, 0.011, 0.004], GINGER_D, sides=6, steps=4)
    m.torus(0.07, 0.014, 'teal', (0, 0.288, 0.125), (0.55, 0, 0), seg=20, sides=6)
    m.ball(0.024, 'gold', (0, 0.245, 0.195)); m.ball(0.006, 'black', (0, 0.235, 0.217), seg=6)
    m.meta = dict(head=list(CAT['head']), tail=list(CAT['tail']), legs=[list(q) for q in CAT['legs']])
    return m


@model
def cat_head():
    m = M()
    sculpt(m, [('ball', 0.122, (0, 0.11, 0.035), (1.14, 0.93, 0.95)), ('ball', 0.055, (0.07, 0.07, 0.07), (1.2, 0.9, 1)), ('ball', 0.055, (-0.07, 0.07, 0.07), (1.2, 0.9, 1)),
               ('tube', [(0, 0, 0), (0, 0.08, 0.025)], 0.062)], GINGER, 0.009, 900)
    sculpt(m, [('ball', 0.05, (0.028, 0.065, 0.118), (1.15, 0.9, 1)), ('ball', 0.05, (-0.028, 0.065, 0.118), (1.15, 0.9, 1)), ('ball', 0.05, (0, 0.04, 0.1), (1.4, 0.8, 1))], 'white', 0.007, 500)
    m.tube([(0, 0.075, 0.16), (0, 0.12, 0.152), (0, 0.175, 0.138), (0, 0.222, 0.075)], [0.028, 0.014, 0.014, 0.004], 'white', sides=8, flat=0.55, up=(0, 0.3, 1))
    for s in (-1, 1):
        # pointed ears with pink inside
        blade(m, [(s * 0.075, 0.175, 0.035), (s * 0.098, 0.232, 0.033), (s * 0.117, 0.292, 0.028)], [0.056, 0.037, 0.002], [0.04, 0.028, 0.004], GINGER, drop=-0.15, up=(0, 0, 1), smooth=50)
        blade(m, [(s * 0.08, 0.19, 0.066), (s * 0.097, 0.228, 0.062), (s * 0.11, 0.266, 0.05)], [0.03, 0.019, 0.001], [0.009, 0.007, 0.002], 'pinkLight', drop=-0.1, up=(0, 0, 1))
        m.ball(0.034, 'lime', (s * 0.056, 0.124, 0.13), (1, 1.08, 0.7), seg=12)
        m.ball(0.02, 'black', (s * 0.055, 0.123, 0.149), (0.75, 1.25, 0.6), seg=10)
        m.ball(0.008, 'white', (s * 0.055 + 0.01, 0.138, 0.163), seg=6)
        for k, dy in ((0, 0.018), (1, -0.006), (2, -0.028)):
            m.tube([(s * 0.05, 0.072 + dy * 0.2, 0.163), (s * 0.17, 0.072 + dy, 0.135)], [0.0035, 0.002], 'metalDark', sides=3, curve=False)
    for x in (-0.028, 0.0, 0.028):
        m.tube([(x * 0.8, 0.217, 0.06), (x * 1.2, 0.19, 0.125)], [0.008, 0.006], GINGER_D, sides=5)
    m.ball(0.017, 'pink', (0, 0.093, 0.175), (1.25, 0.85, 0.7), seg=8)
    m.tube([(-0.022, 0.048, 0.162), (0, 0.062, 0.171), (0.022, 0.048, 0.162)], 0.0035, 'woodDark', sides=4)
    return m


@model
def cat_tail():
    m = M()
    pts = [(0, 0, 0), (0, 0.03, -0.09), (0, 0.12, -0.13), (0, 0.22, -0.11), (0.0, 0.29, -0.065)]
    m.tube(pts, [0.028, 0.033, 0.035, 0.034, 0.026], GINGER, sides=10, steps=6)
    for a, b in ((1, 2), (2, 3)):
        p = (V(*pts[a]) + V(*pts[b])) / 2; d = unit(V(*pts[b]) - V(*pts[a]))
        m.tube([p - d * 0.014, p + d * 0.014], 0.0385, GINGER_D, sides=10, caps=False)
    m.ball(0.033, 'white', (0, 0.292, -0.062), (1, 1.2, 1.05))
    return m


@model
def cat_leg():
    return paw_leg('white', 'white', 0.042, 0.029, 0.038, toe='pinkLight', hip=0.16)


# ----------------------------------------------------------------- reindeer
DEER, DEER_D = 0xa9764a, 0x7d5232
DEERM = dict(head=(0, 1.04, 0.47), tail=(0, 0.82, -0.47), legs=[(0.15, 0.6, 0.24), (-0.15, 0.6, 0.24), (0.16, 0.6, -0.31), (-0.16, 0.6, -0.31)])


@model
def deer_body():
    m = M()
    sculpt(m, [('ball', 0.265, (0, 0.72, 0.2), (0.95, 1.02, 1)), ('ball', 0.25, (0, 0.74, -0.25), (1, 0.98, 1.05)), ('tube', [(0, 0.72, 0.15), (0, 0.72, -0.2)], 0.228),
               ('tube', [(0, 0.78, 0.28), (0, 0.93, 0.41), (0, 1.06, 0.47)], [0.16, 0.115, 0.095])], DEER, 0.022, 1300)
    sculpt(m, [('ball', 0.17, (0, 0.68, 0.33), (0.92, 1.1, 0.85)), ('ball', 0.13, (0, 0.585, 0.15), (1, 0.75, 1.4))], 'cream', 0.02, 450)
    sculpt(m, [('ball', 0.15, (0, 0.77, -0.415), (1.05, 1.0, 0.75))], 'cream', 0.02, 250)
    for x, y, z in ((0.14, 0.93, -0.08), (0.08, 0.975, -0.27), (-0.13, 0.95, -0.2), (-0.09, 0.96, 0.03), (0.2, 0.84, -0.32)):
        d = unit(V(x, y - 0.73, 0)); m.ball(0.033, 'woodPale', (x, y, z), (1, 0.45, 1.2), (0, 0, -math.atan2(d[0], d[1])), seg=8)
    # teal scarf: two wraps and a hanging end with stripes and a fringe
    for y, z, R in ((0.93, 0.405, 0.128), (0.975, 0.433, 0.116)):
        m.torus(R, 0.038, 'teal', (0, y, z), (0.6, 0, 0.06), seg=24, sides=8)
    end = [(0.075, 0.91, 0.52), (0.115, 0.82, 0.585), (0.13, 0.7, 0.6), (0.135, 0.56, 0.59)]
    m.tube(end, [0.04, 0.062, 0.067, 0.07], 'teal', sides=10, flat=0.36, up=(0, 0, 1), steps=4)
    for y, z, c in ((0.66, 0.601, 'cream'), (0.61, 0.597, 'red')):
        m.tube([(0.133, y + 0.016, z), (0.133, y - 0.016, z - 0.001)], 0.071, c, sides=10, flat=0.42, up=(0, 0, 1), caps=False)
    for k in range(5):
        x = 0.135 + (k - 2) * 0.028
        m.tube([(x, 0.56, 0.59), (x + (k - 2) * 0.004, 0.49, 0.59)], [0.012, 0.008], 'cream', sides=5)
    m.meta = dict(head=list(DEERM['head']), tail=list(DEERM['tail']), legs=[list(q) for q in DEERM['legs']])
    return m


def antler(m, s):
    main = [(s * 0.075, 0.27, 0.02), (s * 0.19, 0.42, -0.02), (s * 0.25, 0.56, -0.02), (s * 0.23, 0.69, 0.04)]
    m.tube(main, [0.042, 0.036, 0.03, 0.024], 'woodPale', sides=8, steps=4)
    for pts in ([(s * 0.14, 0.355, 0.0), (s * 0.12, 0.45, 0.1), (s * 0.1, 0.52, 0.13)], [(s * 0.235, 0.515, -0.02), (s * 0.36, 0.56, -0.01), (s * 0.41, 0.66, 0.01)],
                [(s * 0.25, 0.6, 0.0), (s * 0.19, 0.69, -0.06), (s * 0.17, 0.74, -0.07)]):
        m.tube(pts, [0.028, 0.023, 0.019], 'woodPale', sides=7, steps=3)


@model
def deer_head():
    m = M()
    sculpt(m, [('ball', 0.155, (0, 0.15, 0.05), (1, 1, 0.98)), ('tube', [(0, 0.12, 0.08), (0, 0.09, 0.27)], [0.12, 0.09]), ('tube', [(0, -0.03, -0.01), (0, 0.11, 0.04)], 0.092)], DEER, 0.014, 1100)
    sculpt(m, [('ball', 0.096, (0, 0.074, 0.29), (1.08, 0.86, 0.95))], 'cream', 0.012, 400)
    m.ball(0.052, 'black', (0, 0.115, 0.368), (1.35, 0.9, 0.8)); m.ball(0.012, 'grey', (0.022, 0.138, 0.405), (1.5, 1, 0.6), seg=6)
    m.tube([(-0.05, 0.047, 0.355), (-0.02, 0.028, 0.372), (0.02, 0.028, 0.372), (0.055, 0.052, 0.352)], 0.0075, 'woodDark', sides=4, steps=3)
    for s in (-1, 1):
        blade(m, [(s * 0.11, 0.23, 0.02), (s * 0.21, 0.265, 0.01), (s * 0.31, 0.27, 0.0)], [0.035, 0.064, 0.004], [0.025, 0.022, 0.004], DEER, drop=-0.15, up=(0, 0.6, 1), smooth=50)
        blade(m, [(s * 0.14, 0.245, 0.035), (s * 0.21, 0.267, 0.03), (s * 0.285, 0.27, 0.016)], [0.016, 0.034, 0.002], [0.007, 0.007, 0.002], 'pinkLight', drop=-0.1, up=(0, 0.6, 1))
        antler(m, s)
        # sunglasses: round dark lenses in red frames
        x, y, z = s * 0.082, 0.19, 0.208
        m.cyl(0.062, 0.062, 0.022, 'black', (x, y, z), (PI / 2, s * 0.25, 0), seg=18, bevel=0.008)
        m.torus(0.064, 0.014, 'red', (x, y, z), (PI / 2, 0, -s * 0.25), seg=20, sides=6)
        m.tube([(x - 0.03, y + 0.012, z + 0.022), (x - 0.008, y + 0.035, z + 0.019)], 0.007, 'white', sides=4)
        m.tube([(s * 0.14, 0.2, 0.19), (s * 0.158, 0.215, 0.08), (s * 0.14, 0.235, 0.02)], 0.011, 'red', sides=5, steps=3)
    m.tube([(-0.022, 0.2, 0.218), (0, 0.215, 0.228), (0.022, 0.2, 0.218)], 0.011, 'red', sides=6)
    locks(m, (0, 0.29, 0.085), (0, 0.5, 0.9), (0, 0.9, -0.4), DEER_D, 3, 0.1, 0.042, 0.55)
    return m


@model
def deer_tail():
    m = M()
    blade(m, [(0, 0, 0), (0, 0.02, -0.07), (0, 0.075, -0.12), (0, 0.14, -0.14)], [0.04, 0.066, 0.05, 0.004], [0.04, 0.042, 0.03, 0.005], DEER, drop=0.1, up=(0, 0.6, 0.8), smooth=65)
    blade(m, [(0, -0.015, -0.035), (0, 0.0, -0.095), (0, 0.05, -0.135), (0, 0.115, -0.15)], [0.028, 0.048, 0.033, 0.003], [0.015, 0.018, 0.012, 0.003], 'cream', drop=0.0, up=(0, 0.6, 0.8), smooth=65)
    return m


def hoof_leg(c, hoof, sock, hip, r0, r1, foot):
    m = M()
    m.tube([(0, 0.02, 0), (0, -hip * 0.3, -0.012), (0, -hip * 0.58, 0.01), (0, -hip + foot * 1.3, 0.0)], [r0, r0 * 0.72, r1 * 1.08, r1], c, sides=10, steps=4)
    m.tube([(0, -hip + foot * 1.75, 0.0), (0, -hip + foot * 1.1, 0.0)], [r1 * 1.18, r1 * 1.22], sock, sides=10)
    m.lathe([(0, -hip), (foot * 0.98, -hip), (foot * 1.08, -hip + foot * 0.25), (foot * 0.88, -hip + foot * 0.95), (foot * 0.6, -hip + foot * 1.25), (0, -hip + foot * 1.3)], hoof, (0, 0, foot * 0.12), seg=12, smooth=45)
    return m


@model
def deer_leg():
    m = hoof_leg(DEER, 'dark', 'cream', 0.6, 0.095, 0.048, 0.068)
    m.tube([(0, -0.6, 0.082), (0, -0.55, 0.081)], 0.006, 'black', sides=4)
    return m


# ----------------------------------------------------------------- donkey
DONK, DONK_D = 0x9c97a0, 0x5d5865
DONKM = dict(head=(0, 0.97, 0.43), tail=(0, 0.76, -0.44), legs=[(0.14, 0.52, 0.22), (-0.14, 0.52, 0.22), (0.15, 0.52, -0.28), (-0.15, 0.52, -0.28)])


@model
def donkey_body():
    m = M()
    sculpt(m, [('ball', 0.25, (0, 0.67, 0.19), (0.95, 1, 1)), ('ball', 0.245, (0, 0.67, -0.23), (1, 0.98, 1.05)), ('tube', [(0, 0.65, 0.14), (0, 0.65, -0.18)], 0.235),
               ('tube', [(0, 0.72, 0.25), (0, 0.88, 0.37), (0, 0.99, 0.43)], [0.155, 0.11, 0.095])], DONK, 0.022, 1300)
    sculpt(m, [('ball', 0.19, (0, 0.545, 0.02), (1, 0.68, 1.35))], 'cream', 0.02, 400)
    # short dark mane along the neck
    for i in range(7):
        t = i / 6
        leaf(m, V(0, lerp(0.86, 1.09, t), lerp(0.24, 0.39, t)), (0, 0.85, -0.35), (0, 0.45, -1), 0.13, 0.05, DONK_D, t=0.03)
    # a woven saddle blanket with stripes
    for z, c, w in ((-0.13, 'red', 0.075), (-0.06, 'cream', 0.04), (0.0, 'teal', 0.075), (0.06, 'cream', 0.04), (0.11, 'red', 0.055)):
        pts = [(math.sin(a) * 0.25, 0.665 + math.cos(a) * 0.253, z) for a in np.linspace(-1.35, 1.35, 11)]
        band(m, pts, w, 0.016, c)
    m.meta = dict(head=list(DONKM['head']), tail=list(DONKM['tail']), legs=[list(q) for q in DONKM['legs']])
    return m


def band(m, pts, width, thick, c, axis=(0, 0, 1)):
    """A flat strap of real thickness following a path; `width` runs along `axis`."""
    P = [np.asarray(q, float) for q in pts]; n = len(P); A = unit(axis); v, f = [], []
    for i in range(n):
        T = unit(P[min(i + 1, n - 1)] - P[max(i - 1, 0)]); N = unit(np.cross(A, T))
        v += [P[i] - A * width / 2 - N * thick / 2, P[i] + A * width / 2 - N * thick / 2, P[i] + A * width / 2 + N * thick / 2, P[i] - A * width / 2 + N * thick / 2]
    for i in range(n - 1):
        for k in range(4):
            l = (k + 1) % 4; f.append((i * 4 + k, i * 4 + l, (i + 1) * 4 + l, (i + 1) * 4 + k))
    f.append((3, 2, 1, 0)); e = (n - 1) * 4; f.append((e, e + 1, e + 2, e + 3))
    V_ = np.asarray(v)
    # make sure it faces outwards whatever way the path runs
    vol = sum(np.dot(V_[q[0]], np.cross(V_[q[k]], V_[q[k + 1]])) for q in f for k in range(1, len(q) - 1))
    if vol < 0: f = [q[::-1] for q in f]
    return m.raw(v, f, c, 35)


@model
def donkey_head():
    m = M()
    sculpt(m, [('ball', 0.15, (0, 0.14, 0.05), (1, 1.02, 0.98)), ('tube', [(0, 0.11, 0.08), (0, 0.04, 0.26)], [0.115, 0.098]), ('tube', [(0, -0.03, -0.01), (0, 0.1, 0.04)], 0.092)], DONK, 0.014, 1100)
    sculpt(m, [('ball', 0.11, (0, 0.028, 0.275), (1.08, 0.94, 0.95))], 'cream', 0.012, 500)
    for s in (-1, 1):
        m.ball(0.022, 'dark', (s * 0.047, 0.062, 0.372), (0.8, 1.1, 0.6), (0, s * 0.4, s * 0.3), seg=8)
        eye(m, (s * 0.082, 0.175, 0.17), 0.028, (s * 0.35, 0.05, 1))
        m.tube([(s * 0.05, 0.208, 0.182), (s * 0.09, 0.222, 0.172), (s * 0.122, 0.2, 0.146)], 0.011, DONK_D, sides=5, steps=3)
        # long ears poking through the hat
        pts = [(s * 0.075, 0.22, 0.0), (s * 0.13, 0.36, -0.02), (s * 0.18, 0.49, -0.035), (s * 0.215, 0.6, -0.04)]
        blade(m, pts, [0.04, 0.062, 0.05, 0.003], [0.03, 0.025, 0.018, 0.004], DONK, drop=-0.22, up=(0, 0, 1), smooth=55)
        blade(m, [(q[0], q[1], q[2] + 0.022) for q in pts[1:]], [0.03, 0.026, 0.001], [0.007, 0.006, 0.002], 'pinkLight', drop=-0.15, up=(0, 0, 1))
        leaf(m, (s * 0.19, 0.52, -0.03), (s * 0.3, 1, -0.05), (0, 0, 1), 0.11, 0.04, DONK_D, t=0.02)
    m.tube([(-0.06, -0.035, 0.34), (-0.025, -0.052, 0.375), (0.025, -0.052, 0.375), (0.06, -0.035, 0.34)], 0.0075, 'woodDark', sides=4, steps=3)
    # straw hat, a little askew
    h = M()
    h.lathe([(0, -0.008), (0.24, -0.012), (0.255, 0.008), (0.23, 0.022), (0.14, 0.022), (0.128, 0.085), (0.105, 0.13), (0.06, 0.145), (0, 0.148)], 'lemon', seg=22, smooth=45)
    h.torus(0.133, 0.022, 'red', (0, 0.048, 0), seg=24, sides=6)
    h.torus(0.247, 0.012, 'gold', (0, 0.008, 0), seg=28, sides=6)
    h.torus(0.19, 0.005, 'gold', (0, 0.023, 0), seg=26, sides=4)
    for i in range(5):
        a = i / 5 * 2 * PI; h.ball(0.024, 'white', (0.165 * 0.93 + math.cos(a) * 0.028, 0.05, 0.09 + math.sin(a) * 0.028), (1, 0.6, 1), seg=8)
    h.ball(0.022, 'orange', (0.153, 0.064, 0.09), (1, 0.7, 1), seg=8)
    m.put(h, (0, 0.272, 0.025), r=(-0.08, 0.2, -0.09))
    locks(m, (0, 0.265, 0.165), (0, -0.4, 1), (0, 1, 0.3), DONK_D, 5, 0.085, 0.036, 0.5)
    return m


@model
def donkey_tail():
    m = M()
    m.tube([(0, 0, 0), (0, -0.04, -0.08), (0, -0.15, -0.11), (0, -0.28, -0.11)], [0.04, 0.026, 0.022, 0.02], DONK, sides=8, steps=4)
    for i in range(9):
        a = i / 9 * 2 * PI; o = V(math.sin(a), 0, math.cos(a))
        leaf(m, V(0, -0.255, -0.11) + o * 0.012, o * 0.3 + V(0, -1, 0), o, 0.17 - 0.03 * (i % 2), 0.055, DONK_D, t=0.024)
    return m


@model
def donkey_leg():
    return hoof_leg(DONK, 'dark', 'cream', 0.52, 0.096, 0.052, 0.074)


# ----------------------------------------------------------------- birds
def bird_feet(m, x, h, c, z=0.01, web=False, toe=0.055):
    for s in (-1, 1):
        m.tube([(s * x, h, z - 0.012), (s * x, 0.012, z)], 0.011, c, sides=6)
        if web:
            m.prism([(-0.008, -0.01), (0.008, -0.01), (0.044, 0.055), (0.018, 0.048), (0.0, 0.064), (-0.018, 0.048), (-0.044, 0.055)], 0.014, c, (s * x, 0.007, z), (PI / 2, 0, -s * 0.15), 0.003)
        else:
            for a in (-0.6, 0, 0.6):
                m.tube([(s * x, 0.011, z), (s * x + math.sin(a) * toe, 0.009, z + math.cos(a) * toe)], [0.011, 0.007], c, sides=5)
            m.tube([(s * x, 0.011, z), (s * x, 0.009, z - toe * 0.6)], [0.01, 0.007], c, sides=5)


def beady(m, x, y, z, rad=0.016):
    for s in (-1, 1): eye(m, (s * x, y, z), rad, (s * 1.0, 0.05, 0.55))


@model
def pigeon():
    m = M(); G, GD, GL = 0x93a0b5, 0x5d6a85, 0xbcc6d6
    sculpt(m, [('ball', 0.082, (0, 0.135, 0.02), (1.02, 0.98, 1.15)), ('ball', 0.055, (0, 0.135, -0.07), (1, 0.85, 1.3)), ('tube', [(0, 0.15, 0.055), (0, 0.235, 0.085)], [0.062, 0.045])], G, 0.008, 800)
    sculpt(m, [('ball', 0.052, (0, 0.255, 0.092), (1, 1, 1.02))], GD, 0.006, 300)
    m.torus(0.044, 0.017, 'teal', (0, 0.205, 0.072), (0.4, 0, 0), seg=18, sides=6)
    m.torus(0.051, 0.014, 'purple', (0, 0.182, 0.064), (0.4, 0, 0), seg=18, sides=6)
    m.ball(0.058, GL, (0, 0.122, 0.055), (1, 0.95, 0.9))
    blade(m, [(0, 0.14, -0.1), (0, 0.135, -0.165), (0, 0.128, -0.215)], [0.034, 0.055, 0.052], [0.018, 0.012, 0.007], G, drop=0.1)
    blade(m, [(0, 0.134, -0.19), (0, 0.126, -0.235)], [0.056, 0.048], [0.011, 0.006], GD, drop=0.1)
    m.tube([(0, 0.253, 0.132), (0, 0.238, 0.175)], [0.017, 0.004], 'dark', sides=8)
    m.ball(0.013, 'white', (0, 0.264, 0.14), (1.2, 0.7, 1), seg=8)
    for s in (-1, 1):
        m.ball(0.016, 'orange', (s * 0.042, 0.266, 0.116), seg=8); m.ball(0.0095, 'black', (s * 0.053, 0.267, 0.121), seg=8); m.ball(0.0035, 'white', (s * 0.061, 0.272, 0.125), seg=6)
    bird_feet(m, 0.033, 0.075, 'pink', 0.015)
    m.meta = dict(shoulder=[0.072, 0.165, 0.035])
    return m


@model
def gull():
    m = M()
    sculpt(m, [('ball', 0.085, (0, 0.165, 0.015), (1, 0.95, 1.2)), ('ball', 0.055, (0, 0.165, -0.085), (1, 0.8, 1.4)), ('tube', [(0, 0.18, 0.065), (0, 0.27, 0.09)], [0.06, 0.046]),
               ('ball', 0.057, (0, 0.29, 0.098), (1, 0.98, 1.08))], 'white', 0.008, 1000)
    m.ball(0.072, 'metal', (0, 0.205, -0.035), (1.02, 0.6, 1.45))
    blade(m, [(0, 0.175, -0.13), (0, 0.172, -0.2), (0, 0.17, -0.245)], [0.032, 0.044, 0.04], [0.018, 0.01, 0.006], 'white', drop=0.1)
    for s in (-1, 1):  # crossed black wing tips
        leaf(m, (s * 0.02, 0.215, -0.11), (-s * 0.16, -0.08, -1), (0, 1, 0), 0.17, 0.04, 'black', t=0.012)
    m.tube([(0, 0.288, 0.147), (0, 0.283, 0.19), (0, 0.272, 0.218)], [0.022, 0.015, 0.007], 'yellow', sides=8)
    m.tube([(0, 0.268, 0.215), (0, 0.258, 0.214)], 0.007, 'orange', sides=6)
    m.ball(0.0085, 'red', (0, 0.272, 0.19), (1.3, 0.8, 1), seg=8)
    beady(m, 0.046, 0.308, 0.123, 0.012)
    bird_feet(m, 0.034, 0.1, 'orange', 0.01, web=True)
    m.meta = dict(shoulder=[0.076, 0.19, 0.03])
    return m


def duck(body, breast, head, cap, tailc):
    m = M()
    sculpt(m, [('ball', 0.093, (0, 0.14, -0.005), (1.04, 0.86, 1.18)), ('ball', 0.062, (0, 0.148, -0.085), (1, 0.82, 1.2)), ('ball', 0.074, (0, 0.142, 0.055)),
               ('tube', [(0, 0.16, 0.075), (0, 0.245, 0.09)], [0.052, 0.044])], body, 0.008, 900)
    m.ball(0.066, breast, (0, 0.14, 0.072), (1.02, 0.95, 0.92))
    sculpt(m, [('ball', 0.066, (0, 0.272, 0.095), (1, 0.98, 1.02)), ('ball', 0.03, (0.028, 0.252, 0.12)), ('ball', 0.03, (-0.028, 0.252, 0.12))], head, 0.006, 500)
    if cap:
        m.ball(0.05, cap, (0, 0.308, 0.085), (1.05, 0.62, 1.15))
    # perky tail and a curl
    blade(m, [(0, 0.155, -0.12), (0, 0.19, -0.165), (0, 0.232, -0.188)], [0.05, 0.036, 0.004], [0.028, 0.018, 0.004], tailc, drop=0.1, up=(0, 0.7, 0.7), smooth=60)
    m.tube([(0, 0.2, -0.15), (0, 0.24, -0.145), (0, 0.245, -0.11)], [0.012, 0.01, 0.006], tailc, sides=6)
    blade(m, [(0, 0.264, 0.14), (0, 0.254, 0.19), (0, 0.256, 0.222)], [0.026, 0.035, 0.026], [0.016, 0.01, 0.007], 'orange', drop=0.18, smooth=60)
    blade(m, [(0, 0.243, 0.14), (0, 0.236, 0.18), (0, 0.236, 0.205)], [0.02, 0.025, 0.016], [0.006, 0.006, 0.004], 'terra', drop=0.1, smooth=60)
    for s in (-1, 1): m.ball(0.0045, 'terraDark', (s * 0.013, 0.269, 0.182), seg=6)
    for s in (-1, 1): eye(m, (s * 0.049, 0.293, 0.137), 0.015, (s * 0.8, 0.1, 0.75))
    bird_feet(m, 0.048, 0.075, 'orange', 0.02, web=True)
    m.meta = dict(shoulder=[0.082, 0.168, 0.025])
    return m


@model
def duck_white():
    return duck('white', 'white', 'white', None, 'white')


@model
def duck_brown():
    m = duck(0x9a6b44, 0xc79a6a, 0xc09060, 0x6d4830, 0x6d4830)
    for s in (-1, 1):  # a dark stripe through each eye, and speckles
        m.tube([(s * 0.03, 0.29, 0.152), (s * 0.058, 0.295, 0.112), (s * 0.061, 0.29, 0.075)], 0.007, 'woodDark', sides=5)
        for y, z in ((0.19, -0.06), (0.175, 0.035), (0.142, -0.075)):
            leaf(m, (s * (0.082 + (0.19 - y) * 0.25), y, z), (0, 0, -1), (s, 0.9, 0), 0.04, 0.022, 'woodPale', t=0.005)
    m.meta['wingTint'] = 0xc79a6a
    return m


def wing(span, chord, c_base, c_tip, c_front, feathers=5, bar=None, spot=None):
    """Right wing from the shoulder out to +x, leading edge towards +z, with separate feather ends."""
    m = M()
    # the flight feathers, fanned
    for i in range(feathers):
        t = i / (feathers - 1); x0 = span * lerp(0.2, 0.6, t); a = lerp(-1.35, -0.1, t ** 1.3)
        L = span * lerp(0.34, 0.45, t); d = V(math.cos(a), 0, math.sin(a)); p0 = V(x0, -0.004 - 0.0025 * i, -chord * 0.12)
        blade(m, [p0, p0 + d * L * 0.55, p0 + d * L * 0.88, p0 + d * L], [chord * 0.14, chord * 0.17, chord * 0.12, 0.004], [0.007, 0.006, 0.004, 0.002], c_tip, drop=0.0, smooth=50)
        if spot and i >= feathers - 2:
            bead(m, p0 + d * L * 0.82 + V(0, 0.005, 0), chord * 0.06, 0.008, spot, seg=8)
    # arm with its shorter covering feathers
    pts = [(0, 0, 0), (span * 0.22, 0.008, 0.012), (span * 0.48, 0.008, 0.0), (span * 0.68, 0.0, -chord * 0.16)]
    blade(m, pts, [chord * 0.28, chord * 0.42, chord * 0.33, chord * 0.1], [0.02, 0.018, 0.013, 0.006], c_base, drop=0.0, up=(0, 1, 0), smooth=60)
    m.tube([(0, 0.006, chord * 0.2), (span * 0.22, 0.014, chord * 0.37), (span * 0.48, 0.012, chord * 0.28), (span * 0.68, 0.004, -chord * 0.04)], [0.018, 0.017, 0.013, 0.007], c_front, sides=7)
    if bar:
        for x, w in ((0.27, 0.4), (0.4, 0.34)):
            m.tube([(span * x, 0.02, chord * 0.18), (span * (x + 0.07), 0.018, -chord * w)], [0.008, 0.008], bar, sides=5)
    return m


@model
def wing_pigeon():
    return wing(0.3, 0.14, 0x93a0b5, 0x5d6a85, 0xbcc6d6, bar=0x3f4660)


@model
def wing_gull():
    return wing(0.38, 0.14, 'metal', 'black', 'white', 5, spot='white')


@model
def wing_duck():
    m = wing(0.27, 0.15, 'white', 'cream', 'white', 5)
    m.tube([(0.07, 0.014, -0.052), (0.14, 0.012, -0.062)], 0.015, 'teal', sides=6, flat=0.45)
    return m


# ----------------------------------------------------------------- sea creatures
@model
def crab():
    m = M(); R, RD = 'red', 'redDark'
    m.loft([(0.045, 0.085, 0.062), (0.062, 0.13, 0.095), (0.09, 0.142, 0.102), (0.125, 0.112, 0.082), (0.145, 0.06, 0.045)], 'orange', seg=22, power=2.3, steps=3)
    m.loft([(0.092, 0.139, 0.1), (0.128, 0.116, 0.086), (0.155, 0.07, 0.052), (0.163, 0.02, 0.016)], R, (0, 0, -0.006), seg=22, power=2.3)
    for x, y, z in ((0.05, 0.158, -0.025), (-0.055, 0.153, -0.01), (0.005, 0.161, -0.045), (-0.015, 0.162, 0.01)):
        m.ball(0.012, 'orange', (x, y, z), (1.2, 0.5, 1.2), seg=8)
    for s in (-1, 1):
        for k, z in enumerate((0.04, -0.015, -0.068)):
            ang = (-0.1, 0.2, 0.5)[k]; o = V(s * math.cos(ang), 0, -math.sin(ang))
            a = V(s * 0.11, 0.072, z)
            m.tube([a, a + o * 0.085 + V(0, 0.048, 0), a + o * 0.135 + V(0, -0.015, 0), a + o * 0.155 + V(0, -0.066, 0)], [0.021, 0.017, 0.014, 0.005], R, sides=7, curve=False)
            m.ball(0.0195, RD, a + o * 0.085 + V(0, 0.048, 0), seg=8)
        # claws held up
        m.tube([(s * 0.1, 0.085, 0.07), (s * 0.19, 0.095, 0.11), (s * 0.182, 0.155, 0.165)], [0.026, 0.023, 0.022], R, sides=8, curve=False)
        m.ball(0.029, RD, (s * 0.19, 0.095, 0.11))
        base = V(s * 0.18, 0.175, 0.175)
        m.ball(0.068, R, base, (0.95, 1.05, 0.76))
        blade(m, [base + V(s * 0.015, 0.02, 0), base + V(s * 0.05, 0.085, 0), base + V(s * 0.0, 0.155, 0)], [0.042, 0.035, 0.004], [0.032, 0.025, 0.004], R, drop=0.0, up=(0, 0, 1), smooth=65)
        blade(m, [base + V(-s * 0.03, 0.025, 0), base + V(-s * 0.064, 0.072, 0), base + V(-s * 0.03, 0.125, 0)], [0.027, 0.025, 0.004], [0.025, 0.019, 0.004], 'orange', drop=0.0, up=(0, 0, 1), smooth=65)
        m.tube([(s * 0.038, 0.12, 0.072), (s * 0.045, 0.19, 0.092)], 0.013, 'orange', sides=8)
        eye(m, (s * 0.047, 0.207, 0.103), 0.02, (s * 0.1, 0.1, 1))
    m.tube([(-0.035, 0.083, 0.102), (0, 0.068, 0.109), (0.035, 0.083, 0.102)], 0.0065, 'redDark', sides=5)
    return m


@model
def dolphin():
    m = M(); TOP, BEL = 0x6a93bd, 0xe4eef2
    def arch(z): return 0.36 - 0.3 * (z - 0.05) ** 2
    rings = []
    for z, hx, hz, dy in ((-0.72, 0.035, 0.045, 0), (-0.58, 0.062, 0.085, 0), (-0.36, 0.13, 0.16, 0), (-0.08, 0.2, 0.23, 0), (0.2, 0.215, 0.24, 0), (0.44, 0.185, 0.215, 0.0),
                          (0.62, 0.14, 0.17, 0.0), (0.73, 0.085, 0.09, -0.04), (0.8, 0.055, 0.045, -0.075), (0.94, 0.045, 0.035, -0.082), (1.01, 0.022, 0.018, -0.082)):
        rings.append((z, hx, hz, 0, -(arch(z) + dy)))
    body = M().loft(rings, TOP, r=(PI / 2, 0, 0), seg=24, steps=4, smooth=75)
    patches(body, lambda p: BEL if p[1] < arch(p[2]) - 0.055 - 0.05 * max(0, p[2] - 0.5) * 2 and p[2] > -0.55 else TOP)
    m.put(body)
    y = arch(0.0)
    m.prism([(0.14, 0), (-0.17, 0), (-0.19, 0.11), (-0.245, 0.2), (-0.23, 0.215), (-0.08, 0.17), (0.05, 0.095)], 0.045, TOP, (0, y + 0.2, 0.0), (0, -PI / 2, 0), 0.016)
    yt = arch(-0.72)
    for s in (-1, 1):
        blade(m, [(0, yt, -0.69), (s * 0.11, yt - 0.01, -0.79), (s * 0.23, yt - 0.015, -0.9), (s * 0.3, yt - 0.015, -1.0)], [0.055, 0.085, 0.06, 0.003], [0.035, 0.022, 0.014, 0.003], TOP, drop=0.0, smooth=55)
        blade(m, [(s * 0.16, 0.24, 0.32), (s * 0.29, 0.16, 0.25), (s * 0.37, 0.085, 0.14), (s * 0.4, 0.05, 0.05)], [0.075, 0.08, 0.05, 0.003], [0.03, 0.022, 0.012, 0.003], TOP, drop=0.05, up=(s * 0.6, 0.8, 0), smooth=55)
        eye(m, (s * 0.152, arch(0.57) + 0.03, 0.575), 0.028, (s, 0.1, 0.4))
        ym = arch(0.85) - 0.085
        m.tube([(s * 0.012, ym - 0.008, 0.985), (s * 0.052, ym - 0.004, 0.86), (s * 0.072, ym + 0.01, 0.74), (s * 0.118, ym + 0.055, 0.67)], 0.008, 'navy', sides=5, steps=3)
        m.ball(0.035, 'pinkLight', (s * 0.158, arch(0.58) - 0.04, 0.58), (0.35, 0.7, 1.1), (0, s * 0.3, 0), seg=10)
    return m.ground()


@model
def fish_small():
    m = M()
    Z = [-0.13, -0.09, -0.03, 0.04, 0.1, 0.145, 0.162]; HX = [0.014, 0.027, 0.05, 0.062, 0.05, 0.028, 0.006]; HY = [0.022, 0.045, 0.085, 0.102, 0.082, 0.044, 0.01]
    stripes = ((-0.05, -0.015), (0.055, 0.08))
    zz = sorted(set([round(float(q), 4) for q in np.linspace(-0.13, 0.162, 24)] + [q for st in stripes for q in st]))
    # smooth profile sampled so that rings fall exactly on the stripe edges
    body = M().loft([(z, float(np.interp(z, Z, HX)), float(np.interp(z, Z, HY))) for z in zz], 'orange', r=(PI / 2, 0, 0), seg=22, curve=False, smooth=75)
    patches(body, lambda p: 'white' if any(a < p[2] < b for a, b in stripes) else 'orange')
    m.put(body)
    m.prism([(0, 0.014), (-0.085, 0.085), (-0.105, 0.075), (-0.072, 0.0), (-0.105, -0.075), (-0.085, -0.085), (0, -0.014)], 0.022, 'yellow', (0, 0, -0.118), (0, -PI / 2, 0), 0.006)
    m.prism([(0.075, 0), (-0.08, 0), (-0.075, 0.06), (0.0, 0.052)], 0.018, 'yellow', (0, 0.082, 0.015), (0, -PI / 2, 0), 0.005)
    m.prism([(0.03, 0), (-0.05, 0), (-0.055, -0.042), (-0.015, -0.028)], 0.016, 'yellow', (0, -0.082, 0.01), (0, -PI / 2, 0), 0.004)
    for s in (-1, 1):
        leaf(m, (s * 0.054, -0.028, 0.035), (s * 0.55, -0.4, -1), (s, 0.2, 0.2), 0.085, 0.052, 'yellow', t=0.008)
        eye(m, (s * 0.047, 0.026, 0.1), 0.02, (s, 0.1, 0.45))
        m.tube([(s * 0.01, -0.012, 0.162), (s * 0.026, -0.022, 0.142)], 0.0055, 'redDark', sides=5)
    return m.ground()


# ----------------------------------------------------------------- conifers
@model
def araucaria():
    rnd = random.Random(51); m = M()
    trunk(m, [(0, 0, 0), (0.03, 2.0, 0), (-0.02, 4.5, 0.02), (0, 7.0, 0)], [0.24, 0.17, 0.11, 0.05], 'woodDark', sides=8, rnd=rnd, root_r=0.13)
    tiers = 7
    for t in range(tiers):
        u = t / (tiers - 1); y = lerp(1.55, 6.5, u ** 0.9); R = lerp(1.85, 0.6, u ** 1.05); cnt = 8 if t < 4 else 7
        col = ('greenDeep', 'greenDark', 'green')[0 if t < 2 else 1 if t < 5 else 2]
        for i in range(cnt):
            a = (i + 0.5 * (t % 2)) / cnt * 2 * PI + rnd.uniform(-0.12, 0.12); o = V(math.sin(a), 0, math.cos(a)); r = R * rnd.uniform(0.92, 1.08)
            K = 7; pts, W, sw = [], [], []
            for k in range(K + 1):
                s = k / K
                pts.append(V(0, y, 0) + o * (0.04 + r * s) + V(0, -0.2 * r * math.sin(PI * min(1, s * 1.15)) + 0.34 * r * s ** 3.2, 0))
                env = 0.27 * (R ** 0.55) * math.sin(PI * min(1, 0.12 + s * 0.83)) ** 0.6
                W.append(0.0 if k == K else env * (1.0 if k % 2 else 0.62)); sw.append(0.1 * r if k % 2 else 0)
            blade(m, pts, W, [0.075 * (1 - 0.7 * k / K) for k in range(K + 1)], col if i % 2 else ('greenDark' if col == 'greenDeep' else 'green' if col == 'greenDark' else 'grass'), drop=0.25, sweep=sw, smooth=30)
    for k in range(3):  # the pointed leader
        y = 6.6 + k * 0.28
        for i in range(5):
            a = (i + k * 0.5) / 5 * 2 * PI; o = V(math.sin(a), 0, math.cos(a))
            leaf(m, V(0, y, 0), o + V(0, 0.55, 0), V(0, 1, 0), 0.5 - 0.11 * k, 0.17 - 0.03 * k, ('green', 'grass')[k > 0], t=0.04)
    leaf(m, (0, 7.2, 0), (0, 1, 0), (0, 0, 1), 0.35, 0.14, 'grass', t=0.06); leaf(m, (0, 7.2, 0), (0, 1, 0), (1, 0, 0), 0.35, 0.14, 'grass', t=0.06)
    return trunk_origin(m)


@model
def cypress():
    rnd = random.Random(57); m = M()
    m.cyl(0.11, 0.15, 0.6, 'woodDark', (0, 0.3, 0), seg=9)
    prof = [(0.8, 0.36), (1.35, 0.52), (2.0, 0.54), (2.7, 0.46), (3.35, 0.34), (3.9, 0.22), (4.3, 0.11)]
    balls = [('ball', r, (rnd.uniform(-.05, .05), y, rnd.uniform(-.05, .05)), (1, 1.25, 1)) for y, r in prof]
    part = sculpt(m, balls, tone('greenDeep', 'greenDeep', 'greenDark', -0.1, 0.35), 0.06, 700, 3)
    # flame-shaped sprigs all pointing up
    for p, n in surface(part, 230, rnd):
        out = unit(V(p[0], 0, p[2]))
        d = unit(V(0, 1, 0) + out * 0.38 + V(rnd.uniform(-.15, .15), 0, rnd.uniform(-.15, .15)))
        leaf(m, p - d * 0.08 - out * 0.02, d, out, rnd.uniform(0.27, 0.36), 0.14, rnd.choice(('greenDeep', 'greenDark', 'greenDark', 'green')), t=0.03)
    leaf(m, (0, 4.25, 0), (0, 1, 0), (0, 0, 1), 0.34, 0.13, 'greenDark', t=0.05); leaf(m, (0, 4.25, 0), (0, 1, 0), (1, 0, 0), 0.34, 0.13, 'greenDark', t=0.05)
    return trunk_origin(m)


# ----------------------------------------------------------------- cacti and succulents
def ribbed(m, pts, rads, c, ridge, ribs=6, steps=4, spines=None, rnd=None):
    """A ribbed cactus column along a path, domed at the end."""
    P = [np.asarray(q, float) for q in pts]; Q, R = [], []
    n = len(P); g = lambda i: P[i] if 0 <= i < n else (2 * P[0] - P[1] if i < 0 else 2 * P[-1] - P[-2])
    for i in range(n - 1):
        a, b, d, e = g(i - 1), g(i), g(i + 1), g(i + 2)
        for k in range(steps):
            t = k / steps; Q.append(0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3)); R.append(lerp(rads[i], rads[i + 1], t))
    Q.append(P[-1]); R.append(rads[-1])
    T = unit(Q[-1] - Q[-2]); r = R[-1]
    for h, k in ((0.45, 0.86), (0.75, 0.6), (0.9, 0.3), (0.95, 0.04)): Q.append(P[-1] + T * r * h); R.append(r * k)
    sides = ribs * 2; v, f, cols = [], [], []; N = V(0, 0, 1)
    for i in range(len(Q)):
        T = unit(Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]); N = unit(N - T * np.dot(N, T)); B = np.cross(T, N)
        for k in range(sides):
            a = k / sides * 2 * PI; rr = R[i] * (1.14 if k % 2 == 0 else 0.82)
            v.append(Q[i] + (N * math.cos(a) + B * math.sin(a)) * rr)
    for i in range(len(Q) - 1):
        for k in range(sides):
            l = (k + 1) % sides; f.append((i * sides + k, i * sides + l, (i + 1) * sides + l, (i + 1) * sides + k)); cols.append(ridge if i >= len(Q) - 4 else c)
    f.append(tuple((len(Q) - 1) * sides + k for k in range(sides))); cols.append(ridge)
    m.raw(v, f, cols, 32)
    for k in range(0, sides, 2):  # pale lines along the ridges read as ribs
        line = [v[i * sides + k] for i in range(0, len(Q) - 3, 2)]
        if len(line) > 1: m.tube(line, 0.009, ridge, sides=3, curve=False, caps=False)
        if spines:
            for i in range(2 + (k // 2) % 2, len(Q) - 4, 3):
                p = v[i * sides + k]; out = unit(p - Q[i])
                for d in (-0.5, 0.5):
                    leaf(m, p - out * 0.005, out + V(0, d, 0), np.cross(out, V(0, 1, 0)), 0.055, 0.012, spines, t=0.004)


def speck(m, p, out, rad, h, c):
    """A four-sided stud: spines, tiny flower hearts."""
    out = unit(out); a = unit(np.cross(out, (0.31, 0.2, 0.93))); b = np.cross(out, a); p = np.asarray(p, float)
    v = [p + a * rad, p + b * rad, p - a * rad, p - b * rad, p + out * h]
    return m.raw(v, [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], c, 0)


def flower(m, at, n, rad, petal, heart, k=5, rnd=None):
    n = unit(n); at = np.asarray(at, float)
    a = unit(np.cross(n, (0.3, 0.1, 1) if abs(n[2]) < 0.9 else (1, 0, 0))); b = np.cross(n, a)
    for i in range(k):
        t = i / k * 2 * PI + (rnd.random() if rnd else 0)
        leaf(m, at, a * math.cos(t) + b * math.sin(t) + n * 0.32, n, rad, rad * 0.8, petal, t=rad * 0.1, cup=0.1)
    bead(m, at + n * rad * 0.18, rad * 0.3, rad * 0.45, heart)


@model
def cactus_big():
    rnd = random.Random(61); m = M(); C1, C2 = 'greenDark', 'olive'
    ribbed(m, [(0, 0, 0), (0, 0.8, 0), (0.02, 1.7, 0), (0, 2.82, 0)], [0.24, 0.22, 0.2, 0.17], C1, C2, ribs=6, steps=3, spines='cream')
    arms = [((-1, 0.15), 0.72, 0.5, 2.45), ((1, 0.05), 0.95, 0.58, 2.75), ((-0.15, 1), 1.25, 0.46, 2.3), ((0.35, -1), 1.1, 0.5, 2.55), ((0.8, 0.75), 0.5, 0.48, 1.75), ((-0.85, -0.7), 1.45, 0.4, 2.62)]
    for (dx, dz), y0, reach, y1 in arms:
        d = unit(V(dx, 0, dz))
        ribbed(m, [V(0, y0, 0), d * reach * 0.62 + V(0, y0 + 0.08, 0), d * reach + V(0, y0 + 0.42, 0), d * reach * 1.02 + V(0, y1, 0)], [0.13, 0.125, 0.14, 0.125], C1, C2, ribs=5, steps=2)
        flower(m, d * reach * 1.02 + V(0, y1 + 0.11, 0), (d[0] * 0.3, 1, d[2] * 0.3), 0.1, 'yellow' if dx > 0 else 'pink', 'orange', 6, rnd)
    flower(m, (0, 3.0, 0), (0, 1, 0.1), 0.13, 'pink', 'yellow', 7, rnd)
    for i in range(7):  # pebbles round the foot
        a = i / 7 * 2 * PI; m.ball(rnd.uniform(0.06, 0.11), rnd.choice(('stone', 'sandDark', 'stoneDark')), (math.sin(a) * 0.36, 0.035, math.cos(a) * 0.36), (1, 0.65, 1), seg=8)
    return trunk_origin(m)


def paddle(m, base, up, face, L, W, c, rnd, dots=True):
    """One flat, oval prickly-pear pad standing on `base`."""
    up = unit(up); face = unit(np.asarray(face, float) - up * np.dot(face, up)); side = np.cross(up, face); ctr = np.asarray(base, float) + up * L * 0.47
    n = 16; v, f = [], []
    rings = ((-1.0, 0.0), (-0.85, 0.66), (-0.45, 0.95), (0.0, 1.0), (0.45, 0.95), (0.85, 0.66), (1.0, 0.0))
    th = W * 0.17
    for zz, k in rings:
        for i in range(n):
            a = i / n * 2 * PI; y = math.cos(a); x = math.sin(a)
            wx = W / 2 * (1 + 0.14 * y)
            rr = k if abs(zz) < 0.99 else 0.001
            v.append(ctr + up * y * L / 2 * rr + side * x * wx * rr + face * zz * th / 2)
    for j in range(len(rings) - 1):
        for i in range(n):
            l = (i + 1) % n; f.append((j * n + i, (j + 1) * n + i, (j + 1) * n + l, j * n + l))
    # which way round depends on the frame, so check it
    Vv = np.asarray(v) - ctr
    if sum(np.dot(Vv[q[0]], np.cross(Vv[q[1]], Vv[q[2]])) for q in f) < 0: f = [q[::-1] for q in f]
    m.raw(v, f, c, 50)
    if dots:
        for u, w in ((-0.22, 0.24), (0.22, 0.2), (0, 0.02), (-0.26, -0.14), (0.25, -0.18), (0.02, -0.3), (0.0, 0.32)):
            for s in (-1, 1):
                p = ctr + up * w * L + side * u * W + face * s * th * 0.5 * (1 - (u * u + w * w) * 1.1)
                speck(m, p - face * s * 0.004, face * s, 0.018, 0.022, 'cream')
    return ctr


@model
def cactus_pear():
    rnd = random.Random(67); m = M()
    cols = ('greenDark', 'green', 'olive')
    pads = [((0, 0, 0), (0.05, 1, 0), (0.1, 0, 1), 0.62, 0.44, 0), ((-0.05, 0.5, 0), (-0.55, 0.85, 0.05), (-0.3, 0, 1), 0.55, 0.4, 1), ((0.05, 0.52, 0), (0.55, 0.82, -0.08), (0.35, 0, 1), 0.58, 0.42, 1),
            ((-0.36, 0.95, 0.03), (-0.2, 1, 0.1), (0.5, 0, 1), 0.46, 0.33, 2), ((0.38, 0.96, -0.05), (0.05, 1, 0), (-0.45, 0, 1), 0.5, 0.36, 2), ((0.36, 0.86, -0.04), (0.85, 0.5, 0.15), (0.0, -0.3, 1), 0.4, 0.29, 1),
            ((0.0, 0.0, 0.05), (-0.75, 0.6, 0.45), (-0.4, 0.3, 1), 0.46, 0.33, 2), ((0.02, 0.45, -0.02), (0.05, 0.9, -0.45), (1, 0, 0.3), 0.45, 0.31, 0)]
    tops = []
    for base, up, face, L, W, ci in pads:
        c = paddle(m, base, up, face, L, W, cols[ci], rnd); tops.append((c, unit(up), unit(face), L, W))
    for k, idx in enumerate((3, 4, 5, 6, 7, 1)):
        c, up, face, L, W = tops[idx]; side = np.cross(up, face)
        for u in ((-0.45, 0.1, 0.55) if idx in (3, 4) else (0.35, -0.3)):
            d = unit(up + side * u)
            p = c + up * L * 0.46 * math.cos(u * 0.9) + side * W * 0.55 * math.sin(u * 0.9)
            if idx == 1: p = c + up * L * 0.2 - side * W * 0.5 * (1 if u > 0 else 0.9); d = unit(up * 0.4 - side)
            bead(m, p + d * 0.055, 0.052, 0.13, ('red', 'magenta', 'orange')[(k + int(u * 10)) % 3], seg=8, r=(-math.asin(max(-1, min(1, -d[2]))), 0, -math.atan2(d[0], d[1])))
            if idx == 4: flower(m, p + d * 0.12, d, 0.07, 'yellow', 'orange', 6, rnd)
    for i in range(6):
        a = i / 6 * 2 * PI + 0.4; m.ball(rnd.uniform(0.05, 0.1), rnd.choice(('stone', 'sandDark', 'stoneDark')), (math.sin(a) * 0.3, 0.03, math.cos(a) * 0.25), (1, 0.65, 1), seg=8)
    return trunk_origin(m)


def rosette(m, rnd, centre, rings, c_tip=None, teeth=None, margin=None):
    """rings: (count, elevation, length, width, colour, curl)"""
    off = 0
    for cnt, el, L, W, col, curl in rings:
        off += 0.45
        for i in range(cnt):
            a = (i + off) / cnt * 2 * PI + rnd.uniform(-0.1, 0.1); o = V(math.sin(a), 0, math.cos(a)); e = el + rnd.uniform(-0.07, 0.07); ll = L * rnd.uniform(0.9, 1.08)
            K = 5; p = V(*centre) + o * 0.04; pts = [p]
            for k in range(1, K + 1):
                th = e + curl * (k / K) ** 1.5; p = p + (o * math.cos(th) + V(0, math.sin(th), 0)) * ll / K; pts.append(p)
            ws = [W * q for q in (0.7, 1.0, 0.95, 0.7, 0.4, 0.02)]
            blade(m, pts, ws, [W * q for q in (0.55, 0.45, 0.33, 0.22, 0.13, 0.02)], col, drop=-0.4, smooth=35)
            side = unit(np.cross(o, V(0, 1, 0)))
            if margin:
                for s in (-1, 1):
                    edge = [q + side * s * w + unit(np.cross(side, unit(pts[min(k + 1, K)] - pts[max(k - 1, 0)]))) * 0.4 * w * (1 if np.cross(side, unit(pts[min(k + 1, K)] - pts[max(k - 1, 0)]))[1] > 0 else -1) for k, (q, w) in enumerate(zip(pts, ws))]
                    m.tube(edge, [0.016] * K + [0.006], margin, sides=3, curve=False, caps=False)
            if teeth:
                for k in (1.5, 2.5, 3.5):
                    j = int(k); q = lerp(pts[j], pts[j + 1], 0.5); w = lerp(ws[j], ws[j + 1], 0.5)
                    T = unit(pts[j + 1] - pts[j]); N = unit(np.cross(side, T)); N = N if N[1] > 0 else -N
                    for s in (-1, 1):
                        speck(m, q + side * s * w * 0.93 + N * w * 0.36, side * s + T * 0.7 + N * 0.3, 0.012, 0.034, teeth)
            if c_tip:
                T = unit(pts[-1] - pts[-2])
                m.tube([pts[-1] - T * 0.07, pts[-1] + T * 0.035], [0.017, 0.002], c_tip, sides=5)


@model
def agave():
    rnd = random.Random(71); m = M(); A1, A2, A3 = 0x6f9c88, 0x86b09a, 0xa3c4ac
    rosette(m, rnd, (0, 0.1, 0), [(8, 0.18, 0.78, 0.14, A1, 0.45), (6, 0.62, 0.72, 0.135, A2, 0.3), (4, 1.05, 0.62, 0.11, A3, 0.15), (2, 1.4, 0.5, 0.075, A3, 0.05)], c_tip='woodDark', margin='lemon')
    for i in range(8):
        a = i / 8 * 2 * PI; m.ball(rnd.uniform(0.07, 0.11), rnd.choice(('stone', 'sandDark', 'stoneDark')), (math.sin(a) * 0.27, 0.04, math.cos(a) * 0.27), (1, 0.65, 1), seg=8)
    return trunk_origin(m)


@model
def yucca():
    rnd = random.Random(73); m = M()
    heads = [((0.0, 1.55, 0.0), 1.0), ((-0.42, 1.05, 0.12), 0.72)]
    m.tube([(0, 0, 0), (0.02, 0.7, 0), (0, 1.55, 0)], [0.16, 0.12, 0.1], 'woodPale', sides=9)
    m.tube([(0, 0.4, 0), (-0.3, 0.65, 0.09), (-0.42, 1.05, 0.12)], [0.11, 0.09, 0.075], 'woodPale', sides=8)
    for i in range(11):
        m.torus(0.16 - i * 0.0045, 0.02, ('wood', 'stoneDark')[i % 2], (0.005 * math.sin(i), 0.08 + i * 0.12, 0), seg=10, sides=5)
    for (hx, hy, hz), k in heads:
        m.ball(0.14 * k, 'olive', (hx, hy, hz))
        dead = 9
        for i in range(dead):  # a skirt of dry blades
            a = i / dead * 2 * PI; o = V(math.sin(a), 0, math.cos(a))
            leaf(m, V(hx, hy - 0.05, hz) + o * 0.08 * k, o * 0.55 + V(0, -0.9, 0), o, 0.45 * k, 0.07 * k, rnd.choice(('sandDark', 'wood')), t=0.01)
        cnt = 58 if k == 1 else 38
        for i in range(cnt):
            y = 1 - (i + 0.5) / cnt * 1.3; rr = math.sqrt(max(0, 1 - y * y)); a = i * 2.39996
            d = V(math.sin(a) * rr, y, math.cos(a) * rr)
            leaf(m, V(hx, hy, hz) + d * 0.07 * k, d, V(0, 1, 0) if abs(d[1]) < 0.8 else V(1, 0, 0), rnd.uniform(0.58, 0.68) * k, 0.085 * k,
                 'grass' if y > 0.55 else 'green' if y > 0.1 else 'greenDark', t=0.016)
    m.tube([(0, 1.6, 0), (0.03, 2.1, 0.02), (0.02, 2.55, 0.04)], [0.028, 0.022, 0.012], 'olive', sides=5)
    for i in range(20):
        y = 2.08 + i * 0.025; a = i * 2.4; rr = 0.13 * (1 - i / 26)
        bead(m, (0.025 + math.sin(a) * rr, y, 0.03 + math.cos(a) * rr), 0.055, 0.11, 'cream' if i % 3 else 'white', seg=6, r=(math.cos(a) * 0.5, 0, -math.sin(a) * 0.5))
    return trunk_origin(m)


@model
def aloe():
    rnd = random.Random(79); m = M()
    rosette(m, rnd, (0, 0.04, 0), [(7, 0.4, 0.42, 0.062, 'green', 0.55), (5, 0.9, 0.42, 0.056, 'grass', 0.3), (3, 1.32, 0.34, 0.038, 'lime', 0.1)], teeth='cream')
    for x, z, h in ((0.02, 0.0, 0.78), (-0.06, -0.04, 0.6)):
        m.tube([(0, 0.08, 0), (x, h * 0.6, z), (x * 1.5, h, z)], 0.013, 'olive', sides=5)
        for i in range(14):
            a = i * 2.4; u = i / 14; rr = 0.045 * (1 - u * 0.7)
            q = V(x * 1.5 + math.sin(a) * rr, h - 0.11 + u * 0.19, z + math.cos(a) * rr)
            bead(m, q, 0.022, 0.078, ('orange', 'red', 'orange', 'yellow')[3 if i > 11 else i % 3], r=(math.cos(a) * 0.45, 0, -math.sin(a) * 0.45))
    return trunk_origin(m)


# ----------------------------------------------------------------- bushes
def lumps_of(m, rnd, lumps, voxel=0.035, tris=350):
    parts = []
    for ctr, rad, sq, cols in lumps:
        x, y, z = ctr; balls = [(x, y, z, rad * 0.82, sq)]
        for k in range(7):
            a = k / 7 * 2 * PI + rnd.random(); up = rnd.uniform(-0.2, 0.8)
            d = V(math.cos(a) * math.cos(up), math.sin(up) * sq, math.sin(a) * math.cos(up)) * rad * 0.66
            balls.append((x + d[0], y + d[1], z + d[2], rad * rnd.uniform(0.38, 0.5), sq))
        parts.append(cloud(m, balls, tone(cols[0], cols[1], cols[2], -0.3, 0.55), tris, voxel, 3))
    return parts


def outside(lumps, i):
    return lambda p, n: n[1] > -0.4 and p[1] > 0.05 and all(j == i or np.linalg.norm((p - V(*c)) / V(1, s, 1)) > r * 0.88 for j, (c, r, s, _) in enumerate(lumps))


BUSH = [((0.0, 0.42, -0.02), 0.45, 0.95, G2), ((-0.43, 0.3, 0.08), 0.32, 0.95, G1), ((0.45, 0.32, 0.04), 0.34, 0.95, G1), ((0.05, 0.27, 0.34), 0.3, 0.9, G2), ((-0.02, 0.3, -0.36), 0.32, 0.9, G1)]


def flat_base(m, y=0.0):
    m.p = [np.stack([q[:, 0], np.maximum(q[:, 1], y), q[:, 2]], 1) for q in m.p]; return m


@model
def bush_green():
    rnd = random.Random(81); m = M()
    for i, part in enumerate(lumps_of(m, rnd, BUSH, tris=330)):
        lo, mid, hi = BUSH[i][3]
        tufts(m, part, 30, rnd, 0.13, 0.078, lambda p, n: rnd.choice((hi, hi, mid)) if n[1] > 0.3 else rnd.choice((mid, lo)), outside(BUSH, i))
    return flat_base(m)


def bougainvillea(rnd, petal, petal2, heart, lumps=BUSH, sprigs=115, size=0.085, voxel=0.035, tris=300):
    m = M()
    parts = lumps_of(m, rnd, lumps, voxel, tris)
    area = sum(r * r for _, r, _, _ in lumps)
    for i, part in enumerate(parts):
        k = max(4, int(sprigs * lumps[i][1] ** 2 / area))
        for p, n in surface(part, k, rnd, outside(lumps, i)):
            # three papery bracts round a tiny pale heart
            n2 = unit(n + V(rnd.uniform(-.3, .3), rnd.uniform(0, .4), rnd.uniform(-.3, .3)))
            a = unit(np.cross(n2, (0.31, 0.2, 0.93))); b = np.cross(n2, a); t0 = rnd.random() * 6.3; col = petal if rnd.random() < 0.65 else petal2
            for j in range(3):
                t = t0 + j * 2.094
                leaf(m, p + n2 * 0.012, a * math.cos(t) + b * math.sin(t) + n2 * 0.35, n2, size * rnd.uniform(0.9, 1.15), size * 0.82, col, t=0.008, cup=0.12)
            speck(m, p + n2 * 0.018, n2, size * 0.17, size * 0.36, heart)
        tufts(m, part, k // 3, rnd, 0.12, 0.07, ('green', 'grass'), outside(lumps, i))
    return m


@model
def bush_pink():
    P = (0xa93070, 0xc93d83, 0xdd5a93)
    lum = [(c, r, s, G1 if i in (2, 4) else P) for i, (c, r, s, _) in enumerate(BUSH)]
    return flat_base(bougainvillea(random.Random(83), 'magenta', 'pink', 'cream', lum, sprigs=80, size=0.095, tris=270))


@model
def bush_white():
    lum = [(c, r, s, G1 if i % 2 == 0 else G2) for i, (c, r, s, _) in enumerate(BUSH)]
    return flat_base(bougainvillea(random.Random(89), 'white', 'cream', 'yellow', lum, sprigs=88, size=0.105, tris=270))


@model
def hedge():
    rnd = random.Random(91); m = M()
    base = M().clay([('box', (1.86, 0.66, 0.5), (0, 0.36, 0))] + [('ball', 0.23, (x, 0.55 + rnd.uniform(-.02, .03), rnd.uniform(-.03, .03)), (1.15, 0.95, 1.12)) for x in np.linspace(-0.76, 0.76, 6)],
                    tone('greenDeep', 'greenDark', 'green', -0.3, 0.55), voxel=0.04, smooth_iter=3, keep=0.09)
    m.put(base)
    tufts(m, base, 210, rnd, 0.11, 0.07, lambda p, n: rnd.choice(('green', 'grass', 'green')) if n[1] > 0.4 else rnd.choice(('greenDark', 'green', 'greenDeep')), lambda p, n: n[1] > -0.5 and p[1] > 0.06, lift=0.3)
    return flat_base(m)


@model
def vine():
    rnd = random.Random(97); m = M()
    for pts in ([(-0.12, 0, 0.09), (-0.2, 0.7, 0.07), (-0.05, 1.3, 0.08), (-0.4, 1.9, 0.08), (-0.75, 2.2, 0.08)], [(0.02, 0, 0.11), (0.1, 0.6, 0.08), (-0.02, 1.2, 0.1), (0.35, 1.8, 0.09), (0.3, 2.35, 0.08)],
                [(-0.05, 0.9, 0.08), (0.45, 1.25, 0.07), (0.72, 1.6, 0.08)]):
        m.tube(pts, [0.07, 0.055, 0.045, 0.032, 0.02][:len(pts)], 'woodDark', sides=7)
    P = (0xa93070, 0xc93d83, 0xdd5a93)
    masses = [  # each is one flowing cloud: (colours, [(x, y, radius)])
        (P, [(-0.72, 2.14, 0.24), (-0.46, 2.3, 0.28), (-0.14, 2.34, 0.26), (0.18, 2.28, 0.3), (0.5, 2.3, 0.25), (0.72, 2.12, 0.26)]),
        (G2, [(-0.68, 1.86, 0.24), (-0.36, 2.0, 0.27), (0.0, 2.02, 0.29), (0.34, 1.96, 0.27)]),
        (P, [(0.62, 1.82, 0.3), (0.56, 1.52, 0.27), (0.7, 1.24, 0.23), (0.78, 0.96, 0.17), (0.74, 0.74, 0.12)]),
        (P, [(-0.62, 1.68, 0.22), (-0.3, 1.72, 0.2), (-0.72, 1.42, 0.17), (-0.76, 1.2, 0.12)]),
        (G1, [(0.26, 1.66, 0.22), (0.16, 1.4, 0.18), (0.36, 1.26, 0.16)]),
        (G2, [(-0.22, 0.2, 0.2), (0.14, 0.24, 0.23), (0.38, 0.14, 0.16)]),
    ]
    blobs = []
    for cols, balls in masses:
        lumpy = [(x, y, 0.1 + rnd.uniform(-.02, .04), r * 0.86) for x, y, r in balls]
        for x, y, r in balls:  # little knobs so the outline frills
            for _ in range(3):
                a = rnd.random() * 6.3; lumpy.append((x + math.cos(a) * r * 0.75, y + math.sin(a) * r * 0.75, 0.1 + rnd.uniform(0, .12), r * rnd.uniform(0.34, 0.46)))
        part = cloud(M(), lumpy, tone(*cols, -0.3, 0.5), 420, 0.035, 2)
        m.put(part, s=(1, 1, 0.8)); q = M().put(part, s=(1, 1, 0.8)); blobs.append(q)
    for k, part in enumerate(blobs):
        green = masses[k][0] is not P
        for p, n in surface(part, (17, 11, 15, 11, 7, 11)[k], rnd, lambda p, n: n[2] > -0.1 and n[1] > -0.6):
            n2 = unit(n + V(rnd.uniform(-.3, .3), rnd.uniform(0, .4), rnd.uniform(0, .3)))
            a = unit(np.cross(n2, (0.31, 0.2, 0.93))); b = np.cross(n2, a); t0 = rnd.random() * 6.3; col = ('magenta', 'pink')[rnd.random() < 0.35]
            for j in range(3):
                t = t0 + j * 2.094
                leaf(m, p + n2 * 0.015, a * math.cos(t) + b * math.sin(t) + n2 * 0.35, n2, 0.105, 0.085, col, t=0.008, cup=0.12)
            speck(m, p + n2 * 0.032, n2, 0.016, 0.03, 'cream')
        tufts(m, part, 14 if green else 6, rnd, 0.13, 0.08, ('green', 'grass', 'greenDark'), lambda p, n: n[2] > -0.1)
    for i in range(11):  # loose trailing sprigs
        x = (-0.66, -0.5, -0.24, -0.06, 0.14, 0.36, 0.5, -0.4, 0.62, 0.0, 0.3)[i]; y = (1.3, 1.5, 1.66, 1.76, 1.72, 1.1, 1.2, 1.6, 0.9, 1.6, 1.62)[i]
        m.tube([(x, y + 0.3, 0.16), (x + rnd.uniform(-.08, .08), y + 0.08, 0.3), (x + rnd.uniform(-.1, .1), y - 0.12, 0.3)], 0.008, 'greenDark', sides=4, steps=3)
        for j in range(4):
            leaf(m, (x + rnd.uniform(-.08, .08), y + j * 0.07 - 0.1, 0.3), (rnd.uniform(-1, 1), -0.5, 0.5), (0, 0.4, 1), 0.085, 0.066, rnd.choice(('pink', 'magenta', 'green')))
    m.p = [np.stack([q[:, 0], np.maximum(q[:, 1], 0.0), np.maximum(q[:, 2], 0.0)], 1) for q in m.p]
    return m


# ----------------------------------------------------------------- small plants
@model
def flowers():
    rnd = random.Random(101); m = M()
    spots = [(0, 0, 0.26), (-0.19, 0.08, 0.19), (0.18, 0.1, 0.2), (0.11, -0.15, 0.31), (-0.14, -0.13, 0.29), (0.02, 0.21, 0.14), (-0.26, -0.04, 0.13), (0.27, -0.06, 0.15)]
    cols = (('red', 'yellow'), ('white', 'orange'), ('yellow', 'orange'), ('pink', 'lemon'), ('purple', 'yellow'), ('orange', 'redDark'), ('white', 'yellow'), ('lilac', 'lemon'))
    for i, (x, z, h) in enumerate(spots):
        m.tube([(x * 0.7, 0, z * 0.7), (x * 0.95, h * 0.6, z * 0.95), (x, h, z)], 0.008, 'greenDark', sides=4, steps=3)
        flower(m, (x, h, z), (x * 1.6, 1, z * 1.6 + 0.35), 0.072, cols[i][0], cols[i][1], 6 if i % 2 else 5, rnd)
        leaf(m, (x * 0.8, h * 0.35, z * 0.8), (rnd.uniform(-1, 1), 0.5, rnd.uniform(-1, 1)), (0, 1, 0), 0.1, 0.045, 'green')
    for i in range(18):
        a = i * 2.4; rr = 0.05 + 0.2 * (i % 3) / 3; o = V(math.sin(a), 0, math.cos(a))
        leaf(m, o * rr * 0.6 + V(0, 0.005, 0), o + V(0, rnd.uniform(0.35, 0.9), 0), (0, 1, 0), rnd.uniform(0.12, 0.17), 0.07, rnd.choice(('green', 'grass', 'greenDark')))
    return trunk_origin(m)


def stalk(m, base, az, el, curl, L, W, c, K=4):
    o = V(math.sin(az), 0, math.cos(az)); p = V(*base); pts = [p]
    for k in range(1, K + 1):
        th = el + curl * (k / K) ** 1.4; p = p + (o * math.cos(th) + V(0, math.sin(th), 0)) * L / K; pts.append(p)
    ws = [W * (1 - 0.95 * (k / K) ** 1.5) for k in range(K + 1)]
    blade(m, pts, ws, [w * 0.35 + 0.001 for w in ws], c, drop=-0.3, up=(0, 1, 0) if abs(el) < 1.3 else o * -1, smooth=40)
    return pts


@model
def grass():
    rnd = random.Random(103); m = M()
    for i in range(26):
        a = i * 2.4 + rnd.random(); inner = i < 11
        stalk(m, (math.sin(a) * (0.03 if inner else 0.07), 0, math.cos(a) * (0.03 if inner else 0.07)), a, rnd.uniform(1.15, 1.45) if inner else rnd.uniform(0.75, 1.1), rnd.uniform(-1.3, -0.5),
              rnd.uniform(0.3, 0.42) if inner else rnd.uniform(0.22, 0.34), 0.022, rnd.choice(('green', 'grass', 'grass', 'lime' if inner else 'greenDark')))
    return trunk_origin(m)


@model
def reeds():
    rnd = random.Random(107); m = M()
    for i in range(34):
        a = i * 2.4 + rnd.random(); rr = 0.04 + 0.2 * rnd.random()
        stalk(m, (math.sin(a) * rr, 0, math.cos(a) * rr), a, rnd.uniform(1.25, 1.5), rnd.uniform(-1.0, -0.2), rnd.uniform(0.6, 1.25), 0.032, rnd.choice(('green', 'grass', 'olive', 'greenDark')), K=5)
    for x, z, h in ((0.02, 0.03, 1.38), (-0.17, -0.06, 1.12), (0.16, -0.1, 1.22), (0.1, 0.16, 0.9), (-0.1, 0.14, 1.0)):
        top = V(x * 1.4, h, z * 1.4)
        m.tube([(x, 0, z), (x * 1.15, h * 0.6, z * 1.15), top], 0.011, 'olive', sides=5, steps=3)
        m.tube([top + V(0, -0.2, 0), top + V(0, 0.0, 0)], 0.038, 'woodDark', sides=9)
        m.tube([top + V(0, 0.02, 0), top + V(0, 0.12, 0)], [0.008, 0.003], 'sandDark', sides=5)
    return trunk_origin(m)


def boulder(m, rnd, at, rx, ry, rz, c, sub=2, smooth=16):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub + 1, radius=1)
    bumps = [(unit(V(rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))), rnd.uniform(-0.2, 0.28)) for _ in range(11)]
    for q in bm.verts:
        d = unit(V(*q.co)); k = 1 + sum(a * max(0, np.dot(d, b) - 0.45) / 0.55 for b, a in bumps)
        p = d * k * V(rx, ry, rz)
        p[1] = max(p[1], -ry * 0.55)
        q.co = Vector(p)
    return m.bm(bm, c, smooth, at)


def rock(seed, rx, ry, rz, c, extra):
    rnd = random.Random(seed); m = M()
    boulder(m, rnd, (0, ry * 0.5, 0), rx, ry, rz, c)
    for x, z, k, col in extra:
        boulder(m, rnd, (x, ry * k * 0.5, z), rx * k, ry * k * 1.1, rz * k, col, 1)
    part = M(); part.p, part.n, part.c = [m.p[0]], [m.n[0]], [m.c[0]]
    for p, n in surface(part, int(5 + rx * 8), rnd, lambda p, n: n[1] > 0.72):
        m.ball(rx * rnd.uniform(0.1, 0.16), rnd.choice(('olive', 'green')), p - n * rx * 0.015, (1.2, 0.3, 1), seg=10)
    for i in range(5):
        a = rnd.random() * 6.3
        stalk(m, (math.sin(a) * rx * 0.95, 0, math.cos(a) * rz * 0.95), a, rnd.uniform(0.9, 1.4), -0.6, 0.1 + rx * 0.14, 0.014 + rx * 0.01, rnd.choice(('green', 'grass')), K=3)
    return trunk_origin(m)


@model
def rock_a():
    return rock(111, 0.3, 0.24, 0.27, 'stone', [(0.3, 0.14, 0.42, 'stoneDark')])


@model
def rock_b():
    return rock(113, 0.52, 0.34, 0.4, 'sandDark', [(-0.5, 0.18, 0.45, 'stone'), (0.42, 0.3, 0.28, 'stoneDark')])


@model
def rock_c():
    return rock(127, 0.65, 0.62, 0.55, 'stoneDark', [(-0.66, 0.25, 0.5, 'stone'), (0.66, 0.18, 0.55, 'stone'), (0.2, 0.56, 0.26, 'sandDark')])


@model
def lavender():
    rnd = random.Random(131); m = M()
    base = M(); sculpt(base, [('ball', 0.17, (0, 0.1, 0)), ('ball', 0.12, (-0.14, 0.07, 0.05)), ('ball', 0.12, (0.14, 0.08, -0.03)), ('ball', 0.1, (0.02, 0.07, 0.14)), ('ball', 0.1, (-0.03, 0.07, -0.14))], tone(0x6f8066, 0x8a9c78, 0xa5b592, -0.2, 0.5), 0.025, 350); m.put(base)
    tufts(m, base, 46, rnd, 0.1, 0.03, (0x8a9c78, 0xa5b592, 0x8a9c78), lambda p, n: n[1] > -0.3 and p[1] > 0.03, lift=0.8, down=-0.3)
    for i in range(26):
        a = i * 2.39996; u = math.sqrt((i + 0.5) / 26); o = V(math.sin(a), 0, math.cos(a))
        foot = o * 0.2 * u + V(0, 0.2 - 0.1 * u, 0); d = unit(o * 1.0 * u + V(0, 1, 0)); L = rnd.uniform(0.21, 0.3)
        tip = foot + d * L
        m.tube([foot, tip], 0.0055, 0x8a9c78, sides=3, curve=False, caps=False)
        col = rnd.choice(('purple', 'purple', 'lilac'))
        for j, rr in enumerate((0.023, 0.021, 0.015)):
            bead(m, tip + d * j * 0.034, rr, 0.052, col, seg=5, r=(d[2] * 0.9, 0, -d[0] * 0.9))
    return flat_base(m)


@model
def veg_cabbage():
    rnd = random.Random(137); m = M()
    m.lathe([(0, 0), (0.3, 0), (0.27, 0.035), (0.12, 0.06), (0, 0.065)], 'woodDark', seg=14)
    sculpt(m, [('ball', 0.15, (0, 0.19, 0), (1, 0.95, 1))], 0xc4d98c, 0.016, 350)
    for i, a in enumerate((0.2, 2.3, 4.4)):  # veins on the head
        o = V(math.sin(a), 0, math.cos(a))
        m.tube([V(0, 0.09, 0) + o * 0.135, V(0, 0.2, 0) + o * 0.157, V(0, 0.29, 0) + o * 0.115, V(0, 0.335, 0) + o * 0.04], [0.012, 0.01, 0.007, 0.003], 'cream', sides=5)
    for cnt, el, L, W, col, rib, off in ((5, 0.95, 0.25, 0.14, 0xa4bf6c, 'cream', 0.0), (6, 0.45, 0.36, 0.17, 0x6f9c70, 0xc4d98c, 0.5)):
        for i in range(cnt):
            a = (i + off) / cnt * 2 * PI; o = V(math.sin(a), 0, math.cos(a)); p = o * 0.06 + V(0, 0.07, 0); pts = [p]
            for k in range(1, 5):
                th = el - 0.5 + 1.35 * (k / 4) ** 1.2; p = p + (o * math.cos(th) + V(0, math.sin(th), 0)) * L / 4; pts.append(p)
            blade(m, pts, [W * q for q in (0.35, 0.82, 1.0, 0.82, 0.3)], [0.022, 0.018, 0.014, 0.01, 0.006], col, drop=-0.32, smooth=55)
            side = unit(np.cross(o, V(0, 1, 0)))
            m.tube([q + V(0, 0.018, 0) for q in pts[:4]], [0.015, 0.011, 0.008, 0.004], rib, sides=4)
    return trunk_origin(m)


@model
def veg_tomato():
    rnd = random.Random(139); m = M()
    m.lathe([(0, 0), (0.25, 0), (0.21, 0.04), (0.09, 0.06), (0, 0.065)], 'woodDark', seg=14)
    m.tube([(0.02, 0, -0.035), (0.0, 1.25, -0.045)], 0.022, 'woodPale', sides=7, curve=False)
    for y in (0.35, 0.72, 1.06): m.torus(0.038, 0.009, 'red', (0.008, y, -0.025), (0.15, 0, 0), seg=12, sides=5)
    stem = [(0.0, 0.03, 0.04), (0.06, 0.3, 0.0), (-0.05, 0.55, -0.01), (0.04, 0.8, 0.01), (-0.02, 1.02, -0.01), (0.0, 1.14, 0.0)]
    m.tube(stem, [0.026, 0.023, 0.019, 0.016, 0.012, 0.007], 'greenDark', sides=6)
    for i in range(11):
        y = 0.18 + i * 0.09; a = i * 2.3 + 0.4; o = V(math.sin(a), 0, math.cos(a)); side = np.cross(o, V(0, 1, 0))
        s0 = V(np.interp(y, [q[1] for q in stem], [q[0] for q in stem]), y, 0); L = 0.3 * (1 - i / 22)
        mid = s0 + o * L * 0.55 + V(0, 0.07, 0); end = s0 + o * L + V(0, 0.02, 0)
        m.tube([s0, mid, end], [0.01, 0.007, 0.004], 'greenDark', sides=4, steps=3)
        col = ('green', 'grass', 'greenDark')[i % 3]
        leaf(m, end - o * 0.01, o + V(0, -0.35, 0), (0, 1, 0), 0.19 * (1 - i / 30), 0.125 * (1 - i / 30), col)
        for s in (-1, 1):
            leaf(m, mid, o * 0.45 + side * s + V(0, -0.2, 0), (0, 1, 0), 0.165 * (1 - i / 30), 0.108 * (1 - i / 30), col)
    for x, y, z in ((0.13, 0.66, 0.11), (-0.12, 0.92, 0.09), (0.07, 1.12, 0.08)):
        m.tube([(0.0, y - 0.03, 0.0), (x, y, z)], 0.006, 'greenDark', sides=4, curve=False)
        flower(m, (x, y, z), (x, 0.6, z), 0.045, 'yellow', 'orange', 5, rnd)
    return trunk_origin(m)


@model
def veg_leaves():
    rnd = random.Random(149); m = M()
    m.lathe([(0, 0), (0.22, 0), (0.19, 0.035), (0.08, 0.055), (0, 0.06)], 'woodDark', seg=14)
    for cx, cz, k in ((0.0, 0.0, 1.0), (-0.12, 0.05, 0.75), (0.11, 0.07, 0.7)):
        m.lathe([(0, 0.0), (0.05 * k, 0.04), (0.056 * k, 0.075), (0.042 * k, 0.096), (0, 0.102)], 'orange', (cx, 0.012, cz), seg=10)
        m.torus(0.045 * k, 0.005, 'terra', (cx, 0.094, cz), seg=10, sides=4)
        for i in range(6):
            a = i * 2.4 + k * 3; o = V(math.sin(a), 0, math.cos(a)); side = np.cross(o, V(0, 1, 0))
            base = V(cx, 0.1, cz); mid = base + (o * 0.07 + V(0, 0.17, 0)) * k; end = base + (o * 0.19 + V(0, 0.28 - 0.04 * (i % 3), 0)) * k
            m.tube([base, mid, end], [0.009, 0.006, 0.003], 'green', sides=4, steps=3)
            col = ('green', 'grass', 'lime', 'greenDark')[i % 4]
            d = unit(end - mid)
            leaf(m, end - d * 0.015, d, -o + V(0, 0.8, 0), 0.085 * k, 0.05 * k, col)
            for u in (0.15, 0.6):
                q = lerp(mid, end, u)
                for s in (-1, 1):
                    leaf(m, q, d * 0.7 + side * s, -o + V(0, 0.8, 0), (0.085 - u * 0.02) * k, 0.038 * k, col)
    return trunk_origin(m)


# ----------------------------------------------------------------- boats
def outward(v, faces):
    """Make a closed mesh face outwards whichever way it was built."""
    v = np.asarray(v, float); c = v.mean(0)
    vol = sum(np.dot(v[q[0]] - c, np.cross(v[q[k]] - c, v[q[k + 1]] - c)) for q in faces for k in range(1, len(q) - 1))
    return faces if vol > 0 else [q[::-1] for q in faces]


def hull(m, st, th, top, body, keel, inner, rim, seg=14, at=(0, 0, 0), r=(0, 0, 0), patch=None):
    """An open wooden hull along z. st = [(z, half_beam, keel_y, gunwale_y)] from stern to bow."""
    def sec(b, y0, y1, i, t):
        a = -PI / 2 + PI * i / seg; bb = max(b - t, 0.004)
        return (bb * math.sin(a), y1 - (y1 - y0 - t) * max(math.cos(a), 0) ** 0.6)
    N = 2 * (seg + 1); v, f, cols = [], [], []
    for z, b, y0, y1 in st:
        v += [(*sec(b, y0, y1, i, 0), z) for i in range(seg + 1)]
        v += [(*sec(b, y0, y1, i, th), z) for i in range(seg, -1, -1)]
    for k in range(len(st) - 1):
        for i in range(N):
            l = (i + 1) % N; f.append((k * N + i, k * N + l, (k + 1) * N + l, (k + 1) * N + i))
            if i == seg or i == N - 1: col = rim
            elif i > seg: col = inner
            else:
                d = abs((i + 0.5) / seg - 0.5) * 2  # 0 at the keel, 1 at the gunwale
                col = top if d > 0.84 else keel if d < 0.36 else body
                if patch: col = patch(k, i, col)
            cols.append(col)
    for k, flip in ((0, False), (len(st) - 1, True)):
        for i in range(seg):
            q = (k * N + i, k * N + N - 1 - i, k * N + N - 2 - i, k * N + i + 1)
            f.append(q[::-1] if flip else q); cols.append(rim)
    m.raw(v, f, cols, 40, at, r)
    z0, b, y0, y1 = st[0]
    t = M()
    t.prism([sec(b - 0.01, y0 + 0.01, y1 - 0.005, i, 0) for i in range(seg + 1)], 0.07, body, (0, 0, z0 + 0.035), bevel=0.012)
    for s in (-1, 1):
        t.tube([(s * (b - th * 0.45), y1, z) for z, b, y0, y1 in st], 0.038, rim, sides=7, steps=3)
    t.tube([(-st[0][1] + 0.03, st[0][3], z0 + 0.035), (st[0][1] - 0.03, st[0][3], z0 + 0.035)], 0.04, rim, sides=7)
    m.put(t, at, r=r)
    return m


ROWBOAT = [(-1.5, 0.48, 0.13, 0.62), (-1.0, 0.66, 0.04, 0.56), (-0.35, 0.73, 0.0, 0.53), (0.35, 0.69, 0.01, 0.55), (0.95, 0.5, 0.07, 0.62), (1.4, 0.24, 0.17, 0.72), (1.66, 0.025, 0.33, 0.82)]


def oar(m, a, b, c='woodPale', blade_c='red'):
    a, b = V(*a), V(*b); d = unit(b - a); L = np.linalg.norm(b - a)
    m.tube([a, a + d * L * 0.78], 0.028, c, sides=7)
    m.tube([a - d * 0.02, a + d * 0.2], 0.036, 'woodDark', sides=8)
    m.tube([a + d * L * 0.72, a + d * L * 0.82, a + d * L * 0.95, b], [0.03, 0.095, 0.1, 0.06], blade_c, sides=10, flat=0.28, up=(0, 1, 0), steps=3)
    m.tube([a + d * L * 0.86 + V(0, 0.031, 0), a + d * L * 0.9 + V(0, 0.031, 0)], [0.07, 0.07], 'white', sides=8, flat=0.1, caps=False)


def rowboat(col, dk):
    m = M()
    hull(m, ROWBOAT, 0.06, 'white', col, dk, 'woodPale', 'woodDark')
    for z, w in ((-1.12, 1.14), (-0.3, 1.34), (0.62, 1.1)):
        m.box(w, 0.055, 0.24, 'wood', (0, 0.36, z), bevel=0.018)
        for s in (-1, 1): m.box(0.05, 0.12, 0.2, 'woodDark', (s * (w / 2 - 0.09), 0.29, z), bevel=0.01)
    for z in (-0.95, -0.68, -0.01, 0.27): m.box(0.22, 0.035, 0.14, 'woodDark', (0, 0.1, z), bevel=0.01)
    for s in (-1, 1):
        m.torus(0.055, 0.017, 'metalDark', (s * 0.71, 0.61, -0.02), (0, 0, PI / 2), arc=2 * PI, seg=12, sides=6)
        oar(m, (s * 0.2, 0.43, -0.98), (s * 0.45, 0.46, 1.02), blade_c=col)
        m.torus(0.1, 0.022, 'white', (s * 0.69, 0.33, 0.45), (0, -s * 0.13, PI / 2 + s * 0.35), seg=16, sides=5)
    m.tube([(0, 0.4, 1.57), (0, 0.84, 1.67)], 0.045, 'woodDark', sides=8)
    m.ball(0.06, 'gold', (0, 0.88, 1.675))
    m.tube([(0, 0.78, 1.66), (0.14, 0.55, 1.62), (0.22, 0.2, 1.5), (0.45, 0.05, 1.4)], 0.02, 'sandDark', sides=5)
    return m.ground()


@model
def rowboat_red():
    return rowboat('red', 'redDark')


@model
def rowboat_blue():
    return rowboat('blue', 'blueDark')


@model
def boat_flipped():
    rnd = random.Random(151); m = M()
    st = [(-1.55, 0.6, 0.06, 0.82), (-1.0, 0.77, 0.0, 0.82), (-0.3, 0.84, 0.0, 0.82), (0.4, 0.79, 0.0, 0.82), (1.0, 0.56, 0.07, 0.82), (1.45, 0.27, 0.2, 0.82), (1.72, 0.025, 0.4, 0.82)]
    weathered = {(1, 4): 'wood', (2, 4): 'wood', (3, 9): 'woodPale', (0, 10): 'wood', (4, 3): 'seaLight', (1, 8): 'seaLight', (2, 9): 'seaLight', (3, 2): 'wood', (0, 5): 'woodPale'}
    t = M(); hull(t, st, 0.07, 'cream', 'sea', 'teal', 'woodDark', 'wood', patch=lambda k, i, c: weathered.get((k, i), c))
    m.put(t, (0, 0.84, 0), r=(0, 0, PI))
    # keel on top
    m.tube([(0, 0.82 - y0 + 0.02, z) for z, b, y0, y1 in st[:-1]] + [(0, 0.34, 1.7)], 0.045, 'woodDark', sides=7, steps=3)
    # stove pipe with a little roof
    m.cyl(0.085, 0.085, 0.6, 'greyDark', (0.12, 1.1, -0.55), (0, 0, -0.07), seg=12)
    m.torus(0.09, 0.022, 'dark', (0.13, 1.22, -0.55), (0, 0, -0.07), seg=14, sides=6); m.torus(0.1, 0.026, 'metalDark', (0.1, 0.8, -0.55), (0, 0, -0.07), seg=16, sides=6)
    m.cyl(0.02, 0.19, 0.13, 'red', (0.143, 1.53, -0.55), (0, 0, -0.07), seg=14)
    for s in (-1, 1): m.tube([(0.14 + s * 0.06, 1.36, -0.55), (0.14 + s * 0.1, 1.48, -0.55)], 0.012, 'dark', sides=5)
    # portholes and a crooked little door at the stern
    for s, z in ((1, 0.15), (-1, 0.15), (1, -0.55)):
        x = s * 0.765
        m.cyl(0.15, 0.15, 0.09, 'gold' if s > 0 else 'metal', (x, 0.42, z), (0, 0, PI / 2), seg=18, bevel=0.02)
        m.cyl(0.105, 0.105, 0.11, 'glass', (x, 0.42, z), (0, 0, PI / 2), seg=16, bevel=0.01)
        m.box(0.125, 0.022, 0.2, 'woodDark', (x, 0.42, z), bevel=0.005); m.box(0.125, 0.2, 0.022, 'woodDark', (x, 0.42, z), bevel=0.005)
    door = [(-0.26, 0), (0.26, 0), (0.26, 0.42), (0.18, 0.55), (0, 0.6), (-0.18, 0.55), (-0.26, 0.42)]
    m.prism(door, 0.09, 'woodDark', (0, 0.02, -1.565), bevel=0.02)
    m.prism([(x * 0.8, y * 0.9) for x, y in door], 0.05, 'red', (0, 0.02, -1.615), bevel=0.012)
    m.ball(0.03, 'gold', (-0.13, 0.28, -1.65))
    for x in (-0.085, 0.085): m.box(0.012, 0.42, 0.012, 'redDark', (x, 0.23, -1.643), bevel=0)
    for i in range(10):  # pebbles holding it
        z = lerp(-1.3, 1.1, (i // 2) / 4); s = 1 if i % 2 else -1
        x = s * (np.interp(z, [q[0] for q in st], [q[1] for q in st]) + 0.07)
        m.ball(rnd.uniform(0.07, 0.12), rnd.choice(('stone', 'stoneDark', 'sandDark')), (x, 0.04, z), (1, 0.65, 1.2), seg=8)
    return m.ground()


@model
def pedalo():
    m = M()
    for s in (-1, 1):
        fl = M().loft([(-1.18, 0.1, 0.11), (-1.05, 0.17, 0.16), (-0.4, 0.2, 0.18), (0.5, 0.2, 0.18), (0.95, 0.15, 0.15), (1.2, 0.04, 0.05, 0, -0.08)], 'white', r=(PI / 2, 0, 0), seg=16, steps=3, power=2.4)
        patches(fl, lambda p: 'red' if p[1] < -0.035 else 'white'); m.put(fl, (s * 0.47, 0.18, 0))
    m.box(1.18, 0.09, 1.6, 'cream', (0, 0.38, -0.12), bevel=0.03)
    for s in (-1, 1): m.box(0.06, 0.06, 1.62, 'red', (s * 0.59, 0.43, -0.12), bevel=0.02)
    for s in (-1, 1):  # two bucket seats
        x = s * 0.28
        m.box(0.44, 0.12, 0.4, 'blue', (x, 0.53, -0.28), bevel=0.05)
        m.box(0.44, 0.48, 0.11, 'blue', (x, 0.77, -0.5), (-0.16, 0, 0), bevel=0.05)
        m.box(0.3, 0.3, 0.03, 'blueLight', (x, 0.79, -0.437), (-0.16, 0, 0), bevel=0.012)
        m.box(0.44, 0.1, 0.09, 'blueDark', (x, 0.45, -0.1), bevel=0.02)
        for dz, dy in ((0.0, 0.07), (0.12, -0.02)):
            m.box(0.15, 0.04, 0.1, 'dark', (x + (dz * 0.5 - 0.03), 0.5 + dy, 0.28 + dz), (0.5, 0, 0), bevel=0.012)
    m.loft([(0.42, 0.34, 0.24, 0, 0.56), (0.62, 0.3, 0.2, 0, 0.58), (0.72, 0.2, 0.13, 0, 0.6)], 'yellow', seg=18, power=3.0)
    m.tube([(0, 0.66, 0.5), (0, 0.86, 0.3), (0.09, 0.9, 0.24)], 0.022, 'metalDark', sides=7); m.ball(0.042, 'red', (0.09, 0.9, 0.24))
    # the little slide off the back
    pts = [(0, 1.14, -0.66), (0, 1.03, -0.85), (0, 0.66, -1.22), (0, 0.34, -1.5), (0, 0.27, -1.72)]
    band(m, pts, 0.42, 0.045, 'yellow', (1, 0, 0))
    for s in (-1, 1):
        m.tube([(s * 0.23, y + 0.055, z) for x, y, z in pts], 0.04, 'orange', sides=7, steps=4)
        m.tube([(s * 0.22, 0.42, -0.72), (s * 0.22, 1.1, -0.68)], 0.028, 'metal', sides=7)
        m.tube([(s * 0.2, 0.42, -0.57), (s * 0.2, 1.12, -0.66), (s * 0.2, 1.36, -0.72), (s * 0.21, 1.22, -0.84)], 0.022, 'metal', sides=6)
    for i in range(3): m.box(0.42, 0.04, 0.09, 'white', (0, 0.62 + i * 0.19, -0.585 - i * 0.033), bevel=0.012)
    m.box(0.46, 0.06, 0.16, 'white', (0, 1.11, -0.68), bevel=0.02)
    # pennant
    m.tube([(0.52, 0.42, 0.55), (0.52, 1.25, 0.55)], 0.014, 'woodDark', sides=6)
    m.prism([(0, 0), (-0.34, -0.09), (0, -0.2)], 0.016, 'red', (0.52, 1.23, 0.55), (0, PI / 2, 0), 0.004)
    return m.ground()


@model
def grillboat():
    rnd = random.Random(157); m = M()
    st = [(-1.0, 0.42, 0.06, 0.55), (-0.6, 0.55, 0.0, 0.5), (0.0, 0.59, 0.0, 0.48), (0.55, 0.47, 0.03, 0.51), (0.95, 0.24, 0.12, 0.6), (1.18, 0.025, 0.27, 0.7)]
    hull(m, st, 0.06, 'white', 'blue', 'blueDark', 'woodPale', 'woodDark')
    for s in (-1, 1): m.tube([(s * (b + 0.004), y1 - 0.11, z) for z, b, y0, y1 in st], 0.016, 'red', sides=5, steps=3)
    sand = [(-0.96, 0.33), (-0.6, 0.47), (0.0, 0.51), (0.55, 0.39), (0.93, 0.17), (1.05, 0.04)]
    m.loft([(z, hx, 0.07) for z, hx in sand], 'sand', (0, 0.36, 0), (PI / 2, 0, 0), seg=18, steps=3, power=3.0)
    for i in range(24):  # glowing embers on a bed of ash
        a = rnd.random() * 6.3; q = math.sqrt(rnd.random())
        x, z = math.sin(a) * q * 0.23, -0.12 + math.cos(a) * q * 0.45
        m.ball(rnd.uniform(0.05, 0.08), rnd.choice(('orange', 'orange', 'red', 'yellow', 'dark', 'redDark')), (x, 0.43 + (1 - q) * 0.04, z), (1, 0.6, 1), seg=5)
    for z, ry in ((-0.28, 0.5), (0.05, -0.6), (-0.05, 1.4)):
        d = V(math.cos(ry), 0, math.sin(ry)); c = V(0, 0.47, z)
        m.tube([c - d * 0.2, c + d * 0.2], 0.042, 'woodDark', sides=8)
    for x, y, z, k in ((-0.04, 0.52, -0.18, 1.0), (0.07, 0.5, 0.1, 0.8), (-0.09, 0.49, 0.2, 0.65)):  # flames
        for h, rr, col in ((0.2, 0.06, 'orange'), (0.13, 0.04, 'yellow')):
            zz = z + (0.035 if col == 'yellow' else 0)
            m.lathe([(0, 0), (rr * k, h * 0.22 * k), (rr * 0.75 * k, h * 0.5 * k), (0, h * k)], col, (x, y, zz), seg=8, r=(0, 0, x * 1.5))
    # espetos: plump sardines threaded on canes that lean over the fire
    for s, z in ((1, -0.46), (1, 0.14), (-1, -0.17), (-1, 0.42)):
        foot = V(s * 0.42, 0.38, z); top = V(s * 0.08, 1.14, z); d = unit(top - foot)
        m.tube([foot, top + d * 0.1], 0.016, 'woodPale', sides=5)
        for t in (0.56, 0.86):
            c = lerp(foot, top, t); side = V(0, 0, 1); out = unit(np.cross(d, side)) * s
            out = out if out[0] * s > 0 else -out
            m.tube([c - side * 0.17, c - side * 0.11, c, c + side * 0.09, c + side * 0.14], [0.016, 0.062, 0.072, 0.045, 0.016], 'metal', sides=7, flat=0.62, up=out, steps=1)
            m.tube([c - side * 0.13 + d * 0.052, c + d * 0.062, c + side * 0.11 + d * 0.026], [0.014, 0.02, 0.01], 'blueDark', sides=5)
            for k in (-1, 1): leaf(m, c + side * 0.13, side + d * k * 0.75, out, 0.1, 0.045, 'blueDark', t=0.009)
            for u in (-0.055, 0.02): m.tube([c + side * u + out * 0.046 - d * 0.035, c + side * (u + 0.025) + out * 0.046 + d * 0.025], 0.008, 'woodDark', sides=4)
            m.ball(0.018, 'white', c - side * 0.115 + d * 0.012 + out * 0.038, seg=6); m.ball(0.01, 'black', c - side * 0.118 + d * 0.012 + out * 0.054, seg=6)
    m.ball(0.11, 'lemon', (-0.22, 0.45, 0.6), (1, 0.85, 1.2)); m.ball(0.1, 'yellow', (-0.07, 0.45, 0.72), (1, 0.85, 1.1))
    return m.ground()


# ----------------------------------------------------------------- the sleigh and the beach
@model
def sleigh():
    m = M()
    side = [(-1.18, 0.4), (0.92, 0.4), (1.17, 0.5), (1.33, 0.72), (1.38, 0.95), (1.3, 1.1), (1.15, 1.12), (1.04, 1.0), (0.82, 0.86), (0.3, 0.77), (-0.3, 0.8), (-0.72, 0.95),
            (-1.02, 1.2), (-1.24, 1.38), (-1.44, 1.38), (-1.5, 1.22), (-1.4, 1.12), (-1.36, 0.8), (-1.3, 0.52)]
    for s in (-1, 1):
        m.prism(side, 0.09, 'red', (0, 0, s * 0.6), bevel=0.022)
        rim = [(x, y, s * 0.6) for x, y in side[3:17]]
        m.tube(rim, 0.04, 'gold', sides=7, steps=2)
        m.tube([(x, y, s * 0.655) for x, y in [(-1.2, 0.52), (-0.4, 0.5), (0.4, 0.5), (0.95, 0.52), (1.18, 0.68)]], 0.022, 'gold', sides=6, steps=3)
        # runners with curled noses
        run = [(-1.38, 0.17), (-1.22, 0.055), (-0.6, 0.05), (0.2, 0.05), (0.9, 0.06), (1.28, 0.16), (1.46, 0.4), (1.42, 0.6), (1.27, 0.62), (1.22, 0.52), (1.29, 0.46)]
        m.tube([(x, y, s * 0.55) for x, y in run], [0.04, 0.05, 0.05, 0.05, 0.05, 0.05, 0.045, 0.04, 0.035, 0.03, 0.028], 'gold', sides=7, steps=2)
        for x in (-0.8, 0.05, 0.75):
            m.tube([(x - 0.04, 0.06, s * 0.55), (x + 0.04, 0.42, s * 0.57)], 0.035, 'redDark', sides=8)
            m.ball(0.05, 'gold', (x - 0.035, 0.08, s * 0.55), seg=8)
    band(m, [(x, y - 0.0, 0) for x, y in [(-1.44, 1.28), (-1.34, 1.14), (-1.3, 0.8), (-1.24, 0.54), (-1.1, 0.43), (-0.3, 0.42), (0.5, 0.42), (0.95, 0.43), (1.18, 0.54), (1.3, 0.74), (1.33, 0.95), (1.26, 1.06)]], 1.16, 0.065, 'redDark')
    m.tube([(1.29, 1.075, -0.6), (1.29, 1.075, 0.6)], 0.045, 'gold', sides=8); m.tube([(-1.46, 1.34, -0.6), (-1.46, 1.34, 0.6)], 0.055, 'gold', sides=8)
    # bench cushion, tufted
    m.box(0.3, 0.14, 1.08, 'greenDeep', (-1.1, 0.55, 0), bevel=0.06)
    m.box(0.14, 0.46, 1.08, 'greenDeep', (-1.22, 0.83, 0), (0, 0, 0.12), bevel=0.06)
    for z in (-0.3, 0.0, 0.3): m.ball(0.03, 'gold', (-1.135, 0.86, z))
    # holiday stickers collected at the beach
    for s in (-1, 1):
        z = s * 0.655; face = 0 if s > 0 else PI
        def stick(pts, c, x, y, rz=0, dz=0.0):
            m.prism(pts, 0.02, c, (x, y, z + s * dz), (0, face, rz), 0.0)
        star = [((0.17 if i % 2 == 0 else 0.075) * math.cos(i / 10 * 2 * PI + PI / 2), (0.17 if i % 2 == 0 else 0.075) * math.sin(i / 10 * 2 * PI + PI / 2)) for i in range(10)]
        circ = lambda r, n=12: [(r * math.cos(i / n * 2 * PI), r * math.sin(i / n * 2 * PI)) for i in range(n)]
        stick([(x * 1.18, y * 1.18) for x, y in star], 'white', -0.68, 0.68, 0.3); stick(star, 'orange', -0.68, 0.68, 0.3, 0.012)
        sun = [((0.19 if i % 2 == 0 else 0.13) * math.cos(i / 20 * 2 * PI), (0.19 if i % 2 == 0 else 0.13) * math.sin(i / 20 * 2 * PI)) for i in range(20)]
        stick(sun, 'yellow', 0.72, 0.64); stick(circ(0.085), 'orange', 0.72, 0.64, 0, 0.012)
        fan = [(0, -0.11)] + [(0.14 * math.cos(a), 0.14 * math.sin(a) - 0.04) for a in np.linspace(0.1, PI - 0.1, 9)]
        stick(fan, 'pink', 0.05, 0.63)
        for a in (-0.55, 0, 0.55): m.tube([(0.05, 0.54, z + s * 0.014), (0.05 + math.sin(a) * 0.11, 0.59 + math.cos(a) * 0.11, z + s * 0.014)], 0.01, 'pinkLight', sides=4)
        stick(circ(0.1), 'teal', -0.32, 0.62); stick(circ(0.045), 'white', -0.32, 0.62, 0, 0.012)
        stick([(-0.085, 0.02), (0.085, 0.02), (0.0, -0.16)], 'woodPale', 0.42, 0.64, -0.15); stick(circ(0.09), 'seaLight', 0.425, 0.69, 0, 0.012)
    # a sack and a string of bells
    for s in (-1, 1):
        for i in range(5):
            x = -0.55 + i * 0.32; m.ball(0.045, 'gold', (x, 0.36 - 0.02 * math.sin(i * PI / 4), s * 0.64), seg=8)
    return m.ground()


@model
def sandman():
    rnd = random.Random(163); m = M()
    sandc = tone(0xd9bc7e, 0xe6cf98, 0xf0ddb0, -0.3, 0.55)
    m.lathe([(0, 0), (0.55, 0), (0.48, 0.05), (0.3, 0.09), (0, 0.1)], 'sandDark', seg=22)
    sculpt(m, [('ball', 0.37, (0, 0.34, 0), (1, 0.92, 1))], sandc, 0.022, 600, 2)
    sculpt(m, [('ball', 0.27, (0.01, 0.78, 0), (1, 0.94, 1))], sandc, 0.02, 480, 2)
    sculpt(m, [('ball', 0.215, (0, 1.13, 0.01))], sandc, 0.018, 420, 2)
    for p, n in surface(M().ball(0.37, 'sand', (0, 0.34, 0), (1, 0.92, 1)), 22, rnd):
        if p[1] > 0.12: bead(m, p + n * 0.004, 0.012, 0.02, rnd.choice(('sandDark', 'cream')), seg=4)
    # sunglasses
    for s in (-1, 1):
        m.cyl(0.066, 0.066, 0.035, 'black', (s * 0.078, 1.17, 0.212), (PI / 2, s * 0.33, 0), seg=18, bevel=0.012)
        m.torus(0.07, 0.015, 'pink', (s * 0.078, 1.17, 0.214), (PI / 2, 0, -s * 0.33), seg=20, sides=6)
        m.tube([(s * 0.05, 1.182, 0.244), (s * 0.08, 1.205, 0.238)], 0.007, 'white', sides=4)
        m.tube([(s * 0.14, 1.175, 0.19), (s * 0.205, 1.18, 0.09), (s * 0.215, 1.16, 0.0)], 0.012, 'pink', sides=5, steps=3)
    m.tube([(-0.022, 1.185, 0.225), (0, 1.2, 0.234), (0.022, 1.185, 0.225)], 0.012, 'pink', sides=6)
    m.tube([(0, 1.1, 0.21), (0.015, 1.095, 0.32), (0.035, 1.08, 0.41)], [0.04, 0.027, 0.006], 'orange', sides=10)
    for i, x in enumerate((-0.085, -0.045, 0.0, 0.045, 0.085)):
        bead(m, (x, 1.04 + x * x * 3.5, 0.2 - x * x * 1.2), 0.013, 0.026, 'dark', seg=5)
    # scarf
    m.torus(0.165, 0.052, 'red', (0, 0.965, 0.005), (0.06, 0, -0.04), seg=22, sides=7)
    end = [(0.11, 0.97, 0.17), (0.17, 0.87, 0.25), (0.19, 0.72, 0.285), (0.2, 0.6, 0.29)]
    m.tube(end, [0.045, 0.058, 0.065, 0.067], 'red', sides=10, flat=0.38, up=(0, 0, 1), steps=4)
    for y, z in ((0.74, 0.286), (0.66, 0.292)): m.tube([(0.19, y + 0.018, z), (0.194, y - 0.018, z)], 0.068, 'white', sides=10, flat=0.45, up=(0, 0, 1), caps=False)
    for k in range(5): x = 0.2 + (k - 2) * 0.026; m.tube([(x, 0.6, 0.29), (x + (k - 2) * 0.005, 0.535, 0.292)], [0.011, 0.007], 'white', sides=5)
    for y, z in ((0.8, 0.268), (0.7, 0.262), (0.47, 0.335)):  # shell buttons
        fan = [(0, -0.035)] + [(0.045 * math.cos(a), 0.045 * math.sin(a) - 0.008) for a in np.linspace(0.1, PI - 0.1, 7)]
        m.prism(fan, 0.025, 'pinkLight' if y != 0.7 else 'white', (-0.04, y, z), (-0.25 if y > 0.75 else 0.2, -0.1, 0), 0.007)
    for s in (-1, 1):  # stick arms
        a = V(s * 0.23, 0.84, 0.02); b = V(s * 0.6, 1.02 + (0.1 if s > 0 else -0.04), 0.06)
        m.tube([a, lerp(a, b, 0.55) + V(0, -0.02, 0), b], [0.028, 0.022, 0.016], 'woodDark', sides=7)
        for d in (V(s * 0.1, 0.1, 0), V(s * 0.13, 0.0, 0.03), V(s * 0.04, -0.09, 0.02)): m.tube([b - V(s * 0.03, 0.015, 0), b + d], [0.014, 0.008], 'woodDark', sides=5)
    # a tipped bucket for a hat
    h = M()
    h.lathe([(0.15, 0), (0.162, 0.012), (0.12, 0.17), (0.11, 0.185), (0, 0.188)], 'blue', seg=18)
    h.torus(0.158, 0.015, 'blueDark', (0, 0.008, 0), seg=22, sides=6); h.torus(0.133, 0.014, 'yellow', (0, 0.11, 0), seg=22, sides=6)
    h.tube([(-0.15, 0.03, 0), (-0.1, 0.2, 0), (0.0, 0.25, 0), (0.1, 0.2, 0), (0.15, 0.03, 0)], 0.009, 'metal', sides=5)
    m.put(h, (0.035, 1.29, -0.02), r=(-0.12, 0, -0.22))
    return m.ground()


@model
def castle():
    rnd = random.Random(167); m = M()
    S, SD, SL = 0xe4cb91, 0xcaa968, 0xf0ddb0
    m.lathe([(0, 0), (0.64, 0), (0.6, 0.045), (0.53, 0.06), (0.49, 0.035), (0.45, 0.035), (0.42, 0.09), (0, 0.1)], [SD, SD, SD, SD, SD, S, S], seg=28)

    def tower(x, z, r, h, roof=True, flag=None):
        m.lathe([(r * 1.12, 0.07), (r, 0.14), (r * 0.93, h), (r * 1.1, h + 0.02), (r * 1.1, h + 0.07), (0, h + 0.07)], [S, S, SD, SL, SL], (x, 0, z), seg=12)
        for i in range(6):
            a = i / 6 * 2 * PI
            m.box(r * 0.42, 0.075, r * 0.3, S, (x + math.sin(a) * r * 0.9, h + 0.1, z + math.cos(a) * r * 0.9), (0, a, 0), bevel=0.012)
        if roof:
            m.lathe([(r * 0.82, h + 0.07), (r * 0.62, h + 0.13), (r * 0.14, h + 0.32), (0, h + 0.34)], SD, (x, 0, z), seg=12)
        a = math.atan2(x, z) if (x or z) else 0
        for dy in (h * 0.62,):
            m.box(0.03, 0.075, 0.03, 0x8a6c42, (x + math.sin(a) * r * 0.94, dy, z + math.cos(a) * r * 0.94), (0, a, 0), bevel=0.012)
        if flag:
            y0 = h + (0.32 if roof else 0.07)
            m.tube([(x, y0 - 0.02, z), (x, y0 + 0.22, z)], 0.008, 'woodDark', sides=5)
            m.prism([(0, 0), (0.15, -0.045), (0, -0.095)], 0.012, flag, (x + 0.005, y0 + 0.215, z), bevel=0.003)
    for i, (x, z) in enumerate(((-0.31, 0.27), (0.31, 0.27), (-0.31, -0.29), (0.31, -0.29))):
        tower(x, z, 0.12, 0.38 + 0.02 * (i > 1), flag=('blue', 'yellow', None, None)[i])
    for x, z, w, ry in ((0, 0.27, 0.46, 0), (0, -0.29, 0.46, 0), (-0.31, -0.01, 0.4, PI / 2), (0.31, -0.01, 0.4, PI / 2)):
        m.box(w, 0.24, 0.09, S, (x, 0.2, z), (0, ry, 0), bevel=0.018)
        for k in (-0.3, 0, 0.3):
            m.box(0.065, 0.06, 0.1, S, (x + math.cos(ry) * k * w, 0.34, z - math.sin(ry) * k * w), (0, ry, 0), bevel=0.012)
    tower(0, -0.05, 0.17, 0.62, flag='red')
    door = [(-0.065, 0), (0.065, 0), (0.065, 0.1), (0.045, 0.14), (0, 0.16), (-0.045, 0.14), (-0.065, 0.1)]
    m.prism([(x * 1.35, y * 1.18) for x, y in door], 0.03, SD, (0, 0.085, 0.318), bevel=0.008)
    m.prism(door, 0.03, 0x8a6c42, (0, 0.085, 0.33), bevel=0.006)
    for x, z, col in ((-0.14, 0.325, 'pinkLight'), (0.14, 0.325, 'white'), (0.0, 0.11, 'white')):
        fan = [(0, -0.026)] + [(0.035 * math.cos(a), 0.035 * math.sin(a) - 0.006) for a in np.linspace(0.1, PI - 0.1, 7)]
        m.prism(fan, 0.018, col, (x, 0.27 if z > 0.2 else 0.5, z), (0, 0, 0), 0.005)
    for i in range(9):
        a = i / 9 * 2 * PI + 0.25; m.ball(rnd.uniform(0.018, 0.032), rnd.choice(('stone', 'stoneDark', 'white', 'pinkLight')), (math.sin(a) * 0.55, 0.062, math.cos(a) * 0.55), (1, 0.65, 1.2), seg=8)
    st = [((0.075 if i % 2 == 0 else 0.032) * math.cos(i / 10 * 2 * PI), (0.075 if i % 2 == 0 else 0.032) * math.sin(i / 10 * 2 * PI)) for i in range(10)]
    m.prism(st, 0.025, 'orange', (0.36, 0.08, 0.45), (-PI / 2 + 0.1, 0, 0.3), 0.008)
    return m.ground()


@model
def lifeguard():
    m = M()
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.tube([(sx * 0.62, 0.02, sz * 0.6), (sx * 0.38, 1.32, sz * 0.36)], 0.055, 'white', sides=9)
            m.cyl(0.075, 0.085, 0.06, 'woodDark', (sx * 0.62, 0.03, sz * 0.6), seg=10)
        m.tube([(sx * 0.55, 0.4, 0.53), (sx * 0.55, 0.4, -0.53)], 0.032, 'white', sides=7)
        m.tube([(sx * 0.55, 0.42, -0.53), (sx * 0.43, 1.08, 0.41)], 0.028, 'red', sides=7)
    m.tube([(-0.54, 0.45, -0.52), (0.54, 0.45, -0.52)], 0.032, 'white', sides=7)
    m.box(1.0, 0.09, 0.92, 'wood', (0, 1.37, 0), bevel=0.025)
    for x in (-0.25, 0.0, 0.25): m.box(0.012, 0.012, 0.9, 'woodDark', (x, 1.415, 0), bevel=0)
    # chair with arms
    m.box(0.66, 0.08, 0.5, 'red', (0, 1.6, -0.14), bevel=0.03)
    for sx in (-1, 1):
        m.tube([(sx * 0.34, 1.4, -0.36), (sx * 0.34, 2.14, -0.44)], 0.04, 'white', sides=8)
        m.tube([(sx * 0.34, 1.4, 0.1), (sx * 0.36, 1.84, 0.11)], 0.035, 'white', sides=8)
        m.box(0.11, 0.055, 0.6, 'white', (sx * 0.38, 1.86, -0.15), bevel=0.022)
        m.ball(0.05, 'red', (sx * 0.34, 2.18, -0.445))
    for i, y in enumerate((1.78, 1.94, 2.09)):
        m.box(0.7, 0.11, 0.05, 'red' if i != 1 else 'white', (0, y, -0.39 - (y - 1.6) * 0.11), (-0.1, 0, 0), bevel=0.018)
    # ladder up the front
    for sx in (-1, 1): m.tube([(sx * 0.24, 0.03, 0.9), (sx * 0.24, 1.42, 0.45)], 0.034, 'woodDark', sides=8)
    for i in range(5):
        t = (i + 0.7) / 5.6; m.box(0.5, 0.045, 0.12, 'woodPale', (0, lerp(0.03, 1.42, t), lerp(0.9, 0.45, t)), bevel=0.015)
    # ring buoy hung on the side
    for k in range(8):
        a0 = k / 8 * 2 * PI
        pts = [(0.585, 1.0 + math.sin(a0 + j / 4 * PI / 4) * 0.19, math.cos(a0 + j / 4 * PI / 4) * 0.19) for j in range(5)]
        m.tube(pts, 0.058, 'red' if k % 2 else 'white', sides=10, curve=False, caps=False)
    m.tube([(0.5, 1.34, 0.0), (0.6, 1.24, 0.0), (0.62, 1.17, 0.0)], 0.018, 'sandDark', sides=6)
    # flag
    m.tube([(-0.42, 1.4, -0.4), (-0.5, 2.55, -0.46)], 0.022, 'woodDark', sides=7); m.ball(0.035, 'gold', (-0.502, 2.57, -0.461))
    m.prism([(0, 0), (-0.42, -0.02), (-0.34, -0.13), (-0.42, -0.25), (0, -0.25)], 0.022, 'yellow', (-0.5, 2.52, -0.458), bevel=0.006)
    return m.ground()


@model
def buoy():
    m = M()
    m.lathe([(0, 0.0), (0.18, 0.02), (0.3, 0.12), (0.33, 0.24), (0.31, 0.34), (0.26, 0.45), (0.19, 0.6), (0.13, 0.73), (0.075, 0.82), (0, 0.84)],
            ['redDark', 'red', 'red', 'red', 'white', 'white', 'red', 'red', 'red'], seg=22)
    m.torus(0.33, 0.04, 'dark', (0, 0.245, 0), seg=30, sides=8)
    m.torus(0.085, 0.028, 'metalDark', (0, 0.9, 0), (PI / 2, 0, 0), seg=18, sides=8)
    for a in (0.6, 2.7, 4.8):
        m.tube([(math.sin(a) * 0.335, 0.29, math.cos(a) * 0.335), (math.sin(a + 0.55) * 0.37, 0.17, math.cos(a + 0.55) * 0.37), (math.sin(a + 1.1) * 0.335, 0.29, math.cos(a + 1.1) * 0.335)], 0.016, 'sandDark', sides=6)
        m.ball(0.035, 'metal', (math.sin(a) * 0.34, 0.29, math.cos(a) * 0.34), seg=8)
    st = [((0.09 if i % 2 == 0 else 0.04) * math.cos(i / 10 * 2 * PI + PI / 2), (0.09 if i % 2 == 0 else 0.04) * math.sin(i / 10 * 2 * PI + PI / 2)) for i in range(10)]
    m.prism(st, 0.03, 'red', (0, 0.43, 0.278), (-0.48, 0, 0), 0.008)
    return m.ground()


def surfboard(L, W, c, stripe, kind):
    b = M()
    prof = [(0, 0.02), (0.04, 0.52), (0.18, 0.86), (0.42, 1.0), (0.66, 0.94), (0.85, 0.66), (0.95, 0.36), (1.0, 0.02)]
    out = [(W / 2 * w, u * L) for u, w in prof] + [(-W / 2 * w, u * L) for u, w in prof[::-1]]
    b.prism(out, 0.075, c, bevel=0.028)
    for s in (-1, 1):
        z = s * 0.041
        if kind == 0: b.prism([(-0.028, 0.1), (0.028, 0.1), (0.028, L - 0.1), (-0.028, L - 0.1)], 0.01, stripe, (0, 0, z))
        elif kind == 1:
            for y in (L * 0.62, L * 0.72):
                w = W / 2 * float(np.interp(y / L, [q[0] for q in prof], [q[1] for q in prof])) - 0.012
                b.prism([(-w, y - 0.035), (w, y - 0.035), (w - 0.006, y + 0.035), (-w + 0.006, y + 0.035)], 0.01, stripe, (0, 0, z))
        elif kind == 2:
            for k in range(5):
                a = k / 5 * 2 * PI; b.cyl(0.055, 0.055, 0.01, stripe, (math.sin(a) * 0.075, L * 0.64 + math.cos(a) * 0.075, z), (PI / 2, 0, 0), seg=12, bevel=0)
            b.cyl(0.045, 0.045, 0.016, 'yellow', (0, L * 0.64, z), (PI / 2, 0, 0), seg=12, bevel=0)
        else:
            b.prism([(0.0, L * 0.3), (W * 0.3, L * 0.52), (0.07, L * 0.5), (W * 0.26, L * 0.78), (-0.06, L * 0.56), (0.02, L * 0.55)], 0.01, stripe, (0, 0, z))
    return b


@model
def surfrack():
    m = M()
    for x in (-1.12, 1.12):
        m.tube([(x, 0, 0), (x, 1.22, 0)], 0.07, 'woodDark', sides=10)
        m.ball(0.085, 'wood', (x, 1.27, 0))
        for s in (-1, 1): m.tube([(x, 0.34, 0), (x, 0.045, s * 0.36)], 0.045, 'woodDark', sides=8)
    for y in (0.45, 1.08):
        for z in (-0.075, 0.075): m.tube([(-1.22, y, z), (1.22, y, z)], 0.038, 'wood', sides=8)
    m.box(2.2, 0.08, 0.38, 'woodPale', (0, 0.08, 0), bevel=0.02)
    for i, (x, L, W, c, st, lean) in enumerate(((-0.75, 1.82, 0.46, 'yellow', 'red', 0.03), (-0.25, 2.05, 0.44, 'teal', 'white', -0.015), (0.27, 1.7, 0.48, 'white', 'pink', 0.02), (0.77, 1.9, 0.44, 'orange', 'navy', -0.04))):
        m.put(surfboard(L, W, c, st, i), (x, 0.11, 0.0), r=(0, (0.06, -0.08, 0.05, -0.05)[i], lean))
    for x in (-0.5, 0.01, 0.52):
        for z in (-0.075, 0.075): m.cyl(0.05, 0.05, 0.14, 'red', (x, 1.08, z), (0, 0, PI / 2), seg=10)
    return m.ground()


@model
def net():
    m = M()
    for s in (-1, 1):
        x = s * 2.6
        m.cyl(0.24, 0.3, 0.14, 'sandDark', (x, 0.07, 0), seg=16)
        for i in range(6):
            y0, y1 = 0.14 + i * 0.32, 0.14 + (i + 1) * 0.32
            m.cyl(0.062, 0.062, y1 - y0, 'blue' if i % 2 == 0 else 'white', (x, (y0 + y1) / 2, 0), seg=12, bevel=0.004)
        m.ball(0.08, 'yellow', (x, 2.1, 0))
    sag = lambda x: 0.05 * (1 - (x / 2.55) ** 2)
    xs = np.linspace(-2.54, 2.54, 9)
    for y, rr, c in ((1.98, 0.042, 'white'), (1.08, 0.028, 'white')):
        m.tube([(x, y - sag(x), 0) for x in xs], rr, c, sides=6, curve=False, caps=False)
    for y in (1.22, 1.37, 1.52, 1.67, 1.82):
        m.tube([(x, y - sag(x), 0) for x in xs], 0.0085, 'dark', sides=3, curve=False, caps=False)
    for x in np.linspace(-2.45, 2.45, 29):
        m.tube([(x, 1.08 - sag(x), 0), (x, 1.98 - sag(x), 0)], 0.0085, 'dark', sides=3, curve=False, caps=False)
    for s in (-1, 1):  # aerials
        x = s * 2.15
        for i in range(7):
            m.tube([(x, 1.95 + i * 0.1, 0.03), (x, 2.05 + i * 0.1, 0.03)], 0.018, 'red' if i % 2 == 0 else 'white', sides=6, caps=False)
    return m.ground()


def thatch(m, rnd, rings, c_list):
    """Skirts of dry palm leaves: rings = [(half_w, half_d, y, drop, count_per_metre)] stacked up a hip roof."""
    for k, (hw, hd, y, drop, per) in enumerate(rings):
        sides = (((-hw, hd), (hw, hd), (0, 1)), ((hw, hd), (hw, -hd), (1, 0)), ((hw, -hd), (-hw, -hd), (0, -1)), ((-hw, -hd), (-hw, hd), (-1, 0)))
        for a, b, o in sides:
            a, b = V(a[0], y, a[1]), V(b[0], y, b[1]); L = np.linalg.norm(b - a); n = max(2, int(L * per)); out = V(o[0], 0, o[1])
            for i in range(n + 1):
                p = lerp(a, b, i / n) + V(0, rnd.uniform(-.02, .03), 0)
                d = unit(out * 0.55 + V(rnd.uniform(-.16, .16), -0.7, rnd.uniform(-.16, .16)))
                leaf(m, p - d * 0.1, d, out + V(0, 0.8, 0), drop * rnd.uniform(0.8, 1.2), 0.17, rnd.choice(c_list[k % len(c_list)]), t=0.02)


@model
def hut():
    rnd = random.Random(173); m = M()
    T1, T2, T3 = 0xc9a45c, 0xdcbb72, 0xb18c48
    for x in (-1.82, 1.82):
        for z in (-1.02, 0.82):
            m.tube([(x, 0, z), (x * 0.995, 2.38, z)], 0.095, 'woodDark', sides=10)
            for y in (0.12, 2.2): m.torus(0.1, 0.028, 'sandDark', (x * 0.995, y, z), seg=10, sides=5)
    # counter: upright coloured boards under a thick top at y = 1.0
    n = 14
    for i in range(n):
        x = -1.73 + (i + 0.5) * 3.46 / n
        m.box(3.46 / n - 0.025, 0.86, 0.07, ('wood', 'woodPale', 'sea', 'woodPale')[i % 4], (x, 0.49, 0.84 + (i % 2) * 0.006), bevel=0.018)
    m.box(3.52, 0.1, 0.1, 'woodDark', (0, 0.08, 0.86), bevel=0.02)
    m.box(3.86, 0.09, 0.46, 'woodPale', (0, 0.955, 0.93), bevel=0.028)
    m.box(3.88, 0.035, 0.05, 'woodDark', (0, 0.94, 1.17), bevel=0.012)
    for x in (-1.82, 1.82): m.box(0.1, 0.88, 1.74, 'wood', (x, 0.48, -0.1), bevel=0.02)
    # back wall of canes with two shelves of bottles
    for i in range(23):
        x = -1.74 + i * 3.48 / 22
        m.tube([(x, 0.04, -1.02), (x, 1.96 + rnd.uniform(-.03, .03), -1.02)], 0.08, rnd.choice((T1, T2, 'woodPale')), sides=5, steps=1)
    for y in (1.18, 1.6):
        m.box(3.4, 0.05, 0.22, 'woodDark', (0, y, -0.86), bevel=0.012)
        for i in range(8):
            x = -1.45 + i * 0.41 + rnd.uniform(-.05, .05)
            col = rnd.choice(('red', 'green', 'orange', 'yellow', 'blue', 'pink', 'teal'))
            if i % 3 == 2:
                m.lathe([(0, 0), (0.05, 0), (0.07, 0.11), (0.075, 0.12), (0, 0.12)], col, (x, y + 0.025, -0.85), seg=8)
            else:
                m.lathe([(0, 0), (0.065, 0), (0.065, 0.16), (0.025, 0.22), (0.025, 0.27), (0, 0.27)], col, (x, y + 0.025, -0.85), seg=8)
                m.cyl(0.069, 0.069, 0.06, 'white', (x, y + 0.11, -0.85), seg=8, bevel=0, cap=False)
    # beams and the thatched hip roof
    for z in (-1.02, 0.82): m.box(3.95, 0.12, 0.14, 'woodDark', (0, 2.36, z), bevel=0.025)
    for x in (-1.82, 1.82): m.box(0.14, 0.1, 2.0, 'woodDark', (x, 2.36, -0.1), bevel=0.025)
    zc = -0.08
    roof = M()
    roof.loft([(2.38, 2.0, 1.2), (2.55, 1.78, 1.02), (2.86, 1.28, 0.6), (3.14, 0.74, 0.16), (3.24, 0.55, 0.05)], T3, seg=28, power=6.0, smooth=25, curve=False)
    t = M(); thatch(t, rnd, [(2.0, 1.2, 2.44, 0.4, 5.6), (1.72, 0.98, 2.64, 0.42, 5.0), (1.36, 0.67, 2.87, 0.4, 5.0), (0.98, 0.36, 3.06, 0.38, 5.0)], [(T1, T3, T1), (T2, T1, T2), (T1, T3, T2), (T2, T2, T1)]); roof.put(t)
    m.put(roof, (0, 0, zc))
    m.tube([(-0.62, 3.27, zc), (0.62, 3.27, zc)], 0.085, T1, sides=10)
    for x in (-0.45, 0, 0.45): m.torus(0.088, 0.022, 'woodDark', (x, 3.27, zc), (0, 0, PI / 2), seg=14, sides=6)
    # a string of coloured lights and two coconut drinks
    wire = [(x, 2.2 - 0.14 * abs(math.sin(x * PI / 1.82)), 0.95) for x in np.linspace(-1.82, 1.82, 17)]
    m.tube(wire, 0.011, 'dark', sides=4, curve=False)
    for i, (x, y, z) in enumerate(wire[1:-1]):
        bead(m, (x, y - 0.055, z), 0.042, 0.09, ('red', 'yellow', 'teal', 'pink', 'blue')[i % 5], seg=8)
    for x, col in ((-1.55, 'pink'), (1.5, 'yellow')):
        m.ball(0.12, 'woodDark', (x, 1.1, 0.94), (1, 0.95, 1)); m.cyl(0.07, 0.075, 0.025, 'white', (x, 1.212, 0.94), seg=14)
        m.tube([(x + 0.02, 1.2, 0.94), (x + 0.08, 1.4, 0.96)], 0.012, col, sides=6)
        flower(m, (x - 0.04, 1.23, 0.97), (-0.3, 1, 0.3), 0.055, col, 'white', 5)
    return m.ground()


# ----------------------------------------------------------------- playground
def circle(r, y, n, a0=0.0, a1=2 * PI):
    return [(math.sin(a) * r, y, math.cos(a) * r) for a in np.linspace(a0, a1, n)]


@model
def swing_frame():
    m = M()
    for s in (-1, 1):
        x = s * 1.92
        for sz in (-1, 1):
            m.tube([(x + s * 0.06, 0.0, sz * 0.82), (x, 2.33, sz * 0.05)], 0.075, 'blue', sides=12)
            m.cyl(0.13, 0.15, 0.08, 'greyDark', (x + s * 0.06, 0.04, sz * 0.82), seg=12)
        m.tube([(x + s * 0.028, 1.02, -0.47), (x + s * 0.028, 1.02, 0.47)], 0.045, 'yellow', sides=10)
        m.cyl(0.14, 0.14, 0.24, 'red', (x, 2.33, 0), (0, 0, PI / 2), seg=16, bevel=0.035)
        m.ball(0.085, 'yellow', (x + s * 0.14, 2.33, 0), (0.6, 1, 1))
    m.tube([(-1.95, 2.33, 0), (1.95, 2.33, 0)], 0.085, 'red', sides=14)
    for x in (-1.09, -0.61, 0.61, 1.09):
        m.torus(0.093, 0.024, 'metalDark', (x, 2.33, 0), (0, 0, PI / 2), seg=18, sides=8)
        m.ball(0.03, 'metalDark', (x, 2.23, 0), seg=8)
    st = [((0.17 if i % 2 == 0 else 0.078) * math.cos(i / 10 * 2 * PI + PI / 2), (0.17 if i % 2 == 0 else 0.078) * math.sin(i / 10 * 2 * PI + PI / 2)) for i in range(10)]
    m.prism(st, 0.07, 'yellow', (0, 2.53, 0), bevel=0.018)
    m.tube([(0, 2.33, 0), (0, 2.45, 0)], 0.03, 'yellow', sides=8)
    m.meta = dict(bar=2.33, seats=[[-0.85, 0.55, 0.0], [0.85, 0.55, 0.0]])
    return flat_base(m)


@model
def swing_seat():
    m = M()
    m.box(0.56, 0.065, 0.24, 'red', (0, -0.033, 0), bevel=0.028)
    for z in (-0.105, 0.105): m.tube([(-0.25, 0.0, z), (0.25, 0.0, z)], 0.022, 'redDark', sides=7)
    for x in (-0.12, 0, 0.12): m.box(0.035, 0.012, 0.16, 'redDark', (x, 0.003, 0), bevel=0.004)
    for s in (-1, 1):
        x = s * 0.24
        for z in (-0.085, 0.085):
            m.tube([(x, -0.02, z), (x, 0.36, 0.0)], 0.015, 'sandDark', sides=6)
            m.ball(0.026, 'metalDark', (x, 0.005, z), seg=8)
        m.ball(0.033, 'sandDark', (x, 0.36, 0))
        m.tube([(x, 0.36, 0), (x, 1.73, 0)], 0.02, 'sandDark', sides=8)
        for y in (0.42, 1.66): m.torus(0.022, 0.01, 'red', (x, y, 0), seg=10, sides=5)
        m.torus(0.035, 0.012, 'metalDark', (x, 1.755, 0), (PI / 2, 0, 0), seg=14, sides=6)
    return m


@model
def seesaw_base():
    m = M()
    for z in (-0.215, 0.215):
        m.prism([(-0.4, 0), (0.4, 0), (0.34, 0.09), (0.1, 0.54), (0.0, 0.6), (-0.1, 0.54), (-0.34, 0.09)], 0.085, 'blue', (0, 0, z), bevel=0.025)
        m.prism([(-0.17, 0.12), (0.17, 0.12), (0.0, 0.38)], 0.03, 'yellow', (0, 0, z * 1.23), bevel=0.008)
        m.ball(0.06, 'yellow', (0, 0.48, z * 1.22), (1, 1, 0.6))
    m.tube([(0, 0.48, -0.25), (0, 0.48, 0.25)], 0.038, 'metalDark', sides=10)
    m.box(0.95, 0.06, 0.62, 'greyDark', (0, 0.03, 0), bevel=0.022)
    m.meta = dict(pivot=[0, 0.5, 0])
    return m


@model
def seesaw_plank():
    m = M()
    m.box(3.6, 0.09, 0.3, 'wood', (0, 0.045, 0), bevel=0.028)
    m.box(3.3, 0.012, 0.025, 'woodDark', (0, 0.092, 0), bevel=0)
    m.box(0.36, 0.07, 0.34, 'metalDark', (0, 0.03, 0), bevel=0.02)
    for s, col, dk in ((-1, 'red', 'redDark'), (1, 'green', 'greenDark')):
        x = s * 1.55
        m.box(0.44, 0.07, 0.38, col, (x, 0.12, 0), bevel=0.03)
        m.box(0.08, 0.14, 0.34, dk, (x + s * 0.23, 0.18, 0), bevel=0.035)
        hx = s * 1.18
        m.tube([(hx, 0.07, -0.11), (hx, 0.4, -0.1), (hx, 0.45, 0.0), (hx, 0.4, 0.1), (hx, 0.07, 0.11)], 0.028, 'yellow', sides=8)
        m.tube([(hx, 0.4, -0.2), (hx, 0.4, 0.2)], 0.028, 'yellow', sides=8)
        for z in (-0.19, 0.19): m.tube([(hx, 0.4, z), (hx, 0.4, z + (0.05 if z > 0 else -0.05))], 0.042, col, sides=10)
        m.ball(0.13, 'dark', (s * 1.68, -0.035, 0), (1, 0.7, 1.15))
        for k in (-0.1, 0.1): m.ball(0.018, 'metal', (x + k, 0.16, 0.13), (1, 0.4, 1), seg=8)
    m.p = [q - V(0, 0.045, 0) for q in m.p]
    return m


@model
def slide():
    m = M()
    # platform
    m.box(0.74, 0.1, 0.86, 'yellow', (0, 1.35, 0), bevel=0.03)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.tube([(sx * 0.33, 0, sz * 0.45), (sx * 0.33, 2.18, sz * 0.45)], 0.055, 'blue', sides=10)
            m.cyl(0.09, 0.1, 0.06, 'greyDark', (sx * 0.33, 0.03, sz * 0.45), seg=10)
            m.ball(0.075, 'red', (sx * 0.33, 2.2, sz * 0.45))
    for sz in (-1, 1):  # guard panels with a round window
        def arc(r, n=20): return [(r * math.cos(i / n * 2 * PI), r * math.sin(i / n * 2 * PI)) for i in range(n)]
        m.prism([(-0.31, -0.22), (0.31, -0.22), (0.31, 0.2), (0.16, 0.3), (-0.16, 0.3), (-0.31, 0.2)], 0.055, 'red', (0, 1.66, sz * 0.45), holes=[arc(0.13)[::-1]], bevel=0.016)
        m.torus(0.135, 0.028, 'white', (0, 1.66, sz * 0.45), (PI / 2, 0, 0), seg=22, sides=7)
    for sx in (-1, 1): m.tube([(sx * 0.33, 2.02, -0.45), (sx * 0.33, 2.14, 0), (sx * 0.33, 2.02, 0.45)], 0.035, 'yellow', sides=8)
    # ladder of steps from -x
    n = 7
    for i in range(n):
        t = (i + 1) / (n + 0.35); x = lerp(-1.42, -0.37, t); y = lerp(0.0, 1.38, t)
        m.box(0.2, 0.065, 0.72, 'orange', (x, y, 0), bevel=0.022)
        m.box(0.035, 0.022, 0.68, 'yellow', (x - 0.085, y + 0.033, 0), bevel=0.008)
    for sz in (-1, 1):
        band(m, [(-1.47, 0.045, sz * 0.4), (-0.37, 1.34, sz * 0.4)], 0.06, 0.13, 'blue')
        m.tube([(-1.37, 0.12, sz * 0.45), (-1.4, 0.8, sz * 0.45), (-0.8, 1.55, sz * 0.45), (-0.33, 1.98, sz * 0.45)], 0.035, 'yellow', sides=8, steps=5)
        m.tube([(-0.88, 0.62, sz * 0.43), (-0.92, 1.42, sz * 0.45)], 0.025, 'yellow', sides=7)
    # chute
    path = [(0.32, 1.4), (0.62, 1.37), (1.0, 1.2), (1.6, 0.86), (2.2, 0.55), (2.7, 0.38), (3.05, 0.33), (3.4, 0.34)]
    band(m, [(x, y - 0.025, 0) for x, y in path], 0.72, 0.06, 'teal')
    for sz in (-1, 1):
        band(m, [(x, y + 0.075, sz * 0.385) for x, y in path], 0.07, 0.25, 'red')
        m.tube([(x, y + 0.205, sz * 0.385) for x, y in path], 0.048, 'yellow', sides=7, steps=2)
    for x, y in ((1.45, 0.92), (2.85, 0.3)):
        for sz in (-1, 1): m.tube([(x, 0, sz * 0.34), (x, y - 0.03, sz * 0.3)], 0.045, 'blue', sides=9)
        m.tube([(x, y * 0.5, -0.32), (x, y * 0.5, 0.32)], 0.028, 'blue', sides=7)
    # flag
    m.tube([(0.33, 2.2, -0.45), (0.33, 2.65, -0.45)], 0.018, 'metal', sides=7)
    m.prism([(0, 0), (0.34, -0.09), (0, -0.2)], 0.02, 'pink', (0.34, 2.64, -0.45), bevel=0.005)
    m.meta = dict(platform=[0, 1.4, 0], steps=[-1.45, 0, 0], chute=[[x, y, 0] for x, y in path])
    return flat_base(m)


@model
def trampoline():
    m = M()
    m.lathe([(0, 0.565), (1.1, 0.565), (1.12, 0.595), (1.09, 0.6), (0, 0.6)], 'dark', seg=40, smooth=30)
    m.torus(1.08, 0.008, 'greyDark', (0, 0.601, 0), seg=44, sides=4)
    st = [((0.34 if i % 2 == 0 else 0.15) * math.cos(i / 10 * 2 * PI), (0.34 if i % 2 == 0 else 0.15) * math.sin(i / 10 * 2 * PI)) for i in range(10)]
    m.prism(st, 0.008, 'yellow', (0, 0.6025, 0), (-PI / 2, 0, PI / 2))
    for i in range(36):
        a = (i + 0.5) / 36 * 2 * PI; d = V(math.sin(a), 0, math.cos(a))
        m.tube([d * 1.09 + V(0, 0.585, 0), d * 1.24 + V(0, 0.585, 0)], 0.013, 'metal', sides=5)
    m.torus(1.26, 0.03, 'metalDark', (0, 0.55, 0), seg=44, sides=7)
    for k in range(10):  # padded rim in two colours
        m.tube(circle(1.29, 0.625, 8, k / 10 * 2 * PI, (k + 1) / 10 * 2 * PI), 0.115, 'blue' if k % 2 == 0 else 'sky', sides=10, flat=0.55, curve=False, caps=False)
    for k in range(5):
        a = k / 5 * 2 * PI + 0.3
        p = lambda b, r, y: (math.sin(a + b) * r, y, math.cos(a + b) * r)
        m.tube([p(-0.22, 1.24, 0.55), p(-0.23, 1.25, 0.1), p(-0.17, 1.26, 0.045), p(0.17, 1.26, 0.045), p(0.23, 1.25, 0.1), p(0.22, 1.24, 0.55)], 0.04, 'metalDark', sides=8, curve=False)
    m.meta = dict(surface=0.6, radius=1.1)
    return m


@model
def roundabout_base():
    m = M()
    m.lathe([(0, 0), (0.78, 0), (0.8, 0.04), (0.74, 0.08), (0.34, 0.1), (0.24, 0.19), (0.13, 0.2), (0.13, 0.21), (0, 0.21)], ['greyDark', 'greyDark', 'grey', 'grey', 'metalDark', 'metalDark', 'metal', 'metal'], seg=28)
    for i in range(8):
        a = i / 8 * 2 * PI; m.ball(0.035, 'metal', (math.sin(a) * 0.55, 0.092, math.cos(a) * 0.55), (1, 0.6, 1), seg=8)
    return m


@model
def roundabout_top():
    m = M(); cols = ('red', 'yellow', 'blue', 'green', 'orange', 'teal')
    for k in range(6):
        a0, a1 = k / 6 * 2 * PI, (k + 1) / 6 * 2 * PI
        outline = [(0, 0)] + [(math.sin(a) * 1.26, -math.cos(a) * 1.26) for a in np.linspace(a0, a1, 8)]
        m.prism(outline, 0.085, cols[k], (0, 0.257, 0), (-PI / 2, 0, 0), bevel=0.008)
        for r in (0.55, 0.85, 1.08):  # grip studs
            a = (a0 + a1) / 2; m.ball(0.028, 'white', (math.sin(a) * r, 0.301, math.cos(a) * r), (1, 0.4, 1), seg=8)
    m.torus(1.27, 0.045, 'metal', (0, 0.26, 0), seg=48, sides=8)
    m.cyl(0.4, 0.45, 0.05, 'metalDark', (0, 0.212, 0), seg=24, bevel=0.01)
    m.cyl(0.09, 0.11, 0.78, 'metal', (0, 0.68, 0), seg=14)
    m.cyl(0.2, 0.23, 0.07, 'metalDark', (0, 0.325, 0), seg=18)
    m.torus(0.3, 0.032, 'red', (0, 1.02, 0), seg=28, sides=8)
    for i in range(3):
        a = i / 3 * 2 * PI; m.tube([(0, 1.02, 0), (math.sin(a) * 0.3, 1.02, math.cos(a) * 0.3)], 0.022, 'red', sides=6)
    m.ball(0.12, 'yellow', (0, 1.11, 0), (1, 0.85, 1))
    for k in range(6):  # a hoop handle on each slice boundary
        a = k / 6 * 2 * PI; d = V(math.sin(a), 0, math.cos(a))
        m.tube([d * 1.18 + V(0, 0.29, 0), d * 1.2 + V(0, 0.82, 0), d * 1.08 + V(0, 0.95, 0), d * 0.7 + V(0, 0.93, 0), d * 0.56 + V(0, 0.82, 0), d * 0.54 + V(0, 0.29, 0)], 0.028, cols[(k + 3) % 6], sides=7, steps=3)
    m.meta = dict(floor=0.3, radius=1.27)
    return m


@model
def springhorse():
    m = M()
    m.cyl(0.36, 0.4, 0.07, 'greyDark', (0, 0.035, 0), seg=22)
    turns = 4.5; pts = [(math.sin(i / 12 * 2 * PI) * 0.13, 0.08 + 0.34 * i / (12 * turns), math.cos(i / 12 * 2 * PI) * 0.13) for i in range(int(12 * turns) + 1)]
    m.tube(pts, 0.026, 'metal', sides=6, curve=False)
    m.cyl(0.17, 0.17, 0.05, 'metalDark', (0, 0.44, 0), seg=16)
    BODY = 'orange'
    sculpt(m, [('ball', 0.17, (0, 0.62, 0.14), (0.92, 0.95, 1)), ('ball', 0.175, (0, 0.63, -0.18), (0.95, 0.95, 1.05)), ('tube', [(0, 0.61, 0.12), (0, 0.61, -0.15)], 0.15),
               ('tube', [(0, 0.66, 0.2), (0, 0.84, 0.32), (0, 0.98, 0.35)], [0.12, 0.085, 0.08])], BODY, 0.018, 900)
    sculpt(m, [('ball', 0.12, (0, 1.03, 0.37), (0.98, 1, 1)), ('tube', [(0, 1.02, 0.4), (0, 0.93, 0.53)], [0.09, 0.072])], BODY, 0.012, 600)
    sculpt(m, [('ball', 0.078, (0, 0.925, 0.545), (1.1, 0.9, 1))], 'cream', 0.01, 300)
    for s in (-1, 1):
        eye(m, (s * 0.085, 1.065, 0.455), 0.024, (s * 0.55, 0.1, 1))
        blade(m, [(s * 0.06, 1.11, 0.33), (s * 0.085, 1.18, 0.32), (s * 0.095, 1.235, 0.32)], [0.035, 0.028, 0.002], [0.018, 0.012, 0.002], BODY, drop=-0.2, up=(0, 0, 1), smooth=55)
        m.ball(0.015, 'woodDark', (s * 0.035, 0.945, 0.618), seg=8)
        for z, a in ((0.19, 0.22), (-0.22, -0.22)):  # little dangling legs with hooves
            m.tube([(s * 0.1, 0.58, z), (s * 0.15, 0.45, z + a * 0.3), (s * 0.155, 0.36, z + a * 0.45)], [0.066, 0.045, 0.04], BODY, sides=8, steps=3)
            m.tube([(s * 0.155, 0.375, z + a * 0.44), (s * 0.158, 0.325, z + a * 0.5)], 0.05, 'woodDark', sides=10)
    m.tube([(-0.038, 0.895, 0.6), (0, 0.878, 0.615), (0.038, 0.895, 0.6)], 0.007, 'woodDark', sides=4)
    for i, (y, z) in enumerate(((1.15, 0.37), (1.14, 0.29), (1.06, 0.245), (0.97, 0.235), (0.885, 0.215), (0.82, 0.17))):
        m.ball(0.062 - i * 0.003, 'redDark' if i % 2 else 'red', (0, y, z), (0.65, 1, 1.05), seg=8)
    m.tube([(0, 0.69, -0.33), (0, 0.76, -0.45), (0, 0.66, -0.54), (0, 0.53, -0.52)], [0.045, 0.075, 0.062, 0.014], 'red', sides=10)
    # saddle and handle bars
    m.loft([(0.755, 0.12, 0.13, 0, -0.07), (0.79, 0.135, 0.145, 0, -0.07), (0.815, 0.09, 0.1, 0, -0.07)], 'teal', seg=18, power=2.6)
    m.torus(0.163, 0.022, 'yellow', (0, 0.635, -0.07), (PI / 2, 0, 0), seg=24, sides=6)
    m.tube([(-0.2, 0.93, 0.29), (0.2, 0.93, 0.29)], 0.022, 'metalDark', sides=8)
    for s in (-1, 1): m.tube([(s * 0.14, 0.93, 0.29), (s * 0.23, 0.93, 0.29)], 0.036, 'teal', sides=10)
    m.tube([(-0.24, 0.45, 0.05), (0.24, 0.45, 0.05)], 0.022, 'metalDark', sides=7)
    m.tube([(0, 0.45, 0.02), (0, 0.55, 0.0)], 0.04, 'metalDark', sides=8)
    for s in (-1, 1): m.tube([(s * 0.18, 0.45, 0.05), (s * 0.27, 0.45, 0.05)], 0.035, 'teal', sides=10)
    return m


@model
def goal():
    m = M(); F, B, H, D = -0.55, 0.55, 2.0, 2.5
    for s in (-1, 1):
        z = s * D
        m.tube([(F, 0, z), (F, H, z)], 0.065, 'white', sides=12)
        m.tube([(F, H, z), (F + 0.45, H, z), (B, 1.45, z), (B, 0.06, z)], 0.035, 'white', sides=8, curve=False)
        m.tube([(F, 0.045, z), (B, 0.045, z)], 0.038, 'white', sides=8)
        for y0 in (0.25, 0.85): m.cyl(0.072, 0.072, 0.28, 'red', (F, y0 + 0.14, z), seg=12, bevel=0.004)
    m.tube([(F, H, -D - 0.02), (F, H, D + 0.02)], 0.065, 'white', sides=12)
    m.tube([(B, 0.045, -D), (B, 0.045, D)], 0.038, 'white', sides=8)
    m.tube([(B, 1.45, -D), (B, 1.45, D)], 0.022, 'white', sides=6)
    N = 0.011
    def cord(pts): m.tube(pts, N, 'cream', sides=3, curve=False, caps=False)
    for i in range(1, 22):
        z = -D + i * 2 * D / 22
        cord([(F, H, z), (F + 0.45, H, z), (B, 1.45, z), (B, 0.05, z)])
    for y in (0.25, 0.49, 0.73, 0.97, 1.21): cord([(B, y, -D), (B, y, D)])
    for x, y in ((F + 0.22, H), (F + 0.45, H), (F + 0.78, 1.725)): cord([(x, y, -D), (x, y, D)])
    for s in (-1, 1):
        z = s * D
        for y in (0.25, 0.49, 0.73, 0.97, 1.21, 1.45): cord([(F, y, z), (B, y, z)])
        cord([(F, 1.72, z), (F + 0.8, 1.72, z)])
        for x in (-0.3, -0.05, 0.2): cord([(x, 0.05, z), (x, H if x < -0.1 else float(np.interp(x, [-0.1, 0.55], [2.0, 1.45])), z)])
    m.meta = dict(width=5.0, height=2.0, mouth=-0.55)
    return flat_base(m)


@model
def hoop():
    m = M()
    m.cyl(0.28, 0.34, 0.16, 'greyDark', (0, 0.08, 0), seg=20)
    m.cyl(0.11, 0.11, 0.85, 'blue', (0, 0.6, 0), seg=16, bevel=0.035)
    m.tube([(0, 0.1, 0), (0, 2.25, 0)], 0.065, 'metalDark', sides=12)
    m.ball(0.08, 'red', (0, 2.3, 0))
    for y in (1.98, 2.3): m.tube([(0, y, 0), (0, y + 0.03, 0.34)], 0.032, 'metalDark', sides=8)
    bw = [(-0.55, 0), (0.55, 0), (0.55, 0.56), (0.4, 0.66), (-0.4, 0.66), (-0.55, 0.56)]
    m.prism(bw, 0.06, 'white', (0, 1.93, 0.37), bevel=0.016)
    m.tube([(x, y + 1.93, 0.37) for x, y in bw] , 0.032, 'red', sides=8, closed=True, curve=False)
    for a, b in (((-0.22, 2.1), (0.22, 2.1)), ((-0.22, 2.4), (0.22, 2.4)), ((-0.22, 2.1), (-0.22, 2.4)), ((0.22, 2.1), (0.22, 2.4))):
        m.tube([(a[0], a[1], 0.405), (b[0], b[1], 0.405)], 0.018, 'orange', sides=6)
    m.box(0.13, 0.08, 0.06, 'redDark', (0, 2.05, 0.42), bevel=0.015)
    m.torus(0.35, 0.024, 'orange', (0, 2.05, 0.75), seg=34, sides=8)
    n = 10
    for i in range(n):
        for d in (-1, 1):
            a = i / n * 2 * PI
            pts = []
            for k, (r, y) in enumerate(((0.345, 2.035), (0.27, 1.91), (0.23, 1.78), (0.22, 1.66))):
                aa = a + d * k * PI / n
                pts.append((math.sin(aa) * r, y, 0.75 + math.cos(aa) * r))
            m.tube(pts, 0.0085, 'white', sides=3, curve=False, caps=False)
    m.torus(0.22, 0.01, 'red', (0, 1.66, 0.75), seg=24, sides=5)
    m.meta = dict(ring=[0, 2.05, 0.75], radius=0.35)
    return m


@model
def canstand():
    m = M()
    for i, z in enumerate((-0.235, 0.0, 0.235)):
        m.box(2.4, 0.07, 0.225, ('wood', 'woodPale', 'wood')[i], (0, 0.765, z), bevel=0.02)
    for x in (-1.08, 1.08):
        for z in (-0.27, 0.27): m.box(0.11, 0.74, 0.11, 'woodDark', (x, 0.37, z), bevel=0.025)
        m.box(0.07, 0.09, 0.5, 'woodDark', (x, 0.18, 0), bevel=0.018)
        m.tube([(x, 0.24, 0.28), (x * 0.66, 0.68, 0.28)], 0.032, 'woodDark', sides=7)
    m.box(2.2, 0.09, 0.07, 'woodDark', (0, 0.18, -0.27), bevel=0.018)
    for z in (-0.33, 0.33): m.box(2.34, 0.09, 0.045, 'red', (0, 0.685, z), bevel=0.014)
    n = 10
    for i in range(n):  # scalloped valance and a row of targets
        x = -1.17 + (i + 0.5) * 2.34 / n; w = 2.34 / n / 2 - 0.006
        pts = [(-w, 0.0), (-w, -0.08)] + [(w * math.cos(a), -0.08 - w * 0.75 * math.sin(a)) for a in np.linspace(PI * 0.85, PI * 0.15, 5)] + [(w, -0.08), (w, 0.0)]
        m.prism(pts, 0.035, 'white' if i % 2 else 'red', (x, 0.66, 0.34), bevel=0.01)
        m.ball(0.026, 'gold', (x, 0.625, 0.362), (1, 1, 0.6), seg=8)
    for x, col in ((-0.5, 'blue'), (0.0, 'yellow'), (0.5, 'green')):
        for rr, c, dz in ((0.13, col, 0), (0.085, 'white', 0.012), (0.04, 'red', 0.024)):
            m.cyl(rr, rr, 0.03, c, (x, 0.36, 0.28 + dz), (PI / 2, 0, 0), seg=18, bevel=0.006)
    m.box(1.6, 0.06, 0.05, 'woodDark', (0, 0.36, 0.25), bevel=0.012)
    for x in (-1.08, 1.08): m.tube([(x * 0.74, 0.36, 0.25), (x, 0.36, 0.25)], 0.025, 'woodDark', sides=6)
    m.meta = dict(top=0.8, width=2.4, depth=0.7)
    return m


@model
def sandbox():
    rnd = random.Random(181); m = M()
    for s in (-1, 1):
        m.box(2.1, 0.26, 0.16, 'wood', (0, 0.13, s * 1.02), bevel=0.04)
        m.box(0.16, 0.26, 1.9, 'wood', (s * 1.02, 0.13, 0), bevel=0.04)
        m.box(2.0, 0.012, 0.012, 'woodDark', (0, 0.13, s * 1.102), bevel=0); m.box(0.012, 0.012, 2.0, 'woodDark', (s * 1.102, 0.13, 0), bevel=0)
    for sx in (-1, 1):
        for sz in (-1, 1):  # corner seats
            m.prism([(0, 0), (-0.52, 0), (0, -0.52)], 0.07, ('red', 'blue', 'green', 'yellow')[(sx + 1) // 2 * 2 + (sz + 1) // 2], (sx * 1.11, 0.29, sz * 1.11),
                    (-PI / 2, 0, {(1, 1): -PI / 2, (-1, 1): PI, (-1, -1): PI / 2, (1, -1): 0.0}[(sx, sz)]), bevel=0.02)
            m.cyl(0.05, 0.05, 0.05, 'metal', (sx * 1.0, 0.33, sz * 1.0), seg=10)
    n = 24; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=n, y_segments=n, size=0.96)
    bumps = [(-0.45, -0.35, 0.22, 0.24), (0.35, 0.4, -0.07, 0.2), (0.5, -0.45, 0.07, 0.25), (-0.4, 0.45, 0.05, 0.3), (0.1, -0.05, 0.03, 0.18)]
    def height(x, z):
        return 0.15 + sum(h * math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r) * 1.6) for a, b, h, r in bumps) + 0.008 * math.sin(x * 11) * math.sin(z * 9)
    vv = [(q.co.x, height(q.co.x, -q.co.y), -q.co.y) for q in bm.verts]; bm.verts.index_update()
    ff = [tuple(q.index for q in g.verts) for g in bm.faces]; bm.free()
    a, b, c = (V(*vv[i]) for i in ff[0][:3])
    if np.cross(b - a, c - a)[1] < 0: ff = [q[::-1] for q in ff]
    m.raw(vv, ff, 'sand', 70)
    # a sand cake, a star mould, a little rake
    x, z = 0.35, -0.02
    m.lathe([(0.14, 0), (0.115, 0.12), (0.09, 0.14), (0, 0.14)], 'sandDark', (x, height(x, z) - 0.01, z), seg=14)
    for i in range(8):
        a = i / 8 * 2 * PI; m.ball(0.03, 'sandDark', (x + math.sin(a) * 0.118, height(x, z) + 0.05, z + math.cos(a) * 0.118), (0.7, 2.2, 0.7), seg=8)
    bead(m, (x, height(x, z) + 0.165, z), 0.04, 0.05, 'white', seg=8)
    st = [((0.17 if i % 2 == 0 else 0.08) * math.cos(i / 10 * 2 * PI), (0.17 if i % 2 == 0 else 0.08) * math.sin(i / 10 * 2 * PI)) for i in range(10)]
    m.prism(st, 0.07, 'pink', (-0.05, height(-0.05, 0.5) + 0.025, 0.5), (-PI / 2 + 0.12, 0, 0.4), bevel=0.018)
    p0 = V(-0.7, height(-0.7, 0.15) + 0.03, 0.15); p1 = V(-0.15, height(-0.2, -0.35) + 0.04, -0.3)
    m.tube([p0, p1], 0.03, 'teal', sides=8)
    d = unit(p1 - p0); side = unit(np.cross(d, V(0, 1, 0)))
    m.tube([p1 - side * 0.13, p1 + side * 0.13], 0.035, 'teal', sides=8)
    for k in (-0.11, -0.037, 0.037, 0.11): m.tube([p1 + side * k, p1 + side * k + d * 0.09 + V(0, -0.035, 0)], [0.022, 0.012], 'teal', sides=6)
    for i in range(12):
        x, z = rnd.uniform(-.8, .8), rnd.uniform(-.8, .8)
        m.ball(rnd.uniform(0.012, 0.028), rnd.choice(('sandDark', 'stone', 'white')), (x, height(x, z), z), (1, 0.6, 1), seg=6)
    return m


# ----------------------------------------------------------------- build
def cache_write(name, m):
    os.makedirs(CACHE, exist_ok=True)
    np.savez(os.path.join(CACHE, name + '.npz'), p=np.concatenate(m.p), n=np.concatenate(m.n), c=np.concatenate(m.c), meta=json.dumps(getattr(m, 'meta', None)))


def cache_read(name):
    path = os.path.join(CACHE, name + '.npz')
    if not os.path.exists(path): return None
    d = np.load(path); m = M(); m.p, m.n, m.c = [d['p']], [d['n']], [d['c']]
    meta = json.loads(str(d['meta']))
    if meta is not None: m.meta = meta
    return m


def assemble():
    out = {}
    for a in ('dog', 'cat', 'deer', 'donkey'):
        body = cache_read(a + '_body')
        if not body: continue
        m = M(); m.put(body); meta = body.meta
        for part, key in (('head', 'head'), ('tail', 'tail')):
            q = cache_read(a + '_' + part)
            if q: m.put(q, meta[key])
        leg = cache_read(a + '_leg')
        if leg:
            for at in meta['legs']: m.put(leg, at)
        out[a] = m
    for b, w in (('pigeon', 'wing_pigeon'), ('gull', 'wing_gull'), ('duck_white', 'wing_duck'), ('duck_brown', 'wing_duck')):
        body, wing = cache_read(b), cache_read(w)
        if not body or not wing: continue
        sx, sy, sz = body.meta['shoulder']
        for tag, ang in (('_fly', 0.25), ('_fold', None)):
            m = M(); m.put(body)
            for side in (1, -1):
                t = M()
                if ang is None: t.put(wing, r=(0.0, PI / 2, -0.12))
                else: t.put(wing, r=(0, 0, ang))
                m.put(t, (side * sx, sy, sz), s=(side, 1, 1))
            out[b + tag] = m
    if out: save('scratch_nature', out)


def main():
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    do_assemble = '--assemble' in args; args = [a for a in args if a != '--assemble']
    pick = [n for n in MODELS if not args or any(fnmatch.fnmatch(n, a) for a in args)]
    if do_assemble and not args: pick = list(MODELS)
    built = {}
    for n in pick:
        m = MODELS[n](); built[n] = m; cache_write(n, m)
        lo, hi = m.bounds(); print(f'  {n:16s} {m.tris:6d} t   {" x ".join(f"{v:.2f}" for v in hi - lo)}   y {lo[1]:.3f}')
    full = {n: (built.get(n) or cache_read(n) or MODELS[n]()) for n in MODELS}  # always save all of them
    save('nature', full)
    if do_assemble: assemble()


main()
