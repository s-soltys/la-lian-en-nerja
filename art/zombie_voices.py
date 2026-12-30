"""
Kid-friendly Zombie World voices in Spanish (public/audio/voz/) and Polish (public/audio/voz-pl/).
Uses batched one-take recording per speaker per language via google/gemini-3.8-flash-tts on OpenRouter,
then splits at pauses and packs into the exact MP3 + index.json format used by voices.py / samples.ts.

Run:
  KEYFILE=<openrouter key file> python3 art/zombie_voices.py [work_dir] [--lang es|pl|both] [--speakers z_bert,...] [--dry]
  Optional env: GO=0 (bump to force re-take), MAX_TRIES=3
"""
import argparse
import hashlib
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import voices as V  # noqa: E402
from kids_voices import cut  # noqa: E402

MODEL = 'google/gemini-3.8-flash-tts'
ROOT = os.path.dirname(HERE)
OUT_DIRS = {
    'es': os.path.join(ROOT, 'public', 'audio', 'voz'),
    'pl': os.path.join(ROOT, 'public', 'audio', 'voz-pl'),
}
DEFAULT_WORK = os.path.join(HERE, 'tmp', 'zombie_voices')
FIRST = int(os.environ.get('GO', 0))
MAX_TRIES = int(os.environ.get('MAX_TRIES', 3))

# speaker_id: (gemini_voice, sex, pitch, persona description)
CAST = {
    'z_bert': ('Umbriel', 'm', 0.90, 'a goofy cheerful street zombie with a deep silly cartoon voice, smiling and playful, never scary'),
    'z_lola': ('Aoede', 'f', 1.05, 'a disco zombie, bubbly retro cheerful female cartoon voice, groovy and playful, never scary'),
    'z_chef': ('Orus', 'm', 0.98, 'a silly lime chef zombie, hearty Italian-cartoon-like joyful booming voice, hilarious and friendly, never scary'),
    'z_pirate': ('Algenib', 'm', 0.91, 'a beach pirate zombie, gruff warm goofy cartoon voice, friendly and silly, never scary'),
    'z_punk': ('Fenrir', 'm', 1.08, 'a skater zombie, playful raspy upbeat cartoon voice, energetic and silly, never scary'),
    'z_grandpa': ('Rasalgethi', 'm', 0.88, 'a sleepy pajama zombie grandpa, old funny slow cartoon voice, drowsy and sweet, never scary'),
    'prof_z': ('Puck', 'm', 1.03, 'an eccentric friendly bubble-science professor, excited smart bright cartoon voice'),
    'capitana': ('Callirrhoe', 'f', 1.03, 'a cheerful female beach captain and lifeguard, sunny energetic warm voice'),
    'papa_safe': ('Achird', 'm', 0.98, 'a warm loving dad in the family safehouse, reassuring gentle smiling voice'),
    'mama_safe': ('Sulafat', 'f', 1.00, 'a warm loving mum in the family safehouse, tender reassuring smiling voice'),
}

