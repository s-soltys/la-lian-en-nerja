"""Bakes the ground: heights (0.5 m grid) and paving outlines (signed distances, 10 px per metre).  uv run --with numpy --with pillow python art/ground.py"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import plan as L

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public', 'assets')
os.makedirs(OUT, exist_ok=True)
CELL = 0.5
nx, nz = int((L.X1 - L.X0) / CELL) + 1, int((L.Z1 - L.Z0) / CELL) + 1
X, Z = np.meshgrid(L.X0 + np.arange(nx) * CELL, L.Z0 + np.arange(nz) * CELL)
H = L.height(X, Z)
np.round(H * 1000).astype('<i2').tofile(os.path.join(OUT, 'height.bin'))
print('heights', nx, nz, H.min(), H.max())

PPM = 10; RANGE = 1.6
w, h = (L.X1 - L.X0) * PPM, (L.Z1 - L.Z0) * PPM
X, Z = np.meshgrid(L.X0 + (np.arange(w) + 0.5) / PPM, L.Z0 + (np.arange(h) + 0.5) / PPM)
lay = L.layers(X, Z)
enc = [np.clip(lay[k] / RANGE * 127.5 + 127.5, 0, 255).astype('u1') for k in L.LAYERS]
for i in range(3): Image.fromarray(np.stack(enc[i * 3:i * 3 + 3], 2)).save(os.path.join(OUT, f'paving{i}.png'), optimize=True)
print('paving', w, h, [os.path.getsize(os.path.join(OUT, f'paving{i}.png')) // 1024 for i in range(3)], 'KB')

if len(sys.argv) > 1:  # a quick map to look at
    col = dict(lawn=(150, 190, 100), sand=(236, 217, 172), soil=(140, 100, 70), brick=(214, 150, 120), stone=(170, 168, 165), asphalt=(120, 118, 128), patio=(220, 130, 90), plaza=(230, 160, 120), path=(225, 205, 165))
    im = np.full((h, w, 3), (175, 190, 120), float)
    for k in L.LAYERS: im[lay[k] > 0] = col[k]
    hh = L.height(X, Z); im[hh < L.SEA] = (90, 170, 190); sh = np.clip(1 + (np.roll(hh, 6, 0) - hh) * 0.25 + (np.roll(hh, 6, 1) - hh) * 0.2, 0.5, 1.3); im = np.clip(im * sh[..., None], 0, 255)
    Image.fromarray(im.astype('u1')).resize((w * 3 // 4, h * 3 // 4)).save(sys.argv[1])
