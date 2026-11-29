import React from 'react';
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ANIME_PAL, AnimeScene, AnimeTopic } from './anime/AnimeScene';
import { AnimeHud } from './anime/AnimeHud';
import { AnimeCaptions } from './anime/AnimeCaptions';
import type { WordItem } from './components/WordCaptions';
import defaultWordsAnime from './words-anime.json';

export interface FotoAnimeProps {
  topic: AnimeTopic;
  title: string;
  audioFile: string;
  words: WordItem[];
  duration: number;
  transitionTime: number;
  finaleTime: number;
}

export const DEFAULT_FOTO_ANIME_PROPS: FotoAnimeProps = {
  topic: 'espacio_negativo',
  title: 'ESPACIO NEGATIVO',
  audioFile: 'narration-anime.mp3',
  words: defaultWordsAnime.words,
  duration: defaultWordsAnime.duration,
  transitionTime: 2.6,
  finaleTime: 5.96,
};

export const FotoAnime: React.FC<FotoAnimeProps> = ({
  topic,
  title,
  audioFile,
  words,
  transitionTime,
  finaleTime,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const transitionFrame = Math.round(transitionTime * fps);
  const finaleFrame = Math.round(finaleTime * fps);
  const checkStartFrame =
    topic === 'que_es_cuadricula' ? Math.round((finaleTime + 0.45) * fps) : Math.round((transitionTime + 1.4) * fps);

  const progress = spring({
    frame: Math.max(0, frame - transitionFrame),
    fps,
    config: { damping: 18, stiffness: 85, mass: 0.9 },
  });

  const finaleProgress = spring({
    frame: Math.max(0, frame - finaleFrame),
    fps,
    config: { damping: 16, stiffness: 110, mass: 0.85 },
  });

  const gridSpring = spring({
    frame: topic === 'que_es_cuadricula' ? frame : Math.max(0, frame - (transitionFrame + 4)),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const dotsSpring = spring({
    frame: topic === 'que_es_cuadricula' ? Math.max(0, frame - finaleFrame) : Math.max(0, frame - (transitionFrame + 16)),
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const checkSpring = spring({
    frame: Math.max(0, frame - checkStartFrame),
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.7 },
  });

  // Focus coordinates per topic
  let focusX = 540;
  let focusY = 1045;
  if (topic === 'que_es_cuadricula') {
    focusX = interpolate(finaleProgress, [0, 1], [540, 720]);
    focusY = interpolate(finaleProgress, [0, 1], [960, 640]);
  } else if (topic === 'mito_camara') {
    focusX = 540;
    focusY = 930;
  } else if (topic === 'regla_tercios' || topic === 'espacio_negativo') {
    focusX = interpolate(progress, [0, 1], [540, 720]);
    focusY = 1045;
  } else if (topic === 'horizonte_recto') {
    focusX = 540;
    focusY = interpolate(progress, [0, 1], [960, 1200]);
  } else if (topic === 'lineas_guia') {
    focusX = 540;
    focusY = 975;
  } else if (topic === 'baja_la_camara') {
    focusX = 540;
    focusY = interpolate(progress, [0, 1], [990, 1020]);
  }

  const pulse = 1 + Math.sin(frame * 0.3) * 0.05;
  const crossScale =
    topic === 'que_es_cuadricula'
      ? 0
      : frame < transitionFrame
        ? pulse
        : Math.max(0, 1 - progress * 2.2);
  const questionScale =
    topic === 'que_es_cuadricula'
      ? frame < transitionFrame
        ? pulse
        : Math.max(0, 1 - progress * 2.4)
      : 0;
  const checkScale = frame >= checkStartFrame ? checkSpring : 0;

  const focusColor =
    topic === 'que_es_cuadricula'
      ? frame >= finaleFrame
        ? ANIME_PAL.green
        : ANIME_PAL.gold
      : frame < transitionFrame
        ? ANIME_PAL.red
        : frame >= finaleFrame
          ? ANIME_PAL.green
          : ANIME_PAL.gold;

  const camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.06]);
  const camPanX =
    topic === 'regla_tercios' || topic === 'espacio_negativo'
      ? interpolate(progress, [0, 1], [0, -12])
      : 0;

  const flashOpacity =
    frame >= checkStartFrame && frame < checkStartFrame + 12
      ? interpolate(frame, [checkStartFrame, checkStartFrame + 12], [0.42, 0])
      : 0;

  const fadeOut = interpolate(frame, [durationInFrames - 10, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const hudGridProgress =
    topic === 'que_es_cuadricula'
      ? Math.max(0.55, gridSpring)
      : frame < transitionFrame
        ? 0
        : gridSpring;

  const hudDotsScale =
    topic === 'que_es_cuadricula'
      ? frame < finaleFrame
        ? 0
        : dotsSpring
      : frame < transitionFrame + 16
        ? 0
        : dotsSpring;

  return (
    <AbsoluteFill style={{ backgroundColor: '#14101d' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@800;900&family=Montserrat:wght@800;900&display=swap');
      `}</style>

      <Audio src={staticFile(audioFile)} />

      <AnimeScene
        topic={topic}
        progress={progress}
        camScale={camScale}
        camPanX={camPanX}
        frame={frame}
      />

      <AnimeHud
        topic={topic}
        progress={progress}
        finaleProgress={finaleProgress}
        gridProgress={hudGridProgress}
        dotsScale={hudDotsScale}
        focusX={focusX}
        focusY={focusY}
        focusColor={focusColor}
        crossScale={crossScale}
        questionScale={questionScale}
        checkScale={checkScale}
        titleText={title}
        badgeScale={1}
        frame={frame}
      />

      <AnimeCaptions words={words} />

      {flashOpacity > 0 && (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#fff7d6', opacity: flashOpacity }} />
      )}

      {fadeOut > 0 && (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#14101d', opacity: fadeOut }} />
      )}
    </AbsoluteFill>
  );
};