# 12 kid-friendly lines per speaker: 9 common kinds + 3 thematic 'own' lines.
LINES = {
    'es': {
        'z_bert': [
            ('ola', '¡Hoooola!'),
            ('ola', '¡Hola, amiguitos!'),
            ('ay', '¡Uy, qué cosquillas!'),
            ('hoho', '¡Ja, ja, qué risa!'),
            ('baile', '¡A mover los bracitos!'),
            ('agua', '¡Ay, qué fresquita!'),
            ('pintura', '¡Estoy verde y de colores!'),
            ('hm', '¿Mmm? ¿Y mi zapato?'),
            ('oye', '¡Eh, eh, sin empujar!'),
            ('own', '¡Om nom nom!'),
            ('own', '¡Gelatina!'),
            ('own', '¡Burbujas nooo!'),
        ],
        'z_lola': [
            ('ola', '¡Hola, bailarines!'),
            ('ola', '¡Hola, disco!'),
            ('ay', '¡Ay, mis rizos!'),
            ('hoho', '¡Ji, ji, qué marcha!'),
            ('baile', '¡Disco, disco, a bailar!'),
            ('agua', '¡Uy, que me peino!'),
            ('pintura', '¡Brillos de colores!'),
            ('hm', '¿Quién paró la música?'),
            ('oye', '¡Oye, sigue el ritmo!'),
            ('own', '¡A mover el esqueleto disco!'),
            ('own', '¡Burbujas nooo!'),
            ('own', '¡Om nom nom!'),
        ],
        'z_chef': [
            ('ola', '¡Hola, hola, bonjour!'),
            ('ola', '¡Mamma mía, hola!'),
            ('ay', '¡Ay, mi gorro!'),
            ('hoho', '¡Ja, ja, delicioso!'),
            ('baile', '¡Bailando en la cocina!'),
            ('agua', '¡Brrr, qué sopa tan fría!'),
            ('pintura', '¡Parezco una pizza verde!'),
            ('hm', 'Mmm, ¿qué huele tan bien?'),
            ('oye', '¡Oye, no toques la olla!'),
            ('own', '¡Ajo nooo!'),
            ('own', '¡Gelatina!'),
            ('own', '¡Una tarta de lima!'),
        ],
        'z_pirate': [
            ('ola', '¡Arrr, hola!'),
            ('ola', '¡Hola, grumetes!'),
            ('ay', '¡Ay, mi sombrero!'),
            ('hoho', '¡Ja, ja, al abordaje!'),
            ('baile', '¡A bailar en la arena!'),
            ('agua', '¡Al agua, piratas!'),
            ('pintura', '¡Un loro de colores!'),
            ('hm', '¿Dónde está el tesoro?'),
            ('oye', '¡Oye, cuidado con el barco!'),
            ('own', '¡Burbujas nooo!'),
            ('own', '¡Ajo nooo!'),
            ('own', '¡Mi tesoro de galletas!'),
        ],
        'z_punk': [
            ('ola', '¡Ey, hola!'),
            ('ola', '¡Hola, peña!'),
            ('ay', '¡Uala, qué salto!'),
            ('hoho', '¡Ja, ja, qué guay!'),
            ('baile', '¡A rockear con el patín!'),
            ('agua', '¡Uy, qué remojón!'),
            ('pintura', '¡Cómo mola mi cresta!'),
            ('hm', '¿Y mi monopatín?'),
            ('oye', '¡Oye, paso que voy!'),
            ('own', '¡Gelatina!'),
            ('own', '¡Om nom nom!'),
            ('own', '¡Mira qué truco en skate!'),
        ],
        'z_grandpa': [
            ('ola', '¡Hola, chiquillos!'),
            ('ola', '¡Mmm, buenas!'),
            ('ay', '¡Ay, mis zapatillas!'),
            ('hoho', '¡Je, je, qué sueños!'),
            ('baile', '¡Despacito, que bailo!'),
            ('agua', '¡Brrr, el pijama mojado!'),
            ('pintura', '¡Mi bata nueva!'),
            ('hm', '¿Ya es hora de la siesta?'),
            ('oye', '¡Oye, bajad la voz!'),
            ('own', '¡Ajo nooo!'),
            ('own', '¡Gelatina!'),
            ('own', 'Una siestecita y ya…'),
        ],
        'prof_z': [
            ('ola', '¡Hola, científicos!'),
            ('ola', '¡Eureka, hola!'),
            ('ay', '¡Uy, casi explota!'),
            ('hoho', '¡Ja, ja, qué experimento!'),
            ('baile', '¡Ritmo de laboratorio!'),
            ('agua', '¡Más agua jabonosa!'),
            ('pintura', '¡Qué mezcla tan brillante!'),
            ('hm', 'Mmm, fascinante…'),
            ('oye', '¡Oye, no agites el frasco!'),
            ('own', '¡Más burbujas en el caldero!'),
            ('own', '¡La ciencia de la espuma funciona!'),
            ('own', '¡Un chorrito de jabón mágico!'),
        ],
        'capitana': [
            ('ola', '¡Hola, marineros!'),
            ('ola', '¡Aló, valientes!'),
            ('ay', '¡Uy, qué ola!'),
            ('hoho', '¡Ja, ja, qué equipo!'),
            ('baile', '¡A bailar en la playa!'),
            ('agua', '¡Qué buena está el agua!'),
            ('pintura', '¡Qué fiesta de colores!'),
            ('hm', '¿Se ve el barco desde aquí?'),
            ('oye', '¡Oye, todos al cenador!'),
            ('own', '¡El cenador seguro os protege!'),
            ('own', '¡El cañón de espuma está listo!'),
            ('own', '¡Subid al bote cuando queráis!'),
        ],
        'papa_safe': [
            ('ola', '¡Hola, campeones!'),
            ('ola', '¡Venid, mis niños!'),
            ('ay', '¡Uy, vaya sorpresa!'),
            ('hoho', '¡Ja, ja, qué valientes!'),
            ('baile', '¡Un bailecito en casa!'),
            ('agua', '¡A secarse con la toalla!'),
            ('pintura', '¡Cuántas manchas graciosas!'),
            ('hm', '¿Quién llama a la verja?'),
            ('oye', '¡Oye, aquí se respira tranquilo!'),
            ('own', '¡Aquí con papá estáis a salvo!'),
            ('own', '¡Shhh, los zombis no entran!'),
            ('own', '¡Bienvenidos al jardín seguro!'),
        ],
        'mama_safe': [
            ('ola', '¡Hola, corazones!'),
            ('ola', '¡Mis amores, hola!'),
            ('ay', '¡Ay, qué alegría veros!'),
            ('hoho', '¡Ja, ja, os quiero mucho!'),
            ('baile', '¡A bailar todos juntos!'),
            ('agua', '¡Agua calentita y jabón!'),
            ('pintura', '¡Menudo pringue traéis!'),
            ('hm', '¿Tenéis hambre, cielos?'),
            ('oye', '¡Oye, un besito primero!'),
            ('own', '¡Aquí con mamá estáis a salvo!'),
            ('own', '¡A lavar ese pringue verde!'),
            ('own', '¡Venid a abrazar a Dafne!'),
        ],
    },
    'pl': {
        'z_bert': [
            ('ola', 'Cześć, hej!'),
            ('ola', 'Hej, przyjaciele!'),
            ('ay', 'Oj, ale łaskocze!'),
            ('hoho', 'Ha, ha, ale śmiesznie!'),
            ('baile', 'Machamy rączkami!'),
            ('agua', 'Brrr, ale chłodno!'),
            ('pintura', 'Jestem cały w kolorach!'),
            ('hm', 'Hmm, gdzie mój but?'),
            ('oye', 'Ej, ej, bez pchania!'),
            ('own', 'Mniam mniam!'),
            ('own', 'Galaretka!'),
            ('own', 'O nie, bąbelki!'),
        ],
        'z_lola': [
            ('ola', 'Cześć, tancerze!'),
            ('ola', 'Hej, disko!'),
            ('ay', 'Ojej, moje loki!'),
            ('hoho', 'Hi, hi, jaka zabawa!'),
            ('baile', 'Disko, disko, tańczymy!'),
            ('agua', 'Uj, moja fryzura!'),
            ('pintura', 'Ale kolorowy brokat!'),
            ('hm', 'Kto wyłączył muzykę?'),
            ('oye', 'Ej, łap rytm!'),
            ('own', 'Tańczymy z kulą disko!'),
            ('own', 'O nie, bąbelki!'),
            ('own', 'Mniam mniam!'),
        ],
        'z_chef': [
            ('ola', 'Cześć, bonjour!'),
            ('ola', 'Mamma mia, hej!'),
            ('ay', 'Ojej, moja czapka!'),
            ('hoho', 'Ha, ha, pyszności!'),
            ('baile', 'Taniec w kuchni!'),
            ('agua', 'Brrr, zimna zupka!'),
            ('pintura', 'Wyglądam jak pizza!'),
            ('hm', 'Hmm, co tak pachnie?'),
            ('oye', 'Ej, nie dotykaj garnka!'),
            ('own', 'Czosnek, ojej!'),
            ('own', 'Galaretka!'),
            ('own', 'Torcik limonkowy!'),
        ],
        'z_pirate': [
            ('ola', 'Ahoj, cześć!'),
            ('ola', 'Hej, załogo!'),
            ('ay', 'Ojej, mój kapelusz!'),
            ('hoho', 'Ha, ha, na pokład!'),
            ('baile', 'Tańczymy na piasku!'),
            ('agua', 'Do wody, piraci!'),
            ('pintura', 'Kolorowa papuga!'),
            ('hm', 'Gdzie jest mój skarb?'),
            ('oye', 'Ej, ostrożnie z łódką!'),
            ('own', 'O nie, bąbelki!'),
            ('own', 'Czosnek, ojej!'),
            ('own', 'Mój skarb z ciasteczek!'),
        ],
        'z_punk': [
            ('ola', 'Ej, cześć!'),
            ('ola', 'Siema, ekipa!'),
            ('ay', 'Łał, jaki skok!'),
            ('hoho', 'Ha, ha, ale czad!'),
            ('baile', 'Rock na desce!'),
            ('agua', 'Uj, jaki prysznic!'),
            ('pintura', 'Super zielony irokez!'),
            ('hm', 'Gdzie moja deskorolka?'),
            ('oye', 'Ej, z drogi, jadę!'),
            ('own', 'Galaretka!'),
            ('own', 'Mniam mniam!'),
            ('own', 'Patrz na mój trik na desce!'),
        ],
        'z_grandpa': [
            ('ola', 'Cześć, dzieciaki!'),
            ('ola', 'Hmm, dzień dobry!'),
            ('ay', 'Ojej, moje kapcie!'),
            ('hoho', 'He, he, jakie sny!'),
            ('baile', 'Powolutku tańczę!'),
            ('agua', 'Brrr, mokra piżama!'),
            ('pintura', 'Mój nowy szlafrok!'),
            ('hm', 'Już pora na drzemkę?'),
            ('oye', 'Ej, troszkę ciszej!'),
            ('own', 'Czosnek, ojej!'),
            ('own', 'Galaretka!'),
            ('own', 'Krótka drzemka i już…'),
        ],
        'prof_z': [
            ('ola', 'Cześć, naukowcy!'),
            ('ola', 'Eureka, hej!'),
            ('ay', 'Ojej, prawie wybuchło!'),
            ('hoho', 'Ha, ha, co za wynik!'),
            ('baile', 'Rytm laboratorium!'),
            ('agua', 'Więcej wody z mydłem!'),
            ('pintura', 'Jaka błyszcząca mikstura!'),
            ('hm', 'Hmm, fascynujące…'),
            ('oye', 'Ej, nie potrząsaj butelką!'),
            ('own', 'Więcej bąbelków do kotła!'),
            ('own', 'Nauka piany działa świetnie!'),
            ('own', 'Kropelka magicznego mydła!'),
        ],
        'capitana': [
            ('ola', 'Cześć, żeglarze!'),
            ('ola', 'Ahoj, zuchy!'),
            ('ay', 'Ojej, jaka fala!'),
            ('hoho', 'Ha, ha, super drużyna!'),
            ('baile', 'Tańczymy na plaży!'),
            ('agua', 'Ale ciepła woda!'),
            ('pintura', 'Festiwal kolorów!'),
            ('hm', 'Czy widać łódkę?'),
            ('oye', 'Ej, wszyscy do altanki!'),
            ('own', 'Bezpieczna altanka was chroni!'),
            ('own', 'Armatka z piany jest gotowa!'),
            ('own', 'Wskakujcie do łódki!'),
        ],
        'papa_safe': [
            ('ola', 'Cześć, mistrzowie!'),
            ('ola', 'Chodźcie, dzieciaki!'),
            ('ay', 'Oj, ale niespodzianka!'),
            ('hoho', 'Ha, ha, jacy dzielni!'),
            ('baile', 'Taniec w domku!'),
            ('agua', 'Wytrzyjcie się ręcznikiem!'),
            ('pintura', 'Ile zabawnych plam!'),
            ('hm', 'Kto puka do furtki?'),
            ('oye', 'Ej, tu jest spokojnie!'),
            ('own', 'Tutaj z tatą jesteście bezpieczni!'),
            ('own', 'Ćśś, zombi tu nie wejdą!'),
            ('own', 'Witajcie w bezpiecznym ogrodzie!'),
        ],
        'mama_safe': [
            ('ola', 'Cześć, skarby!'),
            ('ola', 'Kochani, hej!'),
            ('ay', 'Ojej, jak dobrze was widzieć!'),
            ('hoho', 'Ha, ha, kocham was!'),
            ('baile', 'Tańczymy wszyscy razem!'),
            ('agua', 'Ciepła woda i mydło!'),
            ('pintura', 'Ale zielona maź!'),
            ('hm', 'Jesteście głodni, słoneczka?'),
            ('oye', 'Ej, najpierw buziak!'),
            ('own', 'Tutaj z mamą jesteście bezpieczni!'),
            ('own', 'Zmywamy tę zieloną maź!'),
            ('own', 'Chodźcie przytulić Dafne!'),
        ],
    },
}

