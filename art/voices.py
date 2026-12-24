"""
Everything the villagers say, and the recording session that turns it into one sound file per villager.
Run: KEYFILE=<file with an OpenRouter key> python3 art/voices.py <work dir> [ids]   (keeps finished clips, so it can be resumed)
"""
import hashlib, json, os, re, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

MODEL = 'inworld/inworld-tts-2'
# id: (voice, sex, pitch, manner)
CAST = dict(
    abuela=('Pilar', 'f', 1.0, 'elderly, tender'), paco=('Rafael', 'm', 1.0, 'hearty'), juguetera=('Rocio', 'f', 1.05, 'bubbly'), tendera=('Lucia', 'f', 1.0, 'charming'), jardinero=('Arturo', 'm', .92, 'old, gentle'),
    tendero=('Miguel', 'm', 1.0, 'curious'), pepa=('Inmaculada', 'f', 1.0, 'motherly, loud'), agente=('Santiago', 'm', .96, 'pompous'), luis=('Alvaro', 'm', 1.05, 'witty'), ramon=('Ignacio', 'm', .9, 'old, sleepy'),
    manolo=('Gonzalo', 'm', .95, 'gruff, warm'), olga=('Galina', 'f', 1.0, 'glamorous'), klaus=('Josef', 'm', 1.0, 'cheerful German tourist'), lucia=('Paloma', 'f', 1.03, 'quick, sunny'), nina=('Mayte', 'f', 1.0, 'sweet'),
    santa=('Roberto', 'm', .86, 'deep, jolly'), refunfuno=('Snik', 'm', 1.0, 'grumpy goblin'), hektor=('Manuel', 'm', .96, 'relaxed, smiling'), marta=('Fernanda', 'f', 1.0, 'warm, laughing'), pintora=('Elena', 'f', 1.0, 'dreamy'),
    rafa=('Nacho', 'm', 1.0, 'musical'), leo=('Valentina', 'm', 1.2, 'like a small boy, excited'), vega=('Pixie', 'f', 1.12, 'like a small girl, excited'), pareja_a=('Patricia', 'f', 1.0, 'in love, giggly'), pareja_b=('Pablo', 'm', 1.0, 'in love, calm'),
    vecina=('Antonia', 'f', 1.0, 'nosy, dramatic'), vecino=('Joaquin', 'm', 1.0, 'easy-going'), curro=('Curro', 'm', 1.0, 'jovial barman'), carmen=('Carmen', 'f', 1.0, 'proud, passionate'), domingo=('Ruben', 'm', .88, 'old, theatrical'),
    eusebio=('Unai', 'm', .86, 'old, grumbling, funny'), paqui=('Macarena', 'f', .97, 'loud cook'), gwen=('Imogen', 'f', 1.0, 'English tourist, delighted'), toni=('Sergio', 'm', 1.03, 'in a hurry'), ines=('Mercedes', 'f', 1.0, 'kind nun'), mateo=('Noa', 'm', 1.3, 'like a small boy, thrilled'),
    rosario=('Paloma', 'f', .95, 'cheerful mother at a party'), genaro=('Arturo', 'm', .87, 'old farmer, warm'), chema=('Nacho', 'm', .93, 'jolly showman'), abril=('Rocio', 'f', 1.1, 'cool teenager'), lola=('Pixie', 'f', 1.2, 'like a small girl, overjoyed'), hugo=('Valentina', 'm', 1.28, 'like a small boy, excited'),
    fina=('Pilar', 'f', 1.06, 'elderly gossip, delighted'), merche=('Antonia', 'f', .94, 'dramatic, laughing'), borja=('Alvaro', 'm', .98, 'out of breath, sporty'), lupe=('Lucia', 'f', 1.04, 'warm, busy'), kiko=('Noa', 'm', 1.24, 'like a small boy, cheeky'))
KID = {'leo', 'vega', 'mateo', 'lola', 'hugo', 'kiko'}

