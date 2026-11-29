import React from 'react';
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { PAL, PixelScene } from './components/PixelScene';
import { CameraHud } from './components/CameraHud';
import { WordCaptions } from './components/WordCaptions';
import wordsData from './words.json';

export const EspacioNegativo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Mid-audio transition right when "Deja aire limpio..." starts (~2.76s -> frame 83)
  const cleanStartFrame = Math.round(2.76 * fps);
  const checkStartFrame = Math.round(4.1 * fps);
  const finaleStartFrame = Math.round(6.06 * fps);

  // Smooth spring() animations
  const clearSpring = spring({
    frame: Math.max(0, frame - cleanStartFrame),
    fps,
    config: { damping: 18, stiffness: 90, mass: 0.9 },
  });

  const gridSpring = spring({
    frame: Math.max(0, frame - (cleanStartFrame + 6)),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const dotsSpring = spring({
    frame: Math.max(0, frame - (cleanStartFrame + 22)),
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const checkSpring = spring({
    frame: Math.max(0, frame - checkStartFrame),
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.7 },
  });

  const badgeChangeSpring = spring({
    frame:
      frame < cleanStartFrame
        ? 30
        : frame < finaleStartFrame
          ? frame - cleanStartFrame
          : frame - finaleStartFrame,
    fps,
    config: { damping: 14, stiffness: 200 },
  });

  // Frame 0 starts saturated (clutterOpacity = 1) with red X immediately visible (crossScale = 1)
  const clutterOpacity = Math.max(0, 1 - clearSpring);
  const subjectX = interpolate(clearSpring, [0, 1], [90, 120]); // 90->120 (center -> right third 720px)
  const focusX = subjectX * 6;
  const focusY = 1030;

  const pulse = 1 + Math.sin(frame * 0.32) * 0.05;
  const crossScale = frame < cleanStartFrame ? pulse : Math.max(0, 1 - clearSpring * 2.2);
  const checkScale = frame >= checkStartFrame ? checkSpring : 0;

  const focusColor = frame < cleanStartFrame ? PAL.red : frame >= finaleStartFrame ? PAL.green : PAL.cyan;
  const badgeText =
    frame < cleanStartFrame
      ? '¡MUCHO RUIDO!'
      : frame < finaleStartFrame
        ? 'ESPACIO NEGATIVO'
        : '★ MÁS FUERZA ★';
  const badgeScale = frame < cleanStartFrame ? 1 : badgeChangeSpring;

  // Subtle camera scale drift + brief shutter flash when green check locks in
  const camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.05]);
  const flashOpacity =
    frame >= checkStartFrame && frame < checkStartFrame + 10
      ? interpolate(frame, [checkStartFrame, checkStartFrame + 10], [0.45, 0])
      : 0;

  // Gentle fade-out only at the very end (never fade-in at frame 0!)
  const fadeOut = interpolate(frame, [durationInFrames - 10, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0d0914' }}>
      {/* Google Fonts: Pixelify Sans + VT323 */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;600;700&family=VT323&display=swap');
      `}</style>

      <Audio src={staticFile('narration.mp3')} />

      <PixelScene clutterOpacity={clutterOpacity} subjectX={subjectX} scale={camScale} />

      <CameraHud
        gridProgress={frame < cleanStartFrame ? 0 : gridSpring}
        dotsScale={frame < cleanStartFrame + 22 ? 0 : dotsSpring}
        focusX={focusX}
        focusY={focusY}
        focusColor={focusColor}
        crossScale={crossScale}
        checkScale={checkScale}
        badgeText={badgeText}
        badgeScale={badgeScale}
        frame={frame}
      />

      <WordCaptions words={wordsData.words} />

      {flashOpacity > 0 && (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#fff9e6', opacity: flashOpacity }} />
      )}

      {fadeOut > 0 && (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#0d0914', opacity: fadeOut }} />
      )}
    </AbsoluteFill>
  );
};
