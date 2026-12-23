"""
Modelling toolkit for the game. Runs inside Blender:  Blender -b --factory-startup -P art/props.py
Everything is written in GAME space: metres, +x right, +y up, +z towards the camera. Things face +z.
A model is a pile of coloured parts (class M). Colours are 0xRRGGBB. There are no textures.
"""
import bpy, bmesh, json, math, os, struct, sys
import gzip
import numpy as np
from mathutils import Matrix, Vector, Euler

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'assets')
PI = math.pi

# One shared palette: sun-bleached walls, terracotta, sea greens, bougainvillea. Clean colours, never pure black or white.
C = dict(
    white=0xf7f1e4, cream=0xefe2c6, sand=0xecd9ac, sandDark=0xdcc28c, stone=0xd6cab4, stoneDark=0xb7a88f, grey=0x9a9894, greyDark=0x6d6c70,
    dark=0x45424c, black=0x2f2d36, terra=0xd17a52, terraDark=0xb4603f, brick=0xc46a50, wood=0xb58455, woodDark=0x85593a, woodPale=0xd9b283,
    blue=0x3f7fb8, blueDark=0x2f5d8c, blueLight=0x9cc8dc, navy=0x34406b, sea=0x4fb0b4, seaLight=0xa4dcd2, teal=0x3cb3a6, sky=0xc4e4ea,
    green=0x86ab58, greenDark=0x5d8a4c, greenDeep=0x44704a, grass=0xa9bf69, lime=0xbfd05c, olive=0x93a25f,
    pink=0xdd5a93, pinkLight=0xf2aac2, magenta=0xc93d83, red=0xd64a40, redDark=0xa93a36, orange=0xf08f35, yellow=0xf4c645, lemon=0xf7e067, purple=0x8562a5, lilac=0xb79fd0,
    metal=0xc3c9cd, metalDark=0x848d95, gold=0xe3b23c, glass=0xa9d3dc, glassDark=0x5e8b9b,
    skin=0xefbb95, skinTan=0xd29a70, skinPale=0xf6d0b1, skinDark=0xa06c4a)


class CM:
    """Names for colours that several scripts need."""


def rgb(c):
    if isinstance(c, str): c = C[c]
    if isinstance(c, (tuple, list, np.ndarray)): return np.array(c[:3], float)
    return np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255], float) / 255


def mix(a, b, t): return tuple(rgb(a) * (1 - t) + rgb(b) * t)
def dark(c, k=0.85): return tuple(np.clip(rgb(c) * k, 0, 1))
def light(c, k=0.25): return mix(c, 0xffffff, k)


def rot(rx=0, ry=0, rz=0):
    """Same order as three.js Euler XYZ."""
    return np.array((Matrix.Rotation(rx, 3, 'X') @ Matrix.Rotation(ry, 3, 'Y') @ Matrix.Rotation(rz, 3, 'Z')))


_unit = {}