# Extra goofy chase lines for the 6 zombies (kept separate so the 12-line base takes stay cached).
CHASE_LINES = {
    'es': {
        'z_bert': [
            ('chase', '¡Gaia y Elian, os vamos a comeeer!'),
            ('chaseG', '¡Gaaiaaa, ven aquí, ñam ñam!'),
            ('chaseE', '¡Eliaaan, te voy a comer… a cosquillas!'),
        ],
        'z_lola': [
            ('chase', '¡Gaia, Elian! ¡Os vamos a comeeer bailando!'),
            ('chaseG', '¡Gaaiaaa, qué pintaza de galleta!'),
            ('chaseE', '¡Eliaaan, ven a bailar, ñam ñam!'),
        ],
        'z_chef': [
            ('chase', '¡Gaia y Elian, os voy a comer con kétchup!'),
            ('chaseG', '¡Gaaiaaa, hueles a helado, om nom nom!'),
            ('chaseE', '¡Eliaaan, a la cazuela de cosquillas!'),
        ],
        'z_pirate': [
            ('chase', '¡Arrr, Gaia y Elian, os vamos a comeeer!'),
            ('chaseG', '¡Gaaiaaa, al abordaje, ñam ñam!'),
            ('chaseE', '¡Eliaaan, no te escapes, grumete!'),
        ],
        'z_punk': [
            ('chase', '¡Gaiaaa, Eliaaan, os voy a pillar y a comeeer!'),
            ('chaseG', '¡Gaaiaaa, corre que te como!'),
            ('chaseE', '¡Eliaaan, ñam ñam, a por tus calcetines!'),
        ],
        'z_grandpa': [
            ('chase', '¡Gaia y Elian… despacito, que os como!'),
            ('chaseG', '¡Gaaiaaa… espera a este zombi dormilón!'),
            ('chaseE', '¡Eliaaan… om nom nom, qué sueño!'),
        ],
    },
    'pl': {
        'z_bert': [
            ('chase', 'Gaia i Elian, zjemy waaaas!'),
            ('chaseG', 'Gaaiaa, chodź tutaj, mniam mniam!'),
            ('chaseE', 'Eliaaan, zjem cię… przez łaskotki!'),
        ],
        'z_lola': [
            ('chase', 'Gaia, Elian! Zjemy waaaas tańcząc!'),
            ('chaseG', 'Gaaiaa, wyglądasz jak ciasteczko!'),
            ('chaseE', 'Eliaaan, chodź zatańczyć, mniam mniam!'),
        ],
        'z_chef': [
            ('chase', 'Gaia i Elian, zjem was z keczupem!'),
            ('chaseG', 'Gaaiaa, pachniesz jak lody, om nom nom!'),
            ('chaseE', 'Eliaaan, do garnka łaskotek!'),
        ],
        'z_pirate': [
            ('chase', 'Arrr, Gaia i Elian, zjemy waaaas!'),
            ('chaseG', 'Gaaiaa, na abordaż, mniam mniam!'),
            ('chaseE', 'Eliaaan, nie uciekaj, majtku!'),
        ],
        'z_punk': [
            ('chase', 'Gaaiaa, Eliaaan, złapię i zjem waaaas!'),
            ('chaseG', 'Gaaiaa, uciekaj bo cię zjem!'),
            ('chaseE', 'Eliaaan, mniam mniam, oddawaj skarpetki!'),
        ],
        'z_grandpa': [
            ('chase', 'Gaia i Elian… powolutku, bo was zjem!'),
            ('chaseG', 'Gaaiaa… poczekaj na śpiącego zombi!'),
            ('chaseE', 'Eliaaan… om nom nom, ale mi się chce spać!'),
        ],
    },
}

