"""Generate 5 bespoke kid-friendly Zombie World music tracks via google/lyria-4 on OpenRouter.

Run:
  KEYFILE=/path/to/openrouter_key python3 art/zombie_music.py [--only z_chase1,z_wander] [--reencode]

Caches raw API JSON and raw decoded audio under art/tmp/zombie_music/ so re-encoding never re-bills.
Never prints, logs, or commits KEYFILE contents.
"""
import argparse
import base64
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT_DIR = os.path.join(ROOT, 'public', 'audio', 'musica')
WORK_DIR = os.path.join(HERE, 'tmp', 'zombie_music')
MODEL = 'google/lyria-4'

TRACKS = {
    'z_chase1': (
        'Fast, hilarious cartoon zombie chase theme at 162 BPM (Scooby-Doo hallway chase meets '
        'goofy ska-surf brass: punchy upright bass, galloping cartoon drums, bouncy horn stabs, '
        'mischievous xylophone and playful spooky theremin melody, surf guitar riffs, pure comedy '
        'adrenaline). Strictly instrumental background music for a kids video game, zero vocals, '
        'no singing, no lyrics, no spoken words, playful and silly, never scary.'
    ),
    'z_chase2': (
        'Wild, upbeat cartoon big-band and arcade-funk zombie wave sprint at 168 BPM (frantic '
        'marimba and xylophone runs, driving slap bass, punchy brass hits, silly cartoon synth '
        'accents, energetic drums and cowbell, joyful rush). Strictly instrumental background music '
        'for a kids video game, zero vocals, no singing, no lyrics, no spoken words, playful and '
        'silly, never scary.'
    ),
    'z_wander': (
        'Sunny-spooky daytime cartoon village exploration groove at 112 BPM (Plants-vs-Zombies '
        'daytime picnic vibe: bouncy pizzicato strings, goofy tuba and marimba bassline, cheerful '
        'accordion and ukulele accents, warm quirky organ chords, cozy and mischievous). Strictly '
        'instrumental background music for a kids video game, zero vocals, no singing, no lyrics, '
        'no spoken words, bright and playful for 7-year-old kids.'
    ),
    'z_cove': (
        'Jaunty cartoon pirate cove and forest adventure at 118 BPM (bouncy acoustic guitar, '
        'bright steel drum and marimba melody, cheeky brass accents, light bongo percussion, '
        'sunny tropical-meets-Halloween fun). Strictly instrumental background music for a kids '
        'video game, zero vocals, no singing, no lyrics, no spoken words, cheerful and cozy.'
    ),
    'z_disco': (
        'Joyful 80s-cartoon kid-friendly funk-disco zombie dance party at 126 BPM (groovy slap '
        'bass, bright horn section, shimmery synth chords, playful handclaps, upbeat dance drums). '
        'Strictly instrumental background music for a kids video game, zero vocals, no singing, '
        'no lyrics, no spoken words, fun and energetic.'
    ),
}


def read_key() -> str:
    path = os.environ.get('KEYFILE', '')
    if not path or not os.path.isfile(path):
        raise SystemExit('ERROR: KEYFILE env var must point to an existing OpenRouter API key file.')
    with open(path, 'r', encoding='utf-8') as f:
        key = f.read().strip()
    if not key:
        raise SystemExit('ERROR: KEYFILE is empty.')
    return key