class M:
    """A model under construction: triangle soup with a normal and a colour per corner, welded on export."""

    def __init__(self):
        self.p, self.n, self.c, self.w = [], [], [], []  # lists of (k*3,3) arrays; w holds (joints, weights) for characters

    # ---- raw input
    def raw(self, verts, faces, color, smooth=40, at=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1)):
        """verts (n,3), faces list of index tuples (counter-clockwise from outside), smooth = angle in degrees kept round (0 = faceted)."""
        v = np.asarray(verts, float) * np.asarray(s if hasattr(s, '__len__') else (s, s, s), float)
        flip = np.prod(np.sign(np.asarray(s if hasattr(s, '__len__') else (s, s, s), float))) < 0
        v = v @ rot(*r).T + np.asarray(at, float)
        tris, src = [], []
        for i, f in enumerate(faces):
            for k in range(1, len(f) - 1):
                tris.append((f[0], f[k + 1], f[k]) if flip else (f[0], f[k], f[k + 1])); src.append(i)
        if not tris: return self
        t = np.asarray(tris)
        a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]
        fn = np.cross(b - a, c - a); ar = np.linalg.norm(fn, axis=1)
        ok = ar > 1e-12
        t, fn, ar, src = t[ok], fn[ok], ar[ok], np.asarray(src)[ok]
        u = fn / ar[:, None]
        corner = t.reshape(-1); cu = np.repeat(u, 3, 0); ca = np.repeat(fn, 3, 0)
        nor = cu.copy()
        if smooth > 0:
            # Weld by position so separately built patches still shade as one surface.
            key = np.unique(np.round(v[corner], 5), axis=0, return_inverse=True)[1].reshape(-1)
            order = np.argsort(key, kind='stable'); ks = key[order]
            starts = np.flatnonzero(np.r_[True, ks[1:] != ks[:-1]]); ends = np.r_[starts[1:], len(ks)]
            cs = math.cos(math.radians(smooth))
            for s0, e0 in zip(starts, ends):
                ix = order[s0:e0]
                near = (cu[ix] @ cu[ix].T) > cs
                nor[ix] = near @ ca[ix]
            l = np.linalg.norm(nor, axis=1); l[l < 1e-12] = 1
            nor /= l[:, None]
        self.p.append(v[corner]); self.n.append(nor)
        if callable(color): col = np.array([rgb(color(q, m)) for q, m in zip(v[corner], nor)])
        elif isinstance(color, list) and len(color) == len(faces): col = np.repeat(np.array([rgb(k) for k in color])[src], 3, 0)
        else: col = np.repeat(rgb(color)[None], len(corner), 0)
        self.c.append(col)
        return self

    def bm(self, bm, color, smooth=40, at=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1)):
        bm.verts.index_update()
        v = [tuple(q.co) for q in bm.verts]; f = [tuple(q.index for q in g.verts) for g in bm.faces]
        bm.free()
        return self.raw(v, f, color, smooth, at, r, s)

    def obj(self, ob, color, smooth=40, at=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1), zup=False):
        """Add an evaluated Blender object (then delete it). zup=True converts from Blender's own axes."""
        dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg); me = ev.to_mesh()
        v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
        if zup: v = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
        f = [tuple(p.vertices) for p in me.polygons]
        ev.to_mesh_clear(); d = ob.data; bpy.data.objects.remove(ob)
        if d and d.users == 0 and isinstance(d, bpy.types.Mesh): bpy.data.meshes.remove(d)
        return self.raw(v, f, color, smooth, at, r, s)

    # ---- primitives. `at` is the centre, `r` is rotation (rx, ry, rz) in radians.
    def box(self, w, h, d, c, at=(0, 0, 0), r=(0, 0, 0), bevel=None, seg=2, smooth=40):
        """Rounded box. bevel defaults to a soft edge in proportion to the size; pass 0 for a sharp one."""
        b = min(w, h, d) * 0.18 if bevel is None else bevel
        b = min(b, min(w, h, d) * 0.49, 0.06 if bevel is None else 9)
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for q in bm.verts: q.co = Vector((q.co.x * w, q.co.y * h, q.co.z * d))
        if b > 0.0004: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        return self.bm(bm, c, smooth, at, r)

    def lathe(self, prof, c, at=(0, 0, 0), r=(0, 0, 0), seg=18, smooth=40, s=(1, 1, 1), arc=2 * PI):
        """Spin a profile [(radius, y), ...] listed from bottom to top. c may be one colour, or a list with one per profile segment."""
        full = abs(arc - 2 * PI) < 1e-6; n = seg if full else seg + 1
        v, f, cols = [], [], []
        for (rad, y) in prof:
            for i in range(n):
                a = i / seg * arc; v.append((math.sin(a) * max(rad, 0), y, math.cos(a) * max(rad, 0)))
        for j in range(len(prof) - 1):
            for i in range(seg):
                k = (i + 1) % n; a, b, d, e = j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i
                q = [a, b, d, e]
                if prof[j][0] <= 1e-6: q = [a, d, e]
                elif prof[j + 1][0] <= 1e-6: q = [a, b, d]
                f.append(tuple(q)); cols.append(c[min(j, len(c) - 1)] if isinstance(c, list) else c)
        return self.raw(v, f, cols if isinstance(c, list) else c, smooth, at, r, s)

    def cyl(self, rt, rb, h, c, at=(0, 0, 0), r=(0, 0, 0), seg=18, bevel=None, cap=True, smooth=40):
        """Cylinder or cone with softened rims, axis along y."""
        b = min(rt if rt > 0.001 else rb, rb if rb > 0.001 else rt, h / 2) * 0.16 if bevel is None else bevel
        b = min(b, 0.03 if bevel is None else 9); p = []
        if cap and rb > 0.001: p += [(0, -h / 2), (max(rb - b, 0.0001), -h / 2)]
        if rb > 0.001 and b > 0: p += [(rb - b * 0.3, -h / 2 + b * 0.3)]
        p += [(rb, -h / 2 + (b if rb > 0.001 else 0)), (rt, h / 2 - (b if rt > 0.001 else 0))]
        if rt > 0.001 and b > 0: p += [(rt - b * 0.3, h / 2 - b * 0.3)]
        if cap and rt > 0.001: p += [(max(rt - b, 0.0001), h / 2), (0, h / 2)]
        return self.lathe(p, c, at, r, seg, smooth)

    def ball(self, rad, c, at=(0, 0, 0), s=(1, 1, 1), r=(0, 0, 0), seg=None):
        n = seg or (24 if rad > 0.6 else 18 if rad > 0.14 else 12 if rad > 0.04 else 8); m = max(5, n * 2 // 3)
        key = ('ball', n, m)
        if key not in _unit: _unit[key] = [(math.sin(PI * j / m), -math.cos(PI * j / m)) for j in range(m + 1)]
        return self.lathe([(a * rad, y * rad) for a, y in _unit[key]], c, at, r, n, 80, s)

    def dome(self, rad, c, at=(0, 0, 0), s=(1, 1, 1), r=(0, 0, 0), seg=18, cut=0.5, closed=True):
        """Top part of a ball; cut=0.5 is a hemisphere."""
        m = max(4, seg // 2); p = [(math.sin(PI * cut * j / m) * rad, math.cos(PI * cut * j / m) * rad) for j in range(m, -1, -1)]
        if closed: p = [(0, p[0][1])] + p
        return self.lathe(p, c, at, r, seg, 60, s)

    def torus(self, R, t, c, at=(0, 0, 0), r=(0, 0, 0), arc=2 * PI, seg=24, sides=8, s=(1, 1, 1)):
        """Ring lying in the xz plane (axis y). For a partial ring, arc starts at +x and turns towards +z."""
        pts = [(math.cos(i / seg * arc) * R, 0, math.sin(i / seg * arc) * R) for i in range(seg + (0 if abs(arc - 2 * PI) < 1e-6 else 1))]
        return self.tube(pts, t, c, at=at, r=r, sides=sides, closed=abs(arc - 2 * PI) < 1e-6, curve=False, s=s)

    def tube(self, pts, rad, c, at=(0, 0, 0), r=(0, 0, 0), sides=8, closed=False, curve=True, steps=5, s=(1, 1, 1), flat=1.0, up=(0, 1, 0), caps=True, smooth=60):
        """Rounded pipe through points. rad may be a number or one per point (tapered). curve=True smooths the path. flat<1 squashes it along `up`."""
        P = [np.asarray(q, float) for q in pts]; R = list(rad) if hasattr(rad, '__len__') else [rad] * len(P)
        if curve and len(P) > 2:
            Q, S = [], []; n = len(P); rng = range(n if closed else n - 1)
            g = (lambda i: P[i % n]) if closed else (lambda i: P[min(max(i, 0), n - 1)] if 0 <= i < n else (2 * P[0] - P[1] if i < 0 else 2 * P[-1] - P[-2]))
            for i in rng:
                a, b, d, e = g(i - 1), g(i), g(i + 1), g(i + 2)
                for k in range(steps):
                    t = k / steps; Q.append(0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
                    S.append(R[i % n] * (1 - t) + R[(i + 1) % n] * t)
            if not closed: Q.append(P[-1]); S.append(R[-1])
            P, R = Q, S
        n = len(P); T = []
        for i in range(n):
            a, b = (P[(i - 1) % n], P[(i + 1) % n]) if closed else (P[max(i - 1, 0)], P[min(i + 1, n - 1)])
            d = b - a; T.append(d / (np.linalg.norm(d) or 1))
        ref = np.asarray(up, float)
        if abs(np.dot(ref, T[0])) > 0.95: ref = np.array([1.0, 0, 0]) if abs(T[0][0]) < 0.9 else np.array([0, 0, 1.0])
        v, f = [], []; N = ref - T[0] * np.dot(ref, T[0]); N /= np.linalg.norm(N)
        for i in range(n):
            N = N - T[i] * np.dot(N, T[i]); l = np.linalg.norm(N); N = N / l if l > 1e-6 else N; B = np.cross(T[i], N)
            for k in range(sides):
                a = k / sides * 2 * PI; v.append(P[i] + (N * math.cos(a) * flat + B * math.sin(a)) * R[i])
        for i in range(n if closed else n - 1):
            j = (i + 1) % n
            for k in range(sides):
                l = (k + 1) % sides; f.append((i * sides + k, i * sides + l, j * sides + l, j * sides + k))
        if caps and not closed:
            for e, sg in ((0, -1), (n - 1, 1)):  # little domes, so ends look soft
                base = e * sides; q = len(v); rr = R[e]
                if rr < 1e-4: continue
                for (kr, ko) in ((0.8, 0.45), (0.42, 0.72)):
                    for k in range(sides): v.append(P[e] + (v[base + k] - P[e]) * kr + T[e] * sg * rr * ko)
                v.append(P[e] + T[e] * sg * rr * 0.82); tip = len(v) - 1; rings = [base, q, q + sides]
                for a, b in ((rings[0], rings[1]), (rings[1], rings[2])):
                    for k in range(sides):
                        l = (k + 1) % sides; quad = (a + k, a + l, b + l, b + k); f.append(quad if sg > 0 else quad[::-1])
                for k in range(sides):
                    l = (k + 1) % sides; t = (rings[2] + k, rings[2] + l, tip); f.append(t if sg > 0 else t[::-1])
        return self.raw(v, f, c, smooth, at, r, s)

    def loft(self, rings, c, at=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1), seg=20, caps=True, smooth=70, curve=True, steps=3, power=2.0):
        """Smooth body through horizontal ellipses: rings = [(y, half_width_x, half_depth_z, offset_x, offset_z), ...] bottom to top. power>2 makes it boxier."""
        R = [tuple(q) + (0,) * (5 - len(q)) for q in rings]
        if curve and len(R) > 2:
            A = [np.asarray(q, float) for q in R]; Q = []; n = len(A)
            g = lambda i: A[i] if 0 <= i < n else (2 * A[0] - A[1] if i < 0 else 2 * A[-1] - A[-2])
            for i in range(n - 1):
                a, b, d, e = g(i - 1), g(i), g(i + 1), g(i + 2)
                for k in range(steps):
                    t = k / steps; q = 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3); q[1:3] = np.maximum(q[1:3], 0.0005); Q.append(q)
            Q.append(A[-1]); R = Q
        v, f = [], []; e = 2.0 / power
        for (y, hx, hz, ox, oz) in R:
            for k in range(seg):
                a = k / seg * 2 * PI; sn, cn = math.sin(a), math.cos(a)
                v.append((ox + math.copysign(abs(sn) ** e, sn) * hx, y, oz + math.copysign(abs(cn) ** e, cn) * hz))
        n = len(R)
        for i in range(n - 1):
            for k in range(seg): l = (k + 1) % seg; f.append((i * seg + k, i * seg + l, (i + 1) * seg + l, (i + 1) * seg + k))
        if caps:
            for i, flip in ((0, True), (n - 1, False)):
                y, hx, hz, ox, oz = R[i]; v.append((ox, y, oz)); t = len(v) - 1
                for k in range(seg):
                    l = (k + 1) % seg; q = (i * seg + k, i * seg + l, t); f.append(q[::-1] if flip else q)
        return self.raw(v, f, c, smooth, at, r, s)

    def prism(self, pts, depth, c, at=(0, 0, 0), r=(0, 0, 0), bevel=0.0, holes=(), smooth=40, s=(1, 1, 1), res=2):
        """Flat outline [(x, y), ...] in the xy plane given thickness along z (centred). Holes are more outlines."""
        cu = bpy.data.curves.new('prism', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
        cu.extrude = max(depth / 2 - bevel, 0); cu.bevel_depth = bevel; cu.bevel_resolution = 1; cu.offset = -bevel
        for ring in [pts, *holes]:
            sp = cu.splines.new('POLY'); sp.points.add(len(ring) - 1); sp.use_cyclic_u = True
            for q, (x, y) in zip(sp.points, ring): q.co = (x, y, 0, 1)
        ob = bpy.data.objects.new('prism', cu); bpy.context.collection.objects.link(ob); bpy.context.view_layer.update()
        self.obj(ob, c, smooth, at, r, s); bpy.data.curves.remove(cu)
        return self

    def star(self, rad, depth, c, at=(0, 0, 0), r=(0, 0, 0), n=5, inner=0.5, bevel=0.0):
        p = []
        for i in range(n * 2):
            a = i / (n * 2) * 2 * PI + PI / 2; k = rad * inner if i % 2 else rad; p.append((math.cos(a) * k, math.sin(a) * k))
        return self.prism(p, depth, c, at, r, bevel)

    def text(self, txt, size, c, at=(0, 0, 0), r=(0, 0, 0), depth=0.03, bevel=0.0, font='Baloo', align='CENTER', spacing=1.0):
        """Solid lettering facing +z, centred on `at`. size is roughly the height of a capital in metres."""
        cu = bpy.data.curves.new('text', 'FONT'); cu.body = txt; cu.size = size * 1.5; cu.extrude = max(0.0005, depth / 2 - bevel); cu.bevel_depth = bevel; cu.bevel_resolution = 1
        cu.align_x = align; cu.align_y = 'CENTER'; cu.space_character = spacing; cu.resolution_u = 2
        fnt = _font(font)
        if fnt: cu.font = fnt
        ob = bpy.data.objects.new('text', cu); bpy.context.collection.objects.link(ob); bpy.context.view_layer.update()
        self.obj(ob, c, 30, at, r); bpy.data.curves.remove(cu)
        return self

    def clay(self, parts, c, voxel=0.02, smooth_iter=6, keep=1.0, at=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1), cut=()):
        """Blend overlapping shapes into one smooth sculpted surface.
        parts: list of ('ball', radius, (x,y,z)[, (sx,sy,sz)[, (rx,ry,rz)]]) | ('tube', points, radii) | ('box', (w,h,d), (x,y,z)[, rot]) | an M.
        keep < 1 reduces triangles afterwards. c may be a colour or a function (position, normal) -> colour."""
        t = M()
        for q in parts:
            if isinstance(q, M): t.p += q.p; t.n += q.n; t.c += q.c
            elif q[0] == 'ball': t.ball(q[1], 0, q[2], q[3] if len(q) > 3 else (1, 1, 1), q[4] if len(q) > 4 else (0, 0, 0), seg=20)
            elif q[0] == 'tube': t.tube(q[1], q[2], 0, sides=12)
            elif q[0] == 'box': t.box(*q[1], 0, q[2], q[3] if len(q) > 3 else (0, 0, 0), bevel=min(q[1]) * 0.3)
        ob = t.to_object()
        m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.use_smooth_shade = True
        if smooth_iter: m = ob.modifiers.new('s', 'SMOOTH'); m.factor = 0.5; m.iterations = smooth_iter
        if keep < 1: m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = keep
        bpy.context.view_layer.update()
        return self.obj(ob, c, 85, at, r, s)

    # ---- combining and editing
    def put(self, o, at=(0, 0, 0), ry=0, s=1.0, r=None):
        """Copy another model in, moved, turned and scaled."""
        R = rot(*(r if r else (0, ry, 0))); S = np.asarray(s if hasattr(s, '__len__') else (s, s, s), float)
        for p, n, c in zip(o.p, o.n, o.c):
            q = p * S @ R.T + np.asarray(at, float); m = (n / S) @ R.T; m /= np.maximum(np.linalg.norm(m, axis=1), 1e-9)[:, None]
            if np.prod(np.sign(S)) < 0: q = q.reshape(-1, 3, 3)[:, ::-1].reshape(-1, 3); m = m.reshape(-1, 3, 3)[:, ::-1].reshape(-1, 3); c = c.reshape(-1, 3, 3)[:, ::-1].reshape(-1, 3)
            self.p.append(q); self.n.append(m); self.c.append(c)
        return self

    def paint(self, fn):
        """Recolour: fn(pos, normal, colour) -> new colour or None."""
        for i in range(len(self.p)):
            c = self.c[i].copy()
            for k in range(len(c)):
                q = fn(self.p[i][k], self.n[i][k], c[k])
                if q is not None: c[k] = rgb(q)
            self.c[i] = c
        return self

    def warp(self, fn):
        """Move every point: fn(array(n,3)) -> array(n,3). Normals are kept, so use it for gentle bends."""
        self.p = [np.asarray(fn(q.copy())) for q in self.p]; return self

    def bounds(self):
        a = np.concatenate(self.p); return a.min(0), a.max(0)

    def center(self, x=True, y=True, z=True):
        lo, hi = self.bounds(); o = (lo + hi) / 2 * np.array([x, y, z]); self.p = [q - o for q in self.p]; return self

    def ground(self):
        """Centre on x/z and stand it on y=0."""
        lo, hi = self.bounds(); o = np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]); self.p = [q - o for q in self.p]; return self

    @property
    def tris(self): return sum(len(q) for q in self.p) // 3

    def to_object(self, name='tmp'):
        p = np.concatenate(self.p); u, inv = np.unique(np.round(p, 5), axis=0, return_inverse=True); f = inv.reshape(-1, 3)
        f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
        me = bpy.data.meshes.new(name); me.from_pydata(u.tolist(), [], f.tolist()); me.update()
        ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); return ob

    def packed(self):
        """Welded arrays ready to be written."""
        p, n, c = np.concatenate(self.p), np.concatenate(self.n), np.concatenate(self.c)
        lo, hi = p.min(0), p.max(0); ext = np.maximum(hi - lo, 1e-6)
        q = np.round((p - lo) / ext * 65535).astype('<u2'); m = np.clip(np.round(n * 127), -127, 127).astype('i1'); k = np.clip(np.round(c * 255), 0, 255).astype('u1')
        rec = np.concatenate([q.astype(np.int32), m.astype(np.int32), k.astype(np.int32)], 1)
        extra = None
        if self.w:
            j = np.concatenate([a for a, _ in self.w]); w = np.concatenate([b for _, b in self.w]); rec = np.concatenate([rec, j.astype(np.int32), np.round(w * 255).astype(np.int32)], 1); extra = (j, w)
        u, first, inv = np.unique(rec, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
        t = inv.reshape(-1, 3); t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
        # Renumber vertices in the order they are first used: better for the GPU and for gzip.
        flat = t.reshape(-1); _, fi = np.unique(flat, return_index=True); seen = flat[np.sort(fi)]; remap = np.full(len(u), -1); remap[seen] = np.arange(len(seen)); u = u[seen]; t = remap[t]
        return lo, ext, u, t, extra is not None


_fonts = {}


def _font(name):
    if name not in _fonts:
        path = {'Baloo': 'baloo-2-latin-800.ttf', 'Hand': 'patrick-hand-latin-400.ttf'}.get(name, name); f = os.path.join(ROOT, 'art', 'fonts', path)
        _fonts[name] = bpy.data.fonts.load(f) if os.path.exists(f) else None
    return _fonts[name]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _fonts.clear()


def save(name, models, extra=None):
    """Write models {name: M} into public/assets/<name>.pakz, gzipped: u32 header length, JSON header, then the arrays."""
    os.makedirs(OUT, exist_ok=True); head, blobs, off = {}, [], 0

    def push(a):
        nonlocal off
        b = a.tobytes(); b += b'\0' * (-len(b) % 4); o = off; blobs.append(b); off += len(b); return o
    total = 0
    for k, m in models.items():
        if not m.p: print('EMPTY', k); continue
        lo, ext, u, t, skin = m.packed(); n = len(u); total += len(t)
        pos = np.zeros((n, 4), '<u2'); pos[:, :3] = u[:, :3]; nor = np.zeros((n, 4), 'i1'); nor[:, :3] = u[:, 3:6]; col = np.full((n, 4), 255, 'u1'); col[:, :3] = u[:, 6:9]
        e = dict(n=n, i=len(t) * 3, lo=[round(float(x), 5) for x in lo], ext=[round(float(x), 5) for x in ext], p=push(pos), m=push(nor), c=push(col), t=push(t.astype('<u2' if n < 65536 else '<u4').reshape(-1)))
        if n >= 65536: e['w32'] = 1
        if skin: e['j'] = push(u[:, 9:13].astype('u1')); e['w'] = push(u[:, 13:17].astype('u1'))
        if hasattr(m, 'meta'): e['meta'] = m.meta
        head[k] = e
    h = json.dumps(dict(models=head, **(extra or {})), separators=(',', ':'), ensure_ascii=False).encode(); h += b' ' * (-(len(h) + 4) % 4)
    path = os.path.join(OUT, name + '.pakz')
    with gzip.GzipFile(path, 'wb', compresslevel=9, mtime=0) as f: f.write(struct.pack('<I', len(h))); f.write(h); [f.write(b) for b in blobs]
    print(f'SAVED {name}: {len(head)} models, {total} triangles, {os.path.getsize(path) / 1e6:.2f} MB')


def load_gltf(path):
    """Read a CC0 glTF model and bake its texture into vertex colours. Returns an M in game space."""
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=path); new = [o for o in bpy.data.objects if o not in before]; m = M(); dg = bpy.context.evaluated_depsgraph_get()
    for o in new:
        if o.type != 'MESH': continue
        me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); W = o.matrix_world; NW = W.to_3x3().inverted().transposed()
        uv = me.uv_layers.active.data if me.uv_layers.active else None; img = {}
        for i, mat in enumerate(me.materials):
            if mat and mat.node_tree:
                for nd in mat.node_tree.nodes:
                    if nd.type == 'TEX_IMAGE' and nd.image: im = nd.image; img[i] = (im.size[0], im.size[1], np.array(im.pixels[:]).reshape(im.size[1], im.size[0], -1))
        P, N, K = [], [], []
        for t in me.loop_triangles:
            for li in t.loops:
                lp = me.loops[li]; v = W @ me.vertices[lp.vertex_index].co; n = (NW @ me.corner_normals[li].vector).normalized(); P.append((v.x, v.z, -v.y)); N.append((n.x, n.z, -n.y))
            # One colour per triangle, taken in its middle: crisp, and no smears across palette cells.
            if uv and t.material_index in img:
                w, h, px = img[t.material_index]; cu = [uv[li].uv for li in t.loops]; x = sum(q[0] for q in cu) / 3 % 1; y = sum(q[1] for q in cu) / 3 % 1; k = px[min(h - 1, int(y * h)), min(w - 1, int(x * w))][:3]
            else: k = (0.8, 0.8, 0.8)
            K += [k] * 3
        m.p.append(np.array(P)); m.n.append(np.array(N)); m.c.append(np.array(K, float))
    for o in new: bpy.data.objects.remove(o)
    return m
