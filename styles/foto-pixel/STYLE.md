# Foto Pixel: Pixel Art Sunset Photography Explainers, 9:16 (Pure 2D HTML + CSS + SVG)

Retro 16-bit twilight mountain pixel art fused with a crisp camera viewfinder HUD and dark-plum RPG dialogue boxes. Built 100% in 2D (**HTML + CSS + SVG**, zero WebGL / zero 3D) so it renders cleanly and fast on CPU-only machines.

Example: `example/` = **LA REGLA DE LOS TERCIOS** (≤ 10 s, 4 shots, Spanish voice cloning via Coqui XTTS-v2 + `faster-whisper small`). Sheet: `style-sheet.png`.

## 1. Visual Rules & Palette
- **Sunset Sky**: Stepped dithered pixel bands from twilight indigo (`#2A1F5D`) through royal violet (`#582C85`), magenta (`#A93C84`), coral (`#D45175`), peach (`#F27462`), to warm gold (`#FDC66B`), with a glowing pale-yellow pixel sun (`#FFF6B3`).
- **Mountains & Foreground**: Lavender/amethyst snow-capped peaks (`#F2C8F7`, `#B57EE0`, `#643D99`) with pixel castle ruins and waterfall, framed by midnight-blue snowy cliffs (`#161738`, `#292254`, `#D8EEFF`) and pine silhouettes (`#10193B`, `#20366E`).
- **Camera Viewfinder HUD**: High-contrast 3×3 grid (4 px bright white core with 2 px solid black border on each side), 4 pulsing gold/cyan intersection nodes (`#FFE072` / `#6CEBFF`), square focus brackets `[ ]`, red pixel `✕` for bad framing, green pixel `✓` for balanced framing, and top telemetry bar (`⚡ AUTO`, `1/250s · f/2.8`) in `VT323` (no bottom mode bar, keeping the lower screen clean for social UI).
- **Background Separation**: Subtle dark scrim (`rgba(0, 0, 0, 0.25)`) over the pixel-art landscape whenever guides or dialogue captions appear.
- **Dialogue Box (Social Safe Zone)**: Dark plum retro RPG box (`rgba(24, 15, 29, 0.94)`) with subtle violet pixel border (`#4D2F63`) positioned at `bottom: 28.5%` (≥ 28% safe zone for TikTok / YouTube Shorts). Off-white text (`#F3ECF0`) in **Pixelify Sans** (600/700, 56px), with `*highlighted` keywords in electric cyan (`#6CEBFF`).
- **Regla de ganchos**: Prohibido iniciar el guion con saludos o preguntas genéricas de sí/no (como '¿Quieres mejorar...?' o '¿Sabías que...?'). El primer segundo debe iniciar con un imperativo directo ('Deja de...'), un error común ('Por esto tus fotos...') o una afirmación contundente de máximo 6 palabras, sincronizada desde el fotograma 0 con un elemento visual de alerta en pantalla.
- **Narration & Sync**: Spanish voice cloning via Coqui XTTS-v2 (`scripts/voice.py`, `language="es"`, `speaker_wav`) and word timestamps via `faster-whisper` `small` (`scripts/words.py`, `language="es"`). Music `"bed"` with soft pops, whooshes, camera shutter ticks, and sparkles.

## 2. 2D Kit (`example/src/core/pixel.js`)
- `renderPixelScene({ panX, sunX, sunY, t })`: Draws the 180×320 logical pixel-art SVG (`shape-rendering="crispEdges"`, scaled 6× to 1080×1920). Adjusting `panX` shifts the hero peak and horizon smoothly for composition demos.
- `renderHud({ gridP, dotsP, focusX, focusY, focusColor, showFocus, showCross, showCheck, highlightDot, t })`: Draws the crisp 1080×1920 SVG camera HUD overlay.
- `setStepBadge(text, scale)`: Top gold pixel-art step card.
- `setFlash(alpha)`: Camera shutter flash overlay.

## 3. Workflow
```bash
./scripts/py scripts/voice.py styles/foto-pixel/example
./scripts/py scripts/words.py styles/foto-pixel/example
cd styles/foto-pixel/example
node tools/capture.mjs check
node tools/capture.mjs cues && ../../../scripts/py tools/mix.py .
node tools/capture.mjs sheet review/all.jpg 1 5
node tools/capture.mjs video renders/regla-de-los-tercios-pixel.mp4
```
