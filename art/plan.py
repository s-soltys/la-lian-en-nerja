"""
The layout of the little Nerja: heights, streets and zones. Plain numpy, shared by ground.py and town.py.
+x is east, +z is south (towards the sea and the camera). Metres. Street positions follow OpenStreetMap, squeezed to toy size.
"""
import math
import numpy as np

X0, X1, Z0, Z1 = -84, 84, -66, 60          # edges of the whole ground
SEA = -5.4
SAND = -4.15                               # top of the beach
HU, CP = 3.0, 1.5                          # Calle Huertos terrace, car park terrace
CLIFF = 20.0                               # z of the cliff edge

# Calle Pintada runs diagonally from the Ermita square down to the plaza.
P0, P1 = np.array([-72.0, -37.0]), np.array([-29.0, 7.0])
PU = (P1 - P0) / np.linalg.norm(P1 - P0)   # along the street
PN = np.array([PU[1], -PU[0]])             # towards the shops (north-east)
PANG = math.atan2(-PN[0], -PN[1])          # rotation for things on the shop side that face the street
def pin(t, off=0.0):
    """Point t metres down Calle Pintada, `off` metres towards the shops."""
    q = P0 + PU * t + PN * off; return float(q[0]), float(q[1])

BALCON = dict(x=-14.0, hw=10.0, z=36.0)    # promontory: centre line, half width, centre of the round end
RAMP_A = (-14.0, -8.0)                     # Huertos -> car park, west
STAIRS = (17.0, 21.0)                      # Huertos -> car park, middle
RAMP_B = (44.5, 50.5)                      # Huertos -> car park / park, for cars
RAMP_C = (3.0, 9.0)                        # car park -> Carabeo
RAMP_D = (47.0, 53.0)                      # park -> Carabeo
BEACH_W = (0.0, 7.0)                       # Boquete de Calahonda, down to the beach
BEACH_E = (71.0, 77.0)                     # second way down, east
CAVE = dict(x0=22.0, x1=31.0, z0=12.5)     # grump's cave, cut into the cliff
POND = dict(x=74.0, z=-29.5, rx=6.0, rz=4.4)
HILL = dict(x=66.0, z=-57.0, r=11.0, h=2.2)


