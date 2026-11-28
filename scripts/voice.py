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
import argparse, json, os, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from scipy.io import wavfile

DEFAULT_MODEL = 'tts_models/multilingual/multi-dataset/xtts_v2'
DEFAULT_SPEAKER_WAV = '/home/antigravity/upload/voz_referencia.wav'
SR = 24000
SENTENCE_GAP_SEC = 0.15


def trim(x, sr=SR, thr=0.008):
    """cut leading/trailing silence so sentence start/end times are exact"""
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx): return x
    a = max(0, idx[0] - int(0.01 * sr)); b = min(len(x), idx[-1] + int(0.03 * sr)); return x[a:b]


def split_sentences(text):
    """Split text into individual sentences by ., ?, ! punctuation."""
    parts = re.findall(r'[^.?!]+[.?!]+|[^.?!]+$', text.strip())
    return [p.strip() for p in parts if p.strip()]


def write_wav(path, x, sr):
    x = np.asarray(x, dtype=np.float64)
    peak = np.abs(x).max()
    if peak > 1.0:
        x = x / (peak + 1e-9) * 0.98
    wavfile.write(str(path), sr, (np.clip(x, -1.0, 1.0) * 32767).astype(np.int16))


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
    speed = a.speed if a.speed is not None else 1.0
    voice = a.voice or S.get('voice', Path(speaker_wav).stem)
    sr = getattr(getattr(tts, 'synthesizer', None), 'output_sample_rate', SR) or SR

    def say(sentence):
        wav = tts.tts(
            text=sentence,
            speaker_wav=speaker_wav,
            language=language,
            split_sentences=False,
            temperature=0.65,
            repetition_penalty=5.0,
            top_k=50,
            top_p=0.85,
            speed=speed,
        )
        return trim(np.asarray(wav, dtype=np.float64), sr=sr)

    lead_sec = float(S.get('lead', 0.2))
    outro_sec = float(S.get('outro', 0.35))
    lines = []

    with tempfile.TemporaryDirectory(prefix='xtts-seg-') as tmpdir:
        tmp = Path(tmpdir)
        concat_files = []
        seg_idx = 0

        def add_silence(sec):
            nonlocal seg_idx
            if sec <= 0:
                return 0.0
            p = tmp / f'seg_{seg_idx:04d}.wav'
            seg_idx += 1
            n_samples = int(round(sec * sr))
            write_wav(p, np.zeros(n_samples, dtype=np.float64), sr)
            concat_files.append(p)
            return n_samples / sr

        t = add_silence(lead_sec)

        for i, ln in enumerate(S['lines']):
            sents = split_sentences(ln['text'])
            line_start = t
            for s_idx, sent in enumerate(sents):
                x = say(sent)
                p = tmp / f'seg_{seg_idx:04d}.wav'
                seg_idx += 1
                write_wav(p, x, sr)
                concat_files.append(p)
                t += len(x) / sr
                if s_idx < len(sents) - 1:
                    t += add_silence(SENTENCE_GAP_SEC)
            line_end = t
            lines.append({'i': i, 'text': ln['text'], 'start': round(line_start, 3), 'end': round(line_end, 3)})
            print(f'{i:2d} {lines[i]["start"]:6.2f}-{lines[i]["end"]:6.2f}  {ln["text"]}', flush=True)
            if i < len(S['lines']) - 1:
                t += add_silence(SENTENCE_GAP_SEC)

        t += add_silence(outro_sec)

        list_file = tmp / 'concat.txt'
        list_file.write_text('\n'.join(f"file '{f.as_posix()}'" for f in concat_files))

        (P / 'data').mkdir(exist_ok=True)
        out_wav = P / 'data/narration.wav'
        subprocess.run([
            'ffmpeg', '-v', 'error', '-y',
            '-f', 'concat', '-safe', '0', '-i', str(list_file),
            '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
            '-ac', '1', '-ar', str(sr), '-c:a', 'pcm_s16le',
            str(out_wav),
        ], check=True)

    dur = float(subprocess.run([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(out_wav),
    ], capture_output=True, text=True, check=True).stdout.strip())
    (P / 'data/lines.json').write_text(json.dumps({
        'duration': round(dur, 3),
        'voice': voice,
        'language': language,
        'speed': speed,
        'lines': lines,
    }, indent=1, ensure_ascii=False))
    print(f'data/narration.wav ({dur:.2f} s, xtts_v2:{voice} [{language}] x{speed}, loudnorm) + data/lines.json. Next: words.py')


if __name__ == '__main__':
    main()
