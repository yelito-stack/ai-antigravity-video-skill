import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PAL } from './PixelScene';

export interface WordItem {
  word: string;
  start: number;
  end: number;
}

interface WordCaptionsProps {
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
    const endsSentence = /[.?!,]$/.test(words[i].word);
    if (cur.length >= 4 || endsSentence || i === words.length - 1) {
      groups.push({
        words: cur,
        start: cur[0].start,
        end: cur[cur.length - 1].end + 0.35,
      });
      cur = [];
    }
  }
  // Prevent overlaps between consecutive groups
  for (let i = 0; i < groups.length - 1; i++) {
    if (groups[i].end > groups[i + 1].start) {
      groups[i].end = groups[i + 1].start;
    }
  }
  return groups;
}

export const WordCaptions: React.FC<WordCaptionsProps> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const groups = React.useMemo(() => buildGroups(words), [words]);
  const activeGroup = groups.find((g) => t >= g.start - 0.05 && t < g.end);

  if (!activeGroup) return null;

  const groupStartFrame = Math.max(0, Math.round(activeGroup.start * fps));
  const boxPop = spring({
    frame: Math.max(0, frame - groupStartFrame),
    fps,
    config: { damping: 16, stiffness: 220, mass: 0.7 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        right: 64,
        bottom: '28.5%', // Safe zone >= 28% from bottom for TikTok / Shorts
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: '100%',
          minHeight: 200,
          background: 'rgba(24, 15, 29, 0.94)',
          border: '5px solid #4d2f63',
          boxShadow:
            '0 0 0 4px #120a18, 0 18px 40px rgba(8, 4, 16, 0.72), inset 0 0 0 3px rgba(139, 86, 179, 0.28)',
          padding: '32px 44px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px 18px',
          transform: `translateY(${((1 - boxPop) * 14).toFixed(1)}px) scale(${(0.96 + 0.04 * boxPop).toFixed(3)})`,
          opacity: Math.min(1, boxPop * 1.4),
        }}
      >
        {activeGroup.words.map((w, idx) => {
          const isSpoken = t >= w.start && t <= w.end + 0.12;
          const wordFrame = Math.max(0, frame - Math.round(w.start * fps));
          const wordSpring = isSpoken
            ? spring({ frame: wordFrame, fps, config: { damping: 14, stiffness: 280, mass: 0.5 } })
            : 0;
          const scale = isSpoken ? 1 + 0.09 * wordSpring : 1;

          return (
            <span
              key={`${w.word}-${idx}`}
              style={{
                fontFamily: "'Pixelify Sans', monospace",
                fontWeight: isSpoken ? 700 : 600,
                fontSize: 56,
                lineHeight: 1.26,
                color: isSpoken ? PAL.cyan : '#f3ecf0',
                textShadow: isSpoken
                  ? '0 4px 0 rgba(0,0,0,0.8), 0 0 20px rgba(108,235,255,0.45)'
                  : '0 4px 0 rgba(0,0,0,0.65)',
                transform: `scale(${scale.toFixed(3)})`,
                display: 'inline-block',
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
