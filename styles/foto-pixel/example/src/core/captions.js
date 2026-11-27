// Dialogue box captions synced to narration lines (dark-plum RPG box with cyan *highlights)
import { T, lineWords } from './timing.js';

let CHUNKS = [];

export function buildCaptions(script) {
  CHUNKS = [];
  script.lines.forEach((ln, idx) => {
    const raw = (ln.caps || ln.text).split('|').map((s) => s.trim()).filter(Boolean);
    const L = T.lines[idx];
    if (!L || !raw.length) return;
    const ws = lineWords(idx);
    const t0 = Math.max(0, L.start - 0.05);
    const t1 = idx < T.lines.length - 1 ? Math.max(L.end, T.lines[idx + 1].start - 0.04) : T.dur;
    const weights = raw.map((c) => Math.max(1, c.replace(/\*/g, '').length));
    const tot = weights.reduce((a, b) => a + b, 0);
    let cur = t0;
    raw.forEach((chunk, ci) => {
      const dur = (t1 - t0) * (weights[ci] / tot);
      const words = chunk.split(/\s+/).map((tok) => {
        const hi = tok.startsWith('*');
        return { txt: hi ? tok.slice(1) : tok, hi };
      });
      CHUNKS.push({ s: cur, e: cur + dur, words, line: idx, wordCount: ws.length });
      cur += dur;
    });
  });
  return CHUNKS;
}

export function captionList() {
  return CHUNKS;
}

export function renderDialogue(t) {
  const box = document.getElementById('dialogue-box');
  const el = document.getElementById('dialogue-text');
  const c = CHUNKS.find((ch) => t >= ch.s && t < ch.e);
  if (!c) {
    box.classList.remove('visible');
    el.innerHTML = '';
    return;
  }
  box.classList.add('visible');
  el.innerHTML = c.words
    .map((w) => (w.hi ? `<span class="hi">${escapeHtml(w.txt)}</span>` : escapeHtml(w.txt)))
    .join(' ');
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