# Pronunciation overrides sent to TTS only (bubble text keeps original spelling).
SAID = {
    'pl': (('Gaaiaa', 'Gaajaa'), ('Gaia', 'Gaja')),
}

LANG_DESC = {
    'es': 'a native Spanish speaker from Spain',
    'pl': 'a native Polish speaker',
}


def api_key():
    return open(os.environ['KEYFILE']).read().strip()


def speak_text(lang, lines):
    text = '\n\n'.join(lines)
    for src, dst in SAID.get(lang, ()):
        text = text.replace(src, dst)
    return text


def take_path(lang, who, lines, work, go=0, tag=''):
    voice, _, _, manner = CAST[who]
    text = speak_text(lang, lines)
    digest = hashlib.md5((lang + voice + manner + text + str(go)).encode()).hexdigest()[:10]
    prefix = f'{lang}_{who}_{tag}_' if tag else f'{lang}_{who}_'
    return os.path.join(work, f'{prefix}{digest}.wav'), text


def take(lang, who, lines, work, go=0, tag=''):
    """Record one batched PCM take for (lang, speaker[, tag]). Cached in work dir."""
    voice, _, _, manner = CAST[who]
    f, text = take_path(lang, who, lines, work, go, tag)
    meta_f = f + '.json'
    if os.path.exists(f) and os.path.getsize(f) > 2000:
        meta = json.load(open(meta_f)) if os.path.exists(meta_f) else {}
        return f, meta, True

    extra_dir = ' Playfully shouting in a hilarious goofy cartoon zombie voice, silly and theatrical, never scary.' if tag == 'chase' else ''
    prompt = (
        f'Read as {manner}, {LANG_DESC[lang]}, clean dry studio recording for a kids game, no music, no sound effects.{extra_dir} '
        f'Say each line separately, only once, with one and a half seconds of complete silence after every line:\n\n{text}'
    )
    body = json.dumps({
        'model': MODEL,
        'voice': voice,
        'response_format': 'pcm',
        'input': prompt,
    }).encode()
    req = urllib.request.Request(
        'https://openrouter.ai/api/v1/audio/speech',
        data=body,
        headers={
            'Authorization': 'Bearer ' + api_key(),
            'Content-Type': 'application/json',
        },
    )
    with urllib.request.urlopen(req, timeout=240) as resp:
        data = resp.read()
        headers = {k.lower(): v for k, v in resp.headers.items()}

    if len(data) < 2000:
        raise RuntimeError(f'short response ({len(data)} bytes)')

    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(V.SR), '-ac', '1', '-i', '-', f],
        input=data,
        check=True,
    )
    meta = {
        'bytes': len(data),
        'duration_s': round(len(data) / (V.SR * 2), 2),
        'content_type': headers.get('content-type', ''),
        'cost_headers': {k: v for k, v in headers.items() if 'cost' in k or 'price' in k or 'generation' in k or 'usage' in k or 'credit' in k},
        'chars_prompt': len(prompt),
        'chars_spoken': len(text),
    }
    with open(meta_f, 'w') as mf:
        json.dump(meta, mf)
    return f, meta, False


