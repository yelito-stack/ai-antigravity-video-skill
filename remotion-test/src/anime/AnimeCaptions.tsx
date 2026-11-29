import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ANIME_PAL } from './AnimeScene';
import type { WordItem } from '../components/WordCaptions';

interface AnimeCaptionsProps {
  words: WordItem[];
}

interface CaptionGroup {
  words: WordItem[];
  start: number;
  end: number;
}

function buildGroups(words: WordItem[]): CaptionGroup[] {
  const groups: CaptionGroup[] = [];
  let cur: WordItem[] = [];
  for (let i = 0; i < words.length; i++) {
    cur.push(words[i]);
    const endsClause = /[.?!,]$/.test(words[i].word);
    if (cur.length >= 4 || endsClause || i === words.length - 1) {
      groups.push({
        words: cur,
        start: cur[0].start,
        end: cur[cur.length - 1].end + 0.35,
      });
      cur = [];
    }
  }
  for (let i = 0; i < groups.length - 1; i++) {
    if (groups[i].end > groups[i + 1].start) {
      groups[i].end = groups[i + 1].start;
    }
  }
  return groups;
}

export const AnimeCaptions: React.FC<AnimeCaptionsProps> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const groups = React.useMemo(() => buildGroups(words), [words]);
  const activeGroup = groups.find((g) => t >= g.start - 0.05 && t < g.end);
  if (!activeGroup) return null;

  const groupStartFrame = Math.max(0, Math.round(activeGroup.start * fps));
  const boxSpring = spring({
    frame: Math.max(0, frame - groupStartFrame),
    fps,
    config: { damping: 16, stiffness: 220, mass: 0.7 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 220,
        bottom: 510, // TikTok safe zone: clears bottom UI and right action column
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      {/* Anime/Manga cel-shaded dialogue box with crisp ink outline & warm gold accent bar */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '100%',
          minHeight: 176,
          background: 'rgba(22, 20, 38, 0.92)',
          border: '5px solid #14101d',
          borderRadius: 24,
          boxShadow: '0 10px 0 #14101d, 0 20px 44px rgba(10, 8, 22, 0.72), inset 0 0 0 3px rgba(255, 212, 102, 0.45)',
          padding: '28px 34px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          alignContent: 'center',
          gap: '8px 14px',
          overflowWrap: 'break-word',
          wordBreak: 'normal',
          boxSizing: 'border-box',
          transform: `translateY(${((1 - boxSpring) * 16).toFixed(1)}px) scale(${(0.95 + 0.05 * boxSpring).toFixed(3)})`,
          opacity: Math.min(1, boxSpring * 1.4),
        }}
      >
        {/* Top-left anime accent corner tag */}
        <div
          style={{
            position: 'absolute',
            top: -16,
            left: 32,
            background: ANIME_PAL.scarf,
            color: '#fff9ef',
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 900,
            fontSize: 20,
            letterSpacing: 2,
            padding: '4px 16px',
            borderRadius: 10,
            border: '3px solid #14101d',
          }}
        >
          TIP PRO
        </div>

        {activeGroup.words.map((w, idx) => {
          const isSpoken = t >= w.start && t <= w.end + 0.12;
          const wordFrame = Math.max(0, frame - Math.round(w.start * fps));
          const pop = isSpoken
            ? spring({ frame: wordFrame, fps, config: { damping: 14, stiffness: 280, mass: 0.5 } })
            : 0;
          const scale = isSpoken ? 1 + 0.08 * pop : 1;

          return (
            <span
              key={`${w.word}-${idx}`}
              style={{
                fontFamily: "'M PLUS Rounded 1c', 'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: 46,
                lineHeight: 1.24,
                color: isSpoken ? ANIME_PAL.gold : '#fdf8f5',
                WebkitTextStroke: '3px #14101d',
                paintOrder: 'stroke fill',
                textShadow: isSpoken
                  ? '0 5px 0 #14101d, 0 0 22px rgba(255, 212, 102, 0.45)'
                  : '0 4px 0 #14101d',
                transform: `scale(${scale.toFixed(3)})`,
                display: 'inline-block',
                maxWidth: '100%',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
