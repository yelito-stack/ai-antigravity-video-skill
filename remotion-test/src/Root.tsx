import React from 'react';
import { Composition } from 'remotion';
import { EspacioNegativo } from './EspacioNegativo';
import wordsData from './words.json';

const FPS = 30;
const DURATION_IN_FRAMES = Math.ceil(wordsData.duration * FPS);

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="EspacioNegativo"
      component={EspacioNegativo}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
