"""
Centered holdable/wearable props and ground-based nature/furniture models for the Zombie level.
Imported by art/zombie.py via `build_life(OUT, META)`.
Game space: metres, +x right, +y up, +z towards the south-facing camera.
Holdable/wearable props (`bubblegun`, `brain_jelly`, `garlic_bread`, `giant_pumpkin`, `potion_jar`, `z_hat`)
are centered cleanly around origin so hand-holding, wearing, and physics shapes align accurately.
All other models stand on y = 0 with `.ground()`.
Note: `0xffe2a0` (`LIT`) is auto-flagged emissive (alpha = 0.5 < 0.7) by `packages/core/src/pak.ts`.
"""
import math
import os
import random
import sys
import numpy as np

_HERE = os.path.dirname(os.path.abspath(__file__))
if _HERE not in sys.path:
    sys.path.insert(0, _HERE)
from lib import M, PI, mix, dark

X90 = (PI / 2, 0, 0)
Z90 = (0, 0, PI / 2)

# Clean warm toon palette (no pure 0x000000 or 0xffffff)
WHITE = 0xf7f1e4
CREAM = 0xefe2c6
INK = 0x323038
CHAR = 0x45424c
LIT = 0xffe2a0
LIT_HI = 0xfff0b8

WOOD = 0xb58455
WOOD_L = 0xd9b283
WOOD_D = 0x7d5234
WOOD_DD = 0x5c3b26
BARK = 0x6e4b38
BARK_D = 0x4f3528

STONE = 0xc9bfa8
STONE_L = 0xdfd6c2
STONE_D = 0x9b907d
BRASS = 0xdcb046
GOLD = 0xe6b43f
GOLD_L = 0xf5d469
STEEL = 0xbec5ca
STEEL_D = 0x838c94

TEAL = 0x3cb3a6
TURQ = 0x4fc3c0
TURQ_L = 0x9ae0db
BLUE = 0x4a94d0
BLUE_L = 0x90d0ee
GLASS = 0xa9e4eb

MOSS = 0x6a9a50
MOSS_D = 0x4b7438
SAGE = 0x749f66
LEAF = 0x86ab58
LIME = 0x9bd160
ZGREEN = 0x76b958
ZGREEN_D = 0x55913c
JADE = 0x87b398
JADE_D = 0x689179
JADE_L = 0xa8ccb4

PUMP = 0xf0862e
PUMP_D = 0xc8641d
PUMP_L = 0xf8ad4f
ORANGE = 0xf08f35
YEL = 0xf4c645
RED = 0xd64a40
RED_D = 0xa93832
CORAL = 0xe86b60
PINK = 0xec82a8
PINK_L = 0xf6b2ca
PINK_D = 0xc95a84
PLUM = 0x845aa0
PLUM_L = 0xa67bc4
LILAC = 0xb595cf
SOIL_D = 0x4b3324


def soft(c, k=0.25):
    return mix(c, WHITE, k)


def bx(m, w, h, d, c, at, r=(0, 0, 0), b=0.02, seg=1):
    return m.box(w, h, d, c, at, r, bevel=b, seg=seg)


def circle(r, n=16, x=0, y=0):
    return [(x + math.cos(i / n * 2 * PI) * r, y + math.sin(i / n * 2 * PI) * r) for i in range(n)]


def flat(m, pts, c, at=(0, 0, 0), r=(0, 0, 0)):
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
    return m.raw([(x, y, 0) for x, y in (pts if area > 0 else pts[::-1])], [tuple(range(len(pts)))], c, 0, at, r)


