"""
What people say in the Polish winter level. Works like voices.py, whose recording and packing it uses.
Run: KEYFILE=<file with an OpenRouter key> python3 art/voices_pl.py <work dir> [ids]
"""
import hashlib, json, os, subprocess, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import voices as V

MODEL = 'google/gemini-3.8-flash-tts'      # a native accent even in one-word lines, which the Spanish level's model does not have in Polish
# id: (voice, sex, pitch, who is speaking)
CAST = V.CAST = dict(
    dziadek=('Charon', 'm', .97, 'a warm old grandfather'), babcia=('Gacrux', 'f', 1.0, 'a tender elderly grandmother'), szymon=('Puck', 'm', .97, 'a relaxed witty uncle in his thirties'), hektor=('Achird', 'm', 1.0, 'a smiling young dad'), marta=('Sulafat', 'f', 1.0, 'a warm young mum'),
    tomek=('Orus', 'm', .97, 'a jovial tall man in his fifties'), sylwia=('Aoede', 'f', 1.0, 'a lively woman in her fifties'), natalia=('Laomedeia', 'f', 1.03, 'a bright girl in her twenties'), halina=('Pulcherrima', 'f', .96, 'a loud, kind market seller'), zbyszek=('Algenib', 'm', 1.0, 'a gruff but friendly neighbour'),
    listonosz=('Sadachbia', 'm', 1.03, 'a postman in a hurry'), grazyna=('Kore', 'f', .97, 'a proud shopkeeper'), trener=('Fenrir', 'm', .97, 'a loud sports coach'), kasia=('Autonoe', 'f', 1.05, 'a sunny popcorn seller'), lesniczy=('Iapetus', 'm', .95, 'a calm quiet forester'), santa=('Algieba', 'm', .86, 'a deep, jolly Santa Claus'),
    bartek=('Umbriel', 'm', 1.0, 'a loud football fan'), ola=('Callirrhoe', 'f', 1.03, 'a cheerful football fan, a young woman'), pawel=('Zubenelgenubi', 'm', 1.05, 'a sporty runner, out of breath'), roman=('Rasalgethi', 'm', .92, 'an old grumbling groundskeeper with a good heart'), iga=('Erinome', 'f', 1.02, 'a cool volleyball player'),
    krystyna=('Vindemiatrix', 'f', .97, 'a nosy dramatic lady'), kamil=('Enceladus', 'm', 1.05, 'a courier in a hurry'), adam=('Schedar', 'm', .97, 'a patient man at a bus stop'), jadwiga=('Achernar', 'f', .95, 'a sweet very old lady'), henryk=('Sadaltager', 'm', .9, 'a merry old man'),
    magda=('Despina', 'f', 1.03, 'a graceful skater, happily in love'), michal=('Alnilam', 'm', 1.02, 'a calm young man in love'), leszek=('Algenib', 'm', .93, 'a jolly Christmas tree seller'), ewa=('Kore', 'f', 1.05, 'a caring, energetic mum'),
    igor=('Leda', 'm', 1.12, 'a brave little boy, a goalkeeper'), tymek=('Zephyr', 'm', 1.14, 'a little boy scout'), lena=('Laomedeia', 'f', 1.22, 'a little girl scout'), hania=('Zephyr', 'f', 1.3, 'a tiny delighted girl'),
    kuba=('Leda', 'm', 1.16, 'an excited little boy'), stas=('Zephyr', 'm', 1.2, 'a thrilled little boy'), zuzia=('Leda', 'f', 1.27, 'an excited little girl'))
KID = {'kuba', 'stas', 'zuzia', 'igor', 'tymek', 'lena', 'hania'}
# Words for the voice where they differ from the bubble.
SAID = {'Gaia': 'Gaja', 'Frózia': 'Fruzia'}

