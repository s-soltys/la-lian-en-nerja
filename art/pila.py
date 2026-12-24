"""
The Polish winter level -> public/assets/pila.pakz: a big house and what is in it, the yard, the street, the stadium, the forest.
  tools/bl.sh art/pila.py            everything
Loose things have their origin in the middle of their box; furniture and buildings stand on y = 0. The house is built in its own place on the map.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lib import *; reset()
import random; from lib import _font
OUT, X90, Z90 = {}, (PI / 2, 0, 0), (0, 0, PI / 2)
WHITE, INK, SNOW, SNOW2 = 0xf7f1e4, 0x33303a, 0xfafcff, 0xdfe9f5
def prop(f): m = f(); OUT[f.__name__] = m.center(); return f
def kit(f): OUT[f.__name__] = f(); return f
def slats(m, n, w, h, d, c, x0, x1, y, z):
    for i in range(n): m.box(w, h, d, c[i % len(c)], (x0 + (x1 - x0) * i / (n - 1), y, z), bevel=.008)
def snowcap(m, w, d, y, h=.09, at=(0, 0), seed=1):
    """A soft layer of snow on something flat."""
    r = random.Random(seed); m.box(w, h, d, SNOW, (at[0], y + h * .4, at[1]), bevel=h * .45, seg=3)
    for i in range(int(3 + w * 1.5)): m.ball(h * r.uniform(1.0, 1.5), SNOW, (at[0] + r.uniform(-.42, .42) * w, y + h * .75, at[1] + r.uniform(-.38, .38) * d), (r.uniform(1.5, 2.4), .55, r.uniform(1.3, 2)), seg=9)
    return m


# ================================================================ loose things
@prop
def menuboard():
    """The shop's chalk board, in Polish: apples and doughnuts."""
    def panel(words):
        p = M(); p.box(.6, .92, .035, 'wood', (0, -.44, 0), bevel=.012).box(.5, .74, .012, 0x24402f, (0, -.42, .016), bevel=0)
        if words:
            p.text('DZISIAJ', .072, WHITE, (0, -.15, .024), depth=.008).text('JAGODZIANKI', .042, 'yellow', (0, -.26, .024), depth=.008); p.torus(.075, .034, 0xe9a2b8, (-.1, -.42, .03), seg=16, sides=6).ball(.07, 0xd64a40, (.11, -.43, .03), (1, .95, .3), seg=10).box(.012, .05, .012, 'woodDark', (.11, -.35, .03), bevel=0)
        for y, w in ((-.6, .34), (-.67, .26)): p.box(w, .012, .008, WHITE, (0, y, .024), bevel=0)
        return p
    m = M(); m.put(panel(True), (0, .9, .012), r=(-.2, 0, 0)); b = M(); b.put(panel(False), ry=PI); m.put(b, (0, .9, -.012), r=(.2, 0, 0)); return m.center()
@prop
def sniezka():
    r = random.Random(2); m = M().ball(.115, SNOW, seg=12)
    for i in range(9): a, b = r.uniform(0, 6.3), r.uniform(-1, 1); m.ball(.045, [SNOW, SNOW2][i % 3 == 0], (math.sin(a) * .09, b * .08, math.cos(a) * .09), seg=6)
    return m
def klocek(c, L):
    def f():
        m = M().box(.26, .26, .26, c, bevel=.03)
        for q, r in (((0, 0, .133), (0, 0, 0)), ((0, 0, -.133), (0, PI, 0)), ((.133, 0, 0), (0, PI / 2, 0)), ((-.133, 0, 0), (0, -PI / 2, 0))): m.text(L, .13, WHITE, q, r, .012)
        m.box(.17, .012, .17, light(c), (0, .131, 0), bevel=.004); return m.center()
    return f
OUT['klocekA'] = klocek(0xd64a40, 'A')(); OUT['klocekB'] = klocek(0x3f7fb8, 'B')(); OUT['klocekC'] = klocek(0xf2b632, 'C')(); OUT['klocekD'] = klocek(0x5f9a4e, 'D')()
@prop
def pierogi():
    m = M().lathe([(0, 0), (.13, 0), (.21, .035), (.215, .042), (.2, .04), (.13, .016), (0, .016)], [WHITE, WHITE, 0xc0453e, 0xc0453e, WHITE, WHITE], seg=24, smooth=45)
    for i in range(7):
        a = i / 6 * 2 * PI; d = 0 if i == 6 else .1; x, z = math.sin(a) * d, math.cos(a) * d; q = M().dome(.06, 0xf6e6bd, (0, 0, 0), (1.15, .75, .75), seg=12)
        for k in range(6): t = (k / 5 - .5) * 2.2; q.ball(.013, 0xead6a4, (math.sin(t) * .068, .008, math.cos(t) * .045), seg=5)
        m.put(q, (x, .022 + (.028 if i == 6 else 0), z), a)
    for i in range(9): a = i * 2.4; m.box(.022, .012, .016, [0xc98a4a, 0xe0b060][i % 2], (math.sin(a) * .06 * (i % 3), .085, math.cos(a) * .05 * (i % 3)), (0, a, .2), bevel=.003)
    return m
@prop
def paczek():
    r = random.Random(4); m = M().ball(.1, 0xc9853f, (0, 0, 0), (1, .68, 1), seg=16).torus(.095, .014, 0xf0d29a, (0, -.004, 0), seg=18, sides=6).dome(.097, 0xfdf3ea, (0, .012, 0), (1, .66, 1), seg=16, cut=.42)
    for i in range(12): a, d = r.uniform(0, 6.3), r.uniform(.01, .06); m.box(.018, .007, .007, 0xf08f35, (math.sin(a) * d, .074 - d * d * 4, math.cos(a) * d), (0, a, 0), bevel=0)
    return m
@prop
def dino():
    g, g2 = 0x6aae5c, 0xf2c84a; m = M().clay([('ball', .1, (0, 0, 0), (.9, .95, 1.4)), ('tube', [(0, .04, .1), (0, .15, .17), (0, .2, .22)], [.06, .045, .05]), ('ball', .066, (0, .22, .25), (.85, .8, 1.25)), ('tube', [(0, -.01, -.1), (0, -.04, -.22), (0, .02, -.33)], [.065, .04, .012]), *[('tube', [(x, -.03, z), (x * 1.1, -.14, z)], [.042, .036]) for x in (.055, -.055) for z in (.075, -.075)]], g, voxel=.012, keep=.5)
    for i, (y, z) in enumerate(((.275, .2), (.2, .12), (.125, .05), (.11, -.03), (.09, -.1), (.04, -.17))): m.prism([(-.026, 0), (.026, 0), (0, .05)], .014, g2, (0, y - .012, z), (-.2, PI / 2, 0))
    for q in (1, -1): m.ball(.015, WHITE, (q * .046, .245, .27), seg=7).ball(.009, INK, (q * .056, .246, .278), seg=6)
    return m
@prop
def ciuchcia():
    m = M().box(.16, .05, .34, 'blue', (0, .06, 0)).cyl(.065, .065, .19, 'red', (0, .14, .06), X90, seg=14).box(.15, .16, .12, 'yellow', (0, .16, -.1)).box(.18, .025, .15, 'blue', (0, .25, -.1)).cyl(.03, .02, .07, INK, (0, .225, .1), seg=10).ball(.02, 'gold', (0, .21, .03)).ball(.022, WHITE, (0, .14, .158), seg=8)
    for q in (1, -1):
        for z in (-.11, 0, .11): m.cyl(.038, .038, .025, INK, (q * .09, .038, z), Z90, seg=12).cyl(.018, .018, .03, 'yellow', (q * .092, .038, z), Z90, seg=8)
    return m
@prop
def lalka():
    m = M().lathe([(0, -.1), (.075, -.1), (.05, 0), (.035, .035), (0, .04)], 0x9a6cc8, seg=14).ball(.062, 'skin', (0, .1, 0), seg=14).dome(.068, 0xd98a3a, (0, .105, -.006), seg=14, cut=.55)
    for q in (1, -1): m.tube([(q * .03, .015, 0), (q * .085, -.03, .02)], .015, 'skin', sides=6, curve=False).tube([(q * .06, .11, -.01), (q * .1, .05, 0), (q * .085, -.01, .01)], [.022, .024, .01], 0xd98a3a, sides=6).ball(.016, 'pink', (q * .066, .105, -.01), seg=6).ball(.008, INK, (q * .022, .1, .06), seg=6).cyl(.014, .014, .05, 'skin', (q * .025, -.12, 0), seg=7)
    return m.tube([(-.015, .078, .058), (0, .072, .061), (.015, .078, .058)], .004, 'red', sides=4)
@prop
def lopata():
    m = M().tube([(0, -.35, 0), (0, .5, -.03)], .02, 'woodPale', sides=8, curve=False).tube([(-.07, .5, -.03), (.07, .5, -.03)], .02, 'red', sides=7, curve=False); m.box(.42, .32, .03, 'red', (0, -.47, .02), (.12, 0, 0), bevel=.012)
    for i in range(4): m.box(.02, .28, .02, 'redDark', (-.12 + i * .08, -.47, .04), (.12, 0, 0), bevel=.004)
    return m.box(.42, .035, .035, 'metal', (0, -.63, 0), bevel=.008)
@prop
def krazek(): return M().cyl(.11, .11, .055, INK, seg=20).cyl(.075, .075, .058, 0xd64a40, seg=16)
@prop
def sanki():
    """A wooden sledge. Points along +z."""
    m = M()
    for q in (1, -1):
        m.tube([(q * .2, .0, -.5), (q * .2, .0, .32), (q * .2, .06, .5), (q * .2, .2, .57)], .022, 'red', sides=7).box(.035, .17, .035, 'woodDark', (q * .2, .09, -.35)).box(.035, .17, .035, 'woodDark', (q * .2, .09, .2))
    for i in range(5): m.box(.085, .025, .92, ['woodPale', 'wood'][i % 2], (-.18 + i * .09, .19, -.04), bevel=.008)
    for z in (-.35, .2): m.box(.46, .03, .05, 'woodDark', (0, .165, z), bevel=.008)
    return m.tube([(-.2, .2, .57), (0, .2, .59), (.2, .2, .57)], .02, 'red', sides=7).tube([(-.12, .2, .58), (0, .1, .85), (.12, .2, .58)], .012, 0xf4c645, sides=5)
@prop
def jabluszko():
    """The little plastic seat every child slides down a hill on."""
    m = M().lathe([(0, .02), (.2, .015), (.29, .07), (.31, .075), (.3, .055), (.21, -.01), (0, -.005)][::-1], 0x3cb3a6, seg=24, s=(1, 1, 1.15)); return m.tube([(0, .05, .28), (0, .17, .36), (0, .2, .3), (0, .16, .24)], .026, 0xf08f35, sides=8)


