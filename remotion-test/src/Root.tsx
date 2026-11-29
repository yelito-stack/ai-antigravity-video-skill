import React from 'react';
import { Composition } from 'remotion';
import { EspacioNegativo } from './EspacioNegativo';
import { FotoAnime } from './FotoAnime';
import wordsData from './words.json';
import wordsAnime from './words-anime.json';

const FPS = 30;
const DURATION_IN_FRAMES = Math.ceil(wordsData.duration * FPS);
const ANIME_DURATION_IN_FRAMES = Math.ceil(wordsAnime.duration * FPS);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EspacioNegativo"
        component={EspacioNegativo}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="FotoAnime"
        component={FotoAnime}
        durationInFrames={ANIME_DURATION_IN_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