POOL = {
    'ola': (2, 'cheerful', ['Cześć!', 'Hej, hej!', 'Dzień dobry!', 'Cześć, dzieciaki!', 'No witajcie!', 'O, kogo ja widzę!', 'Hej, łobuziaki!', 'Cześć, kochani!']),
    'olaG': (1, 'affectionate', ['Cześć, Gaia!', 'Gaia! Jak miło!', 'Hej, Gaia!', 'O, nasza Gaia!']),
    'olaE': (1, 'affectionate', ['Cześć, Eli!', 'Eli! Jak miło!', 'Hej, Eli!', 'O, nasz Eli!']),
    'oye': (2, 'surprised, amused', ['Ej, to moje!', 'No wiecie co!', 'Hej, hej, hej!', 'Oddawaj, łobuzie!', 'A co to ma być?', 'Ej, tak nie wolno!']),
    'ay': (2, 'startled', ['Ojej!', 'O rany!', 'Aj!', 'O matko!', 'Ale strach!', 'Ojojoj!']),
    'hm': (1, 'puzzled', ['Hę?', 'Hmm, dziwne.', 'A to co?', 'Gdzie to jest?', 'Co to było?']),
    'hoho': (2, 'laughing', ['Ha, ha, ha!', 'Ha, ha! Jeszcze raz!', 'Hi, hi, a to dobre!', 'Ha, ha! No nie mogę!', 'He, he, he!']),
    'chat': (2, 'gossiping', ['Widać, co wyprawiają?', 'Nie uwierzysz, co się stało!', 'Ale z nich gagatki!', 'I nagle, wyobraź sobie, bum!', 'A to dopiero historia!', 'Zima jak za dawnych lat!']),
    'wow': (2, 'amazed', ['Ale super!', 'O rety, jaki skok!', 'Brawo, brawo!', 'Trzymaj się mocno!', 'Ostrożnie, kochanie!', 'Ale pędzisz!']),
    'gracias': (1, 'touched', ['Och, dziękuję!', 'Jak miło, dziękuję!', 'Tego mi było trzeba!', 'Dzięki, skarbie!']),
    'caer': (1, 'screaming', ['Aaaa! Lecę!', 'Ojojoj, ślisko!', 'Łaaaa! Ratunku!']),
    'agua': (1, 'shivering', ['Brrr! Ale zimno!', 'Uj, jaka zimna!', 'Brrr! Cały śnieg za kołnierzem!']),
    'bien': (1, 'tender', ['Wszystko dobrze?', 'Nic się nie stało?', 'Hop, wstajemy!']),
    'adios': (1, 'warm', ['Pa, pa!', 'Do zobaczenia!', 'Bawcie się dobrze!']),
    'barrer': (1, 'sighing', ['No to sprzątamy.', 'Ojej, ale bałagan.', 'Ja to pozamiatam.']),
    'toma': (1, 'generous', ['Proszę, to dla ciebie!', 'Masz, kochanie!', 'Mały prezencik!']),
    'ojo': (1, 'playful, suspicious', ['Widzę was!', 'Oj, znam ja te miny.', 'Co wy tam knujecie?']),
    'verás': (1, 'playful revenge', ['No to teraz ja!', 'Zaraz się odegram!', 'Uwaga, leci!']),
    'pintura': (1, 'shocked', ['Moje nowe ubranie!', 'Jestem w kolorach!', 'Ojej, wszystko się klei!']),
    'baile': (1, 'happy', ['O, moja piosenka!', 'Tańczymy!', 'Ale rytm!']),
    'juego': (1, 'playful', ['Bitwa na śnieżki!', 'Prosto w czapkę!', 'Ha! Dobry rzut!']),
}
CHILD = {
    'ola': ['Cześć!', 'Hej, hej!'], 'oye': ['Ej, to moje!', 'No ej!'], 'ay': ['Aj!', 'O rany!'], 'hoho': ['Ha, ha, ha!', 'Jeszcze raz, jeszcze raz!'], 'chat': ['Wiesz, co się stało?'], 'wow': ['Ale czad!', 'Ja też chcę!'], 'gracias': ['Dzięki!'], 'adios': ['Pa, pa!'],
    'juego': ['Idę z wami!', 'Pobawimy się?'], 'verás': ['Teraz ja!'], 'toma': ['Masz, to dla ciebie!'], 'bien': ['Nic ci nie jest?'], 'ojo': ['Widzę cię!'], 'hm': ['Hę?'], 'caer': ['Aaaa! Ślisko!'], 'agua': ['Brrr! Ale zimno!']}