# ================================================================ furniture (backs against -z)
BASE = {'Ł': 'L', 'Ę': 'E', 'Ż': 'Z'}
def napis(m, txt, size, c, at, depth=.03):
    """Lettering with Polish letters: the lettering font has none, so their strokes are added by hand."""
    base = ''.join(BASE.get(q, q) for q in txt); m.text(base, size, c, at, depth=depth)
    def wide(t):
        cu = bpy.data.curves.new('w', 'FONT'); cu.body = t; cu.size = size * 1.5; cu.font = _font('Baloo'); ob = bpy.data.objects.new('w', cu); bpy.context.collection.objects.link(ob); bpy.context.view_layer.update(); w = ob.dimensions.x; bpy.data.objects.remove(ob); bpy.data.curves.remove(cu); return w
    W = wide(base); h = size
    for i, q in enumerate(txt):
        if q not in BASE: continue
        r = -W / 2 + wide(base[:i + 1]); w = wide(base[i]); x, y, z = at[0] + r - w / 2, at[1], at[2]
        if q == 'Ł': m.box(w * .72, h * .15, depth, c, (x - w * .16, y + h * .06, z), (0, 0, .5), bevel=0)
        elif q == 'Ę': m.box(h * .15, h * .3, depth, c, (x + w * .2, y - h * .6, z), (0, 0, -.45), bevel=0)
        else: m.box(h * .2, h * .2, depth, c, (x, y + h * .72, z), bevel=0)
    return m
def bed(w, l, quilt, quilt2, frame='woodPale', dots=None):
    m = M().box(w, .18, l, frame, (0, .22, 0)).box(w + .06, .75, .08, frame, (0, .375, -l / 2), bevel=.03).box(w + .06, .45, .08, frame, (0, .225, l / 2), bevel=.03).box(w - .06, .17, l - .1, WHITE, (0, .37, 0), bevel=.06, seg=3)
    m.box(w + .02, .13, l * .66, quilt, (0, .455, l * .16), bevel=.06, seg=3).box(w + .03, .135, .22, quilt2, (0, .46, -l * .15), bevel=.05, seg=3)
    n = max(1, round(w / .8))
    for i in range(n): m.box(w / n * .78, .16, .4, WHITE, ((i - (n - 1) / 2) * w / n, .52, -l * .36), (.14, 0, 0), bevel=.075, seg=3)
    r = random.Random(7)
    if dots:
        for i in range(int(w * 9)): m.star(.06, .012, dots, (r.uniform(-.42, .42) * w, .521, r.uniform(-.02, .42) * l), (-PI / 2, 0, i))
    for q in (1, -1):
        for z in (1, -1): m.box(.08, .16, .08, frame, (q * (w / 2 - .06), .07, z * (l / 2 - .08)))
    return m
OUT['lozko_szymon'] = bed(1.5, 2.1, 0x3f5d86, 0x8fb0cf, 0x5b5f6e); OUT['lozko_babcia'] = bed(1.7, 2.1, 0xc9607f, 0xf3cfd8, 'wood', 0xf6e6c4); OUT['lozko_dzieci'] = bed(2.3, 2.1, 0x5b8fc4, 0xf4c645, 'woodPale', 0xfbe9a8)
@kit
def lozeczko():
    m = M().box(.7, .1, 1.2, WHITE, (0, .3, 0)).box(.62, .1, 1.1, 0xf7dfe6, (0, .38, 0), bevel=.045)
    for z in (.62, -.62): m.box(.76, .9, .05, 'woodPale', (0, .5, z), bevel=.02)
    for q in (1, -1): m.box(.05, .05, 1.2, 'woodPale', (q * .36, .88, 0)); slats(m, 9, .03, .56, .03, [WHITE], 0, 0.001, .6, 0) if False else [m.box(.03, .56, .03, WHITE, (q * .36, .6, -.5 + i * .125), bevel=.008) for i in range(9)]
    m.tube([(0, .9, -.62), (0, 1.55, -.6), (0, 1.62, -.2)], .02, 'woodPale', sides=7)
    for i in range(4): a = i * PI / 2; m.tube([(0, 1.6, -.2), (math.sin(a) * .2, 1.55, -.2 + math.cos(a) * .2), (math.sin(a) * .2, 1.38, -.2 + math.cos(a) * .2)], .008, WHITE, sides=4).star(.06, .03, ['yellow', 'pink', 'teal', 'orange'][i], (math.sin(a) * .2, 1.34, -.2 + math.cos(a) * .2))
    return m
def wardrobe(c, c2, w=2.0):
    def f():
        m = M().box(w, 1.95, .62, c, (0, 1.0, 0), bevel=.03).box(w + .08, .07, .68, c2, (0, 1.98, 0)).box(w - .04, .07, .58, c2, (0, .035, 0)); n = round(w / .66)
        for i in range(n): x = (i - (n - 1) / 2) * w / n; m.box(w / n - .05, 1.72, .03, light(c, .18), (x, 1.03, .315), bevel=.012).box(w / n - .2, .66, .012, c, (x, 1.42, .332), bevel=.005).box(w / n - .2, .66, .012, c, (x, .62, .332), bevel=.005).ball(.028, 'gold', (x + (w / n * .36) * (1 if i % 2 == 0 else -1), 1.02, .35), seg=8)
        return m
    return f
OUT['szafa'] = wardrobe('wood', 'woodDark')(); OUT['szafa_biala'] = wardrobe(0xe9e4da, 0x9fc4cf, 2.6)(); OUT['szafa_ciemna'] = wardrobe(0x6b7486, 0x4c5364, 1.4)()
def sofa(w, c, c2, n):
    m = M().box(w, .3, .85, c, (0, .27, 0), bevel=.08, seg=3).box(w, .62, .26, c, (0, .6, -.36), (-.12, 0, 0), bevel=.1, seg=3)
    for q in (1, -1): m.box(.24, .56, .9, c, (q * (w / 2 - .02), .36, 0), bevel=.1, seg=3); [m.cyl(.035, .025, .12, 'woodDark', (q * (w / 2 - .12), .06, z), seg=8) for z in (.32, -.32)]
    k = (w - .3) / n
    for i in range(n): x = (i - (n - 1) / 2) * k; m.box(k - .03, .17, .68, c2, (x, .47, .06), bevel=.07, seg=3).box(k - .05, .42, .18, c2, (x, .74, -.22), (-.16, 0, 0), bevel=.08, seg=3)
    return m
OUT['kanapa'] = sofa(2.9, 0x7a4f63, 0x96667c, 3).box(.42, .4, .15, 'yellow', (1.0, .72, -.02), (-.3, 0, .2), bevel=.07).box(.42, .4, .15, 'teal', (-1.0, .72, -.02), (-.3, 0, -.15), bevel=.07)
OUT['fotel'] = sofa(1.1, 0x5f7a52, 0x769468, 1).box(.7, .05, .5, 0xd9573f, (.1, .57, .12), (0, .2, .02), bevel=.02).box(.72, .052, .1, 'yellow', (.1, .572, .12), (0, .2, .02), bevel=.02)
OUT['kanapa_dzieci'] = sofa(2.2, 0x4f8fa8, 0x79b4c4, 2)
@kit
def telewizor():
    m = M().box(1.9, .45, .45, 'wood', (0, .28, 0)).box(.12, .1, .3, 'dark', (0, .55, 0)).box(1.45, .85, .07, INK, (0, 1.02, 0), bevel=.02).box(1.36, .76, .01, 0x3f7fb8, (0, 1.02, .037), bevel=0).prism([(-.66, 0), (.66, 0), (.66, .14), (.3, .3), (0, .12), (-.35, .26), (-.66, .1)], .008, SNOW, (0, .66, .045))
    m.ball(.09, SNOW, (.3, .95, .045), (1, 1, .1)).ball(.065, SNOW, (.3, 1.08, .045), (1, 1, .1)).star(.05, .006, 'yellow', (-.4, 1.25, .046))
    for i in range(3): m.box(.56, .3, .02, 'woodPale', (-.61 + i * .61, .28, .23), bevel=.008).ball(.02, 'gold', (-.61 + i * .61, .28, .25), seg=7)
    for q in (1, -1): m.box(.08, .1, .3, 'woodDark', (q * .8, .04, 0))
    return m
@kit
def regal():
    r = random.Random(3); m = M().box(2.6, .06, .4, 'wood', (0, .06, 0)).box(2.6, .06, .4, 'wood', (0, 1.72, 0)); col = [0xc0453e, 0x3f7fb8, 0xf2b632, 0x5f8f4e, 0x8562a5, 0xe9dcc0, 0xd97f3a, 0x3cb3a6]
    for x in (-1.3, -.43, .43, 1.3): m.box(.05, 1.7, .4, 'wood', (x, .88, 0), bevel=.012)
    m.box(2.6, 1.7, .03, 'woodDark', (0, .88, -.19), bevel=0)
    for s, y in enumerate((.09, .64, 1.18)):
        if s: m.box(2.6, .045, .4, 'wood', (0, y - .02, 0), bevel=.01)
        for b in range(3):
            x = -1.24 + b * .87; e = x + .72
            if (s + b) % 4 == 3: m.lathe([(0, 0), (.07, 0), (.11, .12), (.05, .22), (.07, .27), (0, .27)], 0x4f8fc4, (x + .35, y, 0)); continue
            while x < e: w = r.uniform(.045, .08); h = r.uniform(.28, .42); m.box(w - .006, h, .26, col[r.randrange(8)], (x, y + h / 2, .02), (0, 0, -.12 if r.random() < .1 else 0), bevel=.006); x += w
    return m