def sm(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lerp(a, b, t): return a + (b - a) * np.clip(t, 0, 1)


def beach_h(z):
    return np.where(z < 25, SAND, SAND - (z - 25) * 0.108)


def height(x, z):
    """Ground height. Works on arrays."""
    x, z = np.asarray(x, float), np.asarray(z, float)
    west = HU * np.clip((-z + 1) / 37.0, 0, 1)                         # Pintada slopes gently all the way down
    # Terraces on the east side: Huertos, car park, Carabeo.
    def steps(z):
        h = np.where(z < -38.75, HU, CP); return np.where(z > -5.25, 0.0, h)
    east = steps(z)
    inr = lambda r: (x >= r[0]) & (x <= r[1])
    ra = lerp(HU, CP, (z + 40) / 10); east = np.where((inr(RAMP_A) | inr(RAMP_B)) & (z < -20), ra, east)
    east = np.where(inr(STAIRS) & (z < -20), lerp(HU, CP, (z + 40.4) / 3.9), east)
    rc = lerp(CP, 0, (z + 8) / 11); east = np.where((inr(RAMP_C) | inr(RAMP_D)) & (z > -20), rc, east)
    # Behind the plaza the ground climbs softly to the car park.
    back = lerp(CP, 0, (z + 8) / 8.0); east = np.where((x < 2) & (z > -9), back, east)
    k = sm(-24, -19, x); north = z < -38.75
    h = west * (1 - k) + east * k
    h = np.where(north, np.maximum(west, HU * sm(-52, -46, x) + west * (1 - sm(-52, -46, x))), h)
    # Orange grove hill and the pond.
    d = np.hypot(x - HILL['x'], (z - HILL['z']) * 1.25) / HILL['r']; h = h + HILL['h'] * (1 - sm(0.25, 1, d))
    p = np.hypot((x - POND['x']) / POND['rx'], (z - POND['z']) / POND['rz']); h = h - 0.95 * (1 - sm(0.6, 1.06, p))
    # Sea side.
    bh = beach_h(z)
    on = np.where(z < BALCON['z'], np.abs(x - BALCON['x']) < BALCON['hw'], np.hypot(x - BALCON['x'], z - BALCON['z']) < BALCON['hw'])
    low = (z > CLIFF) & ~on
    rock = np.where(x < BALCON['x'], -7.0, np.where(x < -1.0, SEA - 0.6 - 0.1 * (z - 30), bh))
    h = np.where(low, rock, h)
    cave = (x > CAVE['x0']) & (x < CAVE['x1']) & (z > CAVE['z0']) & (z <= CLIFF); h = np.where(cave, SAND, h)
    for r in (BEACH_W, BEACH_E):
        h = np.where(inr(r) & (z > 9), np.where(z < 29, lerp(0, float(beach_h(29.0)), (z - 9) / 20), bh), h)
    return h


# ---------------------------------------------------------------- distance shapes (positive inside)
class Field:
    def __init__(s, x, z): s.x, s.z = x, z
    def rect(s, x0, z0, x1, z1, r=0.0):
        cx, cz, hw, hd = (x0 + x1) / 2, (z0 + z1) / 2, abs(x1 - x0) / 2 - r, abs(z1 - z0) / 2 - r
        dx, dz = np.abs(s.x - cx) - hw, np.abs(s.z - cz) - hd
        return r - (np.hypot(np.maximum(dx, 0), np.maximum(dz, 0)) + np.minimum(np.maximum(dx, dz), 0))
    def circle(s, x, z, r): return r - np.hypot(s.x - x, s.z - z)
    def ellipse(s, x, z, rx, rz): k = np.hypot((s.x - x) / rx, (s.z - z) / rz); return (1 - k) * min(rx, rz)
    def line(s, pts, hw):
        best = np.full(s.x.shape, 1e9)
        for (ax, az), (bx, bz) in zip(pts, pts[1:]):
            vx, vz = bx - ax, bz - az; t = np.clip(((s.x - ax) * vx + (s.z - az) * vz) / (vx * vx + vz * vz), 0, 1)
            best = np.minimum(best, np.hypot(s.x - ax - vx * t, s.z - az - vz * t))
        return hw - best
    def blobs(s, x, z, rx, rz, seed=0, n=5, k=0.2):
        a = np.arctan2((s.z - z) / rz, (s.x - x) / rx); r = np.hypot((s.x - x) / rx, (s.z - z) / rz); e = 0
        for i in range(2, n + 2): e = e + math.sin(seed * 7.1 + i * 2.3) * np.sin(a * i + seed * 3.7 + i) / i
        return (1 + e * k - r) * min(rx, rz)
def union(*a):
    r = a[0]
    for b in a[1:]: r = np.maximum(r, b)
    return r
def cut(a, *b):
    for c in b: a = np.minimum(a, -c)
    return a


LAYERS = ['lawn', 'sand', 'soil', 'brick', 'stone', 'asphalt', 'patio', 'plaza', 'path']


def layers(x, z):
    """Signed distances for each ground material, painted in the order of LAYERS."""
    f = Field(x, z); pinta = [tuple(P0 - PU * 3), tuple(P1 + PU * 2)]
    balcon = union(f.rect(BALCON['x'] - BALCON['hw'], 9, BALCON['x'] + BALCON['hw'], BALCON['z']), f.circle(BALCON['x'], BALCON['z'], BALCON['hw']))
    huertos = f.rect(-82, -47.0, 82, -40.4); carabeo = f.rect(-6, 2.4, 82, 9.6)
    out = {}
    out['lawn'] = union(f.rect(51, -39.5, 84, -6, 2), f.rect(-21, -62, -18.2, -47.2, 0.5), f.rect(33, 9.8, 70, 20), f.rect(-83, 9.4, -66.2, 19.4, 1.2), f.rect(-82, -34.6, -65.6, -27.6, 1.5))
    out['sand'] = union(f.rect(-1.5, CLIFF - 0.3, 90, 70), f.rect(CAVE['x0'], CAVE['z0'], CAVE['x1'], 24), f.blobs(59.5, -28, 7.6, 6.2, 1), f.blobs(-12.5, -29.5, 5.4, 4.2, 2))
    out['soil'] = union(f.rect(-20.3, -57.4, -18.6, -49.4, 0.4), *[f.circle(a, b, 1.15) for a, b in ORANGE], f.rect(24, 10.6, 32, 12.4, 0.4), f.rect(-81.2, -34, -76, -32.8, 0.4), f.rect(-81.2, -31.4, -74, -30.2, 0.4), f.rect(68.6, -48.6, 79.6, -47.5, 0.4))
    out['brick'] = union(huertos, carabeo, f.line(pinta, 4.6), f.rect(-66, 8.6, -20, CLIFF + 1), f.rect(-80, -52, -57, -36, 2), f.line([(-62, -27), (-17, -27)], 2.3),
                         f.rect(RAMP_C[0], -8, RAMP_C[1], 4), f.rect(RAMP_D[0], -8, RAMP_D[1], 4), f.rect(BEACH_W[0], 8, BEACH_W[1], 30.2), f.rect(BEACH_E[0], 8, BEACH_E[1], 30.2), f.rect(STAIRS[0], -41, STAIRS[1], -36))
    out['stone'] = union(f.rect(-60, -45.2, 82, -42.4), f.rect(-4, 4.6, 82, 7.4), f.line([tuple(P0), tuple(P1 + PU * 1.0)], 1.7), f.line([(-60, -43.8), tuple(P0)], 1.4), f.line([(4, -9), (5.9, 6)], 1.3), f.line([(50, -9), (50, 6)], 1.3))
    out['asphalt'] = union(f.rect(-18, -37.0, 44.8, -7.4, 0.6), f.rect(RAMP_A[0], -41, RAMP_A[1], -30), f.rect(RAMP_B[0], -42, RAMP_B[1], -8, 0.6))
    out['asphalt'] = cut(out['asphalt'], out['sand'])
    out['patio'] = union(f.rect(-3.6, -50.9, 7.6, -47.0), f.rect(8.6, 10, 21, 19.6, 0.4), f.rect(-81, -26, -62, -10, 0.6), f.rect(38, 10, 48, 14.6, 0.5), f.rect(-18.2, -62.2, -4.7, -47.0, 0.3))
    out['plaza'] = union(balcon, f.rect(-34, 9.6, -4, CLIFF))
    out['path'] = union(f.line([(51, -13), (55, -20), (55, -35), (66, -36.4), (67.6, -24)], 0.95), f.blobs(66, -57, 3.2, 2.2, 5), f.line([(56, -47), (60, -51), (66, -56)], 0.9), f.line([(34.5, 9), (36.5, 17.6), (52, 18.4), (67, 17.6), (69, 9)], 0.9))
    return out


ORANGE = [(57, -52), (74.5, -51.5), (59.5, -60.5), (78, -58), (70.5, -62.4), (51, -58), (52, -50.5), (69.2, -50.8), (80.8, -51.2), (74.2, -60), (81.6, -62), (48.6, -54), (54.6, -62.6), (63, -62.6)]
