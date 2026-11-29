import argparse
import json
import subprocess
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--topic', required=True)
    ap.add_argument('--title', required=True)
    ap.add_argument('--text', required=True)
    ap.add_argument('--name', required=True)
    ap.add_argument('--voice', default='es-MX-DaliaNeural')
    args = ap.parse_args()

    root = Path(__file__).resolve().parent.parent
    batch_dir = root / 'public' / 'batch'
    batch_dir.mkdir(parents=True, exist_ok=True)
    props_dir = root / 'out' / 'props'
    props_dir.mkdir(parents=True, exist_ok=True)

    mp3_path = batch_dir / f'{args.name}.mp3'
    subprocess.run(
        ['/home/antigravity/.faceless-shorts/venv/bin/edge-tts', '--voice', args.voice, '--text', args.text, '--write-media', str(mp3_path)],
        check=True,
    )

    dur = float(
        subprocess.run(
            ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp3_path)],
            capture_output=True, text=True, check=True,
        ).stdout.strip()
    )

    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', str(mp3_path), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
        capture_output=True, check=True,
    ).stdout

    model = WhisperModel('small', device='cpu', compute_type='int8')
    segs, _ = model.transcribe(np.frombuffer(raw, dtype=np.float32), language='es', word_timestamps=True, vad_filter=False)
    words = [{'word': w.word.strip(), 'start': round(float(w.start), 3), 'end': round(float(w.end), 3)} for s in segs for w in s.words]

    # Detect sentence boundaries for transitionTime (start of sentence 2) and finaleTime (start of sentence 3)
    sent_starts = [0.0]
    for i, w in enumerate(words[:-1]):
        if w['word'].endswith(('.', '?', '!')):
            sent_starts.append(words[i + 1]['start'])

    transition_time = sent_starts[1] if len(sent_starts) > 1 else round(dur * 0.3, 3)
    finale_time = sent_starts[2] if len(sent_starts) > 2 else round(dur * 0.65, 3)

    props = {
        'topic': args.topic,
        'title': args.title,
        'audioFile': f'batch/{args.name}.mp3',
        'words': words,
        'duration': round(dur, 3),
        'transitionTime': transition_time,
        'finaleTime': finale_time,
    }
    props_path = props_dir / f'{args.name}.json'
    props_path.write_text(json.dumps(props, indent=2, ensure_ascii=False), encoding='utf-8')
    print(f'Prepared {args.name}: dur={dur:.2f}s, words={len(words)}, transition={transition_time:.2f}s, finale={finale_time:.2f}s -> {props_path}')


if __name__ == '__main__':
    main()