@kit
def kuchnia():
    """Worktop with a sink, a cooker and drawers, 5 m long."""
    m = M(); f, t = 0xe7ddc6, 0x9a6b45
    for i in range(6):
        x = -2.1 + i * .84
        if i == 4: m.box(.82, .86, .62, 0xf3f1ec, (x, .43, 0), bevel=.02).box(.64, .4, .02, INK, (x, .42, .315), bevel=.01).box(.6, .035, .04, 'metal', (x, .67, .34)).box(.8, .03, .6, INK, (x, .9, 0), bevel=.008); [m.torus(.1, .012, 0xd9573f if k == 0 else 'metalDark', (x + (k % 2 - .5) * .38, .925, (k // 2 - .5) * .28), seg=16, sides=5) for k in range(4)]; [m.cyl(.025, .025, .03, 'red', (x - .27 + k * .18, .79, .325), X90, seg=8) for k in range(4)]; continue
        m.box(.82, .86, .6, f, (x, .43, 0), bevel=.015).box(.72, .5, .025, light(f, .4), (x, .32, .305), bevel=.01).box(.72, .17, .025, light(f, .4), (x, .72, .305), bevel=.01).box(.2, .025, .03, 'gold', (x, .72, .335), bevel=.008).box(.2, .025, .03, 'gold', (x, .52, .325), bevel=.008)
    m.box(3.4, .05, .68, t, (-.84, .89, .01), bevel=.015).box(.84, .05, .68, t, (2.1, .89, .01), bevel=.015)
    m.box(.6, .02, .42, 'metal', (-1.26, .918, 0), bevel=.008).box(.5, .02, .32, 'metalDark', (-1.26, .926, 0), bevel=.008).tube([(-1.26, .92, -.2), (-1.26, 1.2, -.2), (-1.26, 1.22, -.05), (-1.26, 1.14, 0)], .018, 'metal', sides=7)
    m.lathe([(0, .93), (.14, .93), (.15, 1.1), (.155, 1.12), (0, 1.12)], 0xd9573f, (1.45, 0, .14), seg=18).lathe([(0, 1.12), (.15, 1.12), (.06, 1.17), (0, 1.17)], 'metal', (1.45, 0, .14), seg=18).ball(.022, INK, (1.45, 1.18, .14), seg=7)
    return m.box(.36, .25, .24, 0x3cb3a6, (.5, 1.04, -.1), bevel=.05).cyl(.06, .07, .22, 0x5f8f4e, (0, 1.03, -.12)).box(.4, .03, .26, 'woodPale', (-.45, .93, .08))
@kit
def lodowka():
    m = M().box(.78, 1.85, .7, 0xf1eee6, (0, .95, 0), bevel=.06, seg=3).box(.8, .02, .02, 0xc3c0b8, (0, 1.32, .35), bevel=0).box(.04, .34, .05, 'metal', (-.3, 1.55, .37)).box(.04, .5, .05, 'metal', (-.3, .95, .37))
    for i, (x, y, c) in enumerate(((.1, 1.6, 'red'), (.22, 1.48, 'yellow'), (.05, 1.1, 'teal'), (.24, .95, 'pink'))): m.star(.04, .02, c, (x, y, .355)) if i % 2 else m.ball(.035, c, (x, y, .35), (1, 1, .4), seg=8)
    return m.box(.24, .3, .006, WHITE, (.12, .75, .354), (0, 0, .06), bevel=0).tube([(.05, .7, .36), (.1, .82, .36), (.17, .7, .36), (.2, .8, .36)], .006, 'blue', sides=4)
@kit
def pralka(): return M().box(.72, .88, .66, WHITE, (0, .45, 0), bevel=.04).torus(.22, .035, 'metal', (0, .42, .33), X90, seg=22).ball(.2, 'glass', (0, .42, .3), (1, 1, .3)).box(.6, .1, .02, 0xd9d4c8, (0, .8, .33)).ball(.035, 'blue', (.2, .8, .345), seg=8).box(.44, .16, .32, 'blue', (0, .97, 0)).box(.36, .06, .26, 0xe9628f, (.02, 1.06, 0), (0, .3, 0), bevel=.025).box(.3, .06, .22, 'yellow', (-.03, 1.11, .02), (0, -.3, 0), bevel=.025)
@kit
def umywalka(): return M().lathe([(0, 0), (.13, 0), (.08, .1), (.08, .62), (.14, .7), (0, .7)], WHITE, seg=16).lathe([(0, .68), (.2, .7), (.31, .84), (.32, .87), (.28, .87), (.2, .78), (0, .76)], [WHITE] * 5 + [0xcfe4ea], seg=24, s=(1.05, 1, .8)).tube([(0, .86, -.2), (0, 1.02, -.18), (0, 1.0, -.06)], .02, 'metal', sides=7).box(.12, .05, .08, 'pink', (.2, .89, -.12), bevel=.02).box(.6, .75, .03, 'woodPale', (0, 1.5, -.27), bevel=.012).box(.5, .65, .01, 0xcfe4ea, (0, 1.5, -.252), bevel=0)
@kit
def toaleta(): return M().lathe([(0, 0), (.17, 0), (.13, .12), (.2, .36), (.21, .4), (0, .4)], WHITE, (0, 0, .1), seg=20, s=(1, 1, 1.25)).torus(.16, .04, 0x9fc4cf, (0, .41, .12), seg=22, s=(1, .7, 1.3)).ball(.13, 0x8fc6d8, (0, .385, .12), (1, .1, 1.3)).box(.46, .4, .2, WHITE, (0, .62, -.24), bevel=.04).box(.09, .02, .09, 'metal', (0, .83, -.24)).box(.4, .42, .05, 0x9fc4cf, (0, .62, -.1), (-.12, 0, 0), bevel=.03)
@kit
def prysznic():
    m = M().box(1.4, .12, 1.4, WHITE, (0, .06, 0), bevel=.03).box(1.2, .02, 1.2, 0xcfe4ea, (0, .125, 0), bevel=0).cyl(.05, .05, .02, 'metalDark', (0, .14, 0))
    for q, w, z, x in ((0, 1.36, .68, 0),): pass
    m.tube([(-.6, .12, -.6), (-.6, 2.0, -.6), (-.3, 2.05, -.4)], .022, 'metal', sides=7).lathe([(0, 0), (.13, 0), (.04, .07), (0, .07)], 'metal', (-.3, 1.97, -.4)).box(.04, 1.9, .04, 'metal', (.68, 1.0, .68)).box(.04, 1.9, .04, 'metal', (-.68, 1.0, .68)).box(.04, 1.9, .04, 'metal', (.68, 1.0, -.68)).tube([(-.68, 1.95, .68), (.68, 1.95, .68), (.68, 1.95, -.68)], .02, 'metal', sides=6, curve=False)
    for i in range(6): m.box(.1, 1.7, .03, [0x7fc4c9, 0xf4f0e6][i % 2], (-.62 + i * .1, 1.08, .68), bevel=.014)
    return m
@kit
def wanna():
    m = M().loft([(0, .8, .36), (.1, .88, .4), (.5, .95, .45), (.55, .97, .47)], WHITE, power=3.4).loft([(.552, .86, .37), (.556, .85, .36)], 0x8fd0dc, power=3.4, curve=False).tube([(-.8, .5, 0), (-.8, .8, 0), (-.62, .78, 0)], .025, 'metal', sides=7); r = random.Random(1)
    for i in range(16): m.ball(r.uniform(.06, .12), SNOW, (r.uniform(.05, .75), .57, r.uniform(-.28, .28)), (1, .8, 1), seg=8)
    return m
@kit
def biurko():
    m = M().box(1.6, .06, .7, 'woodPale', (0, .74, 0)).box(.45, .66, .6, 0x5b5f6e, (.52, .37, 0)).box(.06, .7, .6, 0x5b5f6e, (-.74, .37, 0)).box(.76, .46, .04, INK, (-.1, 1.12, -.2), bevel=.012).box(.7, .4, .01, 0x3cb3a6, (-.1, 1.12, -.178), bevel=0).box(.12, .14, .1, INK, (-.1, .84, -.22)).box(.5, .025, .18, INK, (-.1, .785, .1), bevel=.01).ball(.04, INK, (.28, .79, .1), (1, .5, 1.3), seg=8)
    for i in range(3): m.box(.38, .17, .02, 0x747a8c, (.52, .16 + i * .21, .305), bevel=.008)
    for i in range(4): m.box([.3, .22, .36, .16][i], .02, .008, [0xf4c645, WHITE, 0xf0589a, WHITE][i], (-.24 + [0, .05, .03, 0][i], 1.24 - i * .08, -.17), bevel=0)
    return m.cyl(.045, .04, .11, 'orange', (.5, .83, .12)).tube([(.62, .77, -.2), (.62, 1.1, -.24), (.45, 1.2, -.1)], .014, 'red', sides=6).cyl(.03, .1, .12, 'red', (.42, 1.17, -.06), (.5, 0, .4))
@kit
def lampa_stojaca(): return M().cyl(.17, .19, .04, 'woodDark', (0, .02, 0)).tube([(0, .03, 0), (0, 1.5, 0)], .02, 'gold', sides=7, curve=False).cyl(.17, .3, .34, 0xf7d98a, (0, 1.55, 0), cap=False).cyl(.16, .29, .33, 0xfff0b8, (0, 1.55, 0)).torus(.3, .012, 0xd9573f, (0, 1.385, 0)).torus(.17, .012, 0xd9573f, (0, 1.72, 0))
@kit
def stolik():
    m = M().cyl(.55, .55, .06, 'wood', (0, .42, 0), seg=28)
    for i in range(3): a = i * 2.094; m.tube([(math.sin(a) * .3, .4, math.cos(a) * .3), (math.sin(a) * .44, 0, math.cos(a) * .44)], [.035, .022], 'woodDark', sides=7, curve=False)
    return m.cyl(.34, .34, .008, WHITE, (0, .455, 0), seg=16)
@kit
def stol():
    """Kitchen table with a checked cloth."""
    m = M().box(1.9, .06, 1.1, 'wood', (0, .74, 0), bevel=.02)
    for x in (.84, -.84):
        for z in (.44, -.44): m.cyl(.045, .03, .72, 'woodDark', (x, .36, z), seg=9)
    m.box(1.95, .02, 1.15, WHITE, (0, .775, 0), bevel=.008)
    for i in range(8): m.box(.11, .004, 1.15, 0xd9573f, (-.86 + i * .246, .786, 0), bevel=0)
    for i in range(5): m.box(1.95, .004, .1, 0xe58a7a, (0, .7885, -.46 + i * .23), bevel=0)
    for q in (1, -1): m.box(1.95, .12, .015, 0xe58a7a, (0, .72, q * .575), bevel=0)
    return m
@kit
def tipi():
    m = M(); n = 6; r = 1.05
    for i in range(n):
        a, b = (i - .5) / n * 2 * PI, (i + .5) / n * 2 * PI; p = lambda t, k, y: (math.sin(t) * k, y, math.cos(t) * k); m.tube([p(a, r, 0), p(a, -.16, 2.1)], .025, 'woodPale', sides=6, curve=False)
        if i == 0:
            for q in (1, -1): t0 = a if q < 0 else b; m.raw([p(t0, r, .02), p(0, r * .95, .02) if False else p(t0 * .55, r * .97, .02), p(t0 * .3, r * .3, 1.35), p(t0, r * .16, 1.75)], [(0, 1, 2, 3), (3, 2, 1, 0)], 0xf6ecd8, 0)
            continue
        for k in range(5): y0, y1 = k * .35 + .02, k * .35 + .37; k0, k1 = r * (1 - y0 / 2.1) + .02, r * (1 - y1 / 2.1) + .02; m.raw([p(a, k0, y0), p(b, k0, y0), p(b, k1, y1), p(a, k1, y1)], [(0, 1, 2, 3), (3, 2, 1, 0)], [0xf6ecd8, 0xe9628f, 0xf6ecd8, 0x3cb3a6, 0xf6ecd8][k], 0)
    for i in range(3): m.star(.1, .02, 'yellow', (-.35 + i * .35, 1.62 + (i == 1) * .1, .42))
    return m.box(1.2, .06, 1.2, 0x9a6cc8, (0, .03, 0), bevel=.03).box(.5, .16, .36, 'yellow', (.25, .12, -.3), (0, .4, 0), bevel=.07)
@kit
def kon():
    """Rocking horse, faces +z."""
    c, d = 0xe0b06a, 0x7d5638; m = M().clay([('ball', .2, (0, .72, 0), (.85, .8, 1.5)), ('tube', [(0, .8, .24), (0, 1.02, .36), (0, 1.12, .42)], [.13, .1, .1]), ('ball', .11, (0, 1.12, .5), (.8, .8, 1.5)), *[('tube', [(x, .64, z), (x * 1.35, .24, z * 1.5)], [.075, .05]) for x in (.12, -.12) for z in (.2, -.2)]], c, voxel=.022, keep=.6)
    for q in (1, -1): m.tube([(q * .2, .32, -.75), (q * .2, .15, -.4), (q * .2, .09, 0), (q * .2, .15, .4), (q * .2, .32, .75)], .035, 'red', sides=7).ball(.02, INK, (q * .085, 1.16, .52), seg=7).prism([(-.03, 0), (.03, 0), (0, .09)], .02, c, (q * .05, 1.2, .4)); m.tube([(0, 1.0, .45), (q * .17, 1.02, .4)], .018, 'woodDark', sides=6, curve=False)
    for z in (-.35, .35): m.box(.44, .035, .07, 'woodDark', (0, .17, z))
    for i in range(6): m.ball(.06, d, (0, 1.24 - i * .075, .4 - i * .035), (.6, 1, 1), seg=8)
    return m.tube([(0, .76, -.3), (0, .72, -.46), (0, .5, -.5)], [.05, .06, .02], d, sides=7).box(.36, .06, .36, 0x3f7fb8, (0, .895, -.02), bevel=.025).box(.37, .03, .06, 'yellow', (0, .915, .12), bevel=.012)
@kit
def kolejka():
    """A toy railway on the floor."""
    m = M(); n = 28
    for i in range(n): a = i / n * 2 * PI; m.box(.3, .025, .06, 'wood', (math.sin(a) * 1.0, .014, math.cos(a) * .62), (0, a + PI / 2 if False else math.atan2(-math.cos(a) * .0 + math.sin(a) * .62, math.cos(a) * 1.0) - PI / 2, 0), bevel=.006)
    for k in (.08, -.08): m.torus(1, .014, 'metalDark', (0, .04, 0), s=(1.0 + k, 1, .62 + k), seg=44, sides=5)
    m.box(.5, .3, .22, WHITE, (0, .15, 0)).prism([(-.32, 0), (.32, 0), (0, .2)], .3, 'red', (0, .3, 0)).box(.1, .17, .02, 'blue', (0, .09, .112)).box(.09, .09, .02, 'glass', (.16, .17, .112)).box(.09, .09, .02, 'glass', (-.16, .17, .112))
    for x, z in ((.45, .12), (-.48, -.08), (.42, -.2)): m.cyl(.0, .1, .24, 'greenDark', (x, .16, z), seg=9).cyl(.02, .02, .06, 'woodDark', (x, .03, z), seg=6)
    for q in (1, -1): m.box(.06, .3, .05, 'red', (-.95 + 0, .15, q * .16)).box(.07, .05, .4, WHITE, (-.95, .3, 0)) if False else None
    return m
@kit
def domek():
    """Doll's house, open at the front."""
    m = M().box(1.1, .04, .5, 'woodPale', (0, .02, 0)).box(1.1, .04, .5, 'woodPale', (0, .48, 0)).box(1.1, .04, .5, 'woodPale', (0, .92, 0)).box(1.1, .92, .03, 0xf6cdd9, (0, .47, -.235), bevel=0).prism([(-.64, 0), (.64, 0), (0, .5)], .54, 0xc9486f, (0, .94, 0))
    for x in (-.54, 0, .54): m.box(.035, .92, .5, 0xf9e4ea, (x, .47, 0), bevel=.01)
    return m.box(.3, .1, .2, 'blue', (-.28, .1, 0)).box(.3, .06, .05, WHITE, (-.28, .17, -.08)).cyl(.1, .1, .02, 'wood', (.28, .2, 0)).cyl(.02, .02, .16, 'wood', (.28, .1, 0)).box(.34, .14, .14, 'teal', (.27, .58, -.12)).box(.16, .3, .12, 'wood', (-.4, .65, -.14)).ball(.05, 'yellow', (-.2, .56, .05)).ball(.09, 'yellow', (0, 1.15, .27), (1, 1, .2))
@kit
def tablica():
    """Drawing board on legs."""
    m = M().box(1.2, .85, .05, 'woodPale', (0, 1.0, 0), (-.12, 0, 0), bevel=.02).box(1.08, .73, .012, 0x35594a, (0, 1.0, .03), (-.12, 0, 0), bevel=0).box(1.1, .04, .12, 'woodPale', (0, .58, .1))
    for q in (1, -1): m.tube([(q * .5, 1.4, -.05), (q * .56, 0, .22)], .025, 'wood', sides=6, curve=False).tube([(q * .45, 1.3, -.08), (q * .5, 0, -.35)], .025, 'wood', sides=6, curve=False)
    q = M().ball(.09, 'yellow', (-.3, .2, 0), (1, 1, .1)).tube([(-.1, -.2, 0), (-.1, .02, 0), (.05, .15, 0), (.2, .02, 0), (.2, -.2, 0), (-.1, -.2, 0)], .012, WHITE, sides=5, curve=False).tube([(.32, -.2, 0), (.32, .05, 0)], .012, 0xe9628f, sides=5, curve=False).ball(.05, 0xe9628f, (.32, .1, 0), (1, 1, .15)).tube([(-.45, -.22, 0), (.45, -.22, 0)], .01, 0x9fd06a, sides=5, curve=False); m.put(q, (0, 1.0, .042), r=(-.12, 0, 0))
    for i in range(4): m.box(.08, .02, .02, [WHITE, 'red', 'yellow', 'blue'][i], (-.3 + i * .14, .61, .1), (0, i, 0), bevel=.004)
    return m
@kit
def choinka():
    r = random.Random(8); m = M().cyl(.07, .09, .3, 'woodDark', (0, .32, 0)).lathe([(0, 0), (.22, 0), (.27, .26), (.29, .28), (0, .28)], 0xd9573f, seg=18)
    for i in range(6):
        k = 1 - i / 6.6; y = .42 + i * .29; n = 13
        for j in range(n): a = j / n * 2 * PI + i * .4; m.tube([(0, y + .22, 0), (math.sin(a) * .46 * k, y + .12, math.cos(a) * .46 * k), (math.sin(a) * .8 * k, y - .06, math.cos(a) * .8 * k)], [.12 * k, .15 * k, .02], [0x3f7a4a, 0x4b8a52, 0x356b42][(i + j) % 3], sides=5, flat=.5, steps=2)
        for j in range(4): a = j * 1.57 + i * .9; m.ball(.052, ['red', 'gold', 'blue', 'pink'][(i + j) % 4], (math.sin(a) * .74 * k, y - .03, math.cos(a) * .74 * k), seg=9)
    for i in range(36): a = i * .55; k = 1 - i / 37; m.ball(.022, [0xffe27a, 0xff8a7a, 0x8ad0ff][i % 3], (math.sin(a) * .74 * k, .5 + i * .047, math.cos(a) * .74 * k), seg=5)
    return m.star(.16, .05, 'gold', (0, 2.3, 0))
@kit
def wieszak():
    m = M().box(1.6, .5, .06, 'wood', (0, 1.5, 0)).box(1.6, .1, .36, 'wood', (0, .32, .12))
    for i, c in enumerate((0xe9628f, 0x3f73a8, 0x6fae4f, 0xd8653a)): x = -.58 + i * .39; m.tube([(x, 1.5, .03), (x, 1.5, .12), (x, 1.56, .14)], .014, 'gold', sides=5); m.loft([(.0, .16, .09), (.3, .15, .09), (.55, .12, .07), (.62, .04, .03)], c, (x, .85, .13)); m.tube([(x - .12, 1.4, .13), (x - .19, 1.05, .13)], .045, dark(c), sides=6, curve=False).tube([(x + .12, 1.4, .13), (x + .19, 1.05, .13)], .045, dark(c), sides=6, curve=False)
    for i in range(4): x = -.58 + i * .39; [m.box(.1, .14, .2, ['brick', 'teal', 'orange', 'dark'][i], (x + q * .07, .44, .14), bevel=.04) for q in (1, -1)]
    for q in (1, -1): m.box(.06, .3, .3, 'woodDark', (q * .72, .15, .12))
    return m
@kit
def piecyk():
    """Tiled stove, warm on winter evenings."""
    m = M().box(1.0, 1.6, .7, 0x4f8a72, (0, .85, 0), bevel=.03).box(1.12, .12, .8, 0x3d6f5a, (0, .06, 0)).box(1.12, .12, .8, 0x3d6f5a, (0, 1.7, 0)).box(.42, .34, .04, INK, (0, .42, .355)).box(.32, .24, .02, 0xf5a03a, (0, .42, .378), bevel=0)
    for i in range(3):
        for j in range(3):
            if j or i != 1: m.box(.27, .4, .02, 0x65a489, (-.31 + i * .31, .42 + j * .45, .355), bevel=.01)
    for i in range(3): m.ball(.06, [0xffd75e, 0xf08f35, 0xffd75e][i], (-.08 + i * .08, .37, .39), (1, 1.7, .3), seg=8)
    return m


# ================================================================ winter
def fir(h, seed, snow=.6):
    r = random.Random(seed); m = M().cyl(.09 * h / 4, .16 * h / 4, h * .3, 0x6e4f3a, (0, h * .14, 0), seg=7); L = 5; g = [0x3e6f4c, 0x4a7f55, 0x356143]
    for i in range(L):
        k = (1 - i / (L + .55)) * h * .27; y = h * (.2 + i * .15); n = 9
        m.cyl(k * .1, k * .8, h * .2, g[2], (0, y + h * .05, 0), seg=9, bevel=0)
        for j in range(n):
            a = j / n * 2 * PI + i * .5 + r.uniform(-.1, .1); q = k * r.uniform(.92, 1.1); P0, P1, P2 = (math.sin(a) * q * .2, y + h * .1, math.cos(a) * q * .2), (math.sin(a) * q * .6, y + h * .055, math.cos(a) * q * .6), (math.sin(a) * q, y - h * .03, math.cos(a) * q); m.tube([P0, P1, P2], [k * .26, k * .33, .02], g[(i + j) % 3], sides=4, flat=.5, curve=False)
            if r.random() < snow: m.tube([(P0[0] * 1.5, P0[1] + k * .06, P0[2] * 1.5), (P1[0], P1[1] + k * .13, P1[2]), (P2[0] * .93, P2[1] + k * .09, P2[2] * .93)], [k * .1, k * .21, .02], SNOW, sides=4, flat=.42, curve=False)
    return m.cyl(0, h * .045, h * .15, SNOW, (0, h * .955, 0), seg=7, bevel=0)
OUT['swierk_a'] = fir(4.6, 1); OUT['swierk_b'] = fir(3.4, 2, .8); OUT['swierk_c'] = fir(5.8, 3, .45)
def bare(h, seed, c, c2, snow=True, birch=False):
    r = random.Random(seed); m = M(); tips = []
    m.tube([(0, 0, 0), (r.uniform(-.1, .1), h * .35, 0), (r.uniform(-.15, .15), h * .7, .1), (0, h, 0)], [.17, .13, .09, .02], c, sides=8, steps=3)
    for i in range(11):
        a = i * 2.4; y = h * (.36 + i * .052); l = h * (.34 - i * .02); p = [(0, y, 0), (math.sin(a) * l * .5, y + l * .32, math.cos(a) * l * .5), (math.sin(a) * l, y + l * .72, math.cos(a) * l)]; m.tube(p, [.055, .035, .01], c2, sides=5, steps=2)
        for q in (1, -1): b = a + q * .7; m.tube([p[1], (p[1][0] + math.sin(b) * l * .4, p[1][1] + l * .3, p[1][2] + math.cos(b) * l * .4)], [.025, .008], c2, sides=4, curve=False)
        if snow: m.tube([(p[0][0] * .5 + p[1][0] * .5, (p[0][1] + p[1][1]) / 2 + .05, (p[0][2] + p[1][2]) / 2), (p[1][0], p[1][1] + .04, p[1][2]), ((p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2 + .025, (p[1][2] + p[2][2]) / 2)], [.03, .045, .012], SNOW, sides=5, flat=.6, steps=2)
    if birch:
        for i in range(12): a = r.uniform(0, 6.3); y = .2 + i * h * .06; m.box(.12, .03, .03, INK, (math.sin(a) * (.155 - y * .018), y, math.cos(a) * (.155 - y * .018)), (0, a, r.uniform(-.2, .2)), bevel=.008)
    m.dome(.42, SNOW, (0, -.02, 0), (1, .3, 1), seg=14); return m
OUT['brzoza'] = bare(5.2, 4, 0xf0ece4, 0xcfc6bb, True, True); OUT['drzewo_zima'] = bare(4.4, 9, 0x7a5a44, 0x866650)
@kit
def krzak_zima():
    r = random.Random(5); m = M()
    for i in range(9): a, d = i * 2.4, .1 + i * .045; m.ball(r.uniform(.24, .34), [0x4f7f52, 0x5d8f5a, 0x44704a][i % 3], (math.sin(a) * d, .25 + r.uniform(0, .16), math.cos(a) * d * .8), seg=9)
    for i in range(7): a, d = i * 2.4 + .4, i * .055; m.ball(.2, SNOW, (math.sin(a) * d, .53 + r.uniform(-.03, .05), math.cos(a) * d * .8), (1.25, .5, 1.1), seg=9)
    for i in range(8): a = i * .8; m.ball(.035, 'red', (math.sin(a) * .5, .32 + (i % 3) * .07, math.cos(a) * .42), seg=6)
    return m
@kit
def zywoplot_zima():
    r = random.Random(6); m = M().box(2.1, .85, .55, 0x4f7f52, (0, .43, 0), bevel=.12, seg=3)
    for i in range(26): m.ball(r.uniform(.07, .13), [0x5d8f5a, 0x44704a][i % 2], (r.uniform(-1, 1), r.uniform(.12, .8), [.27, -.27][i % 2]), seg=6)
    return snowcap(m, 2.1, .56, .82, .13)
@kit
def balwan():
    m = M().ball(.5, SNOW, (0, .42, 0), (1, .92, 1)).ball(.36, SNOW, (0, 1.05, 0)).ball(.27, SNOW, (0, 1.55, 0)).cyl(.0, .045, .3, 'orange', (0, 1.54, .38), X90, seg=9).lathe([(0, 0), (.3, 0), (.3, .035), (.19, .04), (.18, .3), (0, .31)], [INK, INK, INK, 0xd64a40, INK], (0, 1.75, -.02), (-.1, 0, .08), seg=20)
    for q in (1, -1): m.ball(.032, INK, (q * .1, 1.63, .235), seg=8).tube([(q * .3, 1.1, 0), (q * .62, 1.32, .05), (q * .82, 1.52, .08)], [.028, .022, .012], 'woodDark', sides=6).tube([(q * .62, 1.32, .05), (q * .74, 1.3, .12)], .012, 'woodDark', sides=5, curve=False)
    for i in range(5): t = (i / 4 - .5) * 1.2; m.ball(.018, INK, (math.sin(t) * .13, 1.44 + (1 - math.cos(t)) * .1, .245), seg=6)
    for i in range(3): m.ball(.035, INK, (0, .93 + i * .13, .35 - abs(i - 1) * .015), seg=7)
    return m.torus(.24, .06, 0x3cb3a6, (0, 1.32, 0), seg=20).tube([(.12, 1.32, .2), (.17, 1.12, .33), (.18, .92, .38)], .055, 0x3cb3a6, sides=7, flat=.5)
@kit
def balwan_lysy():
    m = M().ball(.5, SNOW, (0, .42, 0), (1, .92, 1)).ball(.36, SNOW, (0, 1.05, 0)).ball(.27, SNOW, (0, 1.55, 0)).cyl(.0, .045, .3, 'orange', (0, 1.54, .38), X90, seg=9)
    for q in (1, -1): m.ball(.032, INK, (q * .1, 1.63, .235), seg=8).tube([(q * .3, 1.1, 0), (q * .62, 1.32, .05), (q * .82, 1.52, .08)], [.028, .022, .012], 'woodDark', sides=6).tube([(q * .62, 1.32, .05), (q * .74, 1.3, .12)], .012, 'woodDark', sides=5, curve=False)
    for i in range(5): t = (i / 4 - .5) * 1.2; m.ball(.018, INK, (math.sin(t) * .13, 1.44 + (1 - math.cos(t)) * .1, .245), seg=6)
    for i in range(3): m.ball(.035, INK, (0, .93 + i * .13, .35 - abs(i - 1) * .015), seg=7)
    return m.torus(.24, .06, 0x3cb3a6, (0, 1.32, 0), seg=20).tube([(.12, 1.32, .2), (.17, 1.12, .33), (.18, .92, .38)], .055, 0x3cb3a6, sides=7, flat=.5)
@kit
def kopiec():
    r = random.Random(9); m = M().dome(.8, SNOW, (0, -.05, 0), (1, .72, .9), seg=18)
    for i in range(9): a = i * .7; m.dome(r.uniform(.22, .4), [SNOW, SNOW2][i % 4 == 0], (math.sin(a) * .62, -.03, math.cos(a) * .56), (1.2, .7, 1), seg=10)
    return m
@kit
def zaspa():
    m = M()
    for i, (x, z, s) in enumerate(((0, 0, 1), (-.95, .12, .72), (.9, -.1, .8), (1.6, .1, .45), (-1.6, 0, .42))): m.dome(.8 * s, SNOW, (x, -.06, z), (1.25, .42, .85), seg=16)
    return m
@kit
def igloo():
    m = M(); R = 1.5
    for j in range(5):
        a0, a1 = j * .285, (j + 1) * .285; n = [16, 15, 13, 10, 6][j]
        for i in range(n):
            t = (i + (j % 2) * .5) / n * 2 * PI; t = math.atan2(math.sin(t), math.cos(t))
            if abs(t) < .42 and j < 3: continue
            y, k = math.sin((a0 + a1) / 2) * R, math.cos((a0 + a1) / 2) * R; m.box(2 * PI * k / n * .97, .42, .3, [SNOW, 0xeef4fb, SNOW2][(i * 7 + j) % 3], (math.sin(t) * k, y, math.cos(t) * k), (0, 0, 0) if False else (-(a0 + a1) / 2, t, 0) if False else (0, t, 0), bevel=.05) if j < 3 else m.dome(.5, SNOW, (math.sin(t) * k * .8, R * .78, math.cos(t) * k * .8), (1, .4, 1), seg=8)
    m.dome(.95, SNOW, (0, R * .72, 0), (1, .5, 1), seg=16)
    for q in (1, -1): m.box(.3, 1.0, .5, SNOW2, (q * .72, .5, 1.5), bevel=.09)
    return m.box(1.74, .3, .5, SNOW, (0, 1.12, 1.5), bevel=.12)
@kit
def mur_sniezny():
    m = M(); r = random.Random(3)
    for j in range(3):
        for i in range(5 - (j == 2)): m.box(.46, .3, .4, [SNOW, 0xeef4fb, SNOW2][(i + j * 2) % 3], (-.98 + i * .49 + (j == 2) * .24, .15 + j * .3, 0), (0, r.uniform(-.06, .06), 0), bevel=.05) if not (j == 2 and i % 2) else None
    return m


# ================================================================ the yard
@kit
def golebnik():
    """The pigeon loft: a green wooden house on posts with little doors and a landing board."""
    g, g2 = 0x5f8f6a, 0x4a7355; m = M().box(4.4, .14, 2.4, 'woodDark', (0, .5, 0)).box(4.2, 1.7, 2.2, g, (0, 1.4, 0), bevel=.02)
    for x in (-2, 0, 2):
        for z in (-1, 1): m.box(.16, .5, .16, 'woodDark', (x, .25, z))
    for i in range(15): m.box(.02, 1.68, .02, g2, (-2.05 + i * .293, 1.4, 1.1), bevel=0)
    m.prism([(-1.5, 0), (1.5, 0), (1.5, .08), (0, .82), (-1.5, .08)], 4.7, 0x9a4a3c, (0, 2.24, 0), (0, PI / 2, 0))
    for q in (1, -1): m.box(4.5, .1, 1.2, SNOW, (.1 * q, 2.74, q * .72), (q * .46, 0, 0), bevel=.045)
    for i in range(6): x = -1.75 + i * .52; m.box(.3, .34, .03, INK, (x, 1.55, 1.11), bevel=.01).prism([(-.19, 0), (.19, 0), (0, .16)], .06, 'yellow', (x, 1.74, 1.12)); m.box(.34, .035, .2, 'woodPale', (x, 1.36, 1.2))
    m.box(3.2, .05, .34, 'woodPale', (-.45, 1.0, 1.26)).box(.62, 1.36, .05, WHITE, (1.68, 1.25, 1.12), bevel=.012).box(.4, .4, .03, 'glass', (1.68, 1.6, 1.15)).ball(.03, 'gold', (1.46, 1.2, 1.16), seg=7)
    for i in range(3): m.box(.7, .06, .24, 'wood', (1.68, .14 + i * .16, 1.65 - i * .2))
    return napis(m.box(1.9, .42, .05, 'woodDark', (-.45, 2.12, 1.52), bevel=.02), 'GOŁĘBIE', .23, 'yellow', (-.45, 2.13, 1.56), .02).ball(.12, 0x8fa0c0, (-1.4, 1.12, 1.3), (1, .8, 1.3)).ball(.07, 0x6f82ab, (-1.4, 1.25, 1.42))
@kit
def szopa():
    m = M().box(3, 2.1, 2.1, 0xa9784e, (0, 1.05, 0), bevel=.02)
    for i in range(12): m.box(.02, 2.1, .02, 0x85593a, (-1.4 + i * .255, 1.05, 1.05), bevel=0)
    return snowcap(m.box(3.3, .1, 2.5, 0x5f5966, (0, 2.25, 0), (.12, 0, 0)), 3.2, 2.3, 2.27, .1).box(1, 1.7, .05, 0x85593a, (-.6, .87, 1.07)).box(1.0, .1, .06, 0x6b4630, (-.6, .4, 1.09)).box(1.0, .1, .06, 0x6b4630, (-.6, 1.4, 1.09)).box(.6, .5, .04, 'glass', (.85, 1.35, 1.06)).box(.7, .05, .06, WHITE, (.85, 1.35, 1.07)).box(.05, .6, .06, WHITE, (.85, 1.35, 1.07))
@kit
def kurnik():
    m = M().box(3.2, .1, 1.9, 'woodDark', (0, .4, 0)).box(3, 1.2, 1.7, 0xd99a4e, (0, 1.05, 0), bevel=.02)
    for x in (-1.4, 1.4):
        for z in (-.75, .75): m.box(.14, .4, .14, 'woodDark', (x, .2, z))
    m.prism([(-1.2, 0), (1.2, 0), (0, .75)], 3.4, 0xc0453e, (0, 1.65, 0), (0, PI / 2, 0))
    for q in (1, -1): m.box(3.2, .09, .85, SNOW, (0, 2.12, q * .56), (q * .56, 0, 0), bevel=.04)
    m.box(.5, .6, .03, INK, (-.8, .78, .86), bevel=.01).box(.6, .05, 1.2, 'woodPale', (-.8, .26, 1.35), (.42, 0, 0))
    for i in range(5): m.box(.5, .03, .04, 'wood', (-.8, .42 - i * .09, 1.0 + i * .2), (.42, 0, 0))
    for x in (.3, 1.05): m.box(.5, .45, .03, 'glass', (x, 1.15, .86)).box(.58, .05, .05, WHITE, (x, 1.15, .87)).box(.05, .52, .05, WHITE, (x, 1.15, .87))
    m.box(1.5, .34, .05, 'woodDark', (.2, 1.72, 1.26), bevel=.02).text('KURNIK', .22, WHITE, (.2, 1.72, 1.3), depth=.02); return m.ball(.09, WHITE, (.9, 2.5, 0)).cyl(.0, .03, .08, 'orange', (1.02, 2.5, 0), (0, 0, -PI / 2), seg=6)
@kit
def plot():
    m = M()
    for i in range(8): m.box(.17, .95, .035, [0xb58455, 0xa87748][i % 2], (-.875 + i * .25, .52, 0), bevel=.01).prism([(-.085, 0), (.085, 0), (0, .09)], .035, 0xb58455, (-.875 + i * .25, .99, 0))
    for y in (.28, .78): m.box(2, .08, .05, 0x85593a, (0, y, -.04), bevel=.01)
    m.box(.12, 1.15, .12, 0x85593a, (-1, .57, -.02))
    for i in range(0, 8, 3): m.ball(.09, SNOW, (-.875 + i * .25, 1.03, 0), (1.1, .55, .7), seg=8)
    return m
@kit
def siatka():
    m = M().tube([(-1, 0, 0), (-1, 1.25, 0)], .035, 'metalDark', sides=7, curve=False).tube([(-1, 1.2, 0), (1, 1.2, 0)], .018, 'metalDark', sides=5, curve=False).tube([(-1, .1, 0), (1, .1, 0)], .014, 'metalDark', sides=5, curve=False)
    for i in range(11): x = -1 + i * .2; m.tube([(max(-1, x - .55), .1 + (max(0, -1 - (x - .55))), 0), (x, 1.2 - 0, 0) if x - .55 < -1 and False else (x, .1 + min(1.1, (x - max(-1, x - .55)) * 2), 0)], .008, 0xb9c2c6, sides=3, curve=False).tube([(x, .1, 0), (max(-1, x - .55), .1 + (x - max(-1, x - .55)) * 2, 0)], .008, 0xb9c2c6, sides=3, curve=False)
    return m
@kit
def traktor():
    m = M().box(.85, .5, 1.5, 0xd64a40, (0, .98, .62), bevel=.09, seg=3).box(.6, .42, .05, INK, (0, .95, 1.38)).box(1.15, .2, 1.0, 0xa93a36, (0, .72, -.45)).box(1.1, .08, 1.1, 0xd64a40, (0, 2.3, -.5), bevel=.035).box(.5, .5, .14, INK, (0, 1.15, -.82), (-.1, 0, 0), bevel=.05).box(.52, .12, .45, INK, (0, .95, -.55), bevel=.05)
    for q in (1, -1):
        m.tube([(q * .5, .8, -.98), (q * .5, 2.3, -.95)], .035, INK, sides=6, curve=False).tube([(q * .5, 1.1, 0), (q * .5, 2.3, -.05)], .035, INK, sides=6, curve=False).ball(.1, 'yellow', (q * .28, 1.05, 1.38), (1, 1, .5)).torus(.62, .17, 0xd64a40, (q * .72, .62, -.55), Z90, arc=PI, seg=14) if False else None
        m.tube([(q * .5, .8, -.98), (q * .5, 2.3, -.95)], .035, INK, sides=6, curve=False).tube([(q * .5, 1.1, 0), (q * .5, 2.3, -.05)], .035, INK, sides=6, curve=False).ball(.1, 'yellow', (q * .28, 1.05, 1.38), (1, 1, .5))
        m.cyl(.62, .62, .32, INK, (q * .72, .62, -.55), Z90, seg=24, bevel=.06).cyl(.36, .36, .34, 'yellow', (q * .73, .62, -.55), Z90, seg=16).cyl(.38, .38, .24, INK, (q * .58, .38, .95), Z90, seg=20, bevel=.05).cyl(.2, .2, .26, 'yellow', (q * .59, .38, .95), Z90, seg=14)
        for i in range(14): a = i / 14 * 2 * PI; m.box(.34, .08, .07, INK, (q * .72, .62 + math.cos(a) * .63, -.55 + math.sin(a) * .63), (a, 0, 0), bevel=.01)
    m.tube([(.28, 1.2, .8), (.28, 1.85, .8)], .045, INK, sides=7, curve=False).torus(.17, .02, INK, (0, 1.32, -.1), (.9, 0, 0), seg=16, sides=5).tube([(0, 1.1, .05), (0, 1.32, -.1)], .02, INK, sides=5, curve=False); return snowcap(m, 1.0, 1.0, 2.33, .08, (0, -.5))
@kit
def kulig():
    """A long sledge with two benches, pulled by the tractor."""
    m = M()
    for q in (1, -1): m.tube([(q * .5, .05, -1.1), (q * .5, .05, .9), (q * .5, .2, 1.2), (q * .5, .5, 1.25)], .045, 'metalDark', sides=7); [m.box(.07, .3, .07, 'woodDark', (q * .5, .2, z)) for z in (-.8, 0, .8)]
    m.box(1.2, .09, 2.3, 'wood', (0, .37, -.05)).tube([(-.5, .5, 1.25), (0, .55, 1.32), (.5, .5, 1.25)], .045, 'red', sides=7)
    for z in (.45, -.55): m.box(1.15, .08, .42, 0xd9573f, (0, .62, z), bevel=.03).box(1.0, .2, .3, 'woodDark', (0, .48, z)).box(1.15, .42, .07, 0xd9573f, (0, .86, z - .23), (-.14, 0, 0), bevel=.03).box(.9, .05, .36, 0xf4efe4, (0, .675, z), bevel=.025)
    for q in (1, -1): m.ball(.07, 'gold', (q * .6, .55, 1.1), seg=9).ball(.07, 'gold', (q * .6, .55, .95), seg=9)
    return m
@kit
def pasnik():
    m = M()
    for x in (-.8, .8):
        for z in (-.4, .4): m.cyl(.06, .07, 1.7, 'woodDark', (x, .85, z), seg=8)
    m.prism([(-.85, 0), (.85, 0), (0, .6)], 2.2, 'wood', (0, 1.65, 0), (0, PI / 2, 0))
    for q in (1, -1): m.box(2.1, .1, .85, SNOW, (0, 2.03, q * .42), (q * .61, 0, 0), bevel=.04)
    m.box(1.7, .3, .6, 0xe3c264, (0, .9, 0), bevel=.1); r = random.Random(2)
    for i in range(40): m.tube([(r.uniform(-.8, .8), .85 + r.uniform(0, .25), r.uniform(-.3, .3)), (r.uniform(-.8, .8), .75 + r.uniform(0, .4), [.4, -.4][i % 2])], .012, [0xe9cd78, 0xd0ab4a][i % 2], sides=3, curve=False)
    for i in range(7): m.tube([(-.75 + i * .25, .6, .38), (-.75 + i * .25, 1.1, .5)], .022, 'woodPale', sides=5, curve=False)
    return m
@kit
def karmnik():
    m = M().cyl(.04, .05, 1.4, 'woodDark', (0, .7, 0), seg=8).box(.6, .05, .5, 'wood', (0, 1.42, 0)); [m.box(.04, .35, .04, 'wood', (x, 1.6, z)) for x in (.25, -.25) for z in (.2, -.2)]
    m.prism([(-.38, 0), (.38, 0), (0, .24)], .7, 0xc0453e, (0, 1.76, 0)); m.ball(.2, SNOW, (0, 1.95, 0), (1.2, .5, 1.6)); r = random.Random(2)
    for i in range(14): m.ball(.018, 0xe3c264, (r.uniform(-.2, .2), 1.455, r.uniform(-.16, .16)), seg=5)
    return m.ball(.07, 0xe0a13a, (.14, 1.51, .1), (1, .9, 1.2)).ball(.05, 0x3a4a6a, (.14, 1.58, .16))
@kit
def ognisko():
    m = M(); r = random.Random(1)
    for i in range(10): a = i * .63; m.ball(.15, [0xa8a4a0, 0x8f8b88][i % 2], (math.sin(a) * .66, .07, math.cos(a) * .66), (1.1, .8, 1), seg=8)
    for i in range(5): a = i * 1.26; m.tube([(math.sin(a) * .45, .06, math.cos(a) * .45), (-math.sin(a) * .05, .5, -math.cos(a) * .05)], .065, ['woodDark', 'wood'][i % 2], sides=7, curve=False)
    for i in range(7): a = i * .9; m.ball(.12, ['orange', 'yellow', 0xf06a35][i % 3], (math.sin(a) * .12, .34 + (i % 3) * .13, math.cos(a) * .12), (.7, 2, .7), seg=8)
    return m


# ================================================================ street, stadium, neighbours
@kit
def latarnia(): return M().cyl(.05, .09, 4.4, 'metalDark', (0, 2.2, 0), seg=10).tube([(0, 4.35, 0), (0, 4.65, .1), (0, 4.7, .8)], .04, 'metalDark', sides=7).box(.24, .1, .6, 'metalDark', (0, 4.68, 1.0), bevel=.04).box(.18, .03, .5, 0xffefb0, (0, 4.62, 1.0)).dome(.2, SNOW, (0, 4.71, 1.0), (.7, .35, 1.6), seg=10).cyl(.13, .15, .3, 'metalDark', (0, .15, 0), seg=10)
@kit
def tablica_ulica(): return M().cyl(.04, .04, 2.5, 'metal', (0, 1.25, 0), seg=8).box(1.5, .42, .05, 0x2f6b4a, (0, 2.25, .03), bevel=.02).box(1.42, .34, .01, WHITE, (0, 2.25, .058), bevel=0).box(1.38, .3, .012, 0x2f6b4a, (0, 2.25, .06), bevel=0).text('UWAGA, DZIECI!', .12, WHITE, (0, 2.25, .07), depth=.015)
@kit
def przystanek():
    m = M()
    for x in (-1.7, 1.7):
        for z in (-.6, .5): m.box(.08, 2.3, .08, 'metalDark', (x, 1.15, z))
    m.box(3.4, 1.6, .04, 'glass', (0, 1.25, -.62), bevel=0).box(.04, 1.6, 1.0, 'glass', (-1.7, 1.25, -.05), bevel=0).box(3.7, .1, 1.5, 0x3f7fb8, (0, 2.35, -.05)).box(2.6, .07, .4, 'wood', (0, .48, -.35)).box(.08, .46, .3, 'metalDark', (-1.0, .24, -.35)).box(.08, .46, .3, 'metalDark', (1.0, .24, -.35)).text('PRZYSTANEK', .16, WHITE, (0, 2.36, .71), depth=.02)
    return snowcap(m, 3.6, 1.4, 2.4, .1, (0, -.05))
@kit
def jupiter():
    m = M()
    for q in (1, -1): m.tube([(q * .5, 0, .3), (q * .16, 8, 0)], .07, 'metalDark', sides=6, curve=False)
    m.tube([(0, 0, -.5), (0, 8, 0)], .07, 'metalDark', sides=6, curve=False)
    for i in range(7): k = .5 - i * .05; m.tube([(-k, .6 + i * 1.05, .25), (k, 1.4 + i * 1.05, .2)], .03, 'metalDark', sides=4, curve=False)
    m.box(2.3, 1.5, .16, 'metalDark', (0, 8.6, 0), (.25, 0, 0))
    for i in range(4):
        for j in range(3): m.put(M().cyl(.2, .15, .1, 0xfff6cf, (0, 0, .12), X90, seg=12), (-.81 + i * .54, 8.6 + (j - 1) * .45, .02 - (j - 1) * .1), r=(.25, 0, 0))
    return m
@kit
def tablica_wynikow():
    m = M(); [m.box(.18, 3, .18, 'metalDark', (x, 1.5, 0)) for x in (-1.7, 1.7)]; m.box(4.4, 2.0, .22, 0x26303c, (0, 3.6, 0), bevel=.04).text('STADION', .3, 'yellow', (0, 4.22, .12), depth=.03).text('GAIA', .24, WHITE, (-1.2, 3.72, .12), depth=.02).text('ELIAN', .24, WHITE, (1.15, 3.72, .12), depth=.02).text('5 : 5', .5, 0xff7a5a, (0, 3.08, .12), depth=.03); return snowcap(m, 4.4, .3, 4.6, .1)
@kit
def trybuna():
    """A block of terraces 6 m wide facing +z."""
    m = M(); cs = [0x3f7fb8, WHITE, 0xd64a40]
    for i in range(4):
        m.box(6, .45 + i * .45, .8, 0xb9b4ae, (0, (.45 + i * .45) / 2, -.4 - i * .8), bevel=.015)
        for j in range(10): m.box(.44, .06, .4, cs[(i + j) % 3], (-2.7 + j * .6, .62 + i * .45, -.42 - i * .8), bevel=.02).box(.44, .32, .05, cs[(i + j) % 3], (-2.7 + j * .6, .8 + i * .45, -.64 - i * .8), (-.12, 0, 0), bevel=.02).box(.06, .16, .2, 'metalDark', (-2.7 + j * .6, .52 + i * .45, -.42 - i * .8), bevel=0)
    r = random.Random(4)
    for i in range(9): k = r.randrange(4); m.dome(.3, SNOW, (r.uniform(-2.7, 2.7), .44 + k * .45, -.35 - k * .8), (r.uniform(1.2, 2), .35, .9), seg=10)
    return m
def windows(m, w, y, z, n, c=WHITE, s=.95, g=0xffe2a0, ry=0):
    for i in range(n): x = (i - (n - 1) / 2) * w / n; m.box(s + .14, s * 1.15 + .14, .06, c, (x, y, z), bevel=.015).box(s, s * 1.15, .08, g if i % 3 else 'glassDark', (x, y, z), bevel=0).box(.05, s * 1.15, .1, c, (x, y, z), bevel=0).box(s, .05, .1, c, (x, y, z), bevel=0).box(s + .24, .07, .16, SNOW, (x, y - s * .66, z + .04), bevel=.03)
def house(w, d, h, wall, roof, seed, garland=True):
    m = M().box(w, h, d, wall, (0, h / 2, 0), bevel=.03).box(w + .1, .5, d + .1, dark(wall, .72), (0, .25, 0), bevel=.03); rh = 2.1
    m.prism([(-d / 2 - .55, 0), (d / 2 + .55, 0), (d / 2 + .5, .12), (0, rh), (-d / 2 - .5, .12)], w + .9, roof, (0, h, 0), (0, PI / 2, 0)); a = math.atan2(rh - .12, d / 2 + .5); r = random.Random(seed)
    for q in (1, -1):
        for i in range(3): ww = w * r.uniform(.24, .33); k = r.uniform(.3, .7); m.box(ww, .12, (d / 2) * r.uniform(.6, .95), SNOW, ((i - 1) * w / 3 + r.uniform(-.2, .2), h + rh * (1 - k) + .16, q * (d / 2 + .5) * k), (q * a, 0, 0), bevel=.05, seg=3)
    m.box(.6, 1.5, .6, 'brick', (w * .25, h + rh * .8, -d * .15)).box(.72, .12, .72, SNOW, (w * .25, h + rh * .8 + .78, -d * .15), bevel=.05); n = max(2, int(w / 2.2))
    for f in range(max(1, int(h / 2.6))): windows(m, w * .92, 1.55 + f * 2.7, d / 2 + .01, n)
    if garland:
        for i in range(int(w * 3)): m.ball(.05, ['red', 'yellow', 'teal', 'orange'][i % 4], (-w / 2 + i / 3 + .1, h - .12 - .08 * math.sin(i * 1.05) ** 2, d / 2 + .3), seg=6)
    return m
def side(m, d, x, y): m.put((lambda q: (windows(q, d * .9, y, 0, 2), q)[1])(M()), (x, 0, 0), PI / 2); return m
OUT['dom_a'] = side(house(9, 7, 3.0, 0xe9c98f, 0xa8513f, 1), 7, 4.5, 1.55); OUT['dom_b'] = side(house(8, 7, 5.6, 0xb9d0c4, 0x5f5966, 2, False), 7, 4, 1.55); OUT['dom_c'] = side(house(10, 7, 3.0, 0xe3a58c, 0x7d4a3a, 3), 7, 5, 1.55)
@kit
def hala():
    """The sports hall beside the stadium."""
    m = M().box(16, 5.4, 9, 0xd9dde0, (0, 2.7, 0), bevel=.05).box(16.1, 1.2, 9.1, 0x3f7fb8, (0, 4.2, 0), bevel=.03).box(16.4, .3, 9.4, 0x848d95, (0, 5.5, 0)); snowcap(m, 15.8, 8.8, 5.62, .22)
    for i in range(6): m.box(1.7, 1.5, .1, 0xffe2a0 if i % 2 else 'glass', (-6.4 + i * 2.56, 2.5, 4.5), bevel=.02) if i not in (2, 3) else None
    m.box(3.6, 2.6, .2, 'glassDark', (0, 1.3, 4.5)).box(.08, 2.6, .24, WHITE, (0, 1.3, 4.52)).box(4.4, .16, 1.4, 0x3f7fb8, (0, 2.8, 5.0)); return m.text('HALA SPORTU', .75, WHITE, (0, 4.2, 4.6), depth=.08)
@kit
def sklep():
    m = M().box(7, 3.3, 5, 0xf0e2c4, (0, 1.65, 0), bevel=.03).box(7.3, .5, 5.3, 0x3b7a5a, (0, 3.35, 0)); snowcap(m, 7.1, 5.1, 3.6, .18)
    m.box(2.6, 1.6, .08, 0xffe9b0, (-1.8, 1.5, 2.5), bevel=.02).box(1.1, 2.2, .08, 0x3b7a5a, (.6, 1.1, 2.51)).box(.8, 1.2, .1, 0xffe9b0, (.6, 1.45, 2.52)).box(1.5, 1.4, .08, 0xffe9b0, (2.3, 1.5, 2.5))
    for i in range(7): m.box(1.0 / 1, .06, 1.1, [WHITE, 0xd64a40][i % 2], (-3 + i, 2.75, 3.0), (.35, 0, 0), bevel=.02)
    for i in range(5): m.box(.34, .4, .2, ['red', 'yellow', 'orange', 'teal', 'pink'][i], (-2.8 + i * .48, .95, 2.58)); m.ball(.13, ['orange', 'red', 'lemon', 'green', 'gold'][i], (-2.8 + i * .48, 1.3, 2.6))
    return m.text('SKLEP', .55, 'yellow', (0, 3.36, 2.7), depth=.08)
@kit
def bramka():
    """Stadium goal, opening towards +x like the small one."""
    m = M()
    for q in (1, -1): m.cyl(.07, .07, 2.4, WHITE, (0, 1.2, q * 3), seg=10).tube([(0, 2.4, q * 3), (1.0, 2.3, q * 3), (1.5, .05, q * 3)], .035, WHITE, sides=6)
    m.cyl(.07, .07, 6.1, WHITE, (0, 2.4, 0), X90, seg=10)
    for i in range(21): z = -3 + i * .3; m.tube([(0, 2.38, z), (1.0, 2.28, z), (1.5, .05, z)], .009, 0xdfe5ea, sides=3, curve=False)
    for k in range(9): t = k / 8; x, y = (t * 2, 2.38 - t * .2) if t < .5 else (1 + (t - .5), 2.28 - (t - .5) * 4.4); m.tube([(x, y, -3), (x, y, 3)], .009, 0xdfe5ea, sides=3, curve=False)
    return m


# ================================================================ the house, drawn as on its plan: x -12..12, z 0..18, floor at y .6, front door at the left end of the hall.
# Then it moves EAST metres to leave room for the yard in front of the door; `indoors` in src/world/ziemia.ts does the same.
EAST = 1.5
F, LOW, TOP = .6, .95, 2.85
# (x0, z0, x1, z1, kind, [(from, to, 'door'|'win'|'open')...]) distances along the wall
WALLS = [(-12, 0, 12, 0, 'out', [(2, 4, 'win'), (7.5, 9.5, 'win'), (16, 18, 'win'), (20, 22, 'win')]), (-12, 18, 12, 18, 'out', [(1.8, 3.8, 'win'), (5, 6.6, 'win'), (12, 14, 'win'), (15.6, 17.6, 'win'), (19.4, 21.4, 'win')]),
         (-12, 0, -12, 18, 'out', [(2.4, 4.4, 'win'), (7.3, 9.1, 'door'), (13.6, 15.6, 'win')]), (12, 0, 12, 18, 'out', [(2.4, 4.4, 'win'), (8.6, 9.8, 'win'), (14, 16, 'win')]),
         (-12, 7, 12, 7, 'in', [(2.6, 4.4, 'door'), (8.2, 10, 'door'), (14.2, 16, 'door')]), (-6, 0, -6, 7, 'in', []), (1, 0, 1, 7, 'in', []),
         (-12, 9.4, 4.6, 9.4, 'in', [(.2, 4.8, 'open'), (5.2, 7.8, 'open'), (9.4, 11.2, 'door'), (12.75, 16.45, 'open')]), (-7, 9.4, -7, 12, 'in', []), (-4, 9.4, -4, 12, 'in', []), (.6, 9.4, .6, 12, 'in', []),
         (4.6, 7, 4.6, 12, 'in', [(.3, 2.1, 'door')]), (-12, 12, 12, 12, 'in', [(2.75, 4.85, 'open'), (12.75, 16.45, 'open')]), (-4, 12, -4, 18, 'in', [])]
ROOMS = [(-12, 0, -6, 7, 'planks', 0xc79a6c, 0xbb8d60), (-6, 0, 1, 7, 'planks', 0xd9a98e, 0xcf9d82), (1, 0, 12, 7, 'planks', 0xe2b880, 0xd9ac72), (-12, 7, 4.6, 9.4, 'planks', 0xb58455, 0xa97849), (-12, 9.4, -7, 12, 'planks', 0xb58455, 0xa97849), (-7, 9.4, -4, 12, 'planks', 0xb58455, 0xa97849), (-4, 9.4, .6, 12, 'tiles', 0xbcd8dc, 0xf4f0e6), (.6, 9.4, 4.6, 12, 'planks', 0xb58455, 0xa97849), (4.6, 7, 12, 12, 'tiles', 0x9fcbd3, 0xf4f0e6), (-12, 12, -4, 18, 'tiles', 0xf1e6cf, 0xd98a62), (-4, 12, 12, 18, 'planks', 0xb98a5a, 0xae7f50)]
SOLIDS = []
def build_house():
    lo, hi, fl = M(), M(), M(); plaster, plinth = 0xf3e3bd, 0x9d8f86
    for n, (x0, z0, x1, z1, kind, gaps) in enumerate(WALLS):
        L = math.hypot(x1 - x0, z1 - z0); ux, uz = (x1 - x0) / L, (z1 - z0) / L; t = .36 if kind == 'out' else .3; ry = math.atan2(-uz, ux); c = plaster if kind == 'out' else 0xf6eedd; ext = t / 2 if kind == 'out' else 0
        at = lambda s, y: (x0 + ux * s, y, z0 + uz * s); runs, s = [], -ext
        for a, b, k in gaps:
            if k == 'win': continue
            runs.append((s, a)); s = b
            if k == 'door': hi.box(b - a, TOP - 2.05, t, c, at((a + b) / 2, F + 2.05 + (TOP - 2.05) / 2), (0, ry, 0), bevel=0); hi.box(b - a + .2, .12, t + .08, WHITE, at((a + b) / 2, F + 2.05), (0, ry, 0), bevel=.02)
            else: hi.box(b - a, .4, t, c, at((a + b) / 2, F + TOP - .2), (0, ry, 0), bevel=0)
            for e in (a, b): lo.box(.1, LOW + .02, t + .06, WHITE, at(e, F + LOW / 2), (0, ry, 0), bevel=.015); hi.box(.1, 2.05 - LOW, t + .06, WHITE, at(e, F + (2.05 + LOW) / 2), (0, ry, 0), bevel=.015)
            if k == 'door': fl.box(b - a, .02, t + .1, 'woodDark', at((a + b) / 2, F + .02), (0, ry, 0), bevel=0)
        runs.append((s, L + ext))
        for a, b in runs:
            if b - a < .02: continue
            m = (a + b) / 2; SOLIDS.append([round(q, 3) for q in (x0 + ux * m, F + 1.4, z0 + uz * m, b - a, 2.8, t, ry)]); base = 0 if kind == 'out' else F
            lo.box(b - a, F + LOW - base, t, c, at(m, (F + LOW + base) / 2), (0, ry, 0), bevel=0).box(b - a + .001, .06, t + .05, 'woodDark' if kind == 'in' else 0xb0785a, at(m, F + LOW), (0, ry, 0), bevel=.015)
            if kind == 'out': lo.box(b - a + .06, F + .04, t + .1, plinth, at(m, F / 2), (0, ry, 0), bevel=.02)
            else: lo.box(b - a, .12, t + .05, WHITE, at(m, F + .07), (0, ry, 0), bevel=.01)
            ws = [(p, q) for p, q, k in gaps if k == 'win' and p >= a and q <= b]; s = a
            for p, q in ws + [(b, b)]:
                if p > s: hi.box(p - s, TOP - LOW, t, c, at((s + p) / 2, F + (TOP + LOW) / 2), (0, ry, 0), bevel=0)
                if q > p:
                    w = q - p; mm = (p + q) / 2; hi.box(w, TOP - 2.2, t, c, at(mm, F + (TOP + 2.2) / 2), (0, ry, 0), bevel=0).box(w, 1.2, .05, 0xffe6a8, at(mm, F + 1.6), (0, ry, 0), bevel=0)
                    for e in (p + .05, mm, q - .05): hi.box(.09, 1.25, t * .6, WHITE, at(e, F + 1.58), (0, ry, 0), bevel=.012)
                    for y in (F + 1.0, F + 2.2): hi.box(w + .2, .1, t + .14, WHITE, at(mm, y), (0, ry, 0), bevel=.02)
                    if kind == 'out': o = (1 if z0 == z1 == 18 or x0 == x1 == -12 else -1) * (.3); hi.box(w + .1, .1, .2, SNOW, (x0 + ux * mm - uz * o * (1 if x0 == x1 else 0), F + 1.1, z0 + uz * mm + ux * o), (0, ry, 0), bevel=.045)
                s = q
    for x0, z0, x1, z1, k, a, b in ROOMS:
        w, d = x1 - x0, z1 - z0; fl.box(w, .1, d, a, ((x0 + x1) / 2, F - .035, (z0 + z1) / 2), bevel=0)
        if k == 'planks':
            i = 0; z = z0
            while z < z1 - .01: h = min(.36, z1 - z); (fl.box(w, .008, h - .015, b, ((x0 + x1) / 2, F + .017, z + h / 2), bevel=0) if i % 2 else None); i += 1; z += .36
        else:
            nx, nz = round(w / .6), round(d / .6)
            for i in range(nx):
                for j in range(nz):
                    if (i + j) % 2: fl.box(w / nx - .02, .008, d / nz - .02, b, (x0 + (i + .5) * w / nx, F + .017, z0 + (j + .5) * d / nz), bevel=0)
    # roof
    E = F + TOP; rise, half = 1.75, 9.8; a = math.atan2(rise, half); r = random.Random(12)
    hi.prism([(-half, 0), (half, 0), (half, .14), (0, rise + .14), (-half, .14)], 25.6, 0xb4583f, (0, E, 9), (0, PI / 2, 0))
    for i in range(32):
        for q in (1, -1): hi.box(.05, .05, half * 1.01, 0x9c4833, (-12.6 + i * .813, E + rise / 2 + .16, 9 + q * half / 2), (q * a, 0, 0), bevel=0)
    for i in range(17): q = 1 if i % 2 else -1; k = r.uniform(.16, .84); w = r.uniform(1.8, 4.2); d = r.uniform(1.4, 3.6); d = min(d, (1 - k) * half * 1.9, k * half * 1.9); hi.box(w, .16, d, SNOW, (r.uniform(-10.4, 10.4), E + rise * (1 - k) + .2, 9 + q * half * k), (q * a, 0, 0), bevel=.075, seg=3).dome(.7, SNOW, (r.uniform(-11, 11), E + rise * (1 - k) + .12, 9 - q * half * k), (1.5, .22, 1.2), seg=12)
    hi.box(25.8, .2, .3, 0x8c3f2e, (0, E + rise + .16, 9)).box(.9, 1.7, .9, 'brick', (-3, E + 1.8, 6)).box(1.05, .14, 1.05, SNOW, (-3, E + 2.7, 6), bevel=.06).box(.9, 1.4, .9, 'brick', (6, E + 1.7, 11)).box(1.05, .14, 1.05, SNOW, (6, E + 2.45, 11), bevel=.06)
    for q in (1, -1):
        for i in range(75): hi.cyl(.035, .0, .18 + .16 * abs(math.sin(i * 2.7)), 0xdff1fb, (-12.5 + i * .338, E - .06, 9 + q * (half - .06)), seg=5, bevel=0) if i % 3 else None
    for i in range(48): hi.ball(.06, [0xffd75e, 0xff6a5a, 0x6fe08a, 0x6cc5ff][i % 4], (-12.4 + i * .528, E - .1 - .13 * abs(math.sin(i * .8)), 9 + half + .06), seg=6)
    # plaster gables with a round window each
    for q in (1, -1): hi.prism([(-half + 1.1, 0), (half - 1.1, 0), (0, rise - .2)], .08, plaster, (q * 12.8, E + .06, 9), (0, PI / 2, 0)).cyl(.36, .36, .06, 0xffe6a8, (q * 12.84, E + .72, 9), Z90, seg=20).torus(.36, .06, WHITE, (q * 12.86, E + .72, 9), Z90, seg=20).box(.06, .72, .05, WHITE, (q * 12.88, E + .72, 9), bevel=0).box(.06, .05, .72, WHITE, (q * 12.88, E + .72, 9), bevel=0)
    # landing and steps at the front door, which stands open
    lo.box(1.8, .6, 3.2, plinth, (-13.05, .3, 8.2), bevel=.02).box(1.8, .06, 3.2, 0xc9beb0, (-13.05, .6, 8.2), bevel=.015).box(1.1, .03, 1.3, 'brick', (-12.8, .645, 8.2), bevel=.01)
    for i in range(5): h = .5 - i * .1; lo.box(1.8, h, .5, [0xc9beb0, 0xbcb0a1][i % 2], (-13.05, h / 2, 10.05 + i * .5), bevel=.015)
    lo.box(.9, LOW - .1, .08, 0x7d4a3a, (-12.62, F + LOW / 2, 7.2), bevel=.02); hi.box(.9, 1.1, .08, 0x7d4a3a, (-12.62, F + 1.45, 7.2), bevel=.02).torus(.2, .06, 'greenDark', (-12.62, F + 1.5, 7.26), X90, seg=16)
    for z in (6.7, 7.7, 8.7, 9.7): lo.cyl(.03, .03, .85, INK, (-13.88, 1.03, z), seg=7)
    lo.tube([(-13.88, 1.45, 9.75), (-13.88, 1.45, 6.68), (-12.2, 1.45, 6.68)], .04, INK, sides=6, curve=False)
    hi.box(1.5, .12, 2.6, 0xb4583f, (-12.9, F + 2.5, 8.2), (0, 0, .14), bevel=.02).box(1.4, .12, 2.4, SNOW, (-12.9, F + 2.61, 8.2), (0, 0, .14), bevel=.05)
    for q in SOLIDS: q[0] = round(q[0] + EAST, 3)
    lo, hi, fl = [M().put(m, (EAST, 0, 0)) for m in (lo, hi, fl)]
    # garage behind the living room
    gx0, gx1, gz0, gz1 = 5, 12, 18.2, 24.6
    for x, z, w, d in (((gx0, (gz0 + gz1) / 2, .3, gz1 - gz0)), ((gx1, (gz0 + gz1) / 2, .3, gz1 - gz0)), ((gx0 + .8, gz1, 1.6, .3)), ((gx1 - .8, gz1, 1.6, .3))): lo.box(w, 1.9, d, 0xd8cbb4, (x, .55, z), bevel=0).box(w + .05, .06, d + .05, 0xb0785a, (x, 1.5, z), bevel=.012); hi.box(w, 1.1, d, 0xd8cbb4, (x, 2.05, z), bevel=0); SOLIDS.append([x, 1, z, w, 3.6, d, 0])
    hi.box(gx1 - gx0 + .8, .22, gz1 - gz0 + .6, 0x6d6c70, ((gx0 + gx1) / 2, 2.7, (gz0 + gz1) / 2 + .1), bevel=.04).box(4.0, .62, .32, 0xd8cbb4, ((gx0 + gx1) / 2, 2.34, gz1), bevel=0); napis(hi, 'GARAŻ', .24, 0x7d4a3a, ((gx0 + gx1) / 2, 2.18, gz1 + .17), .03)
    snowcap(hi, 5.4, 4.6, 2.8, .16, (8.6, 21.2)); return lo, hi, fl
OUT['dom_low'], OUT['dom_high'], OUT['dom_floor'] = build_house()

if __name__ == '__main__':
    for k in OUT: print(k, OUT[k].tris)
    save('pila', OUT, dict(walls=SOLIDS))