def fetch_cost(gen_id: str, key: str) -> float | None:
    req = urllib.request.Request(
        f'https://openrouter.ai/api/v1/generation?id={gen_id}',
        headers={'Authorization': f'Bearer {key}'},
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            body = json.loads(r.read().decode('utf-8'))
        cost = body.get('data', {}).get('total_cost')
        return float(cost) if cost is not None else None
    except Exception:
        return None


def ext_from_fmt(fmt: str | None) -> str:
    f = (fmt or '').lower()
    if 'mp3' in f or 'mpeg' in f:
        return 'mp3'
    if 'wav' in f or 'wave' in f:
        return 'wav'
    if 'ogg' in f or 'opus' in f:
        return 'ogg'
    if 'flac' in f:
        return 'flac'
    if 'm4a' in f or 'mp4' in f or 'aac' in f:
        return 'm4a'
    return 'bin'


def extract_audio_from_obj(resp: dict) -> tuple[bytes, str] | None:
    choices = resp.get('choices') or []
    for ch in choices:
        msg = ch.get('message') or {}
        audio = msg.get('audio')
        if isinstance(audio, dict) and audio.get('data'):
            return base64.b64decode(audio['data']), ext_from_fmt(audio.get('format'))
        content = msg.get('content')
        if isinstance(content, list):
            for part in content:
                if not isinstance(part, dict):
                    continue
                if isinstance(part.get('audio'), dict) and part['audio'].get('data'):
                    return base64.b64decode(part['audio']['data']), ext_from_fmt(part['audio'].get('format'))
                if isinstance(part.get('input_audio'), dict) and part['input_audio'].get('data'):
                    return base64.b64decode(part['input_audio']['data']), ext_from_fmt(part['input_audio'].get('format'))
                if part.get('type') in ('audio', 'output_audio') and part.get('data'):
                    return base64.b64decode(part['data']), ext_from_fmt(part.get('format'))
                url = part.get('url') or (part.get('audio_url') or {}).get('url') if isinstance(part.get('audio_url'), dict) else None
                if isinstance(url, str) and url.startswith('data:audio/'):
                    m = re.match(r'data:audio/([a-zA-Z0-9.+-]+);base64,(.+)', url, re.S)
                    if m:
                        return base64.b64decode(m.group(2)), ext_from_fmt(m.group(1))
        elif isinstance(content, str) and 'data:audio/' in content:
            m = re.search(r'data:audio/([a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)', content)
            if m:
                return base64.b64decode(m.group(2)), ext_from_fmt(m.group(1))
    # Fallback: check top-level output/audio fields
    if isinstance(resp.get('audio'), dict) and resp['audio'].get('data'):
        return base64.b64decode(resp['audio']['data']), ext_from_fmt(resp['audio'].get('format'))
    return None


def call_openrouter(prompt: str, key: str, stream: bool = False) -> tuple[dict, bytes | None, str]:
    payload = {
        'model': MODEL,
        'messages': [{'role': 'user', 'content': prompt}],
        'modalities': ['text', 'audio'],
        'stream': stream,
    }
    req = urllib.request.Request(
        'https://openrouter.ai/api/v1/chat/completions',
        data=json.dumps(payload).encode('utf-8'),
        headers={
            'Authorization': f'Bearer {key}',
            'Content-Type': 'application/json',
        },
        method='POST',
    )
    try:
        with urllib.request.urlopen(req, timeout=240) as r:
            if not stream:
                data = json.loads(r.read().decode('utf-8'))
                found = extract_audio_from_obj(data)
                return data, (found[0] if found else None), (found[1] if found else 'bin')
            chunks: list[bytes] = []
            fmt = 'bin'
            gen_id = None
            usage = None
            text_parts: list[str] = []
            for raw_line in r:
                line = raw_line.decode('utf-8', errors='replace').strip()
                if not line.startswith('data:'):
                    continue
                body = line[5:].strip()
                if body == '[DONE]':
                    break
                try:
                    ev = json.loads(body)
                except json.JSONDecodeError:
                    continue
                gen_id = ev.get('id') or gen_id
                if ev.get('usage'):
                    usage = ev['usage']
                for ch in ev.get('choices') or []:
                    d = ch.get('delta') or {}
                    a = d.get('audio')
                    if isinstance(a, dict):
                        if a.get('format'):
                            fmt = ext_from_fmt(a['format'])
                        if a.get('data'):
                            chunks.append(base64.b64decode(a['data']))
                    if isinstance(d.get('content'), str):
                        text_parts.append(d['content'])
            meta = {'id': gen_id, 'usage': usage, 'stream': True, 'text': ''.join(text_parts)}
            return meta, (b''.join(chunks) if chunks else None), fmt
    except urllib.error.HTTPError as e:
        err_body = e.read().decode('utf-8', errors='replace')[:1000]
        raise RuntimeError(f'HTTP {e.code}: {err_body}') from e


def probe_duration(path: str) -> float:
    out = subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
        '-of', 'default=nw=1:nk=1', path,
    ], text=True).strip()
    return float(out)


