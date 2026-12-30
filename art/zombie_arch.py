"""
Architecture, safehouses, landmarks, mischief posts, and garden beds for the Zombie level.
Imported by art/zombie.py via `build_arch(OUT, META)`.
Game space: metres, +x right, +y up, +z towards the south-facing camera. Everything faces +z.
All models stand cleanly on y = 0.
`safe_cabin` and `safe_cabin_roof` share the EXACT same origin (0, 0, 0) so `seeThrough()` melts
only the roof while leaving the open-top cabin walls and interior aligned cleanly underneath.
Note: `lib.py`'s `save()` always packs alpha = 255; `packages/core/src/pak.ts` assigns emissive
alpha = 0.5 (< 0.7) automatically to any vertex coloured `0xffe2a0` (`LIT`) and to ~62% of `0x5e8b9b` (`PANE`).
"""
import math
import os
import random
import sys
import numpy as np

_HERE = os.path.dirname(os.path.abspath(__file__))
if _HERE not in sys.path:
    sys.path.insert(0, _HERE)
from lib import M, PI, rgb, mix, dark, rot

X90 = (PI / 2, 0, 0)
Z90 = (0, 0, PI / 2)

# Clean warm toon palette (no pure 0x000000 or 0xffffff)
WHITE = 0xf7f1e4
CREAM = 0xefe2c6
INK = 0x323038
CHAR = 0x45424c
PANE = 0x5e8b9b
SHEEN = 0x86abb6
LIT = 0xffe2a0
LIT_HI = 0xfff0b8
SHEEN_LIT = 0xfff1c9

WOOD = 0xb58455
WOOD_L = 0xd9b283
WOOD_D = 0x7d5234
WOOD_DD = 0x5c3b26
BARK = 0x6e4b38
BARK_D = 0x4f3528

STONE = 0xc9bfa8
STONE_L = 0xdfd6c2
STONE_D = 0x9b907d
SLATE = 0x646273
SLATE_D = 0x4b4958
STEEL = 0xbec5ca
STEEL_D = 0x838c94

BRICK = 0xc46a50
BRICK_D = 0x9a4936
BRICK_L = 0xd88869
TERRA = 0xd17a52
TERRA_D = 0xa95a3c

TEAL = 0x3cb3a6
TEAL_D = 0x2a8279
TURQ = 0x4fc3c0
TURQ_L = 0x9ae0db
MINT = 0x7ad0a4
SAGE = 0x749f66
MOSS = 0x6a9a50
MOSS_D = 0x4b7438
LEAF = 0x86ab58

PUMP = 0xf0862e
PUMP_D = 0xc8641d
GOLD = 0xe6b43f
GOLD_L = 0xf5d469
YEL = 0xf4c645
RED = 0xd64a40
RED_D = 0xa93832
CORAL = 0xe86b60
PINK = 0xec82a8
PINK_L = 0xf6b2ca
PLUM = 0x845aa0
LILAC = 0xb595cf
BLUE = 0x4382bc
BLUE_L = 0x8fc0e2

COPPER = 0xd47d4a
COPPER_D = 0xa45830
BRASS = 0xdcb046
SAND = 0xe9d3a3
SAND_D = 0xcab07b
SOIL = 0x654531
SOIL_D = 0x4b3324
GARLIC = 0xf3ead8
GARLIC_P = 0xc7a3c4


# ================================================================ small helpers
def soft(c, k=0.25):
    return mix(c, WHITE, k)


def bx(m, w, h, d, c, at, r=(0, 0, 0), b=0.02, seg=1):
    return m.box(w, h, d, c, at, r, bevel=b, seg=seg)


def circle(r, n=16, x=0, y=0):
    return [(x + math.cos(i / n * 2 * PI) * r, y + math.sin(i / n * 2 * PI) * r) for i in range(n)]


def rr(w, h, r, x=0, y=0, n=3):
    r = min(r, w * 0.48, h * 0.48)
    p = []
    for cx, cy, a in (
        (w / 2 - r, h / 2 - r, 0),
        (-w / 2 + r, h / 2 - r, PI / 2),
        (-w / 2 + r, -h / 2 + r, PI),
        (w / 2 - r, -h / 2 + r, PI * 1.5),
    ):
        p += [(x + cx + math.cos(a + i / n * PI / 2) * r, y + cy + math.sin(a + i / n * PI / 2) * r) for i in range(n + 1)]
    return p


def arch(w, h, rise=None, n=10):
    a = w / 2
    rise = a if rise is None else min(rise, h - 0.02)
    return [(-a, 0)] + [(-math.cos(q) * a, h - rise + math.sin(q) * rise) for q in np.linspace(0, PI, n + 1)] + [(a, 0)]


def flat(m, pts, c, at=(0, 0, 0), r=(0, 0, 0)):
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
    return m.raw([(x, y, 0) for x, y in (pts if area > 0 else pts[::-1])], [tuple(range(len(pts)))], c, 0, at, r)


def quad(m, w, h, c, at, r=(0, 0, 0)):
    return flat(m, [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], c, at, r)


def word(m, t, size, c, at, r=(0, 0, 0), depth=0.03, thin=False, **k):
    q = M().text(t, size, c, depth=depth, **k)
    for i in range(len(q.p)):
        n = q.n[i].reshape(-1, 3, 3)
        ok = n[:, :, 2].min(1) > 0.9 if thin else n[:, :, 2].max(1) > -0.9
        q.p[i], q.n[i], q.c[i] = (a.reshape(-1, 3, 3)[ok].reshape(-1, 3) for a in (q.p[i], q.n[i], q.c[i]))
    return m.put(q, at, r=r)


def dot(m, r, c, at, s=(1, 1, 1)):
    return m.raw(
        [(0, r, 0), (0, 0, r), (r, 0, 0), (0, 0, -r), (-r, 0, 0), (0, -r, 0)],
        [(0, i, i % 4 + 1) for i in (1, 2, 3, 4)] + [(5, i % 4 + 1, i) for i in (1, 2, 3, 4)],
        c, 75, at, (0, 0, 0), s,
    )


def bulb(m, r, at, c=LIT):
    return m.ball(r, c, at, seg=8)


def lantern(m, at, scale=1.0, chain=0.22):
    """Hanging iron lantern with warm glowing LIT glass core."""
    g = M()
    if chain > 0:
        g.tube([(0, 0.24 + chain, 0), (0, 0.24, 0)], 0.015, CHAR, sides=5, curve=False, caps=False)
    g.lathe([(0.0, 0.27), (0.045, 0.24), (0.145, 0.16), (0.125, 0.14)], CHAR, seg=8, smooth=15)
    g.lathe([(0.09, -0.06), (0.105, 0.14)], LIT, seg=8, smooth=25)
    g.lathe([(0.0, -0.10), (0.08, -0.08), (0.11, -0.06)], [BRASS, CHAR], seg=8, smooth=15)
    for k in range(4):
        a = k * PI / 2 + PI / 4
        g.tube([(math.sin(a) * 0.102, -0.06, math.cos(a) * 0.102), (math.sin(a) * 0.116, 0.145, math.cos(a) * 0.116)], 0.010, CHAR, sides=4, curve=False, caps=False)
    return m.put(g, at, s=scale)


def daisy(m, at, s=1.0, petal=WHITE, center=GOLD, r=(0, 0, 0)):
    """Compact sculpted 6-petal daisy."""
    g = M()
    for i in range(6):
        a = i * PI / 3
        dot(g, 0.036, petal, (math.cos(a) * 0.044, 0.015, math.sin(a) * 0.044), (1.05, 0.45, 1.05))
    dot(g, 0.032, center, (0, 0.028, 0), (1.0, 0.65, 1.0))
    return m.put(g, at, r=r, s=s)