# kind: how many each villager gets, then the lines. a/o and friends follow the speaker with {o}.
POOL = {
    'ola': (3, 'cheerful', ['¡Hola!', '¡Hola, guapos!', '¡Hola, chiquillos!', '¡Hola, hola!', '¡Buenas, familia!', '¡Pero si son mis niños!', '¡Hola, corazones!', '¡Anda, hola!', '¡Hola, artistas!', '¡Uy, hola!', '¡Hola, hola, caracola!', '¡Muy buenas!']),
    'olaG': (1, 'affectionate', ['¡Hola, Gaia, bonita!', '¡Gaia! ¡Qué alegría!', '¡Hola, Gaia, reina!', '¡Pero si es Gaia!', '¡Mi Gaia!']),
    'olaE': (1, 'affectionate', ['¡Hola, Eli, campeón!', '¡Eli! ¡Qué alegría!', '¡Hola, Eli, artista!', '¡Pero si es Eli!', '¡Mi Eli!']),
    'oye': (3, 'surprised, amused', ['¡Pero bueno!', '¡Eh, eh, eh!', '¡Oye, pillín!', '¡Será posible!', '¡Oye, que eso es mío!', '¡Ven aquí, bandido!', '¡Devuélveme eso, granuja!', '¡Ay, qué trasto!', '¡Eso no se hace, cielo!', '¡Oye, oye, oye!', '¡Pero, criatura!', '¿Pero tú has visto?']),
    'ay': (3, 'startled', ['¡Ay!', '¡Uy!', '¡Ay, qué susto!', '¡Madre mía!', '¡Uy, uy, uy!', '¡Ay, mi corazón!', '¡Ahí va!', '¡Virgen santa!', '¡Aaay!']),
    'hm': (2, 'puzzled', ['¿Eh?', '¿Y esto?', 'Mmm, qué raro.', '¿Quién anda ahí?', 'A ver, a ver…', '¿Pero dónde está?', 'Mmm…', '¿Qué ha sido eso?']),
    'hoho': (3, 'laughing', ['¡Ja, ja, ja!', '¡Ay, que me parto!', '¡Ja, ja! ¡Qué arte!', '¡Qué bueno, qué bueno!', '¡Ja, ja! ¡Otra vez, otra vez!', '¡Je, je, je!', '¡Qué cosas tenéis!']),
    'chat': (2, 'gossiping', ['¿Has visto a esos dos?', '¡No sabes la que han liado!', '¡Qué trastos son, hija!', 'Pues verás, te cuento…', '¡Menuda la que han armado!', '¿Te has enterado de lo último?', 'Y entonces va, ¡y pum!', '¡Qué peligro tienen!']),
    'wow': (3, 'amazed', ['¡Hala! ¡Qué pasada!', '¡Madre mía, qué salto!', '¡Pero qué arte!', '¿Pero eso cómo se hace?', '¡Cuidado, cielo!', '¡Olé, olé y olé!', '¡Agárrate bien!', '¡Qué valiente!', '¡Más despacio, corazón!', '¡Bravo, bravo!', '¡Ay, que se cae!', '¡Eso sí que es ir rápido!']),
    'gracias': (2, 'touched', ['¡Ay, gracias, cielo!', '¡Qué detalle!', '¡Muchas gracias, guapo!', '¡Justo lo que quería!', '¡Eres un sol!', '¡Mil gracias, corazón!']),
    'caer': (1, 'screaming', ['¡Uaaaaa! ¡Que me caigo!', '¡Ay, ay, ay, aaaay!', '¡Que resbalo, que resbalooo!', '¡Uoooo, socorro!']),
    'agua': (1, 'shivering', ['¡Ay, qué fría!', '¡Brrr! ¡Que está helada!', '¡Pero si voy chorreando!', '¡Uy, qué remojón!']),
    'bien': (1, 'tender', ['¿Estás bien?', '¡Ay! ¿Te has hecho daño?', '¡Arriba, que no ha sido nada!']),
    'adios': (1, 'warm', ['¡Hasta luego!', '¡Portaos bien!', '¡Venga, a jugar!', '¡Adiós, bichillos!']),
    'barrer': (1, 'sighing', ['Vaya por Dios, a barrer.', 'Ya lo recojo yo, ya.', 'Ay, Señor, qué estropicio.']),
    'toma': (1, 'generous', ['¡Toma, cielo, para ti!', '¡Un regalito, corazón!', '¡Esto te lo has ganado!', '¡Anda, toma!']),
    'ojo': (1, 'playful, suspicious', ['Te estoy viendo, ¿eh?', 'Uy, uy, uy, que os conozco.', 'Mmm, qué cara de pillos.', '¿Qué estaréis tramando?']),
    'verás': (1, 'playful revenge', ['¡Ahora verás!', '¡Te toca a ti!', '¡Prepárate, prepárate!', '¡La venganza!']),
    'pintura': (1, 'shocked', ['¡Mi ropa nueva!', '¡Pero si parezco un cuadro!', '¡Estoy de colores!', '¡Ay, qué pringue!']),
    'baile': (1, 'happy', ['¡Esa música!', '¡Venga, a bailar!', '¡Ay, qué ritmo!', '¡Dale, dale!']),
}
CHILD = {
    'ola': ['¡Hola!', '¡Hola, hola!', '¡Ey, hola!'], 'oye': ['¡Eh, que es mío!', '¡Oye!', '¡Jolín!'], 'ay': ['¡Ay!', '¡Ahí va!', '¡Uala!'], 'hoho': ['¡Ja, ja, ja!', '¡Otra vez, otra vez!', '¡Ji, ji, ji!'], 'chat': ['¿Sabes qué ha pasado?', '¡Lo he visto todo!'],
    'wow': ['¡Hala, qué guay!', '¡Yo también quiero!', '¡Cómo mola!'], 'gracias': ['¡Gracias!', '¡Qué chulo!'], 'adios': ['¡Hasta luego!'], 'juego': ['¡Me apunto!', '¿Jugamos?', '¡Voy contigo!'], 'verás': ['¡Ahora verás!'], 'toma': ['¡Toma, para ti!'], 'bien': ['¿Estás bien?'], 'ojo': ['Te he visto, ¿eh?'], 'hm': ['¿Eh?', '¿Y mi pelota?']}
