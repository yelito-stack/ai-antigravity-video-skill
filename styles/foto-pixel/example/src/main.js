// Foto Pixel boot: Google Fonts -> script + timing -> dialogue captions -> pure 2D SVG/CSS shots.
import { clamp, eo, eio } from './core/pixel.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, renderDialogue, captionList } from './core/captions.js';
import { buildShots } from './shots.js';

const OP = (window.OP = { ready: false });

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  const S = OP._shots;
  let i = S.length - 1;
  while (i > 0 && S[i].at > t) i--;
  const sh = S[i];
  const end = i < S.length - 1 ? S[i + 1].at : T.dur;
  const d = Math.max(1e-4, end - sh.at);
  const lt = t - sh.at;

  // Subtle 2D CSS scale drift on the pixel-art SVG background
  const punch = 1 + 0.03 * (1 - eo(clamp(lt / 0.22)));
  const drift = 1 + (sh.zoom ?? 0.04) * eio(clamp(lt / d));
  document.getElementById('scene').style.transform = `scale(${(punch * drift).toFixed(4)})`;

  sh.draw(lt, d, t);
  renderDialogue(t);

  // Subtle dark scrim (rgba(0,0,0,0.25)) over pixel-art background whenever guides or captions are visible
  const hasDialogue = document.getElementById('dialogue-box').classList.contains('visible');
  const hasGuides = document.getElementById('hud').innerHTML.length > 0;
  document.getElementById('scrim').style.opacity = hasDialogue || hasGuides ? '1' : '0';

  // No fade-in at t=0 so the frame-0 visual alert hits immediately; gentle fade-out at the end
  const fade = clamp((T.dur - t) / 0.3);
  document.getElementById('fade').style.opacity = String((1 - fade).toFixed(3));
}

(async () => {
  try {
    await document.fonts.ready;
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);
    const { shots, cues } = buildShots();
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots;
    OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.shots = () => shots.map((s, i) => ({
      id: s.id,
      at: +s.at.toFixed(3),
      end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3),
      note: s.note || '',
    }));
    OP.captions = () => captionList().map((c) => ({
      s: +c.s.toFixed(3),
      e: +c.e.toFixed(3),
      text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' '),
    }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;

    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav');
        let t0 = null;
        const btn = document.getElementById('play');
        btn.hidden = false;
        btn.onclick = () => {
          btn.hidden = true;
          t0 = performance.now();
          audio.currentTime = 0;
          audio.play().catch(() => {});
        };
        const loop = (now) => {
          const t = t0 == null ? 0 : (now - t0) / 1000;
          draw(t0 == null ? 0 : t);
          if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; }
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) {
    OP.bootError = String((e && e.stack) || e);
    console.error(e);
  }
})();
