import React from 'react';
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ANIME_PAL, AnimeScene } from './anime/AnimeScene';
import { AnimeHud } from './anime/AnimeHud';
import { AnimeCaptions } from './anime/AnimeCaptions';
import wordsAnime from './words-anime.json';

export const FotoAnime: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Exact sync to es-MX-DaliaNeural word timings
  const cleanStartFrame = Math.round(2.6 * fps);   // "Deja aire limpio..."
  const checkStartFrame = Math.round(4.1 * fps);
  const finaleStartFrame = Math.round(5.96 * fps); // "Entre menos estorbe..."

  const clearSpring = spring({
    frame: Math.max(0, frame - cleanStartFrame),
    fps,
    config: { damping: 18, stiffness: 85, mass: 0.9 },
  });

  const gridSpring = spring({
    frame: Math.max(0, frame - (cleanStartFrame + 5)),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const dotsSpring = spring({
    frame: Math.max(0, frame - (cleanStartFrame + 18)),
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const checkSpring = spring({
    frame: Math.max(0, frame - checkStartFrame),
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.7 },
  });

  const badgeSpring = spring({
    frame:
      frame < cleanStartFrame
        ? 30
        : frame < finaleStartFrame
          ? frame - cleanStartFrame
          : frame - finaleStartFrame,
    fps,
    config: { damping: 14, stiffness: 200 },
  });

  // Frame 0: cluttered scene + red X alert immediately visible
  const clutterOpacity = Math.max(0, 1 - clearSpring);
  const subjectX = interpolate(clearSpring, [0, 1], [540, 720]); // center -> right third (720px)
  const focusX = subjectX;
  const focusY = 1045;

  const pulse = 1 + Math.sin(frame * 0.3) * 0.05;
  const crossScale = frame < cleanStartFrame ? pulse : Math.max(0, 1 - clearSpring * 2.2);
  const checkScale = frame >= checkStartFrame ? checkSpring : 0;

  const focusColor =
    frame < cleanStartFrame ? ANIME_PAL.red : frame >= finaleStartFrame ? ANIME_PAL.green : ANIME_PAL.gold;
  const badgeText =
    frame < cleanStartFrame
      ? '¡DEMASIADO RUIDO!'
      : frame < finaleStartFrame
        ? 'ESPACIO NEGATIVO'
        : '★ MÁS FUERZA ★';
  const badgeScale = frame < cleanStartFrame ? 1 : badgeSpring;

  // Smooth cinematic anime camera zoom + subtle horizontal pan
  const camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.07]);
  const camPanX = interpolate(clearSpring, [0, 1], [0, -14]);

  // Warm golden shutter bloom on green check
  const flashOpacity =
    frame >= checkStartFrame && frame < checkStartFrame + 12
      ? interpolate(frame, [checkStartFrame, checkStartFrame + 12], [0.45, 0])
      : 0;

  // Fade-out at end only (never hide frame 0!)
  const fadeOut = interpolate(frame, [durationInFrames - 10, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#14101d' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@800;900&family=Montserrat:wght@800;900&display=swap');
      `}</style>

      <Audio src={staticFile('narration-anime.mp3')} />

      <AnimeScene
        clutterOpacity={clutterOpacity}
        subjectX={subjectX}
        camScale={camScale}
        camPanX={camPanX}
        frame={frame}
      />

      <AnimeHud
        gridProgress={frame < cleanStartFrame ? 0 : gridSpring}
        dotsScale={frame < cleanStartFrame + 18 ? 0 : dotsSpring}
        focusX={focusX}
        focusY={focusY}
        focusColor={focusColor}
        crossScale={crossScale}
        checkScale={checkScale}
        badgeText={badgeText}
        badgeScale={badgeScale}
        frame={frame}
      />

      <AnimeCaptions words={wordsAnime.words} />

      {flashOpacity > 0 && (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#fff7d6', opacity: flashOpacity }} />
      )}

      {fadeOut > 0 && (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#14101d', opacity: fadeOut }} />
      )}
    </AbsoluteFill>
  );
};