# Their very own lines. The key is what the speech bubble says, without pictures; the value is (manner, words).
OWN = {
    'abuela': ['¡Ay, mis niños! ¡Venid, que os como a besos!', '¿Habéis comido?', '¡Mis macetas!'], 'paco': ['¡Naranjas, naranjas dulces!', '¡Pescado fresco, oiga!', '¡Pan y queso, del bueno!'], 'juguetera': ['¡Juguetes, juguetes!', '¡Tengo robots, tengo peonzas!'],
    'tendera': ['¡Sombreros, sombreros bonitos!', '¡Cerámica, guapa!'], 'jardinero': ['¡Flores, flores!', 'Shhh, que las plantas duermen.'], 'tendero': ['¡Música, maestro!', '¿Dónde estará mi reloj?'], 'pepa': ['¡Churros, churros!', '¡Calentitos, recién hechos!', '¡Con chocolate, mi alma!'],
    'agente': ['¡Circulen, circulen!', '¿Quién ha sido?', '¡Alto ahí! Ah, sois vosotros.', '¡Esa alarma!'], 'luis': ['¡Marchando un café!', '¡La bandeja, la bandeja!', '¡Oído, cocina!'], 'ramon': ['¡Mi silla!', 'Una siestecita y ya.'], 'manolo': ['¡Que pican, que pican!', '¡Silencio, que asustáis a los peces!', '¡Un pulpo!'],
    'olga': ['¡Qué bonito, una foto!', '¡Mis gafas!'], 'klaus': ['¡Oh, qué bonito Balcón!', '¡Uno helado, por favor!', '¡Fantástico, fantástico!'], 'lucia': ['¡Cartero! ¡Digo, cartera!', '¡Carta para usted!'], 'nina': ['¡Helados, helados!', '¿De chocolate o de fresa?', '¡Toma, tu helado!'],
    'santa': ['¡Jo, jo, jo!', '¡Feliz Navidad!', '¡Jo, jo! ¡Qué calorcito hace en Nerja!', '¿Habéis sido buenos? Más o menos, ¿no?'], 'refunfuno': ['¡Grrr! ¡Ruido, ruido!', '¡Je, je, je! ¡Míos, todos míos!', '¡Odio los villancicos!', '¡Mis regalos! Digo… ¡los vuestros!', '¡Nooo, la música nooo!'],
    'hektor': ['¡Pasad, pasad!', '¡Qué guapos estáis!', '¡Probaos lo que queráis!'], 'marta': ['¡Qué guapo todo!', '¡Mira, Dafne, mira!', 'Shhh, que la peque duerme.', '¡Mira cómo se ríe!'], 'pintora': ['Un poquito más de azul…', '¡Mi cuadro!', '¡Qué luz, qué luz!'],
    'rafa': ['¡Y ahora, todos juntos!', '¡Gracias, gracias!', '¡Un, dos, un, dos, tres!'], 'leo': ['¡Goool!', '¡Pásala, pásala!', '¡Toma golazo!'], 'vega': ['¡Goool!', '¡Mira qué vueltas!', '¡Patitos, patitos!'], 'pareja_a': ['¡Una foto, una foto!', '¡Ay, qué romántico!'], 'pareja_b': ['¡Sonríe!', 'Lo que tú digas, mi vida.'],
    'vecina': ['¡Niñooos! ¡Que me despertáis al gato!', '¡Esa puerta, que no para!', '¡Otra vez el timbre!'], 'vecino': ['¿Quién llama?', '¡Os pillé!'],
    'curro': ['¡Una de aceitunas, marchando!', '¡Dos zumitos para los artistas!', '¡Cuidado con los vasos!', '¡Bienvenidos al Sevillano!', '¡Ay, mis vasos!'], 'carmen': ['¡Olé!', '¡Arsa, qué arte!', '¡Venga, esas palmas!', '¡Con el taconeo, vamos!'],
    'domingo': ['¡Dominó! ¡He ganado!', '¡Haces trampas, Eusebio!', '¡Mis fichas!', '¡En mis tiempos también liábamos buenas!'], 'eusebio': ['¡Paso!', '¡Tramposo tú, Domingo!', '¡Ay, mi gorra!', '¿Pero dónde está mi ficha?'],
    'paqui': ['¡La paella no se toca!', '¡A comer, que se enfría!', '¡Mi paella!', '¡Más limón!'], 'gwen': ['Oh! ¡Qué bonito, qué bonito!', '¡Una sangría sin alcohol, por favor!', 'Oh my goodness!', '¡Selfie, selfie!'], 'toni': ['¡Paquete, paquete!', '¡Que llego tarde!', '¡Firme aquí, por favor!', '¡Mi patinete!'],
    'ines': ['¡Ave María purísima!', '¡Dios os bendiga, bichillos!', '¡Ay, Señor, qué criaturas!'], 'mateo': ['¡Mira, sin manos!', '¡Enséñame, enséñame!', '¡Echamos una carrera!'],
    'rosario': ['¡A soplar las velas!', '¡Que viene la piñata!', '¡La tarta no se tira!', '¡Más globos, más globos!'], 'genaro': ['¡Pitas, pitas, pitas!', '¡Mis gallinas!', '¡Huevos frescos!', '¡Cuidado con las aspas!'], 'chema': ['¡Pleno!', '¡Casi, casi!', '¡Os toca!', '¡Cuidado con la bola!'],
    'abril': ['¡Qué salto!', '¡Dobla las rodillas!', '¡Esa rampa mola!', '¡Choca esos cinco!'], 'lola': ['¡Es mi cumple!', '¡A saltar!', '¡Mi tarta!'], 'hugo': ['¡Más alto, más alto!', '¡Yo quiero tarta!', '¡Al castillo!'],
    'fina': ['¡Ay, Merche, lo que te cuento!', '¡Siéntate, siéntate aquí!', '¡Qué juventud!', '¡Si yo tuviera su edad!'], 'merche': ['¡Calla, calla, Fina!', '¡No me digas!', '¡Ay, que me da la risa!', '¡Esto no me lo pierdo!'],
    'borja': ['¡Uno, dos, uno, dos!', '¡Paso, paso, que voy!', '¡Una vuelta más!', '¡Quién me mandaría a mí!'], 'lupe': ['¡Mis tomates!', '¡Me falta el perejil!', '¡Qué calle más animada!'], 'kiko': ['¡Chuto yo!', '¡Al larguero!', '¡A que no me pillas!'],
}