def pieces(f, lines):
    """Split a long take at pauses into len(lines) WAV files, or return (count, debug_info)."""
    n = len(lines)
    x, c = cut(f, 0.15)
    if not c:
        return 0, 'no speech detected'
    k = next(
        (i for i in range(1, len(c)) if c[i - 1][1] > 5 * V.SR and c[i][0] - c[i - 1][1] > 0.45 * V.SR and c[i][1] < 14 * V.SR),
        0,
    )
    best = None
    best_info = ''
    for least in (1.1, 0.95, 0.8, 0.7, 1.3, 0.6, 0.5, 0.42):
        g = [list(c[0])]
        for a, b in c[1:]:
            if a - g[-1][1] > least * V.SR:
                g.append([a, b])
            else:
                g[-1][1] = b
        stripped = False
        while len(g) > n and g[0][1] - g[0][0] > 5.0 * V.SR:
            g = g[1:]
            stripped = True
        if not stripped and g[0][1] - g[0][0] > 10.0 * V.SR and k and len(g) == n and g[0][0] < c[k][0] < g[0][1]:
            g[0][0] = c[k][0]
        lens = [round((b - a) / V.SR, 2) for a, b in g]
        if len(g) == n and all(0.12 < (b - a) / V.SR < 2.8 + len(t) * 0.16 for t, (a, b) in zip(lines, g)):
            best = g
            best_info = f'gap={least}s total={round(len(x) / V.SR, 2)}s'
            break
        if least == 0.8 or not best_info:
            best_info = f'gap={least}s got={len(g)}/{n} lens={lens}'
    if best is None:
        return len(g), best_info

    out = []
    for i, (a, b) in enumerate(best):
        q = f[:-4] + f'_{i}.wav'
        with wave.open(q, 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(V.SR)
            w.writeframes((np.clip(x[max(0, a - 900):b + 1800], -1.0, 1.0) * 32767).astype('<i2').tobytes())
        out.append(q)
    return out, best_info


def record_one(lang, who, items, work, tag=''):
    texts = [t for _, t in items]
    label = f'{lang}/{who}' + (f'[{tag}]' if tag else '')
    total_meta = {'api_calls': 0, 'bytes': 0, 'duration_s': 0.0, 'chars_prompt': 0, 'cost_headers': []}

    # Reuse any already-cached clean take first (avoids re-calling OpenRouter on base takes that succeeded on go=1/2).
    for go in range(0, 5):
        cand, _ = take_path(lang, who, texts, work, go, tag)
        if not (os.path.exists(cand) and os.path.getsize(cand) > 2000):
            continue
        files, info = pieces(cand, texts)
        if isinstance(files, list):
            meta = json.load(open(cand + '.json')) if os.path.exists(cand + '.json') else {}
            print(f'  [{label}] go={go} cached=True bytes={meta.get("bytes")} dur={meta.get("duration_s")}s split={info}', flush=True)
            clips = []
            for (kind, text), pf in zip(items, files):
                y = V.clip(pf, CAST[who][2])
                if y is not None:
                    clips.append((kind, text, y))
            return clips, total_meta

    for go in range(FIRST, FIRST + MAX_TRIES):
        try:
            wav, meta, cached = take(lang, who, texts, work, go, tag)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')[:200]
            print(f'HTTP {e.code} for {label}: {msg}', flush=True)
            if e.code in (400, 401, 402, 403, 404, 429):
                raise
            time.sleep(3)
            continue
        except Exception as e:
            print(f'ERR {label} go={go}: {str(e)[:160]}', flush=True)
            time.sleep(3)
            continue

        if not cached:
            total_meta['api_calls'] += 1
        total_meta['bytes'] += meta.get('bytes', 0)
        total_meta['duration_s'] = round(total_meta['duration_s'] + meta.get('duration_s', 0), 2)
        total_meta['chars_prompt'] += meta.get('chars_prompt', 0)
        if meta.get('cost_headers'):
            total_meta['cost_headers'].append(meta['cost_headers'])

        files, info = pieces(wav, texts)
        print(f'  [{label}] go={go} cached={cached} bytes={meta.get("bytes")} dur={meta.get("duration_s")}s split={info}', flush=True)
        if isinstance(files, list):
            clips = []
            for (kind, text), pf in zip(items, files):
                y = V.clip(pf, CAST[who][2])
                if y is not None:
                    clips.append((kind, text, y))
            return clips, total_meta
        print(f'  [{label}] split mismatch ({files} != {len(items)}), retrying...', flush=True)
    return None, total_meta


def save_index_atomic(ix_path, index):
    tmp = ix_path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(index, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, ix_path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('work', nargs='?', default=DEFAULT_WORK)
    ap.add_argument('--lang', choices=('es', 'pl', 'both'), default='both')
    ap.add_argument('--speakers', default='')
    ap.add_argument('--dry', action='store_true')
    args = ap.parse_args()

    os.makedirs(args.work, exist_ok=True)
    langs = ('es', 'pl') if args.lang == 'both' else (args.lang,)
    only = [s.strip() for s in args.speakers.split(',') if s.strip()] if args.speakers else list(CAST.keys())
    bad = [s for s in only if s not in CAST]
    if bad:
        sys.exit(f'Unknown speakers: {bad}')

    total_lines = 0
    total_chars = 0
    for lang in langs:
        for who in only:
            items = LINES[lang][who] + CHASE_LINES[lang].get(who, [])
            total_lines += len(items)
            total_chars += sum(len(t) for _, t in items)
    print(f'Plan: langs={langs}, speakers={len(only)}, lines={total_lines}, spoken_chars={total_chars}, model={MODEL}', flush=True)
    if args.dry:
        for lang in langs:
            for who in only:
                c = CHASE_LINES[lang].get(who, [])
                print(f'  {lang}/{who} ({CAST[who][0]}): {len(LINES[lang][who])} base + {len(c)} chase lines')
        return

    if not os.environ.get('KEYFILE') or not os.path.exists(os.environ['KEYFILE']):
        sys.exit('KEYFILE env var must point to an existing OpenRouter API key file.')

    grand_bytes = 0
    grand_dur = 0.0
    grand_calls = 0
    grand_prompt_chars = 0
    failures = []

    for lang in langs:
        out = OUT_DIRS[lang]
        os.makedirs(out, exist_ok=True)
        ix_path = os.path.join(out, 'index.json')
        index = json.load(open(ix_path, encoding='utf-8')) if os.path.exists(ix_path) else {}
        orig_count = len(index)

        for who in only:
            base_items = LINES[lang][who]
            chase_items = CHASE_LINES[lang].get(who, [])
            base_clips, meta = record_one(lang, who, base_items, args.work, tag='')
            all_clips = list(base_clips) if base_clips else []
            expected = len(base_items) + len(chase_items)
            metas = [meta]
            if chase_items:
                c_clips, c_meta = record_one(lang, who, chase_items, args.work, tag='chase')
                metas.append(c_meta)
                if c_clips:
                    all_clips.extend(c_clips)
                else:
                    failures.append(f'{lang}/{who}[chase]')
            if not base_clips or len(base_clips) != len(base_items):
                failures.append(f'{lang}/{who}[base]')

            for m in metas:
                grand_bytes += m['bytes']
                grand_dur = round(grand_dur + m['duration_s'], 2)
                grand_calls += m['api_calls']
                grand_prompt_chars += m['chars_prompt']
                if m['cost_headers']:
                    print(f'  [{lang}/{who}] headers={m["cost_headers"]}', flush=True)
            if len(all_clips) != expected:
                print(f'SKIP PACK {lang}/{who}: got {len(all_clips)}/{expected} clips', flush=True)
                continue
            index[who] = V.pack(who, all_clips, out)
            save_index_atomic(ix_path, index)
            mp3_kb = round(os.path.getsize(os.path.join(out, who + '.mp3')) / 1024, 1)
            print(f'PACKED {lang}/{who}: {len(all_clips)} clips, {mp3_kb} KB (index {orig_count} -> {len(index)})', flush=True)

    # Approximate Gemini TTS estimate (~$0.50/1M input chars, ~$10/1M output audio tokens at 32 tok/s ~ $0.00032/s).
    est_usd = grand_dur * (32 * 10 / 1e6) + grand_prompt_chars * (0.5 / 1e6)
    print(
        f'SUMMARY: api_calls={grand_calls}, raw_bytes={grand_bytes}, raw_dur={grand_dur}s, '
        f'prompt_chars={grand_prompt_chars}, est_usd~${est_usd:.4f}, failures={failures}',
        flush=True,
    )
    if failures:
        sys.exit(1)


if __name__ == '__main__':
    main()