# Their very own lines; the ones in sasiedzi.ts are found by these words.
OWN = {
    'dziadek': ['Gołąbki moje!', 'Lećcie, gołąbki!', 'Cip, cip, cip!', 'Gdzie moje okulary?', 'Kto usiadł na moim krześle?', 'Frózia, zostaw gołębie!'], 'babcia': ['Pierogi!', 'Obiad na stole!', 'Czapki na głowy!', 'Kto chce pączka?', 'Jedzcie, jedzcie, bo wystygnie!', 'Frózia! Kici, kici!'],
    'szymon': ['Bitwa na śnieżki!', 'Kto gra ze mną w kosza?', 'Moja gitara!', 'Mam świetny pomysł!'], 'hektor': ['Budujemy wieżę!', 'Uwaga, dinozaur idzie!', 'Ciuchcia odjeżdża!', 'Kto poukłada klocki?'], 'marta': ['Patrz, Dafne!', 'Ćśś, mała śpi.', 'Zobacz, jak się śmieje!', 'Jak ślicznie!'],
    'tomek': ['Ale mróz!', 'Ale tu pięknie!', 'Jeszcze jeden pieróg!', 'Pomogę odśnieżać!'], 'sylwia': ['Uśmiech, robię zdjęcie!', 'Jaka piękna choinka!', 'Natalia, chodź do nas!', 'Pyszne te pierogi!'], 'natalia': ['Pobawimy się?', 'Lepimy bałwana!', 'Selfie w śniegu!', 'Kto pierwszy na podwórku?'],
    'halina': ['Pączki, gorące pączki!', 'Bombki, świeczki!', 'Herbatka na rozgrzewkę!'], 'zbyszek': ['Znowu napadało!', 'Kto to zrobił?', 'Moja łopata!', 'Zaraz to odśnieżę.'], 'listonosz': ['Poczta!', 'List polecony!', 'Uwaga, ślisko!'], 'grazyna': ['Zapraszam, zapraszam!', 'Świeże jabłka!', 'Dzisiaj jagodzianki!'],
    'trener': ['Raz, dwa, trzy!', 'Biegiem, biegiem!', 'Piękna akcja!', 'Jeszcze jedno okrążenie!'], 'kasia': ['Popcorn! Wata cukrowa!', 'Gorący popcorn!', 'Kto kibicuje?'], 'lesniczy': ['Cisza, las śpi.', 'Zobacz, ślady sarny!', 'Marchewka dla renifera.'],
    'bartek': ['Polska, biało-czerwoni!', 'Gramy do końca!', 'Kto nie skacze, ten marznie!'], 'ola': ['Dawaj, dawaj!', 'Ale emocje!', 'Strzelaj!'], 'pawel': ['Jeszcze jedno kółko!', 'Uwaga, biegnę!', 'Kto się ściga?'], 'igor': ['Broniiię!', 'Nikt mi nie strzeli!', 'Moje rękawice!'], 'roman': ['Dopiero co odśnieżyłem!', 'Z bieżni proszę zejść!', 'Moja łopata!'], 'iga': ['Kto zagra w siatkę?', 'Dobry serwis!', 'Wysoko, wysoko!'],
    'krystyna': ['Słyszeliście nowinę?', 'Ja wszystko widziałam!', 'Co za młodzież!'], 'kamil': ['Paczka!', 'Proszę tu podpisać!', 'Ale ślisko!'], 'adam': ['Gdzie ten autobus?', 'Zaraz przyjedzie.', 'Moja gazeta!'], 'jadwiga': ['Zrobię wam szaliki!', 'Oj, Henryku, Henryku!', 'Ciepło ubrani?'], 'henryk': ['Za moich czasów to był śnieg!', 'Jadwigo, patrz na nich!', 'Też tak kiedyś skakałem!'],
    'magda': ['Piruet!', 'Trzymaj mnie, Michał!', 'Ale lód!'], 'michal': ['Trzymam cię!', 'Jeszcze kółeczko?', 'Tylko się nie przewróć!'], 'leszek': ['Choinki, choinki!', 'Świerk prosto z lasu!', 'Ostatnie sztuki!'], 'hania': ['Mój domek!', 'Lubię śnieg!', 'Chcę pączka!'], 'tymek': ['Pieczemy kiełbaski!', 'Ja znam drogę!', 'Ale przygoda!'], 'lena': ['Czuwaj!', 'Śpiewamy razem!', 'Zbieramy patyki!'], 'ewa': ['Uwaga, zjeżdżają!', 'Trzymajcie się mocno!', 'Jeszcze raz na górkę?'],
    'santa': ['Ho, ho, ho!', 'Wesołych Świąt!', 'Wszyscy byli grzeczni?', 'Prawdziwy śnieg, nareszcie!'], 'kuba': ['Gooool!', 'Podaj, podaj!', 'Strzelam!'], 'stas': ['Krążek jest mój!', 'Gooool!', 'Patrz, jak jadę!'], 'zuzia': ['Na sanki!', 'Z górki na pazurki!', 'Patrz, piruet!'],
}


FIRST = int(os.environ.get('GO', 0))  # raise it to record somebody again instead of using the kept takes