def plan():
    """[(villager, kind, bubble text, words for the voice)] — each villager always gets the same share of the common lines."""
    out = []
    for n, (who, (_, sex, _, manner)) in enumerate(CAST.items()):
        for kind, (k, mood, lines) in POOL.items():
            if who in KID: lines, k = CHILD.get(kind, []), 3
            if who == 'refunfuno' and kind not in ('ay', 'hm', 'caer', 'agua', 'pintura', 'baile', 'oye'): continue
            step = max(1, len(lines) // max(1, k)); take = []
            for i in range(min(k, len(lines))):
                j = (n * 5 + i * step) % len(lines)
                while lines[j] in take: j = (j + 1) % len(lines)
                take.append(lines[j])
            out += [(who, kind, t, f'[{manner if who in KID else mood}] {t}') for t in take]
        if who in KID: out += [(who, 'juego', t, f'[{manner}] {t}') for t in CHILD['juego']]
        out += [(who, 'own', t, f'[{manner}] {t}') for t in OWN.get(who, [])]
    late = {'rosario', 'genaro', 'chema', 'abril', 'lola', 'hugo', 'fina', 'merche', 'borja', 'lupe', 'kiko'}; return [q for q in out if q[0] not in late or not re.search('Gaia|Eli', q[2])]


def speak(job, work):
    who, kind, text, words = job; voice = CAST[who][0]; f = os.path.join(work, hashlib.md5((voice + words).encode()).hexdigest()[:16] + '.mp3')
    if os.path.exists(f) and os.path.getsize(f) > 2000: return f
    body = json.dumps(dict(model=MODEL, input=words, voice=voice, response_format='mp3')).encode()
    for _ in range(4):
        try:
            r = urllib.request.Request('https://openrouter.ai/api/v1/audio/speech', data=body, headers={'Authorization': 'Bearer ' + open(os.environ['KEYFILE']).read().strip(), 'Content-Type': 'application/json'})
            with urllib.request.urlopen(r, timeout=90) as q: d = q.read()
            if len(d) > 2000: open(f, 'wb').write(d); return f
        except Exception as e: err = str(e)[:120]
    print('failed', who, text, err if 'err' in dir() else ''); return None


SR = 24000
def clip(f, pitch):
    """Trim the silence, shift the pitch, level the loudness."""
    import numpy as np
    k = pitch; af = f'aresample={SR},asetrate={int(SR * k)},aresample={SR}' + (f',atempo={k ** -.45:.3f}' if abs(k - 1) > .02 else '')
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-af', af, '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
    e = np.sqrt(np.convolve(x * x, np.ones(480) / 480, 'same')); on = np.where(e > max(.004, e.max() * .03))[0]
    if len(on) < 100: return None
    x = x[max(0, on[0] - 480):on[-1] + 1200]; n = min(600, len(x) // 4); x[-n:] *= np.linspace(1, 0, n); x[:120] *= np.linspace(0, 1, 120)
    loud = np.sqrt(np.mean(np.sort(x * x)[-len(x) // 2:])); x = np.tanh(x * (.2 / loud)); return x * min(1, .97 / np.abs(x).max())


def pack(name, clips, out, rate='40k'):
    """clips: [(kind, text, samples)] -> one mp3 and an index [kind, text, start, length]."""
    import numpy as np
    pad = np.zeros(int(SR * .12), np.float32); parts, idx, at = [pad], [], len(pad)
    for kind, text, x in clips: parts += [x, pad]; idx.append([kind, text.replace('Hola', 'Ola').replace('hola', 'ola').replace('caracola', 'caracola'), round(at / SR, 3), round(len(x) / SR, 3)]); at += len(x) + len(pad)
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', rate, '-map_metadata', '-1', os.path.join(out, name + '.mp3')], input=np.concatenate(parts).astype(np.float32).tobytes(), capture_output=True)
    if p.returncode: print(p.stderr.decode()[:300])
    return idx


if __name__ == '__main__':
    work = sys.argv[1]; os.makedirs(work, exist_ok=True); only = set(sys.argv[2:]); jobs = [j for j in plan() if not only or j[0] in only]
    print(len(jobs), 'lines,', sum(len(j[3]) for j in jobs), 'characters')
    if os.environ.get('DRY'): sys.exit()
    with ThreadPoolExecutor(14) as p: files = list(p.map(lambda j: speak(j, work), jobs))
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/audio/voz'); os.makedirs(out, exist_ok=True); ix = os.path.join(out, 'index.json'); index = json.load(open(ix)) if os.path.exists(ix) else {}
    for who in CAST:
        c = [(j[1], j[2], clip(f, CAST[who][2])) for j, f in zip(jobs, files) if j[0] == who and f]; c = [q for q in c if q[2] is not None]
        if c: index[who] = pack(who, c, out); print(who, len(c), round(os.path.getsize(os.path.join(out, who + '.mp3')) / 1024), 'KB')
    json.dump(index, open(ix, 'w'), ensure_ascii=False, separators=(',', ':'))
