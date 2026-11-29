import React from 'react';
import { Composition } from 'remotion';
import { EspacioNegativo } from './EspacioNegativo';
import { DEFAULT_FOTO_ANIME_PROPS, FotoAnime, FotoAnimeProps } from './FotoAnime';
import wordsData from './words.json';

const FPS = 30;
const DURATION_IN_FRAMES = Math.ceil(wordsData.duration * FPS);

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
        durationInFrames={Math.ceil(DEFAULT_FOTO_ANIME_PROPS.duration * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={DEFAULT_FOTO_ANIME_PROPS}
        calculateMetadata={({ props }: { props: FotoAnimeProps }) => ({
          durationInFrames: Math.max(30, Math.ceil((props.duration || 10) * FPS)),
        })}
      />
    </>
  );
};