def plan():
    """[(villager, kind, bubble text, words for the voice)]"""
    out = []
    for n, (who, (_, sex, _, manner)) in enumerate(CAST.items()):
        for kind, (k, mood, lines) in POOL.items():
            if who in KID: lines, k = CHILD.get(kind, []), 3
            step = max(1, len(lines) // max(1, k)); take = []
            for i in range(min(k, len(lines))):
                j = (n * 3 + i * step) % len(lines)
                while lines[j] in take: j = (j + 1) % len(lines)
                take.append(lines[j])
            out += [(who, kind, t, t) for t in take]
        out += [(who, 'own', t, t) for t in OWN[who]]
    for a, b in SAID.items(): out = [(w, k, t, s.replace(a, b)) for w, k, t, s in out]
    return out


def take(who, lines, work, go=0):
    """One long take per person: cheaper than single lines, and the voice stays the same."""
    voice, _, _, manner = CAST[who]; text = '\n\n'.join(lines)
    for a, b in SAID.items(): text = text.replace(a, b)
    f = os.path.join(work, who + '_' + hashlib.md5((voice + manner + text + str(go)).encode()).hexdigest()[:10] + '.wav')
    if not os.path.exists(f):
        body = json.dumps(dict(model=MODEL, voice=voice, response_format='pcm', input=f'Read as {manner}, a native Polish speaker, playful cartoon voice. Say each line separately, with one and a half seconds of silence after every line:\n\n{text}')).encode()
        r = urllib.request.Request('https://openrouter.ai/api/v1/audio/speech', data=body, headers={'Authorization': 'Bearer ' + open(os.environ['KEYFILE']).read().strip(), 'Content-Type': 'application/json'})
        with urllib.request.urlopen(r, timeout=300) as q: d = q.read()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', f], input=d, check=True)
    return f


def pieces(f, lines, work):
    """Cut at the long pauses. Sometimes the instruction is read out too, as one extra piece at the start."""
    from kids_voices import cut
    n = len(lines); x, c = cut(f, .15); k = next((i for i in range(1, len(c)) if c[i - 1][1] > 5 * V.SR and c[i][0] - c[i - 1][1] > .45 * V.SR and c[i][1] < 14 * V.SR), 0)
    for least in (1.1, .95, .8, .7, 1.3, .6):
        g = [list(c[0])]
        for a, b in c[1:]:
            if a - g[-1][1] > least * V.SR: g.append([a, b])
            else: g[-1][1] = b
        if g[0][1] - g[0][0] > 4 * V.SR:  # the instruction
            if len(g) == n + 1: g = g[1:]
            elif k and len(g) == n: g[0][0] = c[k][0]
        if len(g) == n and all(.12 < (b - a) / V.SR < 1.9 + len(t) * .13 for t, (a, b) in zip(lines, g)): break
    else: return len(g)
    import wave
    out = []
    for i, (a, b) in enumerate(g):
        q = f[:-4] + f'_{i}.wav'; w = wave.open(q, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(V.SR); w.writeframes((x[max(0, a - 900):b + 1800] * 32767).astype('<i2').tobytes()); w.close(); out.append(q)
    return out


def person(who, mine, work):
    """Everything one person says, recorded a dozen lines at a time; a take that does not come out in the right number of pieces is done again."""
    out = []; n = max(1, round(len(mine) / 13)); size = -(-len(mine) // n)
    for k in range(0, len(mine), size):
        part = mine[k:k + size]
        for go in range(FIRST, FIRST + 7):
            try: t = [j[2] for j in part]; files = pieces(take(who, t, work, go), t, work)
            except Exception as e: files = str(e)[:80]; time.sleep(4)
            if isinstance(files, list): break
        else: print(who, 'part', k, 'gave', files, 'for', len(part), flush=True); continue
        out += [(j[1], j[2], V.clip(f, CAST[who][2])) for j, f in zip(part, files)]
    return who, [q for q in out if q[2] is not None]


if __name__ == '__main__':
    work = sys.argv[1]; os.makedirs(work, exist_ok=True); only = set(sys.argv[2:]); jobs = [j for j in plan() if not only or j[0] in only]
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/audio/voz-pl'); os.makedirs(out, exist_ok=True); ix = os.path.join(out, 'index.json'); index = json.load(open(ix)) if os.path.exists(ix) else {}
    with ThreadPoolExecutor(2) as p: done = list(p.map(lambda w: person(w, [j for j in jobs if j[0] == w], work), [w for w in CAST if not only or w in only]))
    for who, c in done:
        if c: index[who] = V.pack(who, c, out); print(who, len(c), end='; ')
    json.dump(index, open(ix, 'w'), ensure_ascii=False, separators=(',', ':'))
