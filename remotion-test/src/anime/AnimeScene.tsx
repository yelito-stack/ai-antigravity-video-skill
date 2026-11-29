import React from 'react';
import { interpolate } from 'remotion';

export const ANIME_PAL = {
  ink: '#1d1524',
  skyTop: '#4e5eb5',
  skyMid: '#9d6bc4',
  skyRose: '#e8798e',
  skyPeach: '#ffb169',
  skyGold: '#fff1b5',
  sunCore: '#fff9cf',
  hair: '#c93c32',
  hairHi: '#ff8a61',
  scarf: '#d93848',
  scarfDark: '#961e2e',
  jacket: '#2d5b88',
  jacketHi: '#5c93c4',
  snow: '#e6ecfa',
  snowShadow: '#8d9ec9',
  cliff: '#283154',
  mapleDark: '#8c1d2e',
  mapleMid: '#d43f3f',
  mapleHi: '#ff7a4d',
  gold: '#ffd466',
  red: '#ff4d5e',
  green: '#4ce69e',
  cyan: '#7be8ff',
};

interface AnimeSceneProps {
  clutterOpacity: number; // 1 = cluttered, 0 = clean negative space
  subjectX: number;       // 540 (center) -> 720 (right third)
  camScale: number;
  camPanX: number;
  frame: number;
}

