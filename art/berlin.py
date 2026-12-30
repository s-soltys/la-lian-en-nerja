"""
Late-summer Berlin level -> public/assets/berlin.pakz
Combines high-craft architectural/landmark/transit models (berlin_arch.py)
with sculpted organic/nature/boat/food/prop models (berlin_life.py).
  tools/bl.sh art/berlin.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from berlin_arch import build_arch
from berlin_life import build_life

reset()
OUT, META = {}, {}
build_arch(OUT, META)
build_life(OUT, META)

if __name__ == '__main__':
    total = 0
    for k, m in sorted(OUT.items()):
        total += m.tris
        print(f'{k:20s} {m.tris:6d} tris')
    print(f'TOTAL: {len(OUT)} models, {total} tris')
    save('berlin', OUT, META)