def transcode_and_verify(raw_path: str, out_path: str) -> dict:
    dur = probe_duration(raw_path)
    trim = min(dur, 180.0)
    fade_out_st = max(0.2, trim - 0.4)
    af = f'loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:st=0:d=0.15,afade=t=out:st={fade_out_st:.3f}:d=0.4'
    cmd = ['ffmpeg', '-y', '-i', raw_path]
    if dur > 180.0:
        cmd += ['-t', '180']
    cmd += ['-af', af, '-ar', '44100', '-ac', '2', '-b:a', '96k', '-vn', out_path]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

    info_raw = subprocess.check_output([
        'ffprobe', '-v', 'error',
        '-show_entries', 'format=format_name,duration,size,bit_rate:stream=codec_name,sample_rate,channels',
        '-of', 'json', out_path,
    ], text=True)
    info = json.loads(info_raw)
    st = info['streams'][0]
    fm = info['format']
    final_dur = float(fm['duration'])
    assert st['codec_name'] == 'mp3', f'unexpected codec {st}'
    assert int(st['sample_rate']) == 44100, f'unexpected sample_rate {st}'
    assert int(st['channels']) == 2, f'unexpected channels {st}'
    assert final_dur >= 35.0, f'track too short: {final_dur:.2f}s'

    vol = subprocess.run(
        ['ffmpeg', '-i', out_path, '-af', 'volumedetect', '-f', 'null', '-'],
        capture_output=True, text=True, check=True,
    ).stderr
    m_mean = re.search(r'mean_volume:\s*([-\d.]+)\s*dB', vol)
    m_max = re.search(r'max_volume:\s*([-\d.]+)\s*dB', vol)
    mean_db = float(m_mean.group(1)) if m_mean else -99.0
    max_db = float(m_max.group(1)) if m_max else -99.0
    assert mean_db > -32.0, f'track nearly silent: mean_db={mean_db}'
    return {
        'raw_duration': round(dur, 2),
        'duration': round(final_dur, 2),
        'size_kb': round(int(fm['size']) / 1024, 1),
        'bit_rate': int(fm.get('bit_rate', 0)),
        'sample_rate': int(st['sample_rate']),
        'channels': int(st['channels']),
        'mean_db': mean_db,
        'max_db': max_db,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='', help='Comma-separated track names')
    ap.add_argument('--reencode', action='store_true', help='Re-encode from cached raw audio only')
    ap.add_argument('--stream', action='store_true', help='Force SSE streaming mode')
    args = ap.parse_args()

    os.makedirs(WORK_DIR, exist_ok=True)
    os.makedirs(OUT_DIR, exist_ok=True)

    wanted = [x.strip() for x in args.only.split(',') if x.strip()] if args.only else list(TRACKS.keys())
    unknown = [x for x in wanted if x not in TRACKS]
    if unknown:
        raise SystemExit(f'Unknown tracks: {unknown}')

    key = None if args.reencode else read_key()
    ledger_path = os.path.join(WORK_DIR, 'ledger.json')
    ledger = json.load(open(ledger_path, encoding='utf-8')) if os.path.isfile(ledger_path) else {}

    for name in wanted:
        prompt = TRACKS[name]
        meta_path = os.path.join(WORK_DIR, f'{name}.json')
        out_path = os.path.join(OUT_DIR, f'{name}.mp3')
        existing_raw = [
            os.path.join(WORK_DIR, f)
            for f in os.listdir(WORK_DIR)
            if f.startswith(f'{name}.raw.')
        ]
        if existing_raw:
            raw_path = existing_raw[0]
            print(f'[{name}] reusing cached raw audio: {os.path.basename(raw_path)}')
        else:
            if args.reencode:
                raise SystemExit(f'[{name}] missing cached raw audio for --reencode')
            print(f'[{name}] requesting {MODEL} (stream={args.stream})...', flush=True)
            resp, audio_bytes, ext = call_openrouter(prompt, key, stream=args.stream)
            if not audio_bytes and not args.stream:
                # Save response skeleton (without huge blobs) for inspection
                with open(meta_path, 'w', encoding='utf-8') as f:
                    json.dump(resp, f, indent=2)
                print(f'[{name}] non-streaming returned no audio bytes; top keys={list(resp.keys())}', flush=True)
                raise RuntimeError(
                    f'No audio extracted from non-streaming response for {name}. '
                    f'Inspect {meta_path} (keys: {list(resp.keys())}).'
                )
            if not audio_bytes:
                raise RuntimeError(f'Streaming response returned no audio bytes for {name}.')

            # Strip giant base64 payload before caching metadata JSON
            redacted = json.loads(json.dumps(resp))
            for ch in redacted.get('choices') or []:
                msg = ch.get('message') or {}
                if isinstance(msg.get('audio'), dict) and msg['audio'].get('data'):
                    msg['audio']['data'] = f"<base64:{len(msg['audio']['data'])} chars>"
                if isinstance(msg.get('content'), list):
                    for part in msg['content']:
                        if isinstance(part, dict) and isinstance(part.get('audio'), dict) and part['audio'].get('data'):
                            part['audio']['data'] = f"<base64:{len(part['audio']['data'])} chars>"
            with open(meta_path, 'w', encoding='utf-8') as f:
                json.dump(redacted, f, indent=2)

            if ext == 'bin':
                # Sniff header bytes for container format
                if audio_bytes[:4] == b'RIFF':
                    ext = 'wav'
                elif audio_bytes[:3] == b'ID3' or audio_bytes[:2] in (b'\xff\xfb', b'\xff\xf3', b'\xff\xf2'):
                    ext = 'mp3'
                elif audio_bytes[:4] == b'fLaC':
                    ext = 'flac'
                elif audio_bytes[:4] == b'OggS':
                    ext = 'ogg'
            raw_path = os.path.join(WORK_DIR, f'{name}.raw.{ext}')
            with open(raw_path, 'wb') as f:
                f.write(audio_bytes)

            cost = (resp.get('usage') or {}).get('cost')
            if cost is None and resp.get('id'):
                cost = fetch_cost(resp['id'], key)
            ledger[name] = {
                'id': resp.get('id'),
                'model': resp.get('model', MODEL),
                'raw_file': os.path.basename(raw_path),
                'raw_bytes': len(audio_bytes),
                'cost_usd': float(cost) if cost is not None else None,
            }
            with open(ledger_path, 'w', encoding='utf-8') as f:
                json.dump(ledger, f, indent=2)
            print(f'[{name}] saved {os.path.basename(raw_path)} ({len(audio_bytes)} bytes), cost=${ledger[name]["cost_usd"]}', flush=True)

        stats = transcode_and_verify(raw_path, out_path)
        entry = ledger.setdefault(name, {})
        entry.update(stats)
        with open(ledger_path, 'w', encoding='utf-8') as f:
            json.dump(ledger, f, indent=2)
        print(f'[{name}] OK -> {out_path} | {json.dumps(stats)}', flush=True)

    total = sum(v.get('cost_usd') or 0.0 for v in ledger.values())
    print(f'TOTAL LEDGER COST (recorded tracks): ${total:.4f}')


if __name__ == '__main__':
    main()
