"""
Sound effects, generated once and packed into public/audio/sfx.mp3 (short ones) and loops.
Run: KEYFILE=<file with an OpenRouter key> python3 art/sounds.py <work dir> [names to make again]
"""
import json, os, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
SR = 24000
# name: (longest length to keep, what it sounds like)
FX = dict(
    melon=(1.4, 'a big ripe watermelon falls on stone and bursts, juicy wet crunch'), pie=(1.2, 'a cream pie hits a face, fat wet cartoon splat'), glass=(1.5, 'a drinking glass smashes on a stone floor'), plates=(2.2, 'a stack of ceramic plates crashes on the floor, comic'), pot=(1.2, 'one clay flower pot breaks on the pavement'),
    slip=(1.6, 'cartoon banana peel slip: quick rising slide whistle, then a soft body thud'), boing=(1.1, 'one springy cartoon boing'), splash=(1.6, 'a big heavy stone is dropped into deep water: one loud splash and falling drops'), cannon=(2.4, 'one old cannon fires, deep friendly boom with a short echo'), alarm=(2.6, 'a small car alarm chirps and wails for two seconds'), horn=(1.0, 'an old small car honks twice, beep beep, comic'),
    bark=(1.0, 'a small happy dog barks twice'), bark2=(1.0, 'a bigger fluffy dog barks twice, friendly'), bray=(2.4, 'a donkey brays, hee-haw, funny'), meow=(1.0, 'one cute cat meow'), purr=(2.6, 'a cat purrs close to the microphone'), gull=(1.6, 'seagulls call three times over a beach'), flutter=(1.2, 'a flock of pigeons takes off, wing flutter'), quack=(.9, 'a duck quacks twice'),
    bell=(4.0, 'a church bell is struck three times'), ding=(1.4, 'an old electric house doorbell, ding dong'), fart=(1.1, 'air escaping from a rubber balloon neck, one long low flappy raspberry noise'), fart2=(.8, 'a whoopee cushion, one short squeaky rasp'), fizz=(2.2, 'a shaken soda bottle opens and shoots away like a rocket, hissing spray'), foam=(1.8, 'a fire extinguisher sprays a burst of powder'),
    domino=(1.0, 'one large wooden domino tile knocks over onto another, dry clack'), clang=(1.3, 'an empty metal beer keg drops and rings, hollow clang'), pinata=(2.0, 'a paper pinata bursts and sweets rain on the floor'), cheer=(2.6, 'a small group of happy children cheers yay and claps'), cheer2=(2.6, 'a village crowd laughs and applauds outdoors'), bike=(1.0, 'a bicycle bell rings twice'), train=(1.8, 'a little tourist train whistle toots twice, cute'),
    laugh=(1.8, 'a baby giggles, adorable'), cry=(1.8, 'a baby fusses and cries softly for a moment'), kick=(.6, 'one football kick, solid thump'), whistle=(1.0, 'a policeman blows a whistle once, short trill'), popper=(1.0, 'a party popper goes off with paper streamers'), sheep=(1.2, 'a reindeer grunts softly and shakes little bells'), oven=(1.6, 'oil sizzles in a big pan'), rake=(1.0, 'a wooden stick smacks something hollow, comic bonk'),
    honkr=(1.2, 'a rubber duck squeaks twice'), tada=(2.0, 'a short happy brass ta-da fanfare played by a Spanish village band'), flour=(1.2, 'a sack of flour bursts, soft puff'), marbles=(1.8, 'a bag of glass marbles spills and rolls over tiles'),
    hen=(1.1, 'a startled hen clucks loudly, buck buck buck-aw'), strike=(1.9, 'a bowling ball hits ten wooden pins, a clean strike, clatter'), creak=(1.6, 'an old wooden windmill creaks slowly once'))
LOOPS = dict(sea=(12, 'gentle waves on a pebbly beach, calm, seamless, constant level, no birds'), bar=(14, 'lively outdoor Spanish tapas bar: murmur of many friendly voices far away without understandable words, glasses clinking, constant level, no music'), roll=(4, 'a skateboard rolls over smooth stone at constant speed, continuous'), street=(14, 'quiet Mediterranean village street by day: sparrows, a distant scooter, far away voices, light breeze, constant level, no music'))

def make(j, work):
    name, what, sec = j; f = os.path.join(work, name + '.mp3')
    if os.path.exists(f): return f
    t = f'Sound effect only. No speech, no music, no narration. {what[0].upper() + what[1:]}. Clean close recording, starts immediately, about {max(1.5, sec):.0f} seconds.'
    if name == 'tada': t = f'{what}. Two seconds, no speech.'
    r = urllib.request.Request('https://openrouter.ai/api/v1/audio/speech', data=json.dumps(dict(model='bytedance-seed/seed-audio-1-5', input=t, response_format='mp3')).encode(), headers={'Authorization': 'Bearer ' + open(os.environ['KEYFILE']).read().strip(), 'Content-Type': 'application/json'})
    try: d = urllib.request.urlopen(r, timeout=300).read(); open(f, 'wb').write(d); return f
    except Exception as e: print('failed', name, str(e)[:100], getattr(e, 'read', lambda: b'')()[:200]); return None

def pcm(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
def mp3(x, f, rate): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', rate, '-map_metadata', '-1', f], input=x.astype(np.float32).tobytes())

if __name__ == '__main__':
    work = sys.argv[1]; os.makedirs(work, exist_ok=True); out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/audio')
    for n in sys.argv[2:]:
        if os.path.exists(os.path.join(work, n + '.mp3')): os.remove(os.path.join(work, n + '.mp3'))
    jobs = [(k, w, s) for k, (s, w) in {**FX, **LOOPS}.items()]
    with ThreadPoolExecutor(2) as p: files = dict(zip([j[0] for j in jobs], p.map(lambda j: make(j, work), jobs)))
    pad = np.zeros(int(SR * .1), np.float32); parts, index, at = [pad], {}, len(pad)
    for k, (sec, _) in FX.items():
        if not files[k]: continue
        x = pcm(files[k]); e = np.sqrt(np.convolve(x * x, np.ones(240) / 240, 'same')); on = np.where(e > e.max() * .04)[0]; x = x[max(0, on[0] - 120):on[-1] + 1200][:int(sec * SR)]; n = min(int(.12 * SR), len(x) // 4); x[-n:] *= np.linspace(1, 0, n); x = x * (.9 / np.abs(x).max())
        parts += [x, pad]; index[k] = [round(at / SR, 3), round(len(x) / SR, 3)]; at += len(x) + len(pad)
    mp3(np.concatenate(parts), os.path.join(out, 'sfx.mp3'), '64k')
    for k, (sec, _) in LOOPS.items():
        if not files[k]: continue
        x = pcm(files[k]); x = x[int(.2 * SR):-int(.2 * SR)]; n = min(int(1.2 * SR), len(x) // 4); a = np.linspace(0, 1, n); y = x[n:].copy(); y[-n:] = y[-n:] * np.sqrt(1 - a) + x[:n] * np.sqrt(a); y *= .5 / max(.05, np.sqrt(np.mean(y * y)) * 4); mp3(np.tanh(y), os.path.join(out, k + '.mp3'), '48k'); index[k] = [0, round(len(y) / SR, 3)]
    json.dump(index, open(os.path.join(out, 'sfx.json'), 'w'), separators=(',', ':')); print({k: v[1] for k, v in index.items()})
