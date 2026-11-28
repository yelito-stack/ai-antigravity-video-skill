// LA REGLA DE LOS TERCIOS — Foto Pixel (2D HTML + CSS + SVG, <= 10 s, Spanish)
import { clamp, lerp, seg, eo, eio, eob, PAL, renderPixelScene, renderHud, setStepBadge, setFlash } from './core/pixel.js';
import { L, Wd } from './core/timing.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);

  // S01 · Hook (frame 0 alert): "Deja de centrar todo en tus fotos."
  {
    const st = cut(0);
    add({
      id: 'S01', at: st, zoom: 0.04, note: 'Frame 0 alert: centered mountain peak with red X and red focus brackets immediately visible',
      draw(lt, d, t) {
        renderPixelScene({ panX: 0, sunX: 126, sunY: 94, t });
        const pulse = 1 + Math.sin(t * 10) * 0.05;
        renderHud({
          gridP: 0.55 + 0.45 * eo(seg(lt, 0, 0.35)),
          dotsP: 0,
          showFocus: 1,
          focusX: 540,
          focusY: 700,
          focusColor: PAL.red,
          showCross: pulse,
          t,
        });
        setStepBadge('¡NO LO CENTRES!', 1);
        setFlash(0);
      }
    });
    cue(0.02, 'boing', { gain: 0.55 });
  }

  // S02 · Step 1: "Divide tu pantalla en nueve cuadros, como un gato."
  {
    const st = cut(1);
    add({
      id: 'S02', at: st, zoom: 0.03, note: '3x3 Rule-of-Thirds grid draws in and 4 golden power points light up',
      draw(lt, d, t) {
        renderPixelScene({ panX: 0, sunX: 126, sunY: 94, t });
        const gridP = eo(seg(lt, 0.08, 0.75));
        const dotsP = eob(seg(lt, 0.78, 1.25));
        renderHud({ gridP, dotsP, showFocus: 0, t });
        setStepBadge('1 · CUADRÍCULA 3×3', eob(seg(lt, 0.05, 0.32)));
        setFlash(0);
      }
    });
    cue(st, 'whoosh');
    cue(st + 0.06, 'pop');
    cue(st + 0.80, 'sparkle', { dur: 0.55, gain: 0.5 });
  }

  // S03 · Step 2: "No centres todo, pon tu sujeto en un cruce."
  {
    const st = cut(2);
    let mv = 0.75;
    try { mv = Math.max(0.55, Wd('pon', 2) - st); } catch {}
    add({
      id: 'S03', at: st, zoom: 0.04, note: 'Centered peak gets red X, then pans cleanly onto the right-third intersection with green check',
      draw(lt, d, t) {
        const slide = eio(seg(lt, mv, mv + 0.55));
        // Peak starts dead-center (panX = 0 → x=540px) and shifts to right third (panX = +30 → x=720px)
        const panX = lerp(0, 30, slide);
        renderPixelScene({ panX, sunX: 120, sunY: 98, t });
        const fx = lerp(540, 720, slide);
        const fy = lerp(700, 640, slide);
        const showCross = lt < mv + 0.12 ? eob(seg(lt, 0.15, 0.42)) : 0;
        const showCheck = lt > mv + 0.48 ? eob(seg(lt, mv + 0.48, mv + 0.75)) : 0;
        renderHud({
          gridP: 1,
          dotsP: 1,
          highlightDot: slide > 0.5 ? 1 : -1,
          showFocus: 1,
          focusX: fx,
          focusY: fy,
          focusColor: slide > 0.5 ? PAL.cyan : PAL.red,
          showCross,
          showCheck,
          t,
        });
        setStepBadge('2 · EN UN CRUCE', eob(seg(lt, 0.05, 0.3)));
        setFlash(0);
      }
    });
    cue(st, 'whoosh');
    cue(st + 0.18, 'boing', { gain: 0.45 });
    cue(st + mv, 'whoosh', { gain: 0.55 });
    cue(st + mv + 0.48, 'sparkle', { dur: 0.65, gain: 0.65 });
  }

  // S04 · Finale: "Así de fácil se ve pro."
  {
    const st = cut(3);
    add({
      id: 'S04', at: st, zoom: 0.05, note: 'Balanced Rule-of-Thirds composition locks in with shutter flash and PRO badge',
      draw(lt, d, t) {
        renderPixelScene({ panX: 30, sunX: 120, sunY: 98, t });
        renderHud({
          gridP: 1,
          dotsP: 1,
          highlightDot: 1,
          showFocus: 1,
          focusX: 720,
          focusY: 640,
          focusColor: PAL.green,
          showCheck: eob(seg(lt, 0.15, 0.45)),
          t,
        });
        setStepBadge('★ NIVEL PRO ★', eob(seg(lt, 0.08, 0.35)));
        setFlash(lt > 0.15 && lt < 0.42 ? (1 - seg(lt, 0.15, 0.42)) * 0.55 : 0);
      }
    });
    cue(st, 'whoosh');
    cue(st + 0.15, 'tock', { gain: 0.7 });
    cue(st + 0.22, 'sparkle', { dur: 0.85, gain: 0.7 });
  }

  return { shots: S, cues: CUES };
}
