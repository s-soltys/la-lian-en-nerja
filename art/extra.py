"""
Second helping -> public/assets/extra.pak: the beer garden, more things to break and more things to ride.
  tools/bl.sh art/extra.py            everything (it is quick)
Loose things have their origin in the middle of their box; furniture stands on y = 0.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lib import *; reset()
import random
OUT, X90, Z90 = {}, (PI / 2, 0, 0), (0, 0, PI / 2)
WHITE, INK = 0xf7f1e4, 0x33303a
def prop(f): m = f(); OUT[f.__name__] = m.center(); return f
def kit(f): OUT[f.__name__] = f(); return f
def ring(n, r, a0=0.0): return [(math.sin(a0 + i / n * 2 * PI) * r, math.cos(a0 + i / n * 2 * PI) * r) for i in range(n)]


# ---------------------------------------------------------------- the bar's table things
@prop
def cana():
    m = M().lathe([(0, 0), (.045, 0), (.05, .012), (.062, .15), (.066, .19)], [0xf2dca0, 0xf4c645, 0xf0ae32, 0xf7d777], seg=16, smooth=50)
    m.lathe([(.066, .185), (.073, .2), (.07, .23), (.045, .25), (0, .252)], 0xfffaf0, seg=14, smooth=80)
    for x, z, r in ((.03, .02, .03), (-.03, .03, .026), (0, -.035, .03)): m.ball(r, 0xfffaf0, (x, .24, z), (1, .7, 1), seg=7)
    return m.torus(.052, .006, 0xfff3d0, (0, .012, 0), seg=14, sides=5)


@prop
def jarra():
    m = M().lathe([(0, 0), (.09, 0), (.105, .02), (.125, .14), (.1, .25), (.095, .3), (.115, .335), (.1, .33), (.08, .27), (0, .26)], [0x4a86bd, 0x4a86bd, WHITE, WHITE, 0x4a86bd, WHITE, WHITE, 0xd64a40, 0xd64a40], seg=20, smooth=50)
    m.tube([(.1, .29, 0), (.19, .29, 0), (.2, .17, 0), (.12, .1, 0)], .017, 0x4a86bd, sides=8); m.ball(.035, WHITE, (-.115, .325, 0), (1.5, .8, .9), seg=8)
    for i in range(6): a = i / 6 * 2 * PI; m.ball(.018, 'yellow', (math.sin(a) * .123, .145, math.cos(a) * .123), (1, 1, .5), (0, a, 0), seg=6)
    for x, z, c in ((.03, .02, 'orange'), (-.035, .01, 'yellow'), (0, -.04, WHITE)): m.box(.04, .03, .04, c, (x, .27, z), (.3, x * 20, .2), bevel=.008)
    return m


@prop
def tapas():
    m = M().lathe([(0, 0), (.1, 0), (.17, .03), (.175, .036), (.16, .034), (.1, .014), (0, .014)], [WHITE, WHITE, 0x4a86bd, 0x4a86bd, WHITE, WHITE], seg=22, smooth=45); r = random.Random(3)
    for i in range(7): a = r.uniform(0, 6.28); d = r.uniform(.01, .055); m.ball(.022, [0x7f9440, 0x93a84e][i % 2], (-.06 + math.sin(a) * d, .036 + (i % 3) * .012, math.cos(a) * d), seg=8)
    for i in range(4): m.tube([(.03 + i * .024, .03, -.06), (.045 + i * .024, .055, 0), (.03 + i * .024, .03, .06)], [.02, .026, .02], [0xc0453e, 0xd86a5a][i % 2], flat=.35, sides=6)
    for x, z in ((-.05, .02), (.06, .01)): m.cyl(.0035, .0035, .1, 'woodPale', (x, .08, z), (.2, 0, .15), seg=5, bevel=0).ball(.011, 'red', (x - .008, .13, z + .01), seg=6)
    return m


@prop
def paella():
    m = M().lathe([(0, 0), (.4, 0), (.47, .08), (.485, .085), (.465, .07), (.4, .05), (0, .05)], [INK, INK, 0x4b4852, 0x5d5a66, 0xf0b53a, 0xf0b53a], seg=36, smooth=40); r = random.Random(5)
    for i in range(70): a, d = r.uniform(0, 6.28), math.sqrt(r.random()) * .41; m.ball(r.uniform(.012, .022), [0xf4c04a, 0xe9a92e, 0xf7d06c][i % 3], (math.sin(a) * d, .055, math.cos(a) * d), (1.3, .7, 1), seg=5)
    for i in range(8): a = i / 8 * 2 * PI; m.tube([(math.sin(a) * .17, .065, math.cos(a) * .17), (math.sin(a) * .25, .1, math.cos(a) * .25), (math.sin(a) * .33, .07, math.cos(a) * .33), (math.sin(a + .16) * .33, .065, math.cos(a + .16) * .33)], [.024, .03, .022, .008], [0xe8693f, 0xf08a5c][i % 2], sides=7)
    for i in range(6): a = i / 6 * 2 * PI + .3; m.ball(.036, 0x3a3550, (math.sin(a) * .1, .07, math.cos(a) * .1), (1, .5, .62), (0, a, .3), seg=8).ball(.022, 0xf0a04a, (math.sin(a) * .1, .083, math.cos(a) * .1), (1, .5, .6), (0, a, 0), seg=6)
    for i in range(12): a, d = r.uniform(0, 6.28), r.uniform(.1, .38); m.box(.05, .012, .02, ['red', 'green'][i % 2], (math.sin(a) * d, .073, math.cos(a) * d), (0, a, 0), bevel=.004)
    for q in (1, -1): m.tube([(q * .46, .07, .09), (q * .55, .1, .07), (q * .55, .1, -.07), (q * .46, .07, -.09)], .014, 'red', sides=7)
    return m


@prop
def jamon():
    m = M().clay([('ball', .15, (0, 0, 0), (1, 1.35, .72)), ('ball', .1, (0, .22, 0), (.9, 1.2, .7)), ('tube', [(0, .3, 0), (.015, .48, 0), (.05, .6, .01)], [.06, .038, .03])], lambda q, n: 0xeac9a0 if q[0] < -.05 and q[1] < .12 else 0xa8482f if q[1] < .16 else 0x8a5636, voxel=.02, keep=.3)
    m.clay([('ball', .04, (.055, .62, .01), (1, 1.4, 1))], INK, voxel=.015, keep=.3); m.tube([(.0, .5, 0), (-.02, .56, .03), (.03, .6, 0), (.02, .5, -.02)], .008, 'yellow', sides=5); return m.box(.07, .05, .012, 'red', (.03, .44, .045), (0, 0, .3), bevel=.006)


@prop
def keg():
    m = M(); s = 0xb9c2cc; m.lathe([(0, -.28), (.2, -.28), (.215, -.26), (.215, -.21), (.235, -.19), (.235, -.03), (.246, -.015), (.246, .015), (.235, .03), (.235, .19), (.215, .21), (.215, .26), (.2, .28), (.18, .25), (0, .245)], [dark(s, .7), s, s, s, light(s, .3), s, dark(s, .85), s, light(s, .3), s, s, s, dark(s, .7), dark(s, .8)], seg=28, smooth=40)
    m.cyl(.07, .07, .05, 'red', (0, .265, 0), seg=14).cyl(.03, .03, .08, 'gold', (0, .3, 0), seg=10); m.star(.075, .012, 'red', (0, .11, .236), (0, 0, 0)); return m.star(.075, .012, 'red', (0, .11, -.236), (0, PI, 0))


# ---------------------------------------------------------------- mischief
@prop
def fizz():
    m = M().lathe([(0, 0), (.07, 0), (.082, .02), (.084, .1), (.078, .13), (.084, .16), (.082, .25), (.05, .33), (.03, .37), (.03, .4), (0, .4)], [0xd9772f, 0xf08f35, 0xf08f35, 0xf4a64e, 0xf08f35, WHITE, 0xf4a64e, 0xf4a64e, 0xf4a64e, 0xf4a64e], seg=18, smooth=45); m.cyl(.037, .037, .045, 0x3cb3a6, (0, .415, 0), seg=12)
    m.lathe([(.0855, .155), (.0855, .245)], 0x3cb3a6, seg=18)
    for i in range(3): a = i * 2.1; m.ball(.017, WHITE, (math.sin(a) * .083, .2 + .02 * math.sin(i * 3), math.cos(a) * .083), (1, 1, .4), (0, a, 0), seg=7)
    return m


def squirt(c, c2):
    m = M().lathe([(0, 0), (.055, 0), (.062, .015), (.062, .17), (.05, .2), (.034, .215), (.028, .24), (.008, .3), (0, .3)], [c, c, c, c, c2, c2, c2, c2], seg=16, smooth=45); return m.lathe([(.0632, .05), (.0632, .13)], WHITE, seg=16).ball(.024, c, (0, .09, .058), (1, 1, .4), seg=8)
@prop
def ketchup(): return squirt('red', 0xf7f1e4)
@prop
def mustard(): return squirt('yellow', 0xd64a40)


@prop
def flour():
    m = M().clay([('box', (.3, .34, .2), (0, 0, 0)), ('ball', .13, (.06, -.08, .02), (1.1, 1, .9)), ('ball', .13, (-.07, -.05, .01), (1.05, 1, .9))], 0xefe2c6, voxel=.022, keep=.25); m.box(.24, .05, .1, 0xe2cfa6, (0, .19, 0), (.15, 0, .06), bevel=.015)
    m.star(.07, .012, 0xf4c645, (0, .02, .115), (0, 0, 0)); m.box(.2, .03, .012, 0x4a86bd, (0, -.09, .118), bevel=.004); return m.tube([(-.13, .165, .06), (0, .175, .075), (.13, .165, .06)], .008, 'red', sides=5)


@prop
def cremosa():
    """The cream pie. It has one job."""
    m = M().lathe([(0, 0), (.13, 0), (.175, .05), (.18, .055), (.16, .05), (0, .05)], [0xc9ccd4, 0xdfe2e8, 0xdfe2e8, 0xe0a85c, 0xe0a85c], seg=22, smooth=40); m.dome(.158, 0xfffaf0, (0, .045, 0), (1, .5, 1), seg=18)
    for i in range(9): a = i / 9 * 2 * PI; m.ball(.036, 0xfffaf0, (math.sin(a) * .125, .075, math.cos(a) * .125), (1, .85, 1), seg=8)
    return m.ball(.03, 'red', (0, .145, 0), seg=9).tube([(0, .17, 0), (.015, .2, 0)], .004, 'greenDark', sides=4)


def pips(m, n, y, q=1):
    P = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)], 5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}[n]
    for x, v in P: m.cyl(.038, .038, .012, ['red', 'blue', 'greenDark', 'purple', 'orange', INK][n - 1], (x * .115 * q, y + v * .115, q * .083), X90, seg=12, bevel=.003)
@prop
def domino():
    m = M().box(.52, 1.04, .16, WHITE, bevel=.045, seg=3)
    for q, (a, b) in ((1, (5, 3)), (-1, (6, 2))): pips(m, a, .27, q); pips(m, b, -.27, q); m.box(.4, .016, .012, INK, (0, 0, q * .082), bevel=.003)
    return m


@prop
def pinata():
    """A seven-pointed star, all paper fringes."""
    m = M(); cs = ['pink', 'yellow', 'teal', 'orange', 'purple', 'lime', 'red']; m.ball(.3, 'magenta', seg=18)
    for j in range(-3, 4):
        r = math.sqrt(max(.01, .3 ** 2 - (j * .078) ** 2)); n = 20
        for i in range(n): a = (i + j % 2 * .5) / n * 2 * PI; m.box(.09, .06, .012, cs[(j + 3) % 7], (math.sin(a) * (r + .008), j * .078, math.cos(a) * (r + .008)), (-.35, a, 0), bevel=0)
    D = [(0, 1, 0)] + [(math.sin(a) * .95, .3 * (-1) ** i, math.cos(a) * .95) for i, a in enumerate([k / 6 * 2 * PI for k in range(6)])]
    for i, d in enumerate(D):
        d = np.array(d, float); d /= np.linalg.norm(d); ax = math.atan2(math.hypot(d[0], d[2]), d[1]); ry = math.atan2(d[0], d[2]); R = lambda t: tuple(d * t); m.tube([R(.24), R(.4), R(.56)], [.14, .075, .012], cs[i], sides=10, curve=False)
        for t, w in ((.3, .118), (.38, .085), (.46, .054)): m.tube([R(t), R(t + .028)], [w + .012, w - .004], cs[(i + 3) % 7], sides=10, curve=False)
        for k in range(4): b = k * 1.57; e = np.array(R(.55)); m.tube([tuple(e), tuple(e + np.array([math.sin(b) * .05, -.06, math.cos(b) * .05])), tuple(e + np.array([math.sin(b) * .07, -.17, math.cos(b) * .07]))], [.009, .008, .004], cs[(i + k) % 7], sides=4)
    return m


@prop
def extinguisher():
    m = M().lathe([(0, 0), (.085, 0), (.095, .015), (.095, .3), (.075, .35), (.035, .375), (.035, .4), (0, .4)], 'red', seg=20, smooth=45); m.lathe([(.0965, .1), (.0965, .22)], WHITE, seg=20).box(.05, .045, .06, INK, (0, .42, 0), bevel=.01)
    m.box(.03, .018, .16, INK, (0, .455, .05), (-.25, 0, 0), bevel=.006).box(.03, .018, .14, 'red', (0, .43, .06), bevel=.006); return m.tube([(.02, .41, -.03), (.13, .38, -.02), (.135, .22, 0), (.12, .1, .02)], .014, INK, sides=7).cyl(.028, .016, .08, INK, (.118, .07, .022), seg=10)


@prop
def marbles():
    m = M().clay([('ball', .12, (0, 0, 0), (1, .85, 1)), ('ball', .07, (0, .1, 0), (1, .8, 1))], 0x8562a5, voxel=.02, keep=.3); m.tube([(math.sin(a) * .05, .125, math.cos(a) * .05) for a in np.linspace(0, 5.5, 8)], .011, 'yellow', sides=6, closed=True)
    for i in range(7): a = i / 7 * 2 * PI; m.ball(.026, ['red', 'teal', 'yellow', 'green', 'pink', 'blue', 'orange'][i], (math.sin(a) * .035, .16 + .012 * (i % 2), math.cos(a) * .035), seg=8)
    return m


@prop
def marble_spill():
    m = M(); r = random.Random(4)
    for i in range(26): a, d = r.uniform(0, 6.28), math.sqrt(r.random()) * .5; m.ball(r.uniform(.028, .04), ['red', 'teal', 'yellow', 'green', 'pink', 'blue', 'orange'][i % 7], (math.sin(a) * d, .032, math.cos(a) * d), seg=9)
    return m


@prop
def whoopee():
    m = M().clay([('ball', .19, (0, 0, 0), (1, .36, 1)), ('tube', [(0, 0, .16), (0, .005, .26), (0, .0, .32)], [.05, .036, .052])], 'pink', voxel=.022, keep=.3); m.torus(.185, .012, 'magenta', (0, 0, 0), seg=22, sides=6)
    for x, z in ((-.06, .02), (.06, .02)): m.ball(.02, INK, (x, .066, z), (1, .5, 1), seg=7)
    return m.tube([(-.06, .068, -.05), (0, .07, -.085), (.06, .068, -.05)], .008, INK, sides=5)


@prop
def rake():
    m = M().cyl(.017, .017, 1.35, 'woodPale', (0, .02, 0), Z90, seg=9); m.box(.05, .04, .44, 'red', (.67, .02, 0), bevel=.012)
    for i in range(8): m.box(.02, .13, .018, 'metal', (.675, .09, -.19 + i * .054), (0, 0, .12), bevel=.004)
    return m


@prop
def boombox():
    m = M().box(.6, .3, .17, 'yellow', bevel=.045, seg=3); m.box(.56, .05, .175, 'teal', (0, .1, 0), bevel=.012)
    for q in (1, -1):
        m.cyl(.1, .1, .02, INK, (q * .175, -.035, .085), X90, seg=22).cyl(.075, .045, .012, 0x5d5a66, (q * .175, -.035, .092), X90, seg=20).ball(.026, 'red', (q * .175, -.035, .094), (1, 1, .5), seg=9)
        for i in range(8): a = i / 8 * 2 * PI; m.ball(.008, 'yellow', (q * .175 + math.sin(a) * .09, -.035 + math.cos(a) * .09, .097), seg=5)
    m.box(.12, .09, .016, WHITE, (0, -.045, .086), bevel=.006)
    for i, c in enumerate(('red', 'pink', 'orange', 'lime', 'blue')): m.box(.045, .03, .03, c, (-.12 + i * .06, .165, .0), bevel=.007)
    m.tube([(-.26, .14, 0), (-.25, .24, 0), (.25, .24, 0), (.26, .14, 0)], .018, 'teal', sides=8, curve=False); return m.tube([(.2, .15, -.06), (.3, .42, -.07)], .006, 'metal', sides=5).ball(.013, 'red', (.3, .42, -.07), seg=6)


# ---------------------------------------------------------------- to ride
def wheel(m, at, R, c='white', t=.035):
    x, y, z = at; m.torus(R, t, INK, at, Z90 and (0, PI / 2, 0), seg=26, sides=8); m.torus(R - t * .9, t * .35, c, at, (0, PI / 2, 0), seg=22, sides=5); m.cyl(.035, .035, .09, 'metal', at, Z90, seg=10)
    for i in range(6): a = i / 6 * PI; m.tube([(x, y + math.cos(a) * (R - t), z + math.sin(a) * (R - t)), (x, y - math.cos(a) * (R - t), z - math.sin(a) * (R - t))], .005, 'metal', sides=4, curve=False, caps=False)
def bike(c, c2, extra):
    """A small bicycle facing +z, with a basket or a flag."""
    m = M(); wheel(m, (0, .2, .42), .17, c2); wheel(m, (0, .2, -.36), .17, c2); T = lambda a, b, r=.024, k=c: m.tube([a, b], r, k, sides=9, curve=False)
    T((0, .3, -.02), (0, .58, .32)); T((0, .3, -.02), (0, .56, -.14)); T((0, .54, -.13), (0, .62, .3)); T((0, .7, .29), (0, .2, .42), .02, c2)
    for q in (1, -1): T((q * .035, .3, -.02), (q * .04, .2, -.36), .014); T((q * .035, .52, -.14), (q * .04, .2, -.36), .012); m.tube([(0, .7, .29), (q * .13, .75, .28), (q * .22, .74, .2)], .017, 'metal', sides=7).tube([(q * .16, .748, .255), (q * .24, .735, .18)], .025, c2, sides=8, curve=False)
    for q in (1, -1): m.cyl(.06, .06, .03, INK, (q * .13, .085, -.36), Z90, seg=14).tube([(0, .2, -.36), (q * .13, .19, -.36), (q * .13, .085, -.36)], .011, 'metal', sides=5)
    for q in (1, -1):
        for i in range(5): m.tube([(q * .235, .735, .19), (q * (.27 + i * .008), .66 - i * .012, .15 + i * .02), (q * .27, .58, .12 + i * .035)], .005, ['pink', 'yellow', 'white', 'teal', 'orange'][i], sides=4)
    m.clay([('ball', .1, (0, .62, -.17), (.95, .42, 1.25)), ('ball', .06, (0, .615, -.04), (.8, .4, 1.4))], INK if c != 'magenta' else WHITE, voxel=.02, keep=.35); m.cyl(.065, .065, .02, c2, (.04, .3, -.02), Z90, seg=14); m.box(.05, .025, .08, INK, (.1, .22, -.02), bevel=.008).box(.05, .025, .08, INK, (-.1, .38, -.02), bevel=.008)
    m.tube([(0, .39, -.2), (0, .4, -.42), (0, .28, -.55)], [.03, .034, .03], c, sides=8, flat=.35)
    if extra == 'basket':
        m.box(.24, .14, .16, 'woodPale', (0, .64, .43), bevel=.03).box(.2, .03, .12, 'woodDark', (0, .705, .43), bevel=.006)
        for i, k in enumerate(('red', 'yellow', 'pink')): m.ball(.04, k, (-.06 + i * .06, .74, .43 + .02 * (i % 2)), seg=8)
    else: m.cyl(.007, .007, .7, WHITE, (.08, .7, -.5), seg=5, bevel=0).prism([(0, 0), (.2, .07), (0, .14)], .008, 'orange', (.08, .9, -.5), (0, -PI / 2, 0)).cyl(.045, .045, .05, 'yellow', (0, .74, .36), X90, seg=12)
    return m
@prop
def bici_a(): return bike('magenta', 'yellow', 'basket')
@prop
def bici_b(): return bike('blue', 'orange', 'flag')


def hopper(c, c2, ears):
    """A bouncy ball with a handle and a face."""
    m = M().ball(.31, c, (0, 0, 0), (1, .96, 1), seg=24).torus(.306, .012, c2, (0, -.02, 0), seg=28, sides=6)
    for q in (1, -1): m.ball(.05, WHITE, (q * .09, .09, .278), (1, 1.2, .5), seg=10).ball(.026, INK, (q * .085, .095, .3), (1, 1.2, .5), seg=8).ball(.035, 'pink', (q * .165, .02, .258), (1.2, .7, .4), seg=8)
    m.tube([(-.07, .0, .305), (0, -.035, .313), (.07, .0, .305)], .01, INK, sides=5)
    for q in (1, -1):
        if ears: m.tube([(q * .09, .27, .08), (q * .13, .42, .08), (q * .15, .56, .1)], [.035, .05, .022], c, sides=9, flat=.6).tube([(q * .1, .32, .1), (q * .135, .43, .105), (q * .15, .52, .12)], [.015, .026, .01], 'pink', sides=7, flat=.5)
        else: m.tube([(q * .08, .28, .06), (q * .13, .4, .08), (q * .1, .5, .16)], [.034, .026, .034], c2, sides=9)
    return m
@prop
def salta_a(): return hopper(0xf08f35, 'yellow', False)
@prop
def salta_b(): return hopper(0x9a7cc4, 'pink', True)


# ---------------------------------------------------------------- beer garden furniture
@kit
def beertable():
    m = M(); w = 0xc49a6c
    for i in range(5): m.box(2.5, .05, .15, [w, 0xb98a5a, 0xd0a878][i % 3], (0, .73, -.32 + i * .16), bevel=.012)
    for q in (1, -1):
        for i in range(2): m.box(2.5, .045, .14, [0xb98a5a, w][i], (0, .43, q * (.68 + i * .15)), bevel=.012)
        x = q * .95; m.box(.07, .06, 1.75, 0x5d8a4c, (x, .39, 0), bevel=.01).box(.07, .06, .74, 0x5d8a4c, (x, .68, 0), bevel=.01)
        for k in (1, -1): m.tube([(x, .69, k * .2), (x, .02, k * .62)], .04, 0x5d8a4c, sides=6, curve=False)
    return m


@kit
def barreltable():
    m = M().lathe([(0, 0), (.24, 0), (.3, .2), (.32, .45), (.3, .7), (.24, .9), (0, .9)], [0x8a5a3a, 0xa87549, 0xb98757, 0xa87549, 0x8a5a3a, 0x8a5a3a], seg=22, smooth=30)
    for y, r in ((.12, .285), (.3, .318), (.6, .318), (.78, .285)): m.torus(r, .016, 0x4b4852, (0, y, 0), seg=26, sides=5, s=(1, 2.2, 1) if False else (1, 1, 1))
    for i in range(14): a = i / 14 * 2 * PI; m.box(.008, .6, .006, 0x8a5a3a, (math.sin(a) * .322, .45, math.cos(a) * .322), (0, a, 0), bevel=0)
    return m.cyl(.46, .46, .05, 0xd0a878, (0, .95, 0), seg=30, bevel=.015).torus(.46, .014, 0xb98a5a, (0, .95, 0), seg=30, sides=5)


@kit
def barstool():
    m = M().cyl(.18, .17, .06, 'greenDark', (0, .68, 0), seg=20, bevel=.02)
    for i in range(4): a = i / 4 * 2 * PI + .78; m.tube([(math.sin(a) * .1, .66, math.cos(a) * .1), (math.sin(a) * .2, 0, math.cos(a) * .2)], .02, 'woodDark', sides=7, curve=False)
    return m.torus(.158, .012, 'metal', (0, .24, 0), seg=20, sides=5)


@kit
def bar():
    """The counter of El Sevillano under its green and white awning; it faces +z and is 6.4 m wide."""
    m = M(); g, g2 = 0x3f7a4a, 0x2f5f3a; W = 6.4
    m.box(W, 1.02, .7, WHITE, (0, .51, 0), bevel=.03).box(W + .2, .08, .92, 0x8a5a3a, (0, 1.06, .04), bevel=.025).box(W + .02, .16, .72, 0x4a5f8a, (0, .08, 0), bevel=.01)
    for i in range(16):      # tiles along the front
        for j in range(2): x = -W / 2 + .2 + i * .4; m.box(.37, .3, .02, [0xf4f0e2, 0x4a86bd][(i + j) % 2], (x, .34 + j * .34, .355), bevel=.008); m.star(.1, .012, [0x4a86bd, 0xf4c645][(i + j) % 2], (x, .34 + j * .34, .37), n=8, inner=.45)
    for x in (-W / 2 + .1, W / 2 - .1): m.box(.14, 2.95, .14, g2, (x, 1.47, .3), bevel=.02).box(.14, 2.95, .14, g2, (x, 1.47, -1.6), bevel=.02)
    n = 16                   # awning, scalloped
    for i in range(n):
        x0 = -W / 2 - .15 + i * (W + .3) / n; w = (W + .3) / n; c = g if i % 2 else WHITE; m.raw([(x0, 3.25, -1.7), (x0 + w, 3.25, -1.7), (x0 + w, 2.7, 1.0), (x0, 2.7, 1.0), (x0, 3.2, -1.7), (x0 + w, 3.2, -1.7), (x0 + w, 2.65, 1.0), (x0, 2.65, 1.0)], [(3, 2, 1, 0), (4, 5, 6, 7)], c, 0)
        m.prism([(0, 0), (w, 0), (w, -.16), (w * .75, -.25), (w * .5, -.28), (w * .25, -.25), (0, -.16)], .03, c, (x0, 2.7, 1.0))
    m.box(4.3, .74, .1, g2, (0, 3.32, .62), (-.08, 0, 0), bevel=.05, seg=3).box(4.14, .6, .04, 0xf7ecd2, (0, 3.325, .672), (-.08, 0, 0), bevel=.03); m.text('El Sevillano', .46, 0xb93a32, (0, 3.18, .7), (-.08, 0, 0), depth=.05, bevel=.008)
    for q in (1, -1): m.ball(.1, 0x7f9440, (q * 1.86, 3.33, .73), (1, 1.3, .6), seg=10).ball(.035, 'red', (q * 1.86, 3.45, .77), seg=7)
    m.box(W - .2, 2.6, .12, 0xf1e3c4, (0, 1.3, -1.66), bevel=.02)                      # back wall with shelves
    for y in (1.35, 1.85): m.box(W - .8, .05, .26, 'woodDark', (0, y, -1.48), bevel=.01)
    r = random.Random(8)
    for y in (1.375, 1.875):
        x = -W / 2 + .62
        while x < W / 2 - .6:
            c = [0x3f7a4a, 0xb93a32, 0xf0ae32, 0x4a86bd, 0x7a4c33, WHITE][r.randrange(6)]; h = r.uniform(.2, .3); m.lathe([(0, 0), (.045, 0), (.047, h * .6), (.018, h * .8), (.018, h), (0, h)], c, (x, y, -1.48), seg=9, smooth=50); x += r.uniform(.13, .26)
    for i in range(5): x = -2.4 + i * 1.2; m.cyl(.006, .006, .3, INK, (x, 2.75, -.9), seg=4, bevel=0)
    m.cyl(.09, .1, .1, 'gold', (-.9, 1.15, .05), seg=16).tube([(-.9, 1.15, .05), (-.9, 1.55, .05)], .035, 'gold', sides=9, curve=False).box(.5, .09, .09, 'gold', (-.9, 1.55, .05), bevel=.03)  # taps
    for i in range(3): x = -1.08 + i * .18; m.tube([(x, 1.55, .08), (x, 1.53, .19), (x, 1.44, .2)], .016, 'metal', sides=7).cyl(.018, .028, .16, ['red', 'greenDark', INK][i], (x, 1.68, .06), seg=9)
    m.box(.55, .3, .34, 0xc9ccd4, (2.55, 1.25, -.05), bevel=.03).box(.5, .16, .02, 0x8fc4d8, (2.55, 1.28, .13), bevel=.006)
    for i in range(4): m.ball(.05, ['red', 0x7f9440, 'orange', 'yellow'][i], (2.37 + i * .12, 1.24, .15), (1, .7, .5), seg=7)
    m.box(1.0, .62, .05, INK, (2.35, 2.15, -1.57), bevel=.01).text('TAPAS', .17, WHITE, (2.35, 2.27, -1.54), depth=.01)
    for i in range(4): m.box(.66 - .1 * (i % 2), .02, .01, [WHITE, 0xf4c645][i % 2], (2.35, 2.16 - i * .07, -1.54), bevel=0)
    return m


@kit
def tablao():
    m = M(); w = 3.4; m.box(w, .3, 2.5, 0x7a4c33, (0, .15, 0), bevel=.02)
    for i in range(10): m.box(w + .1, .05, .245, [0xb98a5a, 0xc49a6c, 0xa87549][i % 3], (0, .32, -1.125 + i * .25), bevel=.01)
    for i in range(11): m.dome(.15, ['red', WHITE][i % 2], (-1.55 + i * .31, .24, 1.26), (1, 1, .25), (PI, 0, 0), seg=12)
    for q in (1, -1): m.cyl(.03, .035, 2.6, 'woodDark', (q * 1.6, 1.3, -1.15), seg=8).ball(.07, 'gold', (q * 1.6, 2.62, -1.15), seg=8)
    P = [(-1.6 + i * .4, 2.45 - .2 * math.sin(i / 8 * PI), -1.15) for i in range(9)]; m.tube(P, .01, INK, sides=4)
    for i in range(8): x, y, z = P[i]; m.prism([(0, 0), (.3, 0), (.15, -.3)], .012, ['red', 'yellow'][i % 2], (x + .05, y - .02, z))
    return m


@kit
def paellero():
    m = M()
    for i in range(3): a = i / 3 * 2 * PI; m.tube([(math.sin(a) * .32, .72, math.cos(a) * .32), (math.sin(a) * .5, 0, math.cos(a) * .5)], .025, INK, sides=7, curve=False)
    m.torus(.34, .02, INK, (0, .72, 0), seg=26, sides=6)
    for i in range(6): a = i / 6 * 2 * PI; m.cyl(.05, .055, .5, ['woodDark', 'wood'][i % 2], (math.sin(a) * .14, .1, math.cos(a) * .14), (1.2, a, 0), seg=8)
    for i in range(7): a = i / 7 * 2 * PI; h = .28 + .12 * (i % 2); m.tube([(math.sin(a) * .13, .12, math.cos(a) * .13), (math.sin(a) * .15, .12 + h * .5, math.cos(a) * .15), (math.sin(a) * .06, .12 + h, math.cos(a) * .06)], [.07, .055, .005], ['orange', 'yellow'][i % 2], sides=7)
    return m


@kit
def bunting():
    """Four metres of little paper flags between x = 0 and x = 4."""
    m = M(); P = [(i * .5, -.28 * math.sin(i / 8 * PI), 0) for i in range(9)]; m.tube(P, .008, INK, sides=4)
    for i in range(12): x = .17 + i * .333; y = -.28 * math.sin(x / 4 * PI); m.prism([(-.12, 0), (.12, 0), (.12, -.2), (0, -.13), (-.12, -.2)], .008, ['red', 'yellow', 'greenDark', 'pink', 'teal'][i % 5], (x, y - .01, 0))
    return m

# ---------------------------------------------------------------- for the edges of the village
@prop
def bolo():
    P = [(0, 0), (.085, 0), (.1, .02), (.14, .2), (.145, .28), (.12, .42), (.082, .53), (.076, .555), (.068, .585), (.064, .61), (.066, .64), (.086, .7), (.088, .76), (.06, .83), (0, .85)]
    return M().lathe(P, [WHITE] * 6 + ['red', WHITE, 'red'] + [WHITE] * 5, seg=20, smooth=60)


@prop
def bola():
    m = M().ball(.2, 0x7a5cb0, seg=22)
    for i in range(3): m.torus(.1985, .006, 0xa98ad6, (0, 0, 0), (.5 + i * 1.05, i * .8, .3), seg=26, sides=4)
    for x, y in ((-.035, .04), (.035, .04), (0, -.03)): m.cyl(.02, .02, .02, INK, (x, y, .193), X90, seg=10, bevel=0)
    return m


@prop
def valla():
    """A barrier for roadworks. Falls over beautifully."""
    m = M()
    for q in (1, -1):
        for k in (1, -1): m.tube([(q * .5, .84, 0), (q * .5, .03, k * .24)], .026, 'yellow', sides=7, curve=False)
        m.box(.07, .05, .56, INK, (q * .5, .025, 0), bevel=.012)
    for y in (.7, .42):
        m.box(1.34, .18, .05, WHITE, (0, y, 0), bevel=.014)
        for i in range(5): m.prism([(0, 0), (.13, 0), (.2, .17), (.07, .17)], .06, 'red', (-.62 + i * .25, y - .085, 0))
    return m.cyl(.06, .06, .05, INK, (.5, .87, 0), seg=14).dome(.07, 'orange', (.5, .89, 0), (1, 1.2, 1), seg=14)


RAMP = dict(w=2.4, l=2.6, h=.85)
@kit
def rampa():
    """Skate ramp that climbs towards +z."""
    m = M(); w, l, h = RAMP['w'], RAMP['l'], RAMP['h']; a = math.atan2(h, l); L = math.hypot(h, l); n = 9
    for i in range(n): u = (i + .5) / n; m.box(w, .05, L / n - .012, [0xd9b283, 0xcfa673, 0xe0bd90][i % 3], (0, h * u - .02, -l / 2 + l * u), (-a, 0, 0), bevel=.008)
    for q, c in ((1, 'teal'), (-1, 'pink')): m.prism([(-l / 2 + .05, 0), (l / 2 - .03, 0), (l / 2 - .03, h - .06)], .06, c, (q * (w / 2 - .05), 0, 0), (0, -PI / 2, 0)); m.star(.2, .02, 'yellow', (q * (w / 2 - .01), .26, .72), (0, q * PI / 2, 0))
    m.box(w - .1, h - .06, .06, 0x5d5a66, (0, h / 2 - .03, l / 2 - .04), bevel=.01).cyl(.035, .035, w, 'metal', (0, h, l / 2 - .02), Z90, seg=10)
    for i in range(3): m.prism([(0, 0), (.16, .12), (0, .24), (0, .15), (-.02, .12), (0, .09)], .02, ['red', 'yellow', 'blue'][i], (-.7 + i * .7, .3, l / 2 + .0), (0, 0, PI / 2))
    m.meta = dict(RAMP); return m


@kit
def hinchable():
    """A bouncy castle, open towards +z. The floor is at y = .6."""
    m = M(); W, D = 5.6, 4.6
    for i in range(9): m.tube([(-W / 2 + .1, .3, -D / 2 + .26 + i * .51), (W / 2 - .1, .3, -D / 2 + .26 + i * .51)], .3, ['yellow', 'orange'][i % 2], sides=12, curve=False)
    m.tube([(-W / 2 + .5, .2, D / 2 + .34), (W / 2 - .5, .2, D / 2 + .34)], .2, 'red', sides=12, curve=False)
    for j in range(4):
        y, r, c = .82 + j * .42, .25, ['teal', 0x7fd0c6][j % 2]
        for q in (1, -1): m.tube([(q * W / 2, y, -D / 2), (q * W / 2, y, D / 2)], r, c, sides=10, curve=False)
        m.tube([(-W / 2, y, -D / 2), (W / 2, y, -D / 2)], r, c, sides=10, curve=False)
    for x, z, c, k in ((-W / 2, D / 2, 'red', 'yellow'), (W / 2, D / 2, 'red', 'yellow'), (-W / 2, -D / 2, 'purple', 'pink'), (W / 2, -D / 2, 'purple', 'pink')):
        m.lathe([(0, 0), (.4, 0), (.5, .2), (.5, .5), (.42, .62), (.5, .75), (.5, 1.2), (.42, 1.32), (.5, 1.45), (.5, 1.95), (.42, 2.07), (.5, 2.2), (.5, 2.5), (.4, 2.62), (0, 2.62)], [c, c, c, c, k, k, k, k, c, c, c, k, k, k], (x, 0, z), seg=20, smooth=60)
        m.lathe([(0, 2.55), (.56, 2.55), (.6, 2.66), (.32, 3.1), (.1, 3.55), (0, 3.62)], 'blue', (x, 0, z), seg=20, smooth=50).ball(.12, 'yellow', (x, 3.68, z), seg=12)
    z = D / 2; m.tube([(-W / 2 + .3, 2.1, z), (-W / 4 - .2, 2.75, z), (0, 3.0, z), (W / 4 + .2, 2.75, z), (W / 2 - .3, 2.1, z)], .25, 'pink', sides=12)
    for i in range(-2, 3): m.ball(.13, ['yellow', WHITE][i % 2], (i * .85, 2.97 - .13 * i * i * .85, z + .2), (1, 1, .5), seg=10)
    m.star(.42, .16, 'yellow', (0, 3.35, z)); return m


@kit
def molino():
    """A white windmill. The sails (aspas) sit on its axle at y = 4.2, z = 2.05."""
    m = M().lathe([(0, 0), (1.72, 0), (1.72, .5), (1.68, .52), (1.36, 3.7), (0, 3.7)], [0x4a86bd, 0x4a86bd, 0x4a86bd, WHITE, WHITE], seg=30, smooth=40)
    m.lathe([(0, 3.62), (1.62, 3.62), (1.66, 3.72), (.95, 4.7), (.12, 5.5), (0, 5.52)], ['woodDark', 'woodDark', 'terra', 'terraDark', 'terra'], seg=26, smooth=30).ball(.12, 'gold', (0, 5.6, 0), seg=10)
    for i in range(3):
        for k in range(22): a = (k + i % 2 * .5) / 22 * 2 * PI; r = 1.5 - i * .32; m.box(.2, .05, .34, ['terra', 'terraDark', 0xdb8a62][(k + i) % 3], (math.sin(a) * r, 3.98 + i * .42, math.cos(a) * r), (.95, a, 0), bevel=.015)
    z = 1.62; m.box(.96, 1.75, .12, WHITE, (0, .88, z), bevel=.04).box(.76, 1.5, .1, 0x3f7fb8, (0, .78, z + .05), bevel=.02).cyl(.38, .38, .1, 0x3f7fb8, (0, 1.5, z + .05), X90, seg=22).ball(.035, 'gold', (.27, .8, z + .12), seg=8)
    for i in range(4): m.box(.012, 1.6, .012, 0x2f5d8c, (-.27 + i * .18, .85, z + .1), bevel=0)
    for x, y, zz, ry in ((0, 2.75, 1.45, 0), (1.42, 2.2, .5, 1.25), (-1.42, 2.2, .5, -1.25)): m.box(.5, .6, .12, 0x4a86bd, (x, y, zz), (0, ry, 0), bevel=.03).box(.36, .46, .14, 0x5e8b9b, (x, y, zz), (0, ry, 0), bevel=.01).box(.62, .08, .24, 'terra', (x, y - .34, zz), (0, ry, 0), bevel=.02)
    return m.cyl(.13, .13, 1.4, 'woodDark', (0, 4.2, 1.35), X90, seg=14)


@kit
def aspas():
    m = M().cyl(.24, .24, .26, 'woodDark', (0, 0, 0), X90, seg=18).ball(.17, 'red', (0, 0, .15), (1, 1, .7), seg=14)
    for i in range(4):
        a = i * PI / 2; c, s = math.cos(a), math.sin(a); R = lambda x, y, z=0: (x * c - y * s, x * s + y * c, z)
        m.tube([R(0, 0), R(0, 3.0)], [.06, .04], 'wood', sides=7, curve=False)
        for y in np.linspace(.8, 2.8, 6): m.tube([R(-.06, y, .02), R(.72, y, .02)], .018, 'woodPale', sides=5, curve=False)
        m.tube([R(.72, .8, .02), R(.72, 2.8, .02)], .018, 'woodPale', sides=5, curve=False)
        for k in range(4): m.box(.6, .47, .02, [WHITE, ['red', 'yellow', 'teal', 'pink'][i]][k % 2], R(.37, 1.05 + k * .5, 0), (0, 0, a), bevel=.004)
        m.torus(.13, .025, 'gold', R(0, 3.1), seg=14, sides=6)
    return m


@kit
def gallinero():
    m = M(); w = 0xc49a6c
    for x in (-.65, .65):
        for z in (-.4, .4): m.box(.09, .5, .09, 'woodDark', (x, .25, z), bevel=.015)
    for i in range(6): m.box(1.5, .15, 1.0, [w, 0xb98a5a][i % 2], (0, .48 + i * .145, 0), bevel=.015)
    for z in (-.51, .51): m.prism([(-.78, 0), (.78, 0), (0, .5)], .05, w, (0, 1.27, z))
    for q in (1, -1):
        for j in range(4): u = (j + .5) / 4; m.box(.27, .05, 1.36, ['red', 'redDark'][j % 2], (q * (.96 - u * .95), 1.17 + u * .66, 0), (0, 0, -q * .6), bevel=.012)
    m.box(.42, .5, .05, INK, (-.3, .74, .5), bevel=.01).cyl(.21, .21, .05, INK, (-.3, .99, .5), X90, seg=18).box(.5, .3, .05, 0xf4c645, (.38, .86, .51), bevel=.02).box(.4, .2, .05, 0x8a5a3a, (.38, .86, .53), bevel=.01)
    for i in range(9): m.tube([(.22 + i * .04, .78, .56), (.24 + i * .035, .9 + .03 * (i % 2), .58)], .008, 'yellow', sides=4)
    m.box(.36, .04, .95, 'woodPale', (-.3, .24, .92), (.52, 0, 0), bevel=.01)
    for i in range(4): m.box(.34, .035, .04, 'woodDark', (-.3, .42 - i * .105, .6 + i * .19), (.52, 0, 0), bevel=.005)
    return m.ball(.1, 'red', (0, 1.86, .55), (.5, 1, 1), seg=8)


def hen_body():
    m = M(); c, d = WHITE, 0xe9d9bd
    m.clay([('ball', .13, (0, .22, 0), (1, .95, 1.2)), ('ball', .075, (0, .27, -.12), (.8, 1, 1)), ('tube', [(0, .25, .08), (0, .37, .125)], [.085, .06]), ('ball', .066, (0, .405, .13), (1, 1, 1.02))], c, voxel=.016, keep=.2)
    for i in range(5): a = -.7 + i * .35; m.tube([(0, .29, -.14), (a * .05, .38 + .02 * (2 - abs(i - 2)), -.21), (a * .1, .42 + .035 * (2 - abs(i - 2)), -.2 - .02 * (i % 2))], [.03, .032, .012], [c, d][i % 2], sides=6)
    for i in range(3): m.ball(.026 - abs(i - 1) * .004, 'red', (0, .475 - abs(i - 1) * .008, .1 + i * .032), (.5, 1.2, 1), seg=8)
    m.tube([(0, .4, .185), (0, .39, .235)], [.02, .004], 'orange', sides=7).ball(.018, 'red', (0, .358, .185), (.7, 1.5, .8), seg=8)
    for q in (1, -1):
        m.ball(.011, INK, (q * .052, .42, .165), seg=8)
        m.tube([(q * .05, .12, .01), (q * .05, .02, .015)], .011, 'orange', sides=5)
        for k in (-.5, 0, .5): m.tube([(q * .05, .014, .01), (q * .05 + math.sin(k) * .05, .01, .01 + math.cos(k) * .055)], .009, 'orange', sides=4)
    m.meta = dict(shoulder=[.115, .25, .05]); return m
@kit
def hen(): return hen_body()
@kit
def wing_hen(): return M().clay([('ball', .07, (.05, -.01, 0), (1, .35, 1.1)), ('ball', .055, (.13, -.012, -.01), (1.1, .3, 1)), ('ball', .035, (.19, -.012, -.015), (1.1, .3, .9))], 0xe9d9bd, voxel=.014, keep=.4)


@kit
def bikerack():
    m = M().box(2.5, .05, .1, 'metalDark', (0, .03, 0), bevel=.012)
    for i in range(5): x = -1.0 + i * .5; m.tube([(x, .03, -.02), (x, .5, -.02), (x + .06, .58, -.02), (x + .18, .58, -.02), (x + .24, .5, -.02), (x + .24, .03, -.02)], .022, ['teal', 'orange'][i % 2], sides=7)
    return m


@kit
def arcoglobos():
    """An arch of balloons, 3.6 m wide."""
    m = M(); r = random.Random(12); n = 26; cs = ['pink', 'yellow', 'teal', 'orange', 'lilac', WHITE]
    for i in range(n):
        a = i / (n - 1) * PI; x, y = -math.cos(a) * 1.7, math.sin(a) * 2.75
        for k in range(2): b = i * 1.3 + k * PI; m.ball(r.uniform(.17, .23), cs[(i + k * 2) % 6], (x + math.cos(b) * .12 * math.sin(a + .3), y + .14, math.sin(b) * .16), (1, 1.1, 1), seg=10)
    return m


def sign(text, c, size, w):
    m = M()
    for q in (1, -1): m.cyl(.05, .06, 2.5, 'woodDark', (q * w * .42, 1.25, 0), seg=9)
    m.box(w, .62, .08, c, (0, 2.1, .04), bevel=.05, seg=3).box(w - .14, .48, .05, 0xf7ecd2, (0, 2.1, .075), bevel=.025).text(text, size, c, (0, 2.1 - size * .3, .1), depth=.03, bevel=.006)
    for q in (1, -1): m.ball(.07, 'yellow', (q * w * .42, 2.55, 0), seg=10)
    return m
@kit
def cartel_bolos(): return sign('BOLERA', 0x3f7fb8, .36, 2.4)
@kit
def cartel_cumple(): return sign('¡FELIZ CUMPLE!', 0xc93d83, .3, 3.2)
@kit
def cartel_pista(): return sign('PISTA', 0xd97a2a, .38, 2.1)
@kit
def cartel_huevos(): return sign('HUEVOS', 0x5d8a4c, .32, 2.1)
@kit
def cartel_castillos(): return sign('CONCURSO', 0x3cb3a6, .32, 2.6)


for k, m in OUT.items(): lo, hi = m.bounds(); print(k, m.tris, [round(float(v), 2) for v in hi - lo])
save('extra', OUT)