def ribbed_pumpkin(m, rad=0.28, height=0.40, lobes=10, c_hi=PUMP_L, c_mid=PUMP, c_lo=PUMP_D, at=(0, 0, 0), stem=True, leaf=True):
    """Parametric sculpted fairytale ribbed pumpkin standing on local y=0."""
    nu, nv = lobes * 3, 11
    pts = []
    for j in range(nv + 1):
        v = j / nv  # 0 bottom .. 1 top
        phi = v * PI
        # Slightly squashed fairytale profile with indented top & bottom poles
        base_r = math.sin(phi) * rad * (1.0 + 0.14 * math.sin(phi) ** 2)
        y = (1.0 - math.cos(phi)) * (height * 0.5)
        if v < 0.12:
            y += (0.12 - v) * height * 0.45
        elif v > 0.88:
            y -= (v - 0.88) * height * 0.65
        for i in range(nu):
            u = i / nu * 2 * PI
            rib = 1.0 + 0.11 * abs(math.sin(u * lobes * 0.5)) ** 0.72
            if j in (0, nv):
                pts.append((0.0, y, 0.0))
            else:
                pts.append((math.sin(u) * base_r * rib, y, math.cos(u) * base_r * rib))
    f, cols = [], []
    for j in range(nv):
        for i in range(nu):
            i2 = (i + 1) % nu
            u_mid = (i + 0.5) / nu * 2 * PI
            crest = abs(math.sin(u_mid * lobes * 0.5))
            c = c_lo if crest < 0.30 else (c_hi if j >= nv // 2 and crest > 0.72 else c_mid)
            if j == 0:
                f.append((0, (j + 1) * nu + i2, (j + 1) * nu + i))
            elif j == nv - 1:
                f.append((j * nu + i, j * nu + i2, nv * nu))
            else:
                f.append((j * nu + i, j * nu + i2, (j + 1) * nu + i2, (j + 1) * nu + i))
            cols.append(c)
    m.raw(pts, f, cols, 65, at)
    ax, ay, az = at
    if stem:
        s_pts = [
            (ax, ay + height * 0.84, az),
            (ax + rad * 0.06, ay + height * 1.06, az - rad * 0.04),
            (ax + rad * 0.24, ay + height * 1.24, az - rad * 0.12),
            (ax + rad * 0.38, ay + height * 1.18, az - rad * 0.18),
        ]
        m.tube(s_pts, [rad * 0.17, rad * 0.13, rad * 0.09, rad * 0.055], MOSS_D, sides=7, steps=3)
    if leaf:
        m.ball(rad * 0.28, MOSS, (ax - rad * 0.24, ay + height * 0.94, az + rad * 0.16), (1.2, 0.26, 0.85), (0.25, 0.5, 0.35), seg=8)
        m.tube([
            (ax + rad * 0.08, ay + height * 0.94, az + rad * 0.06),
            (ax + rad * 0.36, ay + height * 0.98, az + rad * 0.28),
            (ax + rad * 0.50, ay + height * 0.88, az + rad * 0.22),
            (ax + rad * 0.42, ay + height * 0.84, az + rad * 0.34),
        ], rad * 0.032, LEAF, sides=5, steps=3)


def daisy(m, at, s=1.0, petal=WHITE, center=GOLD, r=(0, 0, 0)):
    g = M()
    for i in range(6):
        a = i * PI / 3
        g.raw(
            [(0, 0.018, 0), (0, 0, 0.036), (0.036, 0, 0), (0, 0, -0.036), (-0.036, 0, 0), (0, -0.018, 0)],
            [(0, j, j % 4 + 1) for j in (1, 2, 3, 4)] + [(5, j % 4 + 1, j) for j in (1, 2, 3, 4)],
            petal, 75, (math.cos(a) * 0.044, 0.015, math.sin(a) * 0.044), (0, 0, 0), (1.05, 0.9, 1.05),
        )
    g.ball(0.030, center, (0, 0.026, 0), (1, 0.65, 1), seg=6)
    return m.put(g, at, r=r, s=s)


# ================================================================ 1. bubblegun (centered, faces +z)
def bubblegun():
    """Cute toy pastel-turquoise & yellow bubble blaster with round soap tank & nozzle ring (+z)."""
    m = M()
    # Chunky ergonomic grip handle (-z)
    bx(m, 0.085, 0.22, 0.11, YEL, (0, -0.09, -0.14), (0.28, 0, 0), b=0.028, seg=2)
    # Trigger guard & coral trigger
    m.torus(0.065, 0.016, TURQ, (0, -0.035, -0.03), (0, PI / 2, 0), seg=12, sides=5)
    bx(m, 0.032, 0.072, 0.035, CORAL, (0, -0.03, -0.05), (0.25, 0, 0), b=0.01)

    # Rounded turquoise main blaster body aiming +z
    m.loft([
        (-0.20, 0.09, 0.09), (-0.08, 0.115, 0.118), (0.08, 0.112, 0.112), (0.22, 0.082, 0.082),
    ], TURQ, (0, 0.055, 0), (PI / 2, 0, 0), seg=16, smooth=65)
    # Cheerful side accent panels
    for sx in (-1, 1):
        m.ball(0.062, YEL, (sx * 0.098, 0.065, -0.02), (0.38, 0.85, 1.45), seg=10)
        m.star(0.038, 0.018, WHITE, (sx * 0.118, 0.065, -0.02), (0, sx * PI / 2, 0), bevel=0.004)
    # Rear yellow cap
    m.ball(0.078, YEL, (0, 0.055, -0.21), (1.0, 1.0, 0.65), seg=10)

    # Glossy brass collar + wide flared bubble nozzle ring facing +z
    m.lathe([(0.062, 0.18), (0.088, 0.21), (0.086, 0.25), (0.068, 0.28), (0.115, 0.34)], [BRASS, BRASS, TURQ_L, WHITE], (0, 0.055, 0), X90, seg=18)
    m.torus(0.118, 0.022, YEL, (0, 0.055, 0.345), X90, seg=18, sides=6)
    flat(m, circle(0.098, 16), GLASS, (0, 0.055, 0.34))
    # Tiny soapy foam beads around nozzle
    for a, r_b, c_b in ((0.6, 0.022, WHITE), (2.2, 0.018, PINK_L), (4.1, 0.020, TURQ_L)):
        m.ball(r_b, c_b, (math.cos(a) * 0.115, 0.055 + math.sin(a) * 0.115, 0.365), seg=6)

    # Round clear-cyan soap bubble tank perched on top
    m.cyl(0.052, 0.062, 0.07, YEL, (0, 0.155, -0.06), seg=12, bevel=0.008)
    m.ball(0.098, GLASS, (0, 0.255, -0.06), (0.95, 1.05, 0.95), seg=14)
    for dx, dy, dz, br, bc in ((-0.03, 0.24, 0.02, 0.028, WHITE), (0.035, 0.28, -0.02, 0.024, TURQ_L), (0.0, 0.21, -0.04, 0.022, PINK_L)):
        m.ball(br, bc, (dx, dy, -0.06 + dz), seg=7)
    m.cyl(0.045, 0.050, 0.03, CORAL, (0, 0.352, -0.06), seg=10, bevel=0.006)

    out = M().put(m.center(), s=0.68)
    return out.center()


# ================================================================ 2. brain_jelly (centered)
def brain_jelly():
    """Bouncy wobbly pastel-pink gelatin dessert mold on a cream plate with a shiny cherry on top."""
    m = M()
    # Scalloped cream ceramic plate with gold rim
    m.lathe([
        (0.0, 0.0), (0.14, 0.0), (0.20, 0.022), (0.215, 0.038),
        (0.20, 0.042), (0.14, 0.022), (0.0, 0.020),
    ], [WHITE, WHITE, GOLD, WHITE, WHITE], seg=22, smooth=55)

    # Glossy syrup puddle under jelly
    m.lathe([(0.0, 0.022), (0.155, 0.022), (0.145, 0.030), (0.0, 0.030)], PINK_D, seg=18)

    # Cute wobbly double-lobed pastel-pink gelatin dome (kid-friendly cartoon jelly!)
    for sx in (-1, 1):
        m.ball(0.118, PINK, (sx * 0.048, 0.088, 0.0), (0.86, 0.88, 1.18), seg=14)
        # Playful candy squiggle ridges across each jelly lobe
        for ri, zoff in enumerate((-0.072, -0.015, 0.045, 0.088)):
            pts = [
                (sx * 0.022, 0.145 + (0.018 if ri in (1, 2) else 0.0), zoff),
                (sx * 0.072, 0.135 + (0.015 if ri in (1, 2) else -0.006), zoff + 0.014 * (1 if ri % 2 else -1)),
                (sx * 0.116, 0.095, zoff),
            ]
            m.tube(pts, 0.024, PINK_L if ri % 2 == 0 else soft(PINK, 0.25), sides=6, steps=3)
    # Glossy highlight bead
    m.ball(0.028, WHITE, (-0.068, 0.152, 0.082), (1.3, 0.65, 0.55), seg=6)

    # Cute mint leaves & shiny cherry on top
    for a in (-0.8, 0.85):
        m.ball(0.046, LEAF, (math.sin(a) * 0.045, 0.175, math.cos(a) * 0.03 - 0.01), (1.2, 0.28, 0.72), (0.2, a, 0.2), seg=7)
    m.ball(0.042, RED, (0, 0.205, 0.0), seg=12)
    m.ball(0.014, WHITE, (-0.014, 0.222, 0.028), seg=6)
    m.tube([(0, 0.238, 0), (0.018, 0.285, -0.008), (0.052, 0.305, -0.012)], 0.007, MOSS_D, sides=4, steps=3)

    return m.center()


# ================================================================ 3. garlic_bread (centered)
def garlic_bread():
    """Golden toasted baguette loaf with buttered garlic slices & green herb flecks on a napkin/tray."""
    m = M()
    # Warm wooden tray + folded red-and-cream napkin
    bx(m, 0.48, 0.028, 0.32, WOOD_D, (0, 0.014, 0), b=0.012)
    bx(m, 0.36, 0.012, 0.26, CREAM, (0.01, 0.032, 0), (0, 0.06, 0), b=0.004)
    for k in (-0.11, 0.0, 0.11):
        m.box(0.038, 0.014, 0.255, RED, (0.01 + k, 0.032, 0), (0, 0.06, 0), bevel=0)

    # Golden toasted baguette loaf built in overlapping slices so buttered faces shine!
    crust_lo, crust_mid, crust_hi = 0xc67d31, 0xe5a44d, 0xf2cf7c
    butter = 0xf7e19c
    for i in range(4):
        sx = -0.135 + i * 0.088
        tilt = -0.22 if i == 3 else -0.06
        g = M()
        g.loft([
            (-0.040, 0.068, 0.054),
            (0.0, 0.082, 0.068),
            (0.038, 0.072, 0.058),
        ], crust_mid, (0, 0, 0), (0, 0, PI / 2), seg=12, smooth=55)
        # Buttered garlic cut face angled toward +x/+y!
        flat(g, circle(0.066, 12), butter, (0.038, 0.0, 0.0), (0, PI / 2, 0))
        # Herb flecks & tiny golden garlic toast bits
        for hz, hy, hr in ((0.022, 0.016, 0.011), (-0.020, 0.024, 0.010), (0.0, -0.018, 0.012), (0.028, -0.022, 0.009)):
            g.ball(hr, MOSS_D if hr > 0.010 else MOSS, (0.040, hy, hz), (0.35, 1.0, 1.2), seg=5)
        # Sunlit top crust highlight
        g.ball(0.036, crust_hi, (0, 0.050, 0.01), (0.9, 0.35, 1.1), seg=7)
        m.put(g, (sx, 0.095, 0.0), r=(0, 0.12, tilt))

    # Melting pat of golden butter perched on top slice
    bx(m, 0.048, 0.020, 0.046, YEL, (-0.045, 0.165, 0.0), (0.05, 0.3, -0.1), b=0.006)
    return m.center()


# ================================================================ 4. giant_pumpkin (centered)
def giant_pumpkin():
    """Big ribbed orange fairytale pumpkin with curled green stem."""
    m = M()
    ribbed_pumpkin(m, rad=0.31, height=0.44, lobes=10, c_hi=PUMP_L, c_mid=PUMP, c_lo=PUMP_D, stem=True, leaf=True)
    return m.center()


# ================================================================ 5. potion_jar (centered)
def potion_jar():
    """Chunky round corked glass jar with glowing turquoise/cyan bubbly soap potion inside."""
    m = M()
    # Chunky outer glass belly & flared lip
    m.lathe([
        (0.0, 0.0), (0.105, 0.0), (0.155, 0.08), (0.162, 0.16),
        (0.118, 0.25), (0.072, 0.29), (0.072, 0.335), (0.095, 0.35), (0.088, 0.368), (0.058, 0.368),
    ], [GLASS, GLASS, GLASS, GLASS, GLASS, GLASS, TURQ_L, TURQ_L, GLASS], seg=18, smooth=65)
    # Glowing turquoise soap potion fill inside
    m.lathe([
        (0.0, 0.015), (0.096, 0.015), (0.142, 0.085), (0.146, 0.155),
        (0.120, 0.215), (0.0, 0.215),
    ], [TEAL, TURQ, TURQ_L, LIT], seg=16, smooth=60)
    # Floating rising magic soap bubbles on & inside the potion
    for dx, dy, dz, br, bc in (
        (-0.04, 0.16, 0.10, 0.026, WHITE),
        (0.05, 0.22, 0.04, 0.028, LIT),
        (-0.05, 0.23, -0.04, 0.024, TURQ_L),
        (0.02, 0.11, -0.10, 0.022, BLUE_L),
    ):
        m.ball(br, bc, (dx, dy, dz), seg=7)
    # Glass specular highlight stripe
    m.tube([(-0.11, 0.09, 0.105), (-0.125, 0.15, 0.105), (-0.095, 0.22, 0.088)], 0.014, WHITE, sides=5, steps=3, flat=0.45)

    # Chunky ribbed cork stopper
    m.lathe([
        (0.0, 0.32), (0.058, 0.32), (0.072, 0.42), (0.068, 0.44), (0.0, 0.442),
    ], [0x9e7144, 0xc49562, 0xd4a875, 0xc49562], seg=14, smooth=35)
    # Twine collar & tiny dangling cream parchment tag
    m.torus(0.078, 0.012, 0xd9b880, (0, 0.31, 0), seg=14, sides=5)
    bx(m, 0.075, 0.095, 0.012, CREAM, (0.09, 0.24, 0.06), (0.15, 0.4, -0.25), b=0.003)

    return m.center()


# ================================================================ 6. z_hat (centered, fits r=0.19 head)
def z_hat():
    """Silly plush green zombie headband/brain-beanie hat with cute spinning sprout/antenna on top."""
    m = M()
    # Dark inner lining disc so it isn't hollow from underneath
    m.lathe([(0.0, 0.006), (0.198, 0.006)], ZGREEN_D, seg=20)
    # Ribbed turned-up knit zombie-green cuff headband (clears r=0.19 head cleanly!)
    m.torus(0.205, 0.042, ZGREEN, (0, 0.042, 0), seg=24, sides=8, s=(1.0, 1.15, 1.0))
    for k in range(16):
        a = k * 2 * PI / 16
        m.box(0.020, 0.078, 0.025, ZGREEN_D, (math.sin(a) * 0.242, 0.044, math.cos(a) * 0.242), (0, a, 0), bevel=0.006)
    # Rounded plush beanie dome
    m.lathe([
        (0.212, 0.06), (0.208, 0.13), (0.172, 0.20), (0.105, 0.245), (0.0, 0.262),
    ], [ZGREEN, ZGREEN, soft(ZGREEN, 0.18), soft(ZGREEN, 0.25)], seg=22, smooth=65)

    # Adorable cartoon felt pastel-pink brain-swirl patch ridges stitched onto the crown!
    for sx in (-1, 1):
        m.tube([
            (sx * 0.032, 0.242, -0.09), (sx * 0.095, 0.210, -0.03),
            (sx * 0.088, 0.205, 0.08), (sx * 0.035, 0.232, 0.13),
        ], 0.028, PINK_L, sides=7, steps=4)
        m.tube([
            (sx * 0.048, 0.225, -0.04), (sx * 0.118, 0.180, 0.02),
            (sx * 0.098, 0.170, 0.11),
        ], 0.024, PINK, sides=6, steps=3)
    # Cute cream zigzag patch stitch on front headband
    m.ball(0.036, GOLD, (0.0, 0.052, 0.248), (1.0, 1.0, 0.45), seg=10)
    m.ball(0.022, CORAL, (0.0, 0.052, 0.260), (1.0, 1.0, 0.45), seg=8)

    # Silly springy sprout/antenna rising from top with two perky leaves & star bobber!
    m.tube([
        (0.0, 0.255, 0.0), (0.018, 0.315, 0.015), (-0.015, 0.375, -0.012), (0.012, 0.435, 0.010),
    ], 0.014, ZGREEN_D, sides=6, steps=4)
    for sx, yaw in ((-1, 0.4), (1, -0.4)):
        m.ball(0.058, LIME, (sx * 0.068, 0.375, 0.0), (1.45, 0.32, 0.72), (0.15, yaw, sx * 0.42), seg=8)
    m.star(0.056, 0.024, LIT_HI, (0.012, 0.465, 0.010), bevel=0.006)

    return m.center()


# ================================================================ 7. balloon_pump (y = 0)
def balloon_pump():
    """Bright red/yellow wheeled wooden & brass water-balloon refill station with handle & coiled hose."""
    m = M()
    # Timber cart frame on 2 spoked wheels (x = ±0.42, z = -0.10) + front resting legs
    bx(m, 0.74, 0.09, 0.72, WOOD, (0, 0.24, 0.0), b=0.02)
    for sx in (-1, 1):
        wx, wy, wz = sx * 0.42, 0.22, -0.08
        m.torus(0.18, 0.042, CHAR, (wx, wy, wz), (0, PI / 2, 0), seg=16, sides=6)
        m.lathe([(0.0, -0.03), (0.15, -0.03), (0.15, 0.03), (0.0, 0.03)], YEL, (wx, wy, wz), (0, 0, PI / 2), seg=12)
        m.ball(0.042, BRASS, (wx + sx * 0.04, wy, wz), seg=8)
        bx(m, 0.09, 0.22, 0.09, WOOD_D, (sx * 0.28, 0.11, 0.24), b=0.015)

    # Upright red water pressure tank + brass bands + gauge
    tx, tz = -0.12, -0.04
    m.lathe([
        (0.0, 0.28), (0.24, 0.28), (0.25, 0.84), (0.21, 0.96), (0.10, 1.00), (0.0, 1.00),
    ], [RED_D, RED, RED, YEL, BRASS], (tx, 0, tz), seg=16, smooth=45)
    for ry in (0.44, 0.76):
        m.torus(0.252, 0.020, BRASS, (tx, ry, tz), seg=16, sides=5)
    # Pressure gauge dial on +z
    m.cyl(0.022, 0.022, 0.08, BRASS, (tx, 0.70, tz + 0.25), X90, seg=8, bevel=0)
    m.lathe([(0.082, 0), (0.082, 0.04), (0.068, 0.048)], BRASS, (tx, 0.70, tz + 0.28), X90, seg=14)
    flat(m, circle(0.068, 12), WHITE, (tx, 0.70, tz + 0.332))
    bx(m, 0.014, 0.052, 0.01, RED, (tx + 0.015, 0.715, tz + 0.34), (0, 0, -0.6), b=0.002)

    # Brass T-handle pump plunger rising on top
    m.cyl(0.026, 0.026, 0.26, BRASS, (tx, 1.11, tz), seg=8, bevel=0)
    m.cyl(0.036, 0.036, 0.36, YEL, (tx, 1.24, tz), (0, 0, PI / 2), seg=10, bevel=0.01)

    # Coiled rubber hose on tank side + spigot nozzle (+z)
    hose_pts = [(tx - 0.28 + math.cos(t) * 0.08, 0.56 + math.sin(t) * 0.14, tz + t * 0.018) for t in np.linspace(0, 4 * PI, 20)]
    m.tube(hose_pts, 0.024, BLUE, sides=6, steps=2)
    m.tube([(tx, 0.50, tz + 0.24), (tx + 0.06, 0.46, tz + 0.36), (tx + 0.08, 0.42, tz + 0.42)], 0.022, BRASS, sides=6, steps=2)

    # Wooden crate beside tank holding plump pastel water balloons
    bx(m, 0.28, 0.22, 0.36, WOOD_D, (0.22, 0.39, 0.06), b=0.02)
    for dx, dy, dz, bc in ((0.18, 0.52, 0.0, BLUE_L), (0.26, 0.54, 0.10, PINK), (0.22, 0.56, -0.09, YEL), (0.16, 0.62, 0.04, TURQ)):
        m.ball(0.072, bc, (dx, dy, dz), (1.0, 1.18, 1.0), seg=9)

    return m.ground()


# ================================================================ 8. jack_lantern (y = 0)
def jack_lantern():
    """Smiling friendly carved pumpkin lantern with glowing warm face (LIT = 0xffe2a0 -> auto emissive!)."""
    m = M()
    ribbed_pumpkin(m, rad=0.32, height=0.48, lobes=10, c_hi=PUMP_L, c_mid=PUMP, c_lo=PUMP_D, stem=True, leaf=True)
    # Happy wide glowing face on south (+z)
    for sx in (-1, 1):
        # Cheerful glowing triangle eyes
        m.prism([(-0.072, 0.0), (0.072, 0.0), (0.0, 0.095)], 0.04, LIT, (sx * 0.115, 0.275, 0.302))
        # Cute little dark brow arch
        m.tube([(sx * 0.06, 0.388, 0.295), (sx * 0.125, 0.412, 0.295), (sx * 0.18, 0.378, 0.275)], 0.012, PUMP_D, sides=4, steps=2)
    # Glowing rounded triangle nose
    m.prism([(-0.042, 0.0), (0.042, 0.0), (0.0, 0.056)], 0.04, LIT_HI, (0.0, 0.215, 0.324))
    # Big goofy smiling jack-o'-lantern mouth!
    mouth = [
        (-0.18, 0.16), (-0.11, 0.11), (-0.05, 0.13), (0.0, 0.095),
        (0.05, 0.13), (0.11, 0.11), (0.18, 0.16),
        (0.14, 0.185), (0.06, 0.155), (0.0, 0.168), (-0.06, 0.155), (-0.14, 0.185),
    ]
    m.prism(mouth, 0.04, LIT, (0.0, 0.01, 0.308))
    return m.ground()


# ================================================================ 9. bouncy_shroom (y = 0)
def bouncy_shroom():
    """Wide bouncy spotted red & cream giant toadstool mushroom (~2.4 m cap width, ~1.1 m tall)."""
    m = M()
    # Mossy turf pad with 3 cute baby mini-mushrooms
    m.loft([(0.0, 0.88, 0.88), (0.08, 0.72, 0.72)], MOSS_D, seg=18, smooth=45)
    for ang, dist, s in ((0.65, 0.62, 0.22), (2.4, 0.56, 0.18), (-1.4, 0.66, 0.20)):
        mx, mz = math.cos(ang) * dist, math.sin(ang) * dist
        m.cyl(0.06 * s * 4, 0.08 * s * 4, 0.6 * s, CREAM, (mx, 0.3 * s, mz), seg=8, bevel=0.01)
        m.dome(0.65 * s, RED, (mx, 0.52 * s, mz), (1.1, 0.68, 1.1), seg=10)

    # Stout plump cream mushroom stalk
    m.lathe([
        (0.0, 0.04), (0.48, 0.04), (0.52, 0.22), (0.44, 0.48), (0.40, 0.68), (0.50, 0.72),
    ], [0xdfd0b4, CREAM, CREAM, soft(CREAM, 0.2)], seg=20, smooth=65)

    # Wide bouncy red dome cap (~2.4 m diameter, height up to ~1.12 m)
    m.lathe([
        (0.0, 0.62), (0.85, 0.58), (1.16, 0.62), (1.20, 0.70),
        (1.06, 0.88), (0.76, 1.03), (0.38, 1.11), (0.0, 1.13),
    ], [0xdfd0b4, CREAM, RED_D, RED, RED, mix(RED, CORAL, 0.35), mix(RED, CORAL, 0.45)], seg=28, smooth=65)

    # Subtle fluted gill ring ridges underneath cap
    for k in range(18):
        a = k * 2 * PI / 18
        m.tube([
            (math.sin(a) * 0.44, 0.61, math.cos(a) * 0.44),
            (math.sin(a) * 1.08, 0.60, math.cos(a) * 1.08),
        ], 0.016, 0xcab99b, sides=4, curve=False, caps=False)

    # Plump raised cream spots all over the bouncy red cap!
    spots = [
        (0.0, 1.12, 0.0, 0.22),
        (0.54, 1.04, 0.14, 0.16), (-0.52, 1.03, 0.22, 0.17), (0.08, 1.03, -0.54, 0.18),
        (0.32, 0.99, 0.52, 0.15), (-0.36, 0.98, -0.48, 0.16),
        (0.86, 0.89, -0.32, 0.14), (-0.88, 0.87, -0.18, 0.15), (0.76, 0.86, 0.52, 0.14),
        (-0.68, 0.86, 0.64, 0.14), (0.14, 0.85, 0.92, 0.13), (-0.18, 0.85, -0.90, 0.14),
    ]
    for sx, sy, sz, sr in spots:
        nrm = np.array([sx * 0.45, 1.0, sz * 0.45])
        nrm /= np.linalg.norm(nrm)
        rx = math.atan2(nrm[2], nrm[1])
        rz = -math.atan2(nrm[0], nrm[1])
        m.ball(sr, WHITE, (sx, sy, sz), (1.08, 0.36, 0.96), (rx, 0, rz), seg=10)

    return m.ground()


# ================================================================ 10. spooky_tree (y = 0)
def spooky_tree():
    """Friendly gnarled autumn oak with golden-orange & plum canopy tufts and smiling hollow face."""
    m = M()
    # Flared gnarled roots hugging y = 0
    for k in range(5):
        a = k * 2 * PI / 5 + 0.3
        m.tube([
            (math.sin(a) * 0.36, 0.55, math.cos(a) * 0.36),
            (math.sin(a) * 0.72, 0.22, math.cos(a) * 0.72),
            (math.sin(a) * 1.05, 0.06, math.cos(a) * 1.05),
        ], [0.22, 0.16, 0.07], BARK_D if k % 2 else BARK, sides=7, steps=3)

    # Thick gnarled curving oak trunk (y = 0.0 .. 2.75)
    m.loft([
        (0.0, 0.66, 0.62, 0.0, 0.0),
        (0.85, 0.56, 0.54, 0.06, 0.0),
        (1.75, 0.48, 0.46, -0.06, 0.04),
        (2.65, 0.44, 0.42, 0.04, 0.0),
    ], BARK, seg=14, smooth=55)

    # Smiling friendly hollow face sculpted on +z side!
    for sx in (-1, 1):
        m.ball(0.115, BARK_D, (sx * 0.20, 1.56, 0.44), (1.05, 1.15, 0.48), seg=10)
        # Twinkling cheerful warm glowing pupils
        m.ball(0.052, LIT, (sx * 0.20, 1.56, 0.49), (0.95, 1.0, 0.55), seg=8)
        m.tube([(sx * 0.10, 1.72, 0.46), (sx * 0.22, 1.77, 0.47), (sx * 0.32, 1.70, 0.42)], 0.028, BARK_D, sides=5, steps=2)
    m.tube([(-0.24, 1.24, 0.46), (-0.12, 1.12, 0.49), (0.0, 1.09, 0.50), (0.12, 1.12, 0.49), (0.24, 1.24, 0.46)], 0.036, BARK_D, sides=6, steps=3)
    m.tube([(-0.18, 1.22, 0.48), (0.0, 1.13, 0.515), (0.18, 1.22, 0.48)], 0.018, LIT, sides=5, steps=2)

    # 3 chunky spreading oak boughs
    boughs = [
        ((0.0, 2.35, 0.0), (-0.82, 3.05, 0.28), (-1.28, 3.45, 0.32)),
        ((0.0, 2.40, 0.0), (0.86, 3.12, -0.22), (1.32, 3.55, -0.15)),
        ((0.0, 2.48, 0.0), (0.08, 3.25, -0.55), (0.12, 3.72, -0.78)),
    ]
    for p0, p1, p2 in boughs:
        m.tube([p0, p1, p2], [0.28, 0.20, 0.12], BARK, sides=8, steps=3)

    # Lush autumn golden-orange & plum canopy puff clusters
    tufts = [
        (0.0, 3.78, 0.0, 1.12, PUMP),
        (-1.12, 3.35, 0.34, 0.88, GOLD),
        (1.18, 3.42, -0.12, 0.90, PLUM),
        (0.18, 3.68, -0.88, 0.86, PUMP_D),
        (-0.58, 4.18, -0.28, 0.78, PLUM_L),
        (0.66, 4.12, 0.38, 0.76, PUMP_L),
        (-0.15, 4.52, 0.12, 0.72, GOLD),
        (0.75, 3.32, 0.82, 0.66, PUMP),
        (-0.78, 3.22, -0.68, 0.68, PLUM),
    ]
    for tx, ty, tz, tr, tc in tufts:
        m.ball(tr, tc, (tx, ty, tz), (1.12, 0.84, 1.06), seg=12)

    # Cute fallen autumn leaves at roots
    for ang, dist, lc in ((0.4, 0.92, GOLD), (1.6, 0.88, PUMP), (2.8, 0.98, PLUM_L), (-1.2, 0.94, PUMP_L)):
        m.ball(0.12, lc, (math.sin(ang) * dist, 0.03, math.cos(ang) * dist), (1.3, 0.22, 0.8), (0, ang, 0), seg=6)

    return m.ground()


# ================================================================ 11. campfire (y = 0)
def campfire():
    """Ring of warm river stones, crossed logs, and bright sculpted glowing flames (LIT = 0xffe2a0)."""
    m = M()
    # Dark ash bed
    m.loft([(0.0, 0.56, 0.56), (0.05, 0.44, 0.44)], SOIL_D, seg=14, smooth=30)

    # Ring of 10 varied warm smooth river stones
    rng = random.Random(31)
    for k in range(10):
        a = k * 2 * PI / 10
        sc = STONE if k % 3 == 0 else (STONE_L if k % 3 == 1 else STONE_D)
        m.ball(rng.uniform(0.13, 0.165), sc, (math.cos(a) * 0.54, 0.09, math.sin(a) * 0.54), (1.18, 0.72, 0.92), (0, -a, 0), seg=9)

    # 5 crossed firewood logs with pale sawn end caps
    for k in range(5):
        a = k * 2 * PI / 5 + 0.15
        m.cyl(0.068, 0.078, 0.68, BARK, (math.cos(a) * 0.14, 0.14 + (k % 2) * 0.03, math.sin(a) * 0.14), (0.28, -a, PI / 2 - 0.36), seg=8, bevel=0.01)

    # Sculpted layered swirling glowing flames (inner LIT core auto-emits!)
    flames = [
        (0.0, 0.14, 0.0, 0.24, 0.64, ORANGE),
        (-0.14, 0.15, 0.08, 0.16, 0.46, RED),
        (0.15, 0.15, -0.06, 0.15, 0.42, PUMP),
        (0.04, 0.17, 0.12, 0.14, 0.50, GOLD),
        (0.0, 0.18, 0.0, 0.15, 0.44, LIT),
    ]
    for fx, fy, fz, fr, fh, fc in flames:
        m.lathe([
            (0.0, fy), (fr, fy + fh * 0.18), (fr * 0.85, fy + fh * 0.48),
            (fr * 0.35, fy + fh * 0.82), (0.0, fy + fh),
        ], fc, (fx, 0, fz), (0.08 if fx > 0 else -0.06, 0, -0.10 if fx > 0 else 0.08), seg=10, smooth=55)

    # Tiny hovering glowing ember sparks above flame
    for ex, ey, ez in ((0.12, 0.82, 0.05), (-0.10, 0.90, -0.06), (0.02, 0.96, 0.04)):
        m.ball(0.028, LIT_HI, (ex, ey, ez), seg=6)

    return m.ground()


# ================================================================ 12. bubble_cannon (y = 0, faces +z)
def bubble_cannon():
    """Wheeled pastel-blue & brass foam bubble cannon (~1.2 m long) aimed forward (+z)."""
    m = M()
    # Sturdy timber naval wheeled carriage
    for sx in (-1, 1):
        bx(m, 0.14, 0.38, 0.72, WOOD, (sx * 0.28, 0.36, -0.02), (0.12, 0, 0), b=0.025)
        for sz in (-0.28, 0.24):
            wx, wy, wz = sx * 0.40, 0.22, sz
            m.torus(0.18, 0.042, WOOD_DD, (wx, wy, wz), (0, PI / 2, 0), seg=16, sides=6)
            m.lathe([(0.0, -0.03), (0.15, -0.03), (0.15, 0.03), (0.0, 0.03)], WOOD_L, (wx, wy, wz), (0, 0, PI / 2), seg=10)
            m.ball(0.046, BRASS, (wx + sx * 0.045, wy, wz), seg=8)
    bx(m, 0.62, 0.12, 0.64, WOOD_D, (0, 0.24, -0.02), b=0.02)

    # Rear foam soap barrel tank connected by brass pipe
    m.cyl(0.16, 0.16, 0.34, TURQ, (0, 0.44, -0.44), seg=12, bevel=0.02)
    m.torus(0.165, 0.018, BRASS, (0, 0.56, -0.44), seg=12, sides=5)

    # Chunky pastel-blue cannon barrel aimed forward (+z) with slight cheerful upward arc
    barrel = M()
    barrel.lathe([
        (0.0, -0.46), (0.16, -0.46), (0.28, -0.34), (0.29, -0.04),
        (0.24, 0.24), (0.21, 0.48), (0.28, 0.56), (0.26, 0.60), (0.17, 0.56), (0.16, 0.42),
    ], [BRASS, BLUE, BLUE, BLUE_L, BLUE_L, BRASS, BRASS, CHAR, CHAR], (0, 0, 0), X90, seg=20, smooth=60)
    # Rear brass knob & reinforcing brass hoops
    barrel.ball(0.085, BRASS, (0, 0, -0.52), seg=10)
    for hz, hr in ((-0.20, 0.292), (0.18, 0.254)):
        barrel.torus(hr, 0.026, BRASS, (0, 0, hz), X90, seg=18, sides=6)
    # Soapy bubbles peeking out the barrel muzzle!
    for dx, dy, br, bc in ((-0.08, 0.06, 0.095, WHITE), (0.09, -0.04, 0.082, TURQ_L), (0.02, 0.08, 0.070, PINK_L)):
        barrel.ball(br, bc, (dx, dy, 0.60), seg=8)
    m.put(barrel, (0, 0.62, 0.08), r=(-0.18, 0, 0))

    return m.ground()


# ================================================================ 13. zombie_statue (y = 0)
def zombie_statue():
    """Whimsical smiling dancing zombie statue holding a giant ice-cream cone on a square stone pedestal."""
    m = M()
    # Square stepped carved stone pedestal (y = 0 .. 0.68)
    bx(m, 1.04, 0.16, 1.04, STONE_D, (0, 0.08, 0), b=0.03)
    bx(m, 0.86, 0.44, 0.86, STONE, (0, 0.36, 0), b=0.03)
    bx(m, 0.96, 0.10, 0.96, STONE_L, (0, 0.62, 0), b=0.025)
    # Brass star plaque on front (+z)
    bx(m, 0.56, 0.26, 0.05, BRASS, (0, 0.38, 0.44), b=0.012)
    m.star(0.095, 0.03, GOLD_L, (0, 0.38, 0.475), bevel=0.005)

    # Dancing smiling jade-mint cartoon zombie figure standing on y = 0.67!
    by = 0.67
    # Legs (one knee happily popped!)
    m.tube([(-0.14, by + 0.08, 0.0), (-0.16, by + 0.32, 0.02), (-0.10, by + 0.56, 0.0)], 0.085, JADE_D, sides=9, steps=2)
    m.tube([(0.14, by + 0.08, 0.08), (0.24, by + 0.30, 0.16), (0.12, by + 0.56, 0.02)], 0.085, JADE_D, sides=9, steps=2)
    # Cute chunky shoes
    m.ball(0.10, CHAR, (-0.14, by + 0.06, 0.06), (0.95, 0.62, 1.45), seg=8)
    m.ball(0.10, CHAR, (0.15, by + 0.06, 0.13), (0.95, 0.62, 1.45), seg=8)

    # Hip-sway sweater torso
    m.loft([
        (by + 0.52, 0.22, 0.16, 0.0, 0.0),
        (by + 0.80, 0.26, 0.18, 0.04, 0.0),
        (by + 1.02, 0.24, 0.16, 0.03, 0.0),
    ], JADE, seg=14, smooth=55)
    # Cute tattered zig-zag collar trim
    m.torus(0.17, 0.042, CREAM, (0.03, by + 1.00, 0.0), seg=12, sides=6)

    # Big charming smiling zombie head!
    hx, hy, hz = 0.04, by + 1.28, 0.02
    m.ball(0.24, JADE_L, (hx, hy, hz), (1.02, 1.05, 0.96), seg=14)
    # Cute ears
    for s in (-1, 1):
        m.ball(0.065, JADE, (hx + s * 0.24, hy - 0.02, hz), (0.55, 1.0, 0.85), seg=8)
    # Goofy happy eyes + cheeks + wide grin
    for s in (-1, 1):
        m.ball(0.042, WHITE, (hx + s * 0.088, hy + 0.04, hz + 0.205), (0.95, 1.15, 0.55), seg=8)
        m.ball(0.022, INK, (hx + s * 0.088, hy + 0.04, hz + 0.226), (1.0, 1.0, 0.6), seg=6)
        m.ball(0.036, PINK_L, (hx + s * 0.145, hy - 0.045, hz + 0.185), (1.0, 0.65, 0.4), seg=6)
    m.tube([(hx - 0.11, hy - 0.065, hz + 0.20), (hx, hy - 0.125, hz + 0.215), (hx + 0.11, hy - 0.065, hz + 0.20)], 0.018, INK, sides=5, steps=3)
    # Silly curl of hair tuft on crown
    m.tube([(hx - 0.02, hy + 0.22, hz + 0.04), (hx + 0.05, hy + 0.30, hz + 0.05), (hx + 0.12, hy + 0.26, hz + 0.02)], 0.032, JADE_D, sides=6, steps=3)

    # Left arm waving joyfully up!
    m.tube([(-0.22, by + 0.94, 0.0), (-0.42, by + 1.12, 0.04), (-0.48, by + 1.38, 0.08)], 0.068, JADE_L, sides=8, steps=3)
    m.ball(0.082, JADE_L, (-0.49, by + 1.44, 0.09), seg=8)

    # Right arm proudly holding up a GIANT ice-cream cone!
    m.tube([(0.26, by + 0.94, 0.02), (0.44, by + 0.92, 0.16), (0.46, by + 1.14, 0.22)], 0.068, JADE_L, sides=8, steps=3)
    cx, cy, cz = 0.48, by + 1.18, 0.24
    m.lathe([(0.0, -0.18), (0.14, 0.20), (0.16, 0.22), (0.12, 0.22)], 0xd9a05b, (cx, cy + 0.04, cz), seg=12)
    m.ball(0.155, PINK_L, (cx - 0.03, cy + 0.34, cz), seg=11)
    m.ball(0.145, CREAM, (cx + 0.06, cy + 0.46, cz + 0.02), seg=11)
    m.ball(0.128, soft(TURQ, 0.35), (cx - 0.02, cy + 0.58, cz - 0.02), seg=10)
    m.ball(0.046, RED, (cx - 0.02, cy + 0.72, cz - 0.02), seg=8)

    return m.ground()


# ================================================================ 14. safe_sign (y = 0)
def safe_sign():
    """Sturdy timber signpost with golden-green shield plaque bearing a raised star/heart."""
    m = M()
    # Little mossy cobble mound & daisies at foot
    m.loft([(0.0, 0.44, 0.38), (0.12, 0.30, 0.26)], MOSS_D, seg=14, smooth=35)
    daisy(m, (-0.28, 0.08, 0.22), s=1.0, petal=WHITE, r=(0.35, 0.2, 0))
    daisy(m, (0.26, 0.08, 0.24), s=0.95, petal=PINK_L, r=(0.35, -0.2, 0))

    # Sturdy chamfered square timber post & angled cap
    bx(m, 0.20, 2.02, 0.20, WOOD, (0, 1.06, 0), b=0.025)
    bx(m, 0.28, 0.14, 0.28, WOOD_D, (0, 2.12, 0), b=0.03)
    m.ball(0.085, GOLD, (0, 2.24, 0), seg=10)
    # Cross brace
    bx(m, 0.72, 0.12, 0.12, WOOD_D, (0, 1.56, 0.04), b=0.02)

    # Large cheerful golden-green heraldic shield plaque facing +z
    w, h = 1.06, 1.08
    pts = [
        (-w * 0.5, h * 0.44), (-w * 0.24, h * 0.5), (w * 0.24, h * 0.5), (w * 0.5, h * 0.44),
        (w * 0.48, -h * 0.02), (w * 0.30, -h * 0.32), (0, -h * 0.5),
        (-w * 0.30, -h * 0.32), (-w * 0.48, -h * 0.02),
    ]
    inner = [(x * 0.80, y * 0.80) for x, y in pts]
    m.prism(pts, 0.12, GOLD, (0, 1.52, 0.14), bevel=0.022)
    m.prism(inner, 0.05, 0x69b568, (0, 1.52, 0.20), bevel=0.014)

    # Raised plump golden star on +z face!
    m.star(0.28, 0.065, GOLD_L, (0, 1.56, 0.235), bevel=0.014)
    # Cute raised pink heart nestled at center of star!
    for sx in (-1, 1):
        m.ball(0.065, PINK, (sx * 0.052, 1.59, 0.275), (1.0, 1.0, 0.55), seg=8)
    m.prism([(-0.105, 0.04), (0.105, 0.04), (0.0, -0.09)], 0.055, PINK, (0, 1.54, 0.268), bevel=0.01)

    return m.ground()


# ================================================================ entry point
def build_life(OUT, META):
    """Populate OUT with all 14 Zombie-level holdable/wearable props & ground nature/prop models."""
    for fn in (
        bubblegun,
        brain_jelly,
        garlic_bread,
        giant_pumpkin,
        potion_jar,
        z_hat,
        balloon_pump,
        jack_lantern,
        bouncy_shroom,
        spooky_tree,
        campfire,
        bubble_cannon,
        zombie_statue,
        safe_sign,
    ):
        OUT[fn.__name__] = fn()
    return OUT
