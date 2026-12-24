"""
The two players' shouts in Polish; see kids_voices.py for how the long takes are cut.
Run: KEYFILE=<file with an OpenRouter key> python3 art/kids_voices_pl.py <work dir>
"""
import json, os, sys
import kids_voices as K

K.A = [('ola', 'Cześć!'), ('ola', 'Hej, hej!'), ('mira', 'Patrz, {o}!'), ('mira', 'Zobacz, co robię!'), ('yuju', 'Juhuuu!'), ('yuju', 'Szybciej, szybciej!'), ('yuju', 'Lecęęę!'), ('sube', 'Wsiadaj, {o}!'), ('sube', 'Teraz ja, teraz ja!'),
       ('corre', 'Uciekaj, {o}, uciekaj!'), ('corre', 'Nie złapiesz mnie!'), ('uy', 'Oj!'), ('uy', 'To nie ja!'), ('risa', 'Ha, ha, ha!'), ('risa', 'Hi, hi, ale śmieszne!'), ('mega', 'Heeeeej!')]
K.B = [('aaa', 'Aaaaa! Spadam!'), ('toma', 'Łap, {o}!'), ('toma', 'Proszę!'), ('gol', 'Gooool!'), ('gol', 'Podaj, {o}!'), ('agua', 'Brrr, ale zimno!'), ('perro', 'Chodź, piesku!'), ('gato', 'Kici, kici!'),
       ('burro', 'Wio, reniferku!'), ('bebe', 'Cześć, dzidzia!'), ('rico', 'Mniam, pyszne!'), ('regalo', 'O, prezent!'), ('bu', 'Bu!'), ('gracias', 'Dziękuję!'), ('bien', 'Udało się!'), ('bien', 'Hura!')]
K.KIDS = dict(gaia=('seven-year-old girl', 'Eli'), elian=('five-year-old boy', 'Gaja'))
K.TEXT = ("Voice recording for a cartoon, clean dry studio, no music, no background sound, no sound effects. The speaker is a real, lively {} from Poland, a native Polish speaker, natural childish voice, playful, laughing, shouting happily. "
          "The child says these {} separate short exclamations in Polish, one by one, each only once, always with one second of complete silence between them: {}")

if __name__ == '__main__':
    work = sys.argv[1]; os.makedirs(work, exist_ok=True); K.main(work, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/audio/voz-pl'), {'Gaja': 'Gaia'})