def awning(m, w, d, c1, c2, at, drop=0.45, pitch=0.36, struts=True, scallop=True):
    """Striped canvas awning facing +z; `at` is top back edge."""
    n = max(4, int(w / pitch) // 2 * 2 + 1)
    x0, y0, z0 = at
    e = w / n
    a, l = math.atan2(drop, d), math.hypot(d, drop)
    hem = [(-e / 2, 0), (-e / 2, -0.09)] + [(-math.cos(t) * e / 2, -0.09 - math.sin(t) * 0.085) for t in np.linspace(0, PI, 5)][1:-1] + [(e / 2, -0.09), (e / 2, 0)]
    for i in range(n):
        c = c1 if i % 2 == 0 else c2
        x = x0 - w / 2 + (i + 0.5) * e
        m.box(e + 0.004, 0.04, l, c, (x, y0 - drop / 2, z0 + d / 2), (a, 0, 0), bevel=0)
        if scallop:
            m.prism(hem, 0.035, dark(c, 0.93), (x, y0 - drop + 0.015, z0 + d - 0.015))
    m.tube([(x0 - w / 2, y0 + 0.015, z0 + 0.02), (x0 + w / 2, y0 + 0.015, z0 + 0.02)], 0.03, CHAR, sides=6, curve=False)
    if struts:
        for q in (-1, 1):
            x = x0 + q * (w / 2 - 0.06)
            m.tube([(x, y0 - drop, z0 + d - 0.06), (x, y0 - drop - 0.22, z0)], 0.018, CHAR, sides=5, curve=False)
            m.tube([(x, y0 - drop * 0.55, z0 + d * 0.5), (x, y0 - drop - 0.14, z0 + d * 0.35)], 0.013, CHAR, sides=4, curve=False, caps=False)


def window_box(w=1.15, h=1.05, shutter_c=TEAL, flower_box=True, lit=True):
    """Storybook cabin/cottage window facing +z, centered on x/y with back at z=0."""
    m = M()
    pc = LIT if lit else PANE
    sc = SHEEN_LIT if lit else SHEEN
    bx(m, w + 0.18, h + 0.18, 0.12, WOOD_D, (0, 0, 0.04), b=0.02)
    quad(m, w, h, pc, (0, 0, 0.082))
    # Glint stripes
    flat(m, [(-w * 0.38, -h * 0.34), (-w * 0.2, -h * 0.34), (w * 0.18, h * 0.38), (0.0, h * 0.38)], sc, (0, 0, 0.086))
    # Mullions
    bx(m, w + 0.04, 0.055, 0.045, CREAM, (0, 0, 0.095), b=0.01)
    bx(m, 0.055, h + 0.04, 0.045, CREAM, (0, 0, 0.095), b=0.01)
    # Shutters
    sw = w * 0.32
    for s in (-1, 1):
        bx(m, sw, h + 0.08, 0.055, shutter_c, (s * (w / 2 + 0.09 + sw / 2), 0, 0.075), b=0.015)
        for k in (-0.28, 0, 0.28):
            m.box(sw * 0.72, 0.04, 0.02, dark(shutter_c, 0.85), (s * (w / 2 + 0.09 + sw / 2), k * h, 0.105), bevel=0)
    # Sill
    bx(m, w + 0.28, 0.09, 0.22, WOOD_L, (0, -h / 2 - 0.10, 0.11), b=0.02)
    if flower_box:
        bx(m, w + 0.1, 0.20, 0.22, WOOD, (0, -h / 2 - 0.22, 0.14), b=0.02)
        bx(m, w - 0.02, 0.06, 0.16, SOIL, (0, -h / 2 - 0.11, 0.14), b=0.01)
        for i in range(4):
            fx = -w * 0.34 + i * (w * 0.68 / 3)
            m.ball(0.085, SAGE, (fx, -h / 2 - 0.06, 0.16), (1.1, 0.75, 0.9), seg=6)
            daisy(m, (fx, -h / 2 - 0.01, 0.20), s=1.0, petal=[WHITE, PINK_L, YEL, CORAL][i % 4], r=(0.45, 0, 0))
    return m


def shield_plaque(m, w, h, border_c, fill_c, at, r=(0, 0, 0)):
    """Friendly curved heraldic shield facing +z."""
    pts = [
        (-w * 0.5, h * 0.44), (-w * 0.24, h * 0.5), (w * 0.24, h * 0.5), (w * 0.5, h * 0.44),
        (w * 0.48, -h * 0.02), (w * 0.30, -h * 0.32), (0, -h * 0.5),
        (-w * 0.30, -h * 0.32), (-w * 0.48, -h * 0.02),
    ]
    inner = [(x * 0.82, y * 0.82) for x, y in pts]
    g = M()
    g.prism(pts, 0.11, border_c, (0, 0, 0), bevel=0.018)
    g.prism(inner, 0.04, fill_c, (0, 0, 0.055), bevel=0.01)
    return m.put(g, at, r=r)


def garlic_bulb(m, at, s=1.0, r=(0, 0, 0)):
    g = M()
    g.lathe([
        (0.0, 0.0), (0.04, 0.005), (0.088, 0.04), (0.095, 0.085),
        (0.068, 0.13), (0.026, 0.175), (0.012, 0.23), (0.0, 0.235),
    ], [GARLIC_P, GARLIC_P, GARLIC, GARLIC, GARLIC, CREAM, SAGE], seg=9, smooth=55)
    for k in range(5):
        a = k * 2 * PI / 5
        g.ball(0.042, GARLIC if k % 2 == 0 else CREAM, (math.sin(a) * 0.048, 0.072, math.cos(a) * 0.048), (0.75, 1.05, 0.75), seg=6)
    return m.put(g, at, r=r, s=s)


# ================================================================ 1. safe_cabin & 2. safe_cabin_roof
def safe_cabin():
    """Walk-in wooden Family Safehouse (~9.6 x 3.2 x 6.8 m), open south doorway (2.4 m wide) at x=0, z=+3.4. NO roof."""
    m = M()
    W, D, H = 9.6, 6.8, 3.2
    hw, hd = W / 2, D / 2  # 4.8, 3.4
    t = 0.36  # wall thickness
    door_w, door_h = 2.4, 2.45

    # Stone foundation plinth & warm wood plank floor deck (walkable top at y = 0.10)
    bx(m, W + 0.16, 0.10, D + 0.16, STONE_D, (0, 0.05, 0), b=0.02)
    bx(m, W - 0.12, 0.06, D - 0.12, WOOD_L, (0, 0.07, 0), b=0.01)
    for j in range(13):
        zc = -hd + 0.32 + j * 0.51
        m.box(W - 0.45, 0.012, 0.47, WOOD_L if j % 2 == 0 else mix(WOOD_L, WOOD, 0.35), (0, 0.102, zc), bevel=0)

    # Cozy front porch deck extending slightly south (z = +3.4 .. +4.6)
    pz0, pz1 = hd, hd + 1.25
    pw = 8.9
    bx(m, pw, 0.10, pz1 - pz0, WOOD, (0, 0.05, (pz0 + pz1) / 2), b=0.02)
    for i in range(16):
        m.box(0.50, 0.016, pz1 - pz0 - 0.08, WOOD_L if i % 2 == 0 else WOOD, (-pw / 2 + 0.3 + i * 0.55, 0.104, (pz0 + pz1) / 2), bevel=0)
    # Wide welcome step in front of doorway
    bx(m, 3.1, 0.06, 0.42, STONE_L, (0, 0.03, pz1 + 0.18), b=0.02)
    # Porch posts (flanking doorway and outer corners) + rails
    for px in (-4.25, -1.62, 1.62, 4.25):
        bx(m, 0.24, 0.24, 0.24, STONE, (px, 0.20, pz1 - 0.18), b=0.02)
        bx(m, 0.17, 2.38, 0.17, WOOD_D, (px, 1.46, pz1 - 0.18), b=0.02)
        bx(m, 0.23, 0.09, 0.23, WOOD_L, (px, 2.60, pz1 - 0.18), b=0.015)
    bx(m, pw - 0.2, 0.18, 0.22, WOOD_D, (0, 2.70, pz1 - 0.18), b=0.02)
    for s in (-1, 1):
        cx = s * 2.93
        bx(m, 2.48, 0.09, 0.11, WOOD_D, (cx, 0.94, pz1 - 0.18), b=0.015)
        bx(m, 2.48, 0.07, 0.09, WOOD_D, (cx, 0.28, pz1 - 0.18), b=0.01)
        for k in range(7):
            bx(m, 0.055, 0.62, 0.055, WOOD_L, (s * (1.88 + k * 0.35), 0.61, pz1 - 0.18), b=0.008)
        # Side rails returning to south wall
        bx(m, 0.10, 0.09, 1.0, WOOD_D, (s * 4.25, 0.94, hd + 0.54), b=0.015)

    # ---- Walls built from chunky log courses (horizontal bands read super storybook!)
    def wall_courses(length, center, rot_y, openings=()):
        """Build a plank/log wall centered at `center` along local X from -length/2 to +length/2, y=0.10..3.20."""
        g = M()
        n = 11
        ch = (H - 0.10) / n
        for j in range(n):
            y0, y1 = 0.10 + j * ch, 0.10 + (j + 1) * ch
            ym = (y0 + y1) / 2
            col = WOOD if j % 2 == 0 else mix(WOOD, WOOD_L, 0.28)
            segs = [(-length / 2, length / 2)]
            for ox, ow, oh in openings:
                if y0 < oh:
                    new_segs = []
                    for a, b in segs:
                        if ox + ow / 2 <= a or ox - ow / 2 >= b:
                            new_segs.append((a, b))
                        else:
                            if a < ox - ow / 2:
                                new_segs.append((a, ox - ow / 2))
                            if ox + ow / 2 < b:
                                new_segs.append((ox + ow / 2, b))
                    segs = new_segs
            for a, b in segs:
                if b - a < 0.05:
                    continue
                bx(g, b - a, ch + 0.015, t, col, ((a + b) / 2, ym, 0), b=0.032, seg=1)
        # Stone plinth belt along bottom inside & out
        for a, b in ([(-length / 2, length / 2)] if not any(oh > 0.35 for _, _, oh in openings) else []):
            bx(g, b - a, 0.34, t + 0.05, STONE, ((a + b) / 2, 0.27, 0), b=0.02)
        if openings:
            # Plinth segments skipping doorway
            segs = [(-length / 2, length / 2)]
            for ox, ow, oh in openings:
                segs = [s for a, b in segs for s in ([(a, ox - ow / 2)] if a < ox - ow / 2 else []) + ([(ox + ow / 2, b)] if ox + ow / 2 < b else [])]
            for a, b in segs:
                bx(g, b - a, 0.34, t + 0.05, STONE, ((a + b) / 2, 0.27, 0), b=0.02)
        # Top wall plate beam (clean seam where roof rests)
        bx(g, length + 0.08, 0.14, t + 0.08, WOOD_DD, (0, H - 0.05, 0), b=0.02)
        m.put(g, center, ry=rot_y)

    # North wall (-z), South wall (+z with wide 2.4 m doorway centered at x=0), East (+x), West (-x)
    wall_courses(W, (0, 0, -hd + t / 2), 0)
    wall_courses(W, (0, 0, hd - t / 2), 0, openings=[(0.0, door_w, door_h)])
    wall_courses(D - 2 * t + 0.08, (hw - t / 2, 0, 0), PI / 2)
    wall_courses(D - 2 * t + 0.08, (-hw + t / 2, 0, 0), -PI / 2)

    # Interlocking projecting log ends at all 4 corners
    for sx in (-1, 1):
        for sz in (-1, 1):
            for j in range(10):
                ym = 0.26 + j * 0.285
                m.cyl(0.14, 0.14, 0.42, WOOD_D if j % 2 else WOOD, (sx * (hw + 0.10), ym, sz * (hd - 0.18)), (0, 0, PI / 2), seg=8, bevel=0.015)
                m.cyl(0.14, 0.14, 0.42, WOOD if j % 2 else WOOD_D, (sx * (hw - 0.18), ym, sz * (hd + 0.10)), X90, seg=8, bevel=0.015)

    # Chunky doorway frame (open interior walkthrough!)
    for s in (-1, 1):
        bx(m, 0.22, door_h + 0.12, t + 0.12, WOOD_DD, (s * (door_w / 2 + 0.09), door_h / 2 + 0.06, hd - t / 2), b=0.025)
    bx(m, door_w + 0.56, 0.26, t + 0.18, WOOD_DD, (0, door_h + 0.11, hd - t / 2), b=0.03)
    # Flanking warm lanterns beside doorway
    for s in (-1, 1):
        m.tube([(s * 1.56, 2.28, hd + 0.02), (s * 1.56, 2.34, hd + 0.28)], 0.024, CHAR, sides=5, curve=False)
        lantern(m, (s * 1.56, 2.04, hd + 0.28), scale=0.88, chain=0.06)

    # Warm windows on all 4 facades
    for sx in (-1, 1):
        m.put(window_box(1.18, 1.05, TEAL, flower_box=True, lit=True), (sx * 3.05, 1.65, hd))
        m.put(window_box(1.15, 1.02, TEAL, flower_box=True, lit=True), (sx * 2.85, 1.65, -hd), ry=PI)
        m.put(window_box(1.12, 1.00, TEAL, flower_box=True, lit=True), (sx * hw, 1.65, 0.9), ry=sx * PI / 2)
        m.put(window_box(1.12, 1.00, TEAL, flower_box=False, lit=True), (sx * hw, 1.65, -1.3), ry=sx * PI / 2)

    # ---- Cozy interior details
    # Layered woven rug centered inside
    bx(m, 4.2, 0.025, 2.7, RED_D, (0, 0.112, 0.15), b=0.008)
    bx(m, 3.8, 0.028, 2.3, CREAM, (0, 0.115, 0.15), b=0.006)
    bx(m, 3.2, 0.030, 1.7, GOLD, (0, 0.118, 0.15), b=0.006)
    bx(m, 2.6, 0.032, 1.2, TEAL, (0, 0.121, 0.15), b=0.005)
    flat(m, [(-0.7, 0), (0, 0.42), (0.7, 0), (0, -0.42)], RED, (0, 0.139, 0.15), (-PI / 2, 0, 0))

    # Stone hearth fireplace on north wall (aligned with safe_cabin_roof chimney at x=0, z=-2.95)
    fz = -hd + t + 0.34
    bx(m, 2.25, 0.16, 1.12, STONE_D, (0, 0.18, fz), b=0.025)
    for s in (-1, 1):
        bx(m, 0.56, 1.48, 0.72, STONE, (s * 0.78, 0.92, fz - 0.16), b=0.03)
    bx(m, 2.12, 1.56, 0.68, STONE, (0, 2.40, fz - 0.18), b=0.03)
    bx(m, 2.42, 0.14, 0.90, WOOD_D, (0, 1.68, fz - 0.10), b=0.025)
    quad(m, 1.02, 1.28, CHAR, (0, 0.88, fz - 0.30))
    # Firewood logs & cozy glowing flame
    for rot_y in (-0.35, 0.35):
        m.cyl(0.08, 0.09, 0.68, BARK, (0, 0.36, fz - 0.05), (0, rot_y, PI / 2 - 0.12), seg=7, bevel=0.01)
    for dx, h_f, c_f in ((-0.16, 0.40, PUMP), (0.14, 0.35, RED), (0.0, 0.52, GOLD), (0.02, 0.30, LIT)):
        m.lathe([(0.0, 0.0), (0.13, 0.05), (0.10, h_f * 0.5), (0.02, h_f * 0.9), (0.0, h_f)], c_f, (dx, 0.36, fz - 0.03), seg=8, smooth=45)
    # Little pumpkin & candles on mantel
    m.ball(0.11, PUMP, (-0.75, 1.84, fz + 0.05), (1.1, 0.82, 1.1), seg=10)
    for cx, ch in ((0.62, 0.22), (0.82, 0.16)):
        m.cyl(0.04, 0.045, ch, CREAM, (cx, 1.75 + ch / 2, fz + 0.04), seg=8, bevel=0.005)
        m.ball(0.038, LIT, (cx, 1.78 + ch, fz + 0.04), (0.7, 1.4, 0.7), seg=6)

    # Cozy plush sofa on west side facing +x
    sx_pos, sz_pos = -3.65, 0.0
    bx(m, 0.92, 0.38, 2.35, TEAL_D, (sx_pos, 0.32, sz_pos), b=0.04)
    bx(m, 0.30, 0.62, 2.35, TEAL, (sx_pos - 0.36, 0.76, sz_pos), b=0.05)
    for s in (-1, 1):
        bx(m, 0.88, 0.34, 0.24, TEAL, (sx_pos, 0.58, sz_pos + s * 1.08), b=0.05)
        bx(m, 0.68, 0.16, 0.92, soft(TEAL, 0.22), (sx_pos + 0.08, 0.52, sz_pos + s * 0.48), b=0.05)
    m.ball(0.18, GOLD, (sx_pos - 0.08, 0.72, sz_pos - 0.74), (0.55, 0.95, 1.05), (0.15, 0, -0.25), seg=10)
    m.ball(0.18, CORAL, (sx_pos - 0.08, 0.72, sz_pos + 0.72), (0.55, 0.95, 1.05), (-0.15, 0, -0.25), seg=10)

    # Low wooden coffee table in front of sofa with mug & candle
    tx, tz = -2.35, 0.0
    bx(m, 0.82, 0.09, 1.45, WOOD_D, (tx, 0.50, tz), b=0.025)
    for lx in (-0.30, 0.30):
        for lz in (-0.56, 0.56):
            bx(m, 0.09, 0.38, 0.09, WOOD, (tx + lx, 0.29, tz + lz), b=0.015)
    m.cyl(0.065, 0.06, 0.12, CREAM, (tx + 0.1, 0.60, tz + 0.25), seg=9, bevel=0.008)
    m.ball(0.045, LIT, (tx - 0.08, 0.62, tz - 0.22), (0.8, 1.3, 0.8), seg=7)

    # Bookshelf along east wall facing -x
    bsx, bsz = 4.02, -0.45
    bx(m, 0.52, 2.05, 1.85, WOOD_D, (bsx, 1.12, bsz), b=0.025)
    for sy in (0.48, 0.98, 1.48, 1.98):
        bx(m, 0.56, 0.07, 1.76, WOOD_L, (bsx - 0.04, sy, bsz), b=0.015)
    book_cols = [RED, BLUE, GOLD, TEAL, PLUM, CORAL, SAGE]
    rng = random.Random(42)
    for row_i, sy in enumerate((0.52, 1.02, 1.52)):
        zcur = bsz - 0.72
        for bi in range(8):
            bw = rng.uniform(0.09, 0.14)
            bh = rng.uniform(0.28, 0.38)
            bx(m, 0.34, bh, bw, book_cols[(bi + row_i * 2) % len(book_cols)], (bsx - 0.08, sy + bh / 2, zcur + bw / 2), b=0.01)
            zcur += bw + 0.04

    # Cozy round side table on SE interior corner with potted plant
    m.cyl(0.36, 0.36, 0.08, WOOD_L, (3.45, 0.72, 1.85), seg=14, bevel=0.02)
    m.cyl(0.07, 0.10, 0.60, WOOD_D, (3.45, 0.40, 1.85), seg=10, bevel=0.01)
    m.cyl(0.24, 0.18, 0.07, WOOD_D, (3.45, 0.13, 1.85), seg=12, bevel=0.015)
    m.cyl(0.14, 0.10, 0.22, TERRA, (3.45, 0.87, 1.85), seg=10, bevel=0.01)
    for k in range(5):
        a = k * 2 * PI / 5
        m.ball(0.09, MOSS if k % 2 else LEAF, (3.45 + math.sin(a) * 0.08, 1.06 + (k % 2) * 0.04, 1.85 + math.cos(a) * 0.08), (1.0, 0.85, 1.0), seg=7)

    return m


def safe_cabin_roof():
    """Pitched shingle roof + brick chimney + wooden SAFE crest sign, EXACT same origin as safe_cabin."""
    m = M()
    W, D, H = 9.6, 6.8, 3.2
    hw, hd = W / 2, D / 2  # 4.8, 3.4
    eave_x, eave_z = 5.32, 3.92
    ridge_y = 5.45
    eave_y = 3.06

    # Triangular wooden gable walls at x = ±4.62 closing under the roof peak
    gable = [(-hd + 0.05, H - 0.04), (hd - 0.05, H - 0.04), (0, ridge_y - 0.08)]
    for s in (-1, 1):
        m.prism(gable, 0.28, WOOD, (s * (hw - 0.16), 0, 0), r=(0, s * PI / 2, 0))
        # Round glowing attic porthole window
        m.lathe([(0.44, 0), (0.44, 0.08), (0.34, 0.10), (0.32, 0.04)], WOOD_D, (s * (hw - 0.02), 4.22, 0), (0, s * PI / 2, 0), seg=14)
        flat(m, circle(0.35, 12), LIT, (s * (hw + 0.045), 4.22, 0), (0, s * PI / 2, 0))
        bx(m, 0.05, 0.68, 0.05, CREAM, (s * (hw + 0.055), 4.22, 0), b=0.008)
        bx(m, 0.05, 0.05, 0.68, CREAM, (s * (hw + 0.055), 4.22, 0), b=0.008)

    # Pitched main roof planes + stepped overlapping shingle courses
    slope_ang = math.atan2(ridge_y - eave_y, eave_z)
    slope_len = math.hypot(eave_z, ridge_y - eave_y)
    shingle_cols = [TERRA_D, TERRA, 0xb86646, 0x8f563d]
    for s in (-1, 1):
        # Solid underside sheathing
        bx(m, eave_x * 2, 0.18, slope_len + 0.18, WOOD_DD, (0, (ridge_y + eave_y) / 2 - 0.08, s * eave_z / 2), (s * slope_ang, 0, 0), b=0.02)
        # 6 chunky stepped shingle rows
        rows = 6
        for ri in range(rows):
            t = (ri + 0.5) / rows
            rz = s * eave_z * (1 - t)
            ry = eave_y + (ridge_y - eave_y) * t + 0.05
            rc = shingle_cols[ri % len(shingle_cols)]
            bx(m, eave_x * 2 + 0.08, 0.10, slope_len / rows + 0.16, rc, (0, ry, rz), (s * (slope_ang - 0.05), 0, 0), b=0.018)
            # Subtle mossy/alternating accents on shingle edges
            for k in range(11):
                if (k + ri * 3) % 4 == 0:
                    xm = -eave_x + 0.55 + k * 0.96
                    bx(m, 0.62, 0.04, 0.24, MOSS if (k + ri) % 8 == 0 else mix(rc, GOLD, 0.18), (xm, ry + 0.055, rz + s * 0.05), (s * (slope_ang - 0.05), 0, 0), b=0.012)
        # Decorative scalloped fascia bargeboards at east/west ends
        for ex in (-1, 1):
            bx(m, 0.18, 0.30, slope_len + 0.28, WOOD_DD, (ex * (eave_x - 0.02), (ridge_y + eave_y) / 2, s * eave_z / 2), (s * slope_ang, 0, 0), b=0.02)

    # Chunky rounded ridge cap beam
    bx(m, eave_x * 2 + 0.22, 0.26, 0.34, WOOD_DD, (0, ridge_y + 0.10, 0), b=0.05)

    # Front porch awning roof sloping forward from z=3.35 to z=4.85 (sits cleanly on porch beam at y=2.70)
    pz0, pz1 = 3.25, 4.86
    py0, py1 = 3.22, 2.74
    pa = math.atan2(py0 - py1, pz1 - pz0)
    pl = math.hypot(pz1 - pz0, py0 - py1)
    bx(m, 9.25, 0.14, pl, WOOD_DD, (0, (py0 + py1) / 2 - 0.02, (pz0 + pz1) / 2), (pa, 0, 0), b=0.02)
    for ri in range(3):
        t = (ri + 0.5) / 3
        bx(m, 9.32, 0.09, pl / 3 + 0.14, shingle_cols[(ri + 1) % 3], (0, py1 + (py0 - py1) * t + 0.06, pz1 - (pz1 - pz0) * t), (pa - 0.04, 0, 0), b=0.015)

    # Brick chimney aligned precisely over safe_cabin's north hearth fireplace (x=0, z=-2.95)
    cx, cz = 0.0, -2.95
    bx(m, 1.38, 2.85, 1.15, BRICK, (cx, 4.55, cz), b=0.04)
    bx(m, 1.56, 0.20, 1.34, STONE_L, (cx, 6.02, cz), b=0.03)
    for s in (-1, 1):
        m.lathe([(0.16, 6.10), (0.14, 6.46), (0.19, 6.50), (0.18, 6.56), (0.11, 6.56)], [TERRA, TERRA_D, TERRA, CHAR], (cx + s * 0.30, 0, cz), seg=10)
    # Little sculpted brick relief stones on chimney
    for dx, dy, dc in ((-0.38, 5.2, BRICK_L), (0.34, 4.9, BRICK_D), (-0.28, 5.55, BRICK_D), (0.25, 5.35, BRICK_L)):
        bx(m, 0.32, 0.14, 0.05, dc, (cx + dx, dy, cz - 0.58), b=0.01)

    # Wooden SAFE crest sign proudly mounted above the south porch roof
    bx(m, 2.65, 0.94, 0.18, WOOD_DD, (0, 3.68, 3.92), b=0.045)
    bx(m, 2.40, 0.72, 0.10, TEAL_D, (0, 3.68, 3.99), b=0.03)
    word(m, 'SAFE', 0.44, GOLD_L, (0, 3.67, 4.07), depth=0.055)
    for s in (-1, 1):
        m.star(0.18, 0.06, GOLD, (s * 0.96, 3.68, 4.07), bevel=0.01)
        bulb(m, 0.065, (s * 1.24, 4.06, 4.02), LIT)

    return m


# ================================================================ 3. safe_arch
def safe_arch():
    """Open glowing golden lantern archway (~3.6 m clear width, ~3.3 m clear height)."""
    m = M()
    span = 3.6
    post_x = span / 2 + 0.32  # 2.12

    for s in (-1, 1):
        x = s * post_x
        bx(m, 0.92, 0.36, 0.92, STONE, (x, 0.18, 0), b=0.04)
        bx(m, 0.76, 0.16, 0.76, STONE_L, (x, 0.42, 0), b=0.03)
        bx(m, 0.52, 3.15, 0.52, WOOD, (x, 2.04, 0), b=0.045)
        for by in (1.0, 2.35):
            bx(m, 0.58, 0.10, 0.58, CHAR, (x, by, 0), b=0.015)
        # Diagonal knee braces framing the open archway
        bx(m, 0.22, 0.95, 0.24, WOOD_D, (x - s * 0.34, 3.04, 0), (0, 0, s * 0.78), b=0.025)
        # Pillar lanterns on front/south faces
        m.tube([(x, 2.42, 0.25), (x, 2.52, 0.55)], 0.026, CHAR, sides=5, curve=False)
        lantern(m, (x, 2.22, 0.55), scale=0.95, chain=0.06)

    # Chunky arched lintel beam (clear underside at y = 3.30)
    bx(m, span + 1.55, 0.38, 0.68, WOOD_D, (0, 3.52, 0), b=0.04)
    # Mini curved arch trim underneath keeping >= 3.30 m clear in center
    pts_a = [(math.cos(a) * 1.95, 3.10 + math.sin(a) * 0.48) for a in np.linspace(0, PI, 13)]
    m.tube([(px, py, 0) for px, py in pts_a], 0.09, GOLD, sides=8, curve=False)
    # Little pitched shingle cap
    for s in (-1, 1):
        bx(m, span + 1.95, 0.12, 0.78, TERRA if s > 0 else TERRA_D, (0, 3.92, s * 0.28), (s * 0.42, 0, 0), b=0.02)
    bx(m, span + 2.08, 0.18, 0.26, WOOD_DD, (0, 4.10, 0), b=0.04)

    # 5 hanging golden lantern bulbs along the arch
    for i in range(5):
        lx = -1.45 + i * 0.725
        drop = 0.26 if i in (0, 4) else (0.18 if i in (1, 3) else 0.14)
        lantern(m, (lx, 3.28 - drop, 0.32 if i % 2 == 0 else -0.32), scale=0.82, chain=drop)

    # Heraldic shield crest plaque centered overhead
    for s in (-1, 1):
        shield_plaque(m, 1.32, 1.05, GOLD, TEAL_D, (0, 4.12, s * 0.38), (0, 0 if s > 0 else PI, 0))
        m.star(0.28, 0.06, GOLD_L, (0, 4.16, s * 0.48), (0, 0 if s > 0 else PI, 0), bevel=0.012)
        word(m, 'SAFE', 0.24, CREAM, (0, 3.74, s * 0.48), (0, 0 if s > 0 else PI, 0), depth=0.03)

    return m.ground()


# ================================================================ 4. treehouse_safe
def treehouse_safe():
    """Woodland ranger safe gazebo (~4.2 x 3.6 x 4.2 m), open front, mossy pitched roof, lanterns, bench."""
    m = M()
    W, D = 4.1, 4.0
    hw, hd = W / 2, D / 2

    # Stone footings + raised wooden plank deck
    bx(m, W + 0.12, 0.16, D + 0.12, WOOD_D, (0, 0.08, 0), b=0.03)
    for i in range(9):
        m.box(W - 0.18, 0.02, 0.38, WOOD_L if i % 2 == 0 else WOOD, (0, 0.165, -hd + 0.28 + i * 0.43), bevel=0)

    # 4 chunky timber posts + ivy curls
    for sx in (-1, 1):
        for sz in (-1, 1):
            px, pz = sx * (hw - 0.24), sz * (hd - 0.24)
            bx(m, 0.42, 0.24, 0.42, STONE, (px, 0.26, pz), b=0.03)
            m.cyl(0.145, 0.165, 2.38, BARK, (px, 1.48, pz), seg=10, bevel=0.02)
            # Decorative climbing ivy wrap
            ivy_pts = [(px + math.cos(t * 5) * 0.18, 0.45 + t * 1.9, pz + math.sin(t * 5) * 0.18) for t in np.linspace(0, 1, 9)]
            m.tube(ivy_pts, 0.025, MOSS_D, sides=4, steps=2)
            for k in range(3, 9, 2):
                m.ball(0.085, MOSS if k % 4 else LEAF, ivy_pts[k], (1.2, 0.65, 1.0), seg=6)
            # Knee braces at top
            bx(m, 0.12, 0.62, 0.12, WOOD_D, (px - sx * 0.22, 2.36, pz), (0, 0, sx * 0.72), b=0.015)

    # Top header ring beam
    for sz in (-1, 1):
        bx(m, W - 0.1, 0.20, 0.24, WOOD_DD, (0, 2.66, sz * (hd - 0.24)), b=0.025)
    for sx in (-1, 1):
        bx(m, 0.24, 0.20, D - 0.1, WOOD_DD, (sx * (hw - 0.24), 2.66, 0), b=0.025)

    # Railings along back (-z) and sides (±x), leaving front (+z) wide open
    bx(m, W - 0.6, 0.10, 0.12, WOOD_L, (0, 0.94, -hd + 0.24), b=0.015)
    for i in range(9):
        bx(m, 0.08, 0.72, 0.08, WOOD, (-1.44 + i * 0.36, 0.54, -hd + 0.24), (0, 0, 0.08 * ((i % 2) * 2 - 1)), b=0.012)
    for sx in (-1, 1):
        bx(m, 0.12, 0.10, D - 0.6, WOOD_L, (sx * (hw - 0.24), 0.94, 0), b=0.015)
        for i in range(8):
            bx(m, 0.08, 0.72, 0.08, WOOD, (sx * (hw - 0.24), 0.54, -1.26 + i * 0.36), (0.07 * ((i % 2) * 2 - 1), 0, 0), b=0.012)

    # Cozy bench along back wall inside
    bx(m, 2.55, 0.12, 0.62, WOOD_L, (0, 0.54, -hd + 0.74), b=0.025)
    for bx_s in (-1.05, 1.05):
        bx(m, 0.14, 0.38, 0.50, WOOD_D, (bx_s, 0.34, -hd + 0.74), b=0.02)
    bx(m, 1.08, 0.12, 0.52, SAGE, (-0.56, 0.64, -hd + 0.74), b=0.04)
    bx(m, 1.08, 0.12, 0.52, GOLD, (0.56, 0.64, -hd + 0.74), b=0.04)

    # Pitched mossy four-sided pyramid roof
    m.lathe([(2.98, 2.66), (2.94, 2.80), (1.85, 3.16), (0.72, 3.48), (0.0, 3.60)], [WOOD_DD, MOSS_D, MOSS, LEAF], (0, 0, 0), (0, PI / 4, 0), seg=4, smooth=12)
    # Lush moss pads & little sculpted acorn finial
    rng = random.Random(17)
    for k in range(10):
        a = k / 10 * 2 * PI + 0.2
        rad = rng.uniform(0.75, 1.75)
        y_m = 3.48 - rad * 0.34
        m.ball(rng.uniform(0.24, 0.36), MOSS if k % 2 else LEAF, (math.cos(a) * rad, y_m, math.sin(a) * rad), (1.3, 0.42, 1.1), seg=7)
    m.lathe([(0.0, 3.55), (0.14, 3.62), (0.16, 3.74), (0.19, 3.76), (0.15, 3.84), (0.05, 3.92), (0.0, 3.98)], [WOOD_L, WOOD_L, WOOD_DD, WOOD_DD, WOOD_DD], seg=10)

    # 4 hanging warm lanterns tucked under the eaves
    for sx in (-1, 1):
        for sz in (-1, 1):
            lantern(m, (sx * 1.48, 2.34, sz * 1.48), scale=0.80, chain=0.14)

    return m.ground()


# ================================================================ 5. beach_gazebo
def beach_gazebo():
    """Nerja-style white & turquoise beach safe pergola (~4.6 x 3.2 x 4.2 m), scalloped striped awning, bulbs."""
    m = M()
    W, D = 4.4, 4.0
    hw, hd = W / 2, D / 2

    # Crisp sun-bleached sandy-stone deck pad
    bx(m, W + 0.16, 0.14, D + 0.16, WHITE, (0, 0.07, 0), b=0.03)
    bx(m, W - 0.12, 0.04, D - 0.12, SAND, (0, 0.14, 0), b=0.015)

    # 4 crisp whitewashed corner posts with turquoise collars
    for sx in (-1, 1):
        for sz in (-1, 1):
            px, pz = sx * (hw - 0.22), sz * (hd - 0.22)
            bx(m, 0.36, 0.22, 0.36, TURQ, (px, 0.25, pz), b=0.03)
            bx(m, 0.22, 2.52, 0.22, WHITE, (px, 1.56, pz), b=0.03)
            bx(m, 0.30, 0.10, 0.30, TURQ, (px, 2.74, pz), b=0.02)
            # Corner diagonal pergola braces
            bx(m, 0.12, 0.72, 0.14, WHITE, (px - sx * 0.26, 2.50, pz), (0, 0, sx * 0.78), b=0.015)
            bx(m, 0.14, 0.72, 0.12, WHITE, (px, 2.50, pz - sz * 0.26), (-sz * 0.78, 0, 0), b=0.015)

    # Pergola perimeter header beams + cross rafters
    for sz in (-1, 1):
        bx(m, W + 0.18, 0.20, 0.22, WHITE, (0, 2.86, sz * (hd - 0.22)), b=0.025)
    for sx in (-1, 1):
        bx(m, 0.22, 0.20, D + 0.18, WHITE, (sx * (hw - 0.22), 2.86, 0), b=0.025)
    for i in range(7):
        bx(m, 0.10, 0.12, D + 0.32, soft(TURQ, 0.28), (-1.92 + i * 0.64, 2.98, 0), b=0.015)

    # Scalloped turquoise & white striped pitched canopy awning on top
    stripes = 9
    ew = (W + 0.34) / stripes
    for i in range(stripes):
        c = TURQ if i % 2 == 0 else WHITE
        xc = -(W + 0.34) / 2 + (i + 0.5) * ew
        for sz in (-1, 1):
            bx(m, ew + 0.008, 0.06, 2.28, c, (xc, 3.09, sz * 1.04), (sz * 0.16, 0, 0), b=0)
            # Scalloped valance hanging flap
            hem = [(-ew / 2, 0), (-ew / 2, -0.14)] + [(-math.cos(t) * ew / 2, -0.14 - math.sin(t) * 0.12) for t in np.linspace(0, PI, 5)][1:-1] + [(ew / 2, -0.14), (ew / 2, 0)]
            m.prism(hem, 0.04, dark(c, 0.94), (xc, 2.92, sz * (hd + 0.14)))
    bx(m, W + 0.38, 0.12, 0.18, WHITE, (0, 3.26, 0), b=0.03)

    # Warm glowing festoon string bulbs crisscrossing underneath + along front/back eaves
    for z in (-hd + 0.25, 0.0, hd - 0.25):
        pts = [(-1.95 + i * 0.65, 2.74 - 0.18 * math.sin(i / 6 * PI), z) for i in range(7)]
        m.tube(pts, 0.014, CHAR, sides=4, curve=True, steps=2, caps=False)
        for p in pts[1:-1]:
            bulb(m, 0.055, (p[0], p[1] - 0.05, p[2]), LIT)

    # Little white planter pots with pink bougainvillea blooms on back corners
    for sx in (-1, 1):
        px, pz = sx * 1.56, -1.42
        m.lathe([(0.0, 0.16), (0.20, 0.16), (0.26, 0.48), (0.28, 0.54), (0.22, 0.54)], WHITE, (px, 0, pz), seg=12)
        for k in range(5):
            a = k * 2 * PI / 5
            m.ball(0.14, MOSS if k % 2 else LEAF, (px + math.cos(a) * 0.11, 0.62, pz + math.sin(a) * 0.11), seg=7)
            m.ball(0.085, PINK if k % 2 else 0xe9628f, (px + math.cos(a + 0.4) * 0.14, 0.72, pz + math.sin(a + 0.4) * 0.14), seg=6)

    return m.ground()


# ================================================================ 6. clock_tower
def clock_tower():
    """Quirky stone & timber clocktower (~3.8 x 9.5 x 3.8 m), glowing dials, open belfry arch, sloped spire."""
    m = M()

    # Heavy stepped stone base plinth
    bx(m, 3.65, 0.36, 3.65, STONE_D, (0, 0.18, 0), b=0.05)
    bx(m, 3.25, 0.34, 3.25, STONE, (0, 0.52, 0), b=0.04)

    # Tapered stone tower shaft (y = 0.68 .. 5.20), axis-aligned rounded square
    m.loft([
        (0.68, 1.48, 1.48), (2.8, 1.32, 1.32), (5.25, 1.18, 1.18),
    ], STONE_L, seg=16, power=12.0, curve=False, smooth=18)
    # Corner sandstone quoins for crisp silhouette
    for sx in (-1, 1):
        for sz in (-1, 1):
            for yi in range(8):
                yy = 0.95 + yi * 0.54
                rr_s = 1.44 - yi * 0.036
                bx(m, 0.34, 0.26, 0.34, STONE_D if yi % 2 else STONE, (sx * rr_s, yy, sz * rr_s), b=0.025)

    # Quirky arched wooden door on +z with brick voussoirs
    m.prism(arch(1.42, 2.02, 0.65), 0.22, BRICK, (0, 0.68, 1.46), bevel=0.02)
    m.prism(arch(1.06, 1.78, 0.52), 0.16, WOOD_D, (0, 0.68, 1.52), bevel=0.015)
    bx(m, 0.06, 1.60, 0.04, WOOD_DD, (0, 1.48, 1.60), b=0.008)
    m.ball(0.06, BRASS, (0.28, 1.32, 1.62), seg=7)
    for sx in (-1, 1):
        lantern(m, (sx * 0.96, 1.92, 1.62), scale=0.72, chain=0.0)

    # Narrow arched glowing lancet windows on mid shaft
    for i in range(4):
        a = i * PI / 2
        g = M()
        g.prism(arch(0.62, 1.18, 0.30), 0.16, WOOD_DD, (0, 0, 0), bevel=0.015)
        flat(g, arch(0.42, 1.02, 0.22), LIT, (0, 0.04, 0.088))
        bx(g, 0.05, 0.98, 0.03, WOOD_DD, (0, 0.54, 0.10), b=0.006)
        bx(g, 0.44, 0.05, 0.03, WOOD_DD, (0, 0.52, 0.10), b=0.006)
        m.put(g, (math.sin(a) * 1.24, 3.35, math.cos(a) * 1.24), ry=a)

    # Corbeled overhanging timber clock chamber (y = 5.20 .. 7.15)
    bx(m, 2.75, 0.26, 2.75, WOOD_DD, (0, 5.25, 0), b=0.03)
    for s in (-1, 1):
        for o in (-0.95, 0.0, 0.95):
            bx(m, 0.18, 0.42, 0.24, WOOD_D, (o, 5.00, s * 1.26), (s * 0.35, 0, 0), b=0.02)
            bx(m, 0.24, 0.42, 0.18, WOOD_D, (s * 1.26, 5.00, o), (0, 0, -s * 0.35), b=0.02)
    bx(m, 2.95, 1.78, 2.95, CREAM, (0, 6.24, 0), b=0.04)
    for sx in (-1, 1):
        for sz in (-1, 1):
            bx(m, 0.26, 1.88, 0.26, WOOD_D, (sx * 1.44, 6.24, sz * 1.44), b=0.025)
    bx(m, 3.22, 0.20, 3.22, WOOD_DD, (0, 7.16, 0), b=0.03)

    # 4 huge glowing clock dials on front/sides/back
    for i in range(4):
        a = i * PI / 2
        g = M()
        g.lathe([(0.78, 0), (0.78, 0.10), (0.66, 0.12), (0.64, 0.06)], BRASS, (0, 0, 0), X90, seg=24)
        flat(g, circle(0.68, 20), LIT, (0, 0, 0.072))
        for hi in range(12):
            ha = hi * PI / 6
            quad(g, 0.065 if hi % 3 == 0 else 0.036, 0.14 if hi % 3 == 0 else 0.085, INK, (math.sin(ha) * 0.52, math.cos(ha) * 0.52, 0.084), (0, 0, -ha))
        # Clock hands (~10:10 cheerful smile!)
        bx(g, 0.075, 0.34, 0.04, INK, (-0.12, 0.12, 0.105), (0, 0, 0.90), b=0.008)
        bx(g, 0.055, 0.48, 0.04, RED_D, (0.17, 0.15, 0.118), (0, 0, -0.82), b=0.008)
        g.ball(0.08, BRASS, (0, 0, 0.135), (1, 1, 0.55), seg=10)
        m.put(g, (math.sin(a) * 1.48, 6.26, math.cos(a) * 1.48), ry=a)

    # Open arched belfry gallery (y = 7.26 .. 8.20) with shiny hanging brass bell
    for sx in (-1, 1):
        for sz in (-1, 1):
            bx(m, 0.32, 0.96, 0.32, WOOD_D, (sx * 1.12, 7.72, sz * 1.12), b=0.025)
    m.lathe([(0.0, 7.36), (0.38, 7.36), (0.44, 7.42), (0.30, 7.56), (0.24, 7.90), (0.12, 8.06), (0.0, 8.12)], BRASS, (0, 0, 0), seg=16, smooth=60)
    m.ball(0.09, GOLD_L, (0, 7.34, 0), seg=8)
    m.cyl(0.04, 0.04, 0.25, CHAR, (0, 8.14, 0), seg=6, bevel=0)

    # Quirky sloped storybook spire roof reaching ~9.5 m
    m.lathe([
        (1.88, 8.14), (1.84, 8.24), (1.30, 8.58), (0.82, 8.94),
        (0.42, 9.26), (0.14, 9.48), (0.0, 9.52),
    ], [SLATE_D, TEAL_D, SLATE, TEAL_D, SLATE_D], (0, 0, 0), (0, PI / 4, 0), seg=8, smooth=18)
    m.lathe([(0.0, 9.46), (0.12, 9.52), (0.05, 9.60), (0.10, 9.68), (0.0, 9.90)], GOLD, seg=10)
    m.star(0.20, 0.04, GOLD_L, (0, 9.92, 0), bevel=0.008)

    return m.ground()


# ================================================================ 7. bubble_lab
def bubble_lab():
    """Professor Z's rounded cottage (~5.8 x 4.2 x 4.8 m), turquoise dome, brass pipes, giant bubble cauldron."""
    m = M()

    # Main rounded stone-base cottage cylinder + soft lofted body (slightly offset to -x so cauldron sits neatly on front-right!)
    cx, cz = -0.35, -0.25
    m.lathe([(0.0, 0.0), (2.22, 0.0), (2.22, 0.56), (2.08, 0.64)], [STONE_D, STONE, STONE_L], (cx, 0, cz), seg=24, smooth=35)
    m.loft([
        (0.60, 2.08, 2.02, cx, cz),
        (1.55, 2.24, 2.18, cx, cz),
        (2.45, 2.12, 2.08, cx, cz),
    ], CREAM, seg=24, smooth=65)
    # Cheerful lilac trim belt
    m.torus(2.22, 0.09, LILAC, (cx, 1.50, cz), seg=24, sides=8)
    m.torus(2.14, 0.11, WOOD_D, (cx, 2.46, cz), seg=24, sides=8)

    # Ribbed turquoise dome roof!
    dome_prof = [(2.38, 2.42), (2.42, 2.58), (2.26, 2.98), (1.84, 3.44), (1.20, 3.82), (0.50, 4.06), (0.0, 4.14)]
    m.lathe(dome_prof, [TEAL_D, TURQ, TURQ, soft(TURQ, 0.25), TURQ_L, TURQ_L], (cx, 0, cz), seg=24, smooth=55)
    for k in range(8):
        a = k * PI / 4
        rpts = [(cx + math.sin(a) * r, y, cz + math.cos(a) * r) for r, y in dome_prof[1:-1]]
        m.tube(rpts, 0.045, BRASS, sides=6, curve=True, steps=2)
    # Spire finial & floating soap bubbles crowning the dome
    m.lathe([(0.0, 4.06), (0.28, 4.10), (0.14, 4.24), (0.06, 4.44), (0.0, 4.50)], BRASS, (cx, 0, cz), seg=12)
    for dx, dy, dz, br, bc in ((0.0, 4.60, 0.0, 0.22, TURQ_L), (0.22, 4.78, 0.12, 0.14, PINK_L), (-0.18, 4.86, -0.06, 0.11, BLUE_L)):
        m.ball(br, bc, (cx + dx, dy, cz + dz), seg=12)

    # Whimsical arched door facing +z with awning trim
    d_at = (cx, 0.0, cz + 2.02)
    m.prism(arch(1.42, 2.08, 0.65), 0.34, WOOD_DD, d_at, bevel=0.03)
    m.prism(arch(1.16, 1.92, 0.56), 0.22, TURQ, (d_at[0], 0.02, d_at[2] + 0.06), bevel=0.02)
    m.lathe([(0.24, 0), (0.24, 0.07), (0.18, 0.08)], BRASS, (d_at[0], 1.32, d_at[2] + 0.16), X90, seg=14)
    flat(m, circle(0.18, 12), LIT, (d_at[0], 1.32, d_at[2] + 0.21))
    m.ball(0.065, GOLD, (d_at[0] + 0.36, 0.96, d_at[2] + 0.20), seg=8)
    # Stone front step
    bx(m, 1.56, 0.14, 0.62, STONE_L, (d_at[0], 0.07, d_at[2] + 0.34), b=0.03)

    # Round glowing brass-rimmed porthole windows
    for ang in (-0.98, 0.95, 2.25, -2.25):
        wx, wz = cx + math.sin(ang) * 2.18, cz + math.cos(ang) * 2.18
        g = M()
        g.lathe([(0.48, 0), (0.48, 0.14), (0.36, 0.17), (0.34, 0.08)], BRASS, (0, 0, 0), X90, seg=18)
        flat(g, circle(0.36, 14), LIT, (0, 0, 0.10))
        bx(g, 0.055, 0.70, 0.04, COPPER_D, (0, 0, 0.125), b=0.008)
        bx(g, 0.70, 0.055, 0.04, COPPER_D, (0, 0, 0.125), b=0.008)
        m.put(g, (wx, 1.58, wz), ry=ang)

    # Chunky brass & copper pipes snaking out left & right walls + chimney funnel
    m.tube([
        (cx - 1.92, 1.85, cz + 0.4), (cx - 2.48, 1.95, cz + 0.4),
        (cx - 2.55, 2.95, cz + 0.2), (cx - 2.02, 3.35, cz + 0.0),
    ], 0.13, COPPER, sides=10, steps=4)
    m.torus(0.16, 0.04, BRASS, (cx - 2.55, 2.45, cz + 0.3), seg=12, sides=6)
    m.tube([
        (cx - 1.45, 3.35, cz - 0.8), (cx - 1.52, 4.18, cz - 0.8),
    ], 0.20, COPPER_D, sides=12, curve=False)
    m.lathe([(0.22, 4.12), (0.36, 4.28), (0.32, 4.34)], BRASS, (cx - 1.52, 0, cz - 0.8), seg=12)
    # Bubble puffs out of chimney pipe
    for dx, dy, br, bc in ((0.0, 4.50, 0.22, TURQ_L), (-0.18, 4.78, 0.15, BLUE_L), (0.14, 4.92, 0.12, PINK_L)):
        m.ball(br, bc, (cx - 1.52 + dx, dy, cz - 0.8), seg=10)

    # Pipe running from right side of cottage straight down into giant cauldron
    kx, kz = 1.95, 1.45
    m.tube([
        (cx + 1.98, 2.02, cz + 0.65), (cx + 2.52, 2.02, cz + 1.05),
        (kx, 1.82, kz - 0.15), (kx, 1.24, kz),
    ], 0.12, COPPER, sides=10, steps=4)

    # Giant bubbling rainbow soap cauldron in front-right
    m.lathe([
        (0.0, 0.04), (0.62, 0.04), (0.95, 0.36), (1.02, 0.78),
        (0.84, 1.08), (0.96, 1.18), (0.92, 1.26), (0.76, 1.22), (0.72, 1.08),
    ], [CHAR, CHAR, 0x4c4a58, 0x4c4a58, BRASS, BRASS, BRASS, CHAR], (kx, 0, kz), seg=18, smooth=45)
    for k in range(3):
        a = k * 2 * PI / 3 + 0.4
        m.ball(0.14, CHAR, (kx + math.cos(a) * 0.62, 0.10, kz + math.sin(a) * 0.62), (1.1, 0.75, 1.1), seg=8)
    # Rainbow foam bubbles overflowing cauldron rim
    foam = [
        (0.0, 1.16, 0.0, 0.46, TURQ_L), (-0.36, 1.22, 0.24, 0.28, PINK_L),
        (0.35, 1.24, 0.18, 0.26, YEL), (0.12, 1.38, -0.26, 0.30, LILAC),
        (-0.24, 1.48, -0.05, 0.22, BLUE_L), (0.30, 1.56, -0.10, 0.18, WHITE),
        (0.04, 1.72, 0.14, 0.15, PINK_L), (-0.12, 1.90, 0.0, 0.11, TURQ_L),
    ]
    for dx, dy, dz, br, bc in foam:
        m.ball(br, bc, (kx + dx, dy, kz + dz), seg=10)

    return m.ground()


# ================================================================ 8. garlic_stand
def garlic_stand():
    """Striped-awning timber garlic-bread bakery kiosk (~5.0 x 3.3 x 3.6 m), counter, garlic garlands, sign."""
    m = M()
    W, D = 4.6, 2.5

    # Floor pad & chunky timber counter base
    bx(m, W + 0.18, 0.12, D + 0.28, WOOD_DD, (0, 0.06, 0), b=0.02)
    bx(m, W, 1.02, D, WOOD, (0, 0.57, -0.08), b=0.03)
    # Vertical plank paneling on front
    for i in range(13):
        bx(m, 0.30, 0.88, 0.06, WOOD_L if i % 2 else WOOD, (-W / 2 + 0.22 + i * 0.34, 0.56, D / 2 - 0.06), b=0.01)

    # Back wall & side corner posts supporting header & sign
    bx(m, W, 2.15, 0.24, CREAM, (0, 1.62, -D / 2 + 0.04), b=0.03)
    for s in (-1, 1):
        bx(m, 0.22, 2.28, 0.22, WOOD_D, (s * (W / 2 - 0.12), 1.66, D / 2 - 0.18), b=0.025)
        bx(m, 0.22, 2.28, 0.22, WOOD_D, (s * (W / 2 - 0.12), 1.66, -D / 2 + 0.08), b=0.025)
    bx(m, W + 0.14, 0.26, D + 0.12, WOOD_DD, (0, 2.74, -0.06), b=0.03)

    # Wide wooden serving counter top (+z) with bread baskets & golden loaves
    bx(m, W + 0.26, 0.12, 0.86, WOOD_L, (0, 1.12, D / 2 + 0.06), b=0.025)
    # Baked garlic bread loaves & herb dish
    for bx_p in (-1.35, -0.65, 0.72):
        bx(m, 0.58, 0.18, 0.42, WOOD_D, (bx_p, 1.24, D / 2 + 0.04), b=0.03)
        for lo in (-0.12, 0.12):
            m.ball(0.11, 0xe5a44d, (bx_p + lo, 1.33, D / 2 + 0.04), (0.85, 0.58, 1.55), seg=10)
            m.box(0.12, 0.02, 0.04, 0xf7e19c, (bx_p + lo, 1.39, D / 2 + 0.04), (0, 0.3, 0), bevel=0)
    # Little cream garlic pot on counter
    m.lathe([(0.0, 1.18), (0.14, 1.18), (0.16, 1.32), (0.11, 1.38)], WHITE, (1.52, 0, D / 2 + 0.06), seg=10)
    garlic_bulb(m, (1.52, 1.38, D / 2 + 0.06), s=0.95)

    # Back shelf inside with extra loaves + warm hanging bulb
    bx(m, W - 0.5, 0.08, 0.42, WOOD_L, (0, 1.72, -D / 2 + 0.32), b=0.015)
    for i in range(5):
        m.ball(0.12, 0xdd9a44, (-1.5 + i * 0.75, 1.84, -D / 2 + 0.32), (1.35, 0.65, 0.85), seg=8)
    lantern(m, (0, 2.22, 0.0), scale=0.85, chain=0.14)

    # Striped scalloped awning sloping cleanly over the front counter
    awning(m, W + 0.44, 1.25, RED, CREAM, (0, 2.66, D / 2 - 0.06), drop=0.46, pitch=0.38, struts=True, scallop=True)

    # Braided hanging garlic bulb garlands across the front beam!
    g_pts = [(-2.02 + i * 0.505, 2.18 - 0.14 * math.sin(i / 8 * PI), D / 2 + 0.62) for i in range(9)]
    m.tube(g_pts, 0.022, SAND_D, sides=5, curve=True, steps=2)
    for p in g_pts[1:-1]:
        garlic_bulb(m, (p[0], p[1] - 0.24, p[2]), s=1.18, r=(0.08, 0.3, 0.0))
    for s in (-1, 1):
        for gy in (1.55, 1.82, 2.09):
            garlic_bulb(m, (s * 2.18, gy - 0.12, D / 2 + 0.08), s=1.05, r=(0, s * 0.4, 0))

    # Wooden signboard mounted proudly above the awning with raised GARLIC text
    bx(m, 3.12, 0.72, 0.16, WOOD_DD, (0, 3.12, D / 2 - 0.14), b=0.04)
    bx(m, 2.86, 0.54, 0.08, GOLD, (0, 3.12, D / 2 - 0.06), b=0.02)
    word(m, 'GARLIC', 0.32, RED_D, (0, 3.11, D / 2 + 0.01), depth=0.045)
    for s in (-1, 1):
        m.ball(0.11, GARLIC, (s * 1.24, 3.12, D / 2 + 0.02), (1.0, 1.0, 0.65), seg=8)

    return m.ground()


# ================================================================ 9. shipwreck_fort
def shipwreck_fort():
    """Cartoon pirate ship bow stuck in sand (~7.0 x 4.8 x 4.4 m). Walkable flat deck at y=0.72, open stern steps at -x."""
    m = M()

    # Sculpted golden sand dune mound base (y = 0 .. 0.36)
    m.loft([
        (0.0, 3.45, 2.15, 0.0, 0.0),
        (0.16, 3.22, 1.98, 0.08, 0.0),
        (0.32, 2.55, 1.50, 0.15, 0.0),
    ], SAND, seg=22, smooth=55)
    # Little sand starfish & seashells tucked around hull
    for sx, sz, sc in ((-2.3, 1.55, CORAL), (2.25, 1.25, PINK), (0.85, 1.72, GOLD)):
        m.star(0.20, 0.06, sc, (sx, 0.18, sz), (-PI / 2, 0.3, 0), inner=0.45, bevel=0.01)

    # Planked pirate ship hull stretching along X (bow soaring at +x, flat walkable deck at y=0.72!)
    hull_prof = [
        (0.12, 2.05, 0.92, -0.15, 0.0),
        (0.45, 2.48, 1.26, -0.05, 0.0),
        (0.76, 2.75, 1.40, 0.10, 0.0),
    ]
    m.loft(hull_prof, WOOD_D, seg=22, smooth=35, power=2.6)
    # Flared upturned bow prow rising cleanly on +x
    m.loft([
        (0.74, 0.95, 1.15, 2.15, 0.0),
        (1.38, 0.92, 0.78, 2.58, 0.0),
        (1.88, 0.65, 0.42, 2.95, 0.0),
    ], WOOD, seg=14, smooth=35, power=2.3)
    # Bowsprit timber pole pointing diagonally +x up!
    m.cyl(0.08, 0.14, 1.95, WOOD_DD, (3.25, 2.26, 0.0), (0, 0, -1.16), seg=10, bevel=0.015)
    # Golden star figurehead emblem on bow
    m.star(0.32, 0.12, GOLD, (3.18, 1.38, 0.0), (0, PI / 2, 0), bevel=0.02)

    # Flat walkable wooden main deck at y = 0.72 m
    bx(m, 4.75, 0.08, 2.48, WOOD_L, (-0.12, 0.68, 0.0), b=0.02)
    for i in range(6):
        m.box(4.55, 0.012, 0.34, WOOD_L if i % 2 else mix(WOOD_L, WOOD, 0.35), (-0.12, 0.722, -0.95 + i * 0.38), bevel=0)

    # Waist-high curved planked gunwale side walls (±z) with brass portholes
    for sz in (-1, 1):
        bx(m, 4.45, 0.62, 0.18, WOOD, (-0.05, 1.02, sz * 1.24), b=0.025)
        bx(m, 4.55, 0.11, 0.24, WOOD_DD, (-0.05, 1.36, sz * 1.24), b=0.02)
        for px in (-1.2, 0.0, 1.2):
            m.lathe([(0.16, 0), (0.16, 0.06), (0.11, 0.07)], BRASS, (px, 0.96, sz * 1.34), X90 if sz > 0 else (-PI / 2, 0, 0), seg=12)
            flat(m, circle(0.11, 10), INK, (px, 0.96, sz * 1.375), (0, 0 if sz > 0 else PI, 0))

    # Open stern boarding ramp/steps on -x leading up to deck y = 0.72 m
    for si in range(4):
        sx = -2.55 - (3 - si) * 0.28
        sh = 0.18 * (si + 1)
        bx(m, 0.32, sh, 1.55, WOOD_L if si % 2 else WOOD, (sx, sh / 2, 0), b=0.02)

    # Ship's wooden wheel & helm pedestal on deck (x = -0.95)
    hx = -1.05
    bx(m, 0.34, 0.86, 0.34, WOOD_DD, (hx, 1.15, 0.0), b=0.03)
    wheel = M()
    wheel.torus(0.38, 0.045, WOOD_D, (0, 0, 0), (0, PI / 2, 0), seg=16, sides=6)
    for k in range(8):
        a = k * PI / 4
        wheel.cyl(0.026, 0.022, 0.98, WOOD_L, (0, 0, 0), (a, 0, 0), seg=6, bevel=0)
    wheel.ball(0.08, BRASS, (0, 0, 0), seg=8)
    m.put(wheel, (hx + 0.24, 1.48, 0.0))

    # Timber mast, cross-yard, striped sail, crow's nest, and colorful fluttering pennants!
    mx = 0.85
    m.cyl(0.14, 0.20, 3.85, WOOD_DD, (mx, 2.58, 0.0), seg=12, bevel=0.02)
    # Round wooden crow's nest basket
    m.lathe([(0.0, 3.16), (0.50, 3.16), (0.62, 3.64), (0.54, 3.66), (0.44, 3.24)], [WOOD_D, WOOD, WOOD_DD, WOOD_D], (mx, 0, 0), seg=14)
    # Cross-yard & cheerful puffed striped sail
    m.cyl(0.06, 0.06, 2.75, WOOD_D, (mx, 2.66, 0.0), X90, seg=8, bevel=0.01)
    for i in range(5):
        zc = -1.02 + i * 0.51
        sc = CREAM if i % 2 == 0 else RED
        bx(m, 0.08, 1.05, 0.50, sc, (mx + 0.14, 2.12, zc), (0, 0, 0.12), b=0.01)
    # Colorful pennants string + top mast flag reaching ~4.8 m
    m.prism([(0, 0.20), (0, -0.20), (0.78, 0.0)], 0.04, GOLD, (mx + 0.10, 4.54, 0.0))
    for k, pc in enumerate((RED, TEAL, GOLD, PINK, BLUE_L)):
        tx = mx - 0.55 - k * 0.52
        ty = 3.55 - k * 0.22
        m.prism([(-0.16, 0.0), (0.16, 0.0), (0.0, -0.34)], 0.03, pc, (tx, ty, 0.0))

    # Wooden barrel & coiled rope prop on deck corner
    m.lathe([(0.0, 0.72), (0.24, 0.72), (0.29, 1.02), (0.24, 1.32), (0.0, 1.32)], WOOD_D, (1.28, 0, -0.78), seg=12)
    for ry in (0.86, 1.18):
        m.torus(0.275, 0.024, CHAR, (1.28, ry, -0.78), seg=12, sides=5)

    return m.ground()


# ================================================================ 10. disco_stage
def disco_stage():
    """Neon-checker dance deck (~5.6 x 3.9 x 4.4 m). Flat walkable deck EXACTLY at y = 0.22 m."""
    m = M()
    W, D = 5.6, 4.4
    deck_y = 0.22

    # Beveled metallic step edge & deck base
    bx(m, W, deck_y - 0.02, D, CHAR, (0, (deck_y - 0.02) / 2, 0), b=0.05)
    bx(m, W - 0.18, 0.025, D - 0.18, SLATE_D, (0, deck_y - 0.012, 0), b=0.01)
    # Glowing perimeter neon trim rails
    for sz in (-1, 1):
        bx(m, W - 0.06, 0.045, 0.09, LIT, (0, deck_y - 0.018, sz * (D / 2 - 0.06)), b=0.01)
    for sx in (-1, 1):
        bx(m, 0.09, 0.045, D - 0.06, LIT, (sx * (W / 2 - 0.06), deck_y - 0.018, 0), b=0.01)

    # Flush neon checkerboard dance tiles right at y = 0.22 m
    nx, nz = 8, 6
    tw, td = (W - 0.42) / nx, (D - 0.42) / nz
    tile_cols = [PINK, TURQ, YEL, LILAC, BLUE_L, LIT]
    for ix in range(nx):
        for iz in range(nz):
            tc = tile_cols[(ix * 2 + iz * 3) % len(tile_cols)]
            px = -(W - 0.42) / 2 + (ix + 0.5) * tw
            pz = -(D - 0.42) / 2 + (iz + 0.5) * td
            m.box(tw - 0.04, 0.016, td - 0.04, tc, (px, deck_y - 0.008, pz), bevel=0)

    # Twin chunky speaker stacks on back corners
    for sx in (-1, 1):
        bx_p, bz_p = sx * 2.15, -1.55
        bx(m, 0.88, 1.56, 0.72, CHAR, (bx_p, deck_y + 0.78, bz_p), (0, -sx * 0.26, 0), b=0.04)
        for wy, wr in ((deck_y + 0.46, 0.28), (deck_y + 1.12, 0.22)):
            g = M()
            g.lathe([(wr + 0.03, 0), (wr + 0.03, 0.05), (wr - 0.03, 0.06), (wr - 0.05, 0.02)], GOLD, (0, 0, 0), X90, seg=14)
            g.ball(wr * 0.82, SLATE_D, (0, 0, 0.0), (1, 1, 0.35), seg=10)
            g.ball(wr * 0.32, INK, (0, 0, 0.06), (1, 1, 0.5), seg=8)
            m.put(g, (bx_p + math.sin(-sx * 0.26) * 0.36, wy, bz_p + math.cos(-sx * 0.26) * 0.36), ry=-sx * 0.26)

    # Metallic truss arch spanning across the back
    tz = -1.42
    for sx in (-1, 1):
        ax = sx * 2.38
        for ox, oz in ((-0.12, -0.12), (0.12, -0.12), (-0.12, 0.12), (0.12, 0.12)):
            m.cyl(0.035, 0.035, 3.35, STEEL, (ax + ox, deck_y + 1.67, tz + oz), seg=6, bevel=0)
        for ryi in range(6):
            yy = deck_y + 0.32 + ryi * 0.54
            bx(m, 0.26, 0.04, 0.26, STEEL_D, (ax, yy, tz), b=0.008)
    # Overhead truss beam
    for oy, oz in ((-0.12, -0.12), (0.12, -0.12), (-0.12, 0.12), (0.12, 0.12)):
        m.cyl(0.035, 0.035, 5.04, STEEL, (0, 3.68 + oy, tz + oz), (0, 0, PI / 2), seg=6, bevel=0)
    for xi in range(10):
        bx(m, 0.05, 0.28, 0.28, STEEL_D, (-2.2 + xi * 0.49, 3.68, tz), b=0.008)

    # Colorful stage spotlight cans along truss
    for xi, lc in ((-1.7, PINK), (-0.85, TURQ), (0.85, GOLD), (1.7, LILAC)):
        m.cyl(0.12, 0.09, 0.26, CHAR, (xi, 3.44, tz + 0.18), (0.7, 0, 0), seg=10, bevel=0.01)
        m.ball(0.095, lc, (xi, 3.34, tz + 0.26), (1, 1, 0.5), seg=8)

    # Big faceted disco ball suspended under arch center!
    m.cyl(0.022, 0.022, 0.62, STEEL, (0, 3.26, tz + 0.18), seg=6, bevel=0)
    ball_m = M()
    ball_m.ball(0.46, STEEL, (0, 0, 0), seg=12)
    # Recolor facets for dazzling mirror shimmer (no pure white!)
    for i in range(len(ball_m.c)):
        cols = ball_m.c[i].reshape(-1, 3, 3)
        for ti in range(len(cols)):
            cols[ti] = rgb([WHITE, STEEL, BLUE_L, LIT][(ti * 5 + i) % 4])
        ball_m.c[i] = cols.reshape(-1, 3)
    m.put(ball_m, (0, 2.74, tz + 0.18))

    return m.ground()


# ================================================================ 11. cute_tomb
def cute_tomb():
    """Whimsical rounded garden marker (~0.85 x 1.3 x 0.35 m) with smiling face & daisies."""
    m = M()

    # Mossy base plinth
    bx(m, 0.86, 0.16, 0.40, STONE_D, (0, 0.08, 0), b=0.03)
    bx(m, 0.78, 0.08, 0.34, STONE, (0, 0.18, 0), b=0.02)
    # Chunky rounded arched tombstone slab
    m.prism(arch(0.72, 1.06, 0.36, n=12), 0.24, STONE_L, (0, 0.20, 0), bevel=0.035)
    # Cute moss cap tuft on upper-left shoulder
    m.ball(0.14, MOSS, (-0.18, 1.18, 0.02), (1.4, 0.55, 1.0), (0, 0, 0.38), seg=8)
    m.ball(0.09, LEAF, (-0.06, 1.24, 0.04), (1.1, 0.5, 0.9), seg=7)

    # Smiling carved stone face on +z
    for s in (-1, 1):
        # Happy curved closed eyes (cute upside-down smile arcs!)
        epts = [(s * 0.15 - 0.065, 0.80, 0.125), (s * 0.15, 0.845, 0.128), (s * 0.15 + 0.065, 0.80, 0.125)]
        m.tube(epts, 0.018, INK, sides=5, steps=3)
        # Rosy carved cheek dimples
        m.ball(0.048, PINK_L, (s * 0.22, 0.70, 0.12), (1.0, 0.65, 0.35), seg=8)
    # Cute button nose
    m.ball(0.036, STONE, (0, 0.74, 0.135), (1.1, 0.9, 0.7), seg=8)
    # Big cheerful carved smile
    m.tube([(-0.16, 0.66, 0.128), (-0.08, 0.58, 0.132), (0.0, 0.56, 0.132), (0.08, 0.58, 0.132), (0.16, 0.66, 0.128)], 0.020, INK, sides=5, steps=3)
    # Tiny sculpted scroll beneath face
    m.star(0.065, 0.03, GOLD, (0, 0.40, 0.125), bevel=0.006)

    # Painted daisies nestled at the base!
    for dx, dz, ds, dp in ((-0.32, 0.18, 1.15, WHITE), (0.30, 0.20, 1.05, PINK_L), (0.14, 0.22, 0.82, YEL), (-0.18, 0.21, 0.80, WHITE)):
        m.ball(0.065, MOSS_D, (dx, 0.06, dz), (1.3, 0.55, 1.0), seg=6)
        daisy(m, (dx, 0.10, dz + 0.03), s=ds, petal=dp, r=(0.35, 0, 0))

    return m.ground()


# ================================================================ 12. siren_post
def siren_post():
    """Red/yellow mischief post (~0.6 x 2.2 x 0.6 m), glossy red push button (+z), glowing orange beacon."""
    m = M()

    # Heavy bolted base plate
    bx(m, 0.56, 0.12, 0.56, CHAR, (0, 0.06, 0), b=0.025)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.ball(0.032, STEEL, (sx * 0.21, 0.13, sz * 0.21), (1, 0.6, 1), seg=6)

    # Striped red & yellow pole (y = 0.12 .. 1.66)
    for k in range(6):
        c = RED if k % 2 == 0 else YEL
        m.cyl(0.105, 0.112, 0.265, c, (0, 0.25 + k * 0.255, 0), seg=14, bevel=0.01)
    m.torus(0.125, 0.026, CHAR, (0, 1.66, 0), seg=14, sides=6)

    # Chunky yellow push-button control box on south face (+z)
    bx(m, 0.36, 0.44, 0.24, YEL, (0, 1.16, 0.14), b=0.04)
    # Dark collar bezel + big glossy red push button facing +z
    m.lathe([(0.125, 0), (0.125, 0.035), (0.10, 0.05), (0.09, 0.02)], CHAR, (0, 1.14, 0.25), X90, seg=16)
    m.lathe([(0.088, 0), (0.088, 0.065), (0.072, 0.095), (0.0, 0.105)], [RED_D, RED, CORAL], (0, 1.14, 0.265), X90, seg=16)
    # Tiny white shine glint on button
    m.ball(0.022, WHITE, (-0.026, 1.175, 0.35), (1.0, 0.7, 0.4), seg=6)

    # Glowing orange/amber beacon dome on top (y = 1.68 .. 2.18)
    m.lathe([(0.19, 1.68), (0.21, 1.74), (0.18, 1.80)], CHAR, seg=16)
    m.lathe([(0.155, 1.80), (0.155, 2.02), (0.11, 2.13), (0.0, 2.17)], [PUMP, LIT, LIT], seg=16, smooth=55)
    for k in range(4):
        a = k * PI / 2 + PI / 4
        m.tube([(math.sin(a) * 0.175, 1.78, math.cos(a) * 0.175), (math.sin(a) * 0.16, 2.04, math.cos(a) * 0.16), (0, 2.19, 0)], 0.015, CHAR, sides=4, steps=2)
    m.ball(0.038, BRASS, (0, 2.19, 0), seg=8)

    return m.ground()


# ================================================================ 13. alarm_pad
def alarm_pad():
    """Flat walkable hazard pad (~1.6 x 0.08 x 1.6 m) with yellow-charcoal border & raised red center switch."""
    m = M()
    S = 1.6

    # Solid flat base slab
    bx(m, S, 0.052, S, CHAR, (0, 0.026, 0), b=0.012)
    # Crisp yellow hazard chevron stripes around all 4 border edges
    for side in range(4):
        g = M()
        for k in range(4):
            xs = -0.56 + k * 0.38
            bx(g, 0.19, 0.012, 0.16, YEL, (xs, 0.054, 0.70), (0, 0.42, 0), b=0.002)
        m.put(g, (0, 0, 0), ry=side * PI / 2)

    # Recessed metallic bed & corner bolt rivets
    bx(m, 1.22, 0.016, 1.22, STEEL_D, (0, 0.052, 0), b=0.004)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.ball(0.032, LIT, (sx * 0.52, 0.064, sz * 0.52), (1, 0.55, 1), seg=6)

    # Chunky raised red center switch plate
    bx(m, 0.90, 0.038, 0.90, RED, (0, 0.072, 0), b=0.015)
    bx(m, 0.74, 0.012, 0.74, CORAL, (0, 0.090, 0), b=0.004)
    m.torus(0.24, 0.022, WHITE, (0, 0.094, 0), seg=18, sides=5)
    dot(m, 0.09, LIT, (0, 0.094, 0), (1, 0.25, 1))

    return m.ground()


# ================================================================ 14. garden_bed
def garden_bed():
    """Raised timber garlic-flower planter bed (~2.8 x 0.42 x 1.5 m) with soil, garlic sprouts & blossoms."""
    m = M()
    W, D, H = 2.8, 1.5, 0.42

    # Thick stacked timber planter walls
    for z_s in (-1, 1):
        bx(m, W, H * 0.5, 0.16, WOOD, (0, H * 0.25, z_s * (D / 2 - 0.08)), b=0.025)
        bx(m, W, H * 0.5, 0.16, WOOD_L, (0, H * 0.75, z_s * (D / 2 - 0.08)), b=0.025)
    for x_s in (-1, 1):
        bx(m, 0.16, H * 0.5, D - 0.16, WOOD_D, (x_s * (W / 2 - 0.08), H * 0.25, 0), b=0.025)
        bx(m, 0.16, H * 0.5, D - 0.16, WOOD, (x_s * (W / 2 - 0.08), H * 0.75, 0), b=0.025)
    # Corner timber posts & iron brackets
    for sx in (-1, 1):
        for sz in (-1, 1):
            bx(m, 0.20, H + 0.04, 0.20, WOOD_DD, (sx * (W / 2 - 0.09), (H + 0.04) / 2, sz * (D / 2 - 0.09)), b=0.025)

    # Rich mounded garden soil
    bx(m, W - 0.26, 0.34, D - 0.26, SOIL_D, (0, 0.17, 0), b=0.02)
    m.loft([
        (0.32, W / 2 - 0.15, D / 2 - 0.15),
        (0.41, W / 2 - 0.32, D / 2 - 0.28),
    ], SOIL, seg=18, power=4.5, smooth=45)

    # Neat rows of lush garlic sprouts + cheerful blossoms
    rng = random.Random(99)
    for ix in range(5):
        px = -0.96 + ix * 0.48
        # Back row: plump garlic bulbs & tall curved green shoots
        garlic_bulb(m, (px, 0.35, -0.28), s=0.95)
        for k in range(3):
            ang = (k - 1) * 0.35 + rng.uniform(-0.1, 0.1)
            m.tube([
                (px, 0.48, -0.28),
                (px + math.sin(ang) * 0.08, 0.68, -0.28 + rng.uniform(-0.05, 0.05)),
                (px + math.sin(ang) * 0.17, 0.80, -0.28 + rng.uniform(-0.08, 0.08)),
            ], [0.028, 0.020, 0.008], MOSS if k % 2 else LEAF, sides=5, steps=3)
        # Front row: colorful flowers with leafy base tufts
        fx = px + (0.06 if ix % 2 else -0.06)
        fz = 0.26
        for k in range(3):
            a = k * 2 * PI / 3 + ix
            m.ball(0.11, MOSS_D if k % 2 else SAGE, (fx + math.cos(a) * 0.08, 0.44, fz + math.sin(a) * 0.08), (1.2, 0.55, 0.9), seg=6)
        m.tube([(fx, 0.38, fz), (fx + 0.02, 0.58, fz + 0.03)], 0.018, MOSS, sides=5, curve=False)
        daisy(m, (fx + 0.02, 0.60, fz + 0.04), s=1.45, petal=[PINK, YEL, LILAC, WHITE, CORAL][ix % 5], center=GOLD, r=(0.25, rng.uniform(-0.2, 0.2), 0))

    return m.ground()


# ================================================================ entry point
def build_arch(OUT, META):
    """Fill OUT with all 14 Zombie-level architectural & scenery models."""
    OUT['safe_cabin'] = safe_cabin()
    OUT['safe_cabin_roof'] = safe_cabin_roof()
    for fn in (
        safe_arch,
        treehouse_safe,
        beach_gazebo,
        clock_tower,
        bubble_lab,
        garlic_stand,
        shipwreck_fort,
        disco_stage,
        cute_tomb,
        siren_post,
        alarm_pad,
        garden_bed,
    ):
        OUT[fn.__name__] = fn()
    return OUT
