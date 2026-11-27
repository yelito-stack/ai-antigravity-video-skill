"""Narration for $0 on this computer: Kokoro-82M text-to-speech (Apache-2.0) via kokoro-onnx. No account, no API.

  scripts/py scripts/voice.py <project>          script.json -> data/narration.wav + data/lines.json (exact line times)
  scripts/py scripts/voice.py --list             voices that narrate well
  scripts/py scripts/voice.py --download         only fetch the model files (~340 MB, once)

script.json: { "voice": "am_michael", "speed": 1.05, "lead": 0.45, "outro": 0.9, "gap": 0.32,
               "lines": [ { "text": "What if you swallow gum?", "caps": "...", "gap": 0.3 }, ... ] }
One line = one CUT, not one sentence: a sentence can run across several lines ("It slides down your throat and lands
in your stomach," / "where acid gets to work on it."). Lines are grouped into whole sentences and each sentence is
spoken in ONE pass, so the intonation flows naturally; then every cut inside a sentence is found in the audio (snapped
to the nearest pause, else placed by length). "gap" (on a sentence's last line) = the pause after that sentence.
Write numbers the way they're SAID. Then run words.py for the word timings.
"""
import argparse, json, os, re, sys, urllib.request
from pathlib import Path
import numpy as np
from scipy.io import wavfile

DEFAULT_MODEL = 'tts_models/multilingual/multi-dataset/xtts_v2'
DEFAULT_SPEAKER_WAV = '/home/antigravity/upload/voz_referencia.wav'
SR = 24000


def trim(x, thr=0.008):
    """cut leading/trailing silence so line start/end times are exact"""
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx): return x
    a = max(0, idx[0] - int(0.01 * SR)); b = min(len(x), idx[-1] + int(0.03 * SR)); return x[a:b]


def silences(x, thr=0.012, min_len=0.06):
    """pauses inside speech: [(start_s, end_s)] where the 10 ms RMS stays under thr for >= min_len"""
    hop = int(0.01 * SR); n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1)); quiet = rms < thr * np.abs(x).max()
    out, st = [], None
    for f, q in enumerate(quiet):
        if q and st is None: st = f
        if (not q or f == n - 1) and st is not None:
            if (f - st) * 0.01 >= min_len: out.append((st * 0.01, f * 0.01))
            st = None
    return out


def main():
    os.environ.setdefault('COQUI_TOS_AGREED', '1')
    ap = argparse.ArgumentParser()
    ap.add_argument('project', nargs='?'); ap.add_argument('--list', action='store_true'); ap.add_argument('--download', action='store_true')
    ap.add_argument('--voice'); ap.add_argument('--speaker-wav'); ap.add_argument('--language'); ap.add_argument('--speed', type=float)
    a = ap.parse_args()
    if a.list:
        print(f'xtts_v2      Coqui XTTS-v2 voice cloning ({DEFAULT_MODEL}), default speaker_wav={DEFAULT_SPEAKER_WAV}')
        return
    import torch, torchaudio, soundfile as sf
    _orig_ta_load = torchaudio.load
    def _safe_ta_load(path, *args, **kwargs):
        try:
            return _orig_ta_load(path, *args, **kwargs)
        except Exception:
            data, sr_in = sf.read(str(path), dtype='float32', always_2d=True)
            return torch.from_numpy(data.T), sr_in
    torchaudio.load = _safe_ta_load
    from TTS.api import TTS
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    tts = TTS(DEFAULT_MODEL).to(device)
    if a.download: return
    if not a.project: ap.error('project folder missing')
    P = Path(a.project); S = json.loads((P / 'script.json').read_text())
    speaker_wav = a.speaker_wav or S.get('speaker_wav') or os.environ.get('SPEAKER_WAV') or DEFAULT_SPEAKER_WAV
    if not Path(speaker_wav).exists():
        ap.error(f'speaker_wav not found: {speaker_wav}')
    language = a.language or S.get('language', 'es')
    speed = a.speed or S.get('speed', 1.0)
    voice = a.voice or S.get('voice', Path(speaker_wav).stem)
    sr = getattr(getattr(tts, 'synthesizer', None), 'output_sample_rate', SR) or SR
    def say(text):
        wav = tts.tts(text=text, speaker_wav=speaker_wav, language=language, speed=speed)
        return trim(np.asarray(wav, dtype=np.float64))
    # group the lines into whole sentences (a line ending in . ? ! closes one; "break": true forces a close)
    groups, cur = [], []
    for i, ln in enumerate(S['lines']):
        cur.append(i)
        if re.search(r'[.?!]["\')]*$', ln['text'].strip()) or ln.get('break') or i == len(S['lines']) - 1: groups.append(cur); cur = []
    out = [np.zeros(int(S.get('lead', 0.4) * sr))]; t = len(out[0]) / sr; lines = [None] * len(S['lines'])
    for g in groups:
        x = say(' '.join(S['lines'][i]['text'] for i in g))
        cuts = [0.0]
        if len(g) > 1:                                    # find each cut inside the sentence
            lens = np.array([len(say(S['lines'][i]['text'])) for i in g], dtype=float)
            pauses = silences(x)
            for c in np.cumsum(lens)[:-1] / lens.sum() * len(x) / sr:
                near = [p for p in pauses if abs((p[0] + p[1]) / 2 - c) < 0.4]
                if near: p = min(near, key=lambda p: abs((p[0] + p[1]) / 2 - c)); cuts.append((p[0], p[1]))
                else: cuts.append((c, c))
        n = len(x) / sr
        for j, i in enumerate(g):
            a_t = 0.0 if j == 0 else cuts[j][1]; b_t = n if j == len(g) - 1 else cuts[j + 1][0]
            lines[i] = {'i': i, 'text': S['lines'][i]['text'], 'start': round(t + a_t, 3), 'end': round(t + b_t, 3)}
            print(f'{i:2d} {lines[i]["start"]:6.2f}-{lines[i]["end"]:6.2f}  {S["lines"][i]["text"]}', flush=True)
        gap = np.zeros(int(float(S['lines'][g[-1]].get('gap', S.get('gap', 0.3))) * sr))
        out += [x, gap]; t += (len(x) + len(gap)) / sr
    outro = np.zeros(int(float(S.get('outro', 0.9)) * sr)); out.append(outro)
    y = np.concatenate(out); y = y / (np.abs(y).max() + 1e-9) * 0.9
    (P / 'data').mkdir(exist_ok=True)
    wavfile.write(P / 'data/narration.wav', sr, (y * 32767).astype(np.int16))
    dur = len(y) / sr
    (P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': voice, 'language': language, 'speed': speed, 'lines': lines}, indent=1, ensure_ascii=False))
    print(f'data/narration.wav ({dur:.2f} s, xtts_v2:{voice} [{language}] x{speed}) + data/lines.json. Next: words.py')


if __name__ == '__main__':
    main()