export const AnimeScene: React.FC<AnimeSceneProps> = ({
  clutterOpacity,
  subjectX,
  camScale,
  camPanX,
  frame,
}) => {
  const scarfWave = Math.sin(frame * 0.14) * 10;
  const leafDrift = frame * 2.2;
  const clutterSlide = interpolate(clutterOpacity, [0, 1], [180, 0]);

  const motes = [
    [180, 320, 6], [340, 480, 8], [860, 380, 7], [620, 260, 5],
    [940, 640, 9], [260, 720, 6], [780, 520, 5], [460, 340, 7],
  ];

  const petals = [
    [140, 220], [420, 160], [760, 280], [920, 420], [310, 540],
  ];

  return (
    <svg
      viewBox="0 0 1080 1920"
      width={1080}
      height={1920}
      style={{
        position: 'absolute',
        inset: 0,
        transform: `translateX(${camPanX.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
        transformOrigin: 'center center',
      }}
    >
      <defs>
        {/* Makoto Shinkai golden-hour twilight sky gradient from estilo_anime_01 */}
        <linearGradient id="animeSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ANIME_PAL.skyTop} />
          <stop offset="28%" stopColor={ANIME_PAL.skyMid} />
          <stop offset="52%" stopColor={ANIME_PAL.skyRose} />
          <stop offset="72%" stopColor={ANIME_PAL.skyPeach} />
          <stop offset="88%" stopColor={ANIME_PAL.skyGold} />
          <stop offset="100%" stopColor="#353963" />
        </linearGradient>

        <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbe0" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#ffd782" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ff9b6a" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="snowRidge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7e8f4" />
          <stop offset="35%" stopColor={ANIME_PAL.snow} />
          <stop offset="100%" stopColor={ANIME_PAL.snowShadow} />
        </linearGradient>

        <linearGradient id="distantPeak" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7cde8" />
          <stop offset="48%" stopColor="#a786d4" />
          <stop offset="100%" stopColor="#564a8c" />
        </linearGradient>
      </defs>

      {/* 1. Serene Anime Sunset Sky */}
      <rect x={0} y={0} width={1080} height={1920} fill="url(#animeSky)" />

      {/* Warm luminous sun on left balancing the right-third subject */}
      <circle cx={320} cy={880} r={260} fill="url(#sunGlow)" />
      <circle cx={320} cy={880} r={82} fill={ANIME_PAL.sunCore} />

      {/* Soft distant pastel anime horizon mist */}
      <path
        d="M -60 1120 Q 240 1050 540 1110 T 1140 1080 L 1140 1920 L -60 1920 Z"
        fill="#6b619e"
        opacity={0.45}
      />

      {/* 2. CLUTTER LAYER (Frame 0 saturated scene -> glides & fades away cleanly mid-audio!) */}
      {clutterOpacity > 0.01 && (
        <g opacity={clutterOpacity}>
          {/* Busy crowded background mountains & fortress silhouettes */}
          <g transform={`translate(0, ${(clutterSlide * 0.4).toFixed(1)})`}>
            <polygon points="-40,1240 220,680 490,1240" fill="url(#distantPeak)" stroke={ANIME_PAL.ink} strokeWidth={4} />
            <polygon points="360,1260 660,560 980,1260" fill="url(#distantPeak)" stroke={ANIME_PAL.ink} strokeWidth={4} />
            <polygon points="680,1240 960,700 1180,1240" fill="#635396" stroke={ANIME_PAL.ink} strokeWidth={4} />
            {/* Distracting castle ruins */}
            <path
              d="M 760 960 L 760 800 L 800 800 L 800 840 L 840 840 L 840 760 L 900 760 L 900 850 L 950 850 L 950 960 Z"
              fill="#3d3866"
              stroke={ANIME_PAL.ink}
              strokeWidth={4}
            />
          </g>

          {/* Heavy crowded sunset clouds */}
          <g transform={`translate(${(-clutterSlide * 0.5).toFixed(1)}, 0)`}>
            <ellipse cx={260} cy={430} rx={210} ry={52} fill="#e87a90" stroke={ANIME_PAL.ink} strokeWidth={3} />
            <ellipse cx={780} cy={380} rx={240} ry={58} fill="#d66c8e" stroke={ANIME_PAL.ink} strokeWidth={3} />
            <ellipse cx={540} cy={560} rx={280} ry={46} fill="#f29b7e" stroke={ANIME_PAL.ink} strokeWidth={3} />
          </g>

          {/* Overhanging crimson autumn maple branches crowding top & left (inspired by estilo_anime_01) */}
          <g transform={`translate(${(-clutterSlide).toFixed(1)}, ${(-clutterSlide * 0.6).toFixed(1)})`}>
            <path d="M -30 980 Q 40 520 120 260 Q 320 210 620 180" fill="none" stroke="#241729" strokeWidth={34} strokeLinecap="round" />
            <path d="M 100 320 Q 260 400 440 360" fill="none" stroke="#241729" strokeWidth={18} strokeLinecap="round" />
            {[
              [90, 220, 125], [250, 170, 145], [440, 195, 130], [610, 170, 110],
              [190, 340, 105], [380, 355, 115], [530, 310, 95],
            ].map(([cx, cy, r], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r={r} fill={idx % 2 === 0 ? ANIME_PAL.mapleDark : ANIME_PAL.mapleMid} stroke={ANIME_PAL.ink} strokeWidth={4} />
                <circle cx={cx + 22} cy={cy - 18} r={r * 0.58} fill={ANIME_PAL.mapleHi} opacity={0.75} />
              </g>
            ))}
          </g>

          {/* Crowded right-side dark pines & foreground rocks */}
          <g transform={`translate(${clutterSlide.toFixed(1)}, 0)`}>
            {[840, 930, 1010, 120, 210].map((px, idx) => (
              <polygon
                key={idx}
                points={`${px},740 ${px - 85},1260 ${px + 85},1260`}
                fill={idx % 2 === 0 ? '#1f2b4d' : '#2a3a63'}
                stroke={ANIME_PAL.ink}
                strokeWidth={4}
              />
            ))}
          </g>
        </g>
      )}

      {/* 3. CLEAN SNOWY CLIFF & LONE ANIME TRAVELER SUBJECT (cel-shaded, warm golden rim light) */}
      <g>
        {/* Minimal snowy cliff ridge */}
        <path
          d={`M -40 1260 Q ${subjectX - 240} 1180 ${subjectX} 1140 Q ${subjectX + 260} 1180 1120 1260 L 1120 1920 L -40 1920 Z`}
          fill={ANIME_PAL.cliff}
          stroke={ANIME_PAL.ink}
          strokeWidth={5}
        />
        <path
          d={`M -40 1260 Q ${subjectX - 240} 1180 ${subjectX} 1140 Q ${subjectX + 260} 1180 1120 1260 L 1120 1320 Q ${subjectX} 1230 -40 1320 Z`}
          fill="url(#snowRidge)"
          stroke={ANIME_PAL.ink}
          strokeWidth={4}
        />

        {/* Cel-shaded anime traveler silhouette sitting on the snowy ridge (inspired by estilo_anime_01 & 02) */}
        <g transform={`translate(${subjectX.toFixed(1)}, 1142)`}>
          {/* Soft shadow on snow */}
          <ellipse cx={0} cy={8} rx={78} ry={16} fill="#313961" opacity={0.55} />

          {/* Flowing crimson scarf waving gently in the wind */}
          <path
            d={`M -16 -92 Q -88 ${-88 + scarfWave} -156 ${-62 + scarfWave * 1.3} L -144 ${-34 + scarfWave * 1.2} Q -82 ${-60 + scarfWave * 0.8} -14 -68 Z`}
            fill={ANIME_PAL.scarf}
            stroke={ANIME_PAL.ink}
            strokeWidth={5}
            strokeLinejoin="round"
          />

          {/* Cobalt blue winter jacket + warm golden rim highlight */}
          <path
            d="M -46 -86 Q -56 -32 -44 6 L 44 6 Q 56 -34 42 -86 Z"
            fill={ANIME_PAL.jacket}
            stroke={ANIME_PAL.ink}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path
            d="M -44 -82 Q -48 -36 -38 2 L -20 2 Q -26 -36 -24 -82 Z"
            fill={ANIME_PAL.jacketHi}
            opacity={0.7}
          />

          {/* Brown adventure backpack */}
          <rect x={-30} y={-72} width={54} height={64} rx={14} fill="#7a5244" stroke={ANIME_PAL.ink} strokeWidth={5} />
          <rect x={-22} y={-56} width={38} height={20} rx={6} fill="#966857" stroke={ANIME_PAL.ink} strokeWidth={3} />

          {/* Crimson scarf collar */}
          <ellipse cx={0} cy={-86} rx={36} ry={16} fill={ANIME_PAL.scarf} stroke={ANIME_PAL.ink} strokeWidth={5} />

          {/* Flowing copper-red anime hair (warm sunset rim highlight!) */}
          <path
            d={`M -42 -118 Q -48 -172 0 -174 Q 48 -172 44 -116 Q 48 -84 26 -76 Q 0 -72 -28 -78 Q -58 ${-82 + scarfWave * 0.4} -72 ${-98 + scarfWave * 0.5} Q -48 -100 -42 -118 Z`}
            fill={ANIME_PAL.hair}
            stroke={ANIME_PAL.ink}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          {/* Warm golden rim light on hair */}
          <path
            d="M -34 -128 Q -34 -162 -4 -166 Q -18 -144 -18 -116 Z"
            fill={ANIME_PAL.hairHi}
            opacity={0.85}
          />
        </g>
      </g>

      {/* 4. Floating Golden Anime Light Motes & Drifting Autumn Petals */}
      <g>
        {motes.map(([mx, my, r], idx) => {
          const y = my - ((frame * (0.7 + (idx % 3) * 0.25)) % 140);
          const op = 0.45 + Math.sin(frame * 0.12 + idx) * 0.35;
          return <circle key={idx} cx={mx} cy={y} r={r} fill={ANIME_PAL.gold} opacity={op.toFixed(2)} />;
        })}
        {petals.map(([px, py], idx) => {
          const x = (px + leafDrift * (0.8 + idx * 0.12)) % 1140 - 30;
          const y = (py + leafDrift * 0.55 + Math.sin(frame * 0.08 + idx) * 24) % 1200;
          return (
            <ellipse
              key={idx}
              cx={x}
              cy={y}
              rx={11}
              ry={5}
              fill={ANIME_PAL.mapleHi}
              stroke={ANIME_PAL.ink}
              strokeWidth={2}
              transform={`rotate(${(frame * 3 + idx * 50) % 360} ${x} ${y})`}
              opacity={0.85}
            />
          );
        })}
      </g>
    </svg>
  );
};
