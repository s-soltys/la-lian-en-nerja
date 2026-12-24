"""
The two players' shouts. Each child is recorded in one long take, so the voice stays the same, and then cut at the pauses.
Run: KEYFILE=<file with an OpenRouter key> python3 art/kids_voices.py <work dir>
"""
import json, os, sys, urllib.request
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voices import SR, clip, pack
import subprocess

# kind: lines. {o} is the other child.
A = [('ola', '¡Hola!'), ('ola', '¡Hola, hola!'), ('ola', '¡Holaaa!'), ('mira', '¡Mira, {o}!'), ('mira', '¡Mira lo que hago!'), ('mira', '¡Mírame, {o}!'), ('yuju', '¡Yujuuu!'), ('yuju', '¡Más rápido, más rápido!'), ('yuju', '¡Vuelooo!'), ('sube', '¡Súbete, {o}!'), ('sube', '¡Ahora yo, ahora yo!'),
     ('corre', '¡Corre, {o}, corre!'), ('corre', '¡Que nos pilla!'), ('corre', '¡A que no me pillas!'), ('uy', '¡Uy!'), ('uy', '¡Ha sido sin querer!'), ('uy', '¡Yo no he sido!'), ('risa', '¡Ja, ja, ja!'), ('risa', '¡Ji, ji, ji, qué risa!')]
B = [('aaa', '¡Aaaaah!'), ('aaa', '¡Que me caigo!'), ('toma', '¡Toma!'), ('toma', '¡Ahí va!'), ('toma', '¡Cógelo, {o}!'), ('gol', '¡Goool!'), ('gol', '¡Pásamela, {o}!'), ('agua', '¡Al agua, patos!'), ('agua', '¡Uy, qué fría!'), ('perro', '¡Ven, bonito, ven!'), ('gato', '¡Gatito, gatito!'),
     ('burro', '¡Arre, burrito!'), ('bebe', '¡Hola, bebé!'), ('rico', '¡Qué rico!'), ('regalo', '¡Un regalo!'), ('bu', '¡Bu!'), ('gracias', '¡Gracias!'), ('bien', '¡Toma ya!'), ('bien', '¡Lo hemos conseguido!'), ('mega', '¡Hooolaaaaaa!')]
KIDS = dict(gaia=('seven-year-old girl', 'Eli'), elian=('five-year-old boy', 'Gaia'))
TEXT = ("Voice recording for a cartoon, clean dry studio, no music, no background sound, no sound effects. The speaker is a real, lively {} from Málaga, Spain, natural childish voice, playful, laughing, shouting happily. "
        "The child says these {} separate short exclamations in Spanish, one by one, each only once, always with one and a half seconds of complete silence between them: {}")

def take(name, part, lines, work):
    f = os.path.join(work, f'{name}_{part}.mp3'); who, other = KIDS[name]
    if not os.path.exists(f):
        words = ' ... '.join(f'"{t.format(o=other)}"' for _, t in lines)
        r = urllib.request.Request('https://openrouter.ai/api/v1/audio/speech', data=json.dumps(dict(model='bytedance-seed/seed-audio-1-5', input=TEXT.format(who, len(lines), words), response_format='mp3')).encode(), headers={'Authorization': 'Bearer ' + open(os.environ['KEYFILE']).read().strip(), 'Content-Type': 'application/json'})
        open(f, 'wb').write(urllib.request.urlopen(r, timeout=400).read())
    return f

def cut(f, gap=.42):
    """Start and end of everything between pauses."""
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); e = np.sqrt(np.convolve(x * x, np.ones(720) / 720, 'same')); on = e > max(.006, e.max() * .035); out = []; i = 0
    idx = np.where(on)[0]
    if not len(idx): return x, []
    s = p = idx[0]
    for j in idx[1:]:
        if j - p > gap * SR: out.append((s, p)); s = j
        p = j
    out.append((s, p)); return x, [(a, b) for a, b in out if b - a > .09 * SR]

def main(work, out, spell={}):
    ix = os.path.join(out, 'index.json'); index = json.load(open(ix))
    for name in KIDS:
        clips = []
        for part, lines in (('a', A), ('b', B)):
            f = take(name, part, lines, work); x, c = cut(f)
            if len(c) == len(lines) - 1: c = cut(f, .2)[1] if len(cut(f, .2)[1]) == len(lines) else c      # two lines said in one breath
            if len(c) == len(lines) + 1: c = [q for q in c if q[1] - q[0] > .27 * SR]                     # a stray breath
            print(name, part, 'lines', len(lines), 'pieces', len(c), 'spent', round(len(x) / SR), 's')
            for (kind, t), (a, b) in zip(lines, c):
                y = x[max(0, a - 480):b + 1400].copy(); n = min(900, len(y) // 4); y[-n:] *= np.linspace(1, 0, n); y[:120] *= np.linspace(0, 1, 120); loud = np.sqrt(np.mean(np.sort(y * y)[-len(y) // 2:])); y = np.tanh(y * (.22 / loud)); clips.append((kind, t.format(o=spell.get(KIDS[name][1], KIDS[name][1])), y * min(1, .97 / np.abs(y).max())))
        index[name] = pack(name, clips, out, '56k')
    json.dump(index, open(ix, 'w'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True); main(sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/audio/voz'))
