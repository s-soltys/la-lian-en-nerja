"""
Zombie town level -> public/assets/zombie.pakz
Combines architectural/safehouse/landmark/post models (zombie_arch.py)
with holdable/wearable props and ground nature/prop models (zombie_life.py).
  tools/bl.sh art/zombie.py
"""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from zombie_arch import build_arch
from zombie_life import build_life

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
    save('zombie', OUT, META)
