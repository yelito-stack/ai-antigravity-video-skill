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

export type AnimeTopic =
  | 'que_es_cuadricula'
  | 'mito_camara'
  | 'regla_tercios'
  | 'horizonte_recto'
  | 'lineas_guia'
  | 'espacio_negativo'
  | 'baja_la_camara';

interface AnimeSceneProps {
  topic: AnimeTopic;
  progress: number; // 0 = problem state (frame 0), 1 = solved state
  camScale: number;
  camPanX: number;
  frame: number;
}

const AnimeTraveler: React.FC<{ x: number; y: number; scale?: number; frame: number; standing?: boolean }> = ({
  x,
  y,
  scale = 1,
  frame,
  standing = false,
}) => {
  const scarfWave = Math.sin(frame * 0.14) * 10;
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <ellipse cx={0} cy={8} rx={standing ? 64 : 78} ry={16} fill="#313961" opacity={0.55} />
      {/* Flowing crimson scarf */}
      <path
        d={`M -16 ${standing ? -148 : -92} Q -88 ${(standing ? -144 : -88) + scarfWave} -158 ${(standing ? -118 : -62) + scarfWave * 1.3} L -146 ${(standing ? -90 : -34) + scarfWave * 1.2} Q -82 ${(standing ? -116 : -60) + scarfWave * 0.8} -14 ${standing ? -124 : -68} Z`}
        fill={ANIME_PAL.scarf}
        stroke={ANIME_PAL.ink}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      {standing && (
        <>
          <rect x={-26} y={-58} width={20} height={62} rx={8} fill="#1f2542" stroke={ANIME_PAL.ink} strokeWidth={5} />
          <rect x={6} y={-58} width={20} height={62} rx={8} fill="#1f2542" stroke={ANIME_PAL.ink} strokeWidth={5} />
        </>
      )}
      {/* Cobalt blue winter jacket */}
      <path
        d={
          standing
            ? 'M -44 -142 Q -52 -92 -40 -52 L 40 -52 Q 52 -92 44 -142 Z'
            : 'M -46 -86 Q -56 -32 -44 6 L 44 6 Q 56 -34 42 -86 Z'
        }
        fill={ANIME_PAL.jacket}
        stroke={ANIME_PAL.ink}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path
        d={
          standing
            ? 'M -42 -138 Q -46 -94 -36 -56 L -18 -56 Q -24 -94 -22 -138 Z'
            : 'M -44 -82 Q -48 -36 -38 2 L -20 2 Q -26 -36 -24 -82 Z'
        }
        fill={ANIME_PAL.jacketHi}
        opacity={0.72}
      />
      {/* Backpack */}
      <rect
        x={-28}
        y={standing ? -128 : -72}
        width={52}
        height={60}
        rx={14}
        fill="#7a5244"
        stroke={ANIME_PAL.ink}
        strokeWidth={5}
      />
      <rect
        x={-20}
        y={standing ? -112 : -56}
        width={36}
        height={18}
        rx={6}
        fill="#966857"
        stroke={ANIME_PAL.ink}
        strokeWidth={3}
      />
      {/* Scarf collar */}
      <ellipse cx={0} cy={standing ? -142 : -86} rx={36} ry={16} fill={ANIME_PAL.scarf} stroke={ANIME_PAL.ink} strokeWidth={5} />
      {/* Copper-red anime hair */}
      <path
        d={`M -42 ${standing ? -174 : -118} Q -48 ${standing ? -228 : -172} 0 ${standing ? -230 : -174} Q 48 ${standing ? -228 : -172} 44 ${standing ? -172 : -116} Q 48 ${standing ? -140 : -84} 26 ${standing ? -132 : -76} Q 0 ${standing ? -128 : -72} -28 ${standing ? -134 : -78} Q -58 ${(standing ? -138 : -82) + scarfWave * 0.4} -72 ${(standing ? -154 : -98) + scarfWave * 0.5} Q -48 ${standing ? -156 : -100} -42 ${standing ? -174 : -118} Z`}
        fill={ANIME_PAL.hair}
        stroke={ANIME_PAL.ink}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path
        d={`M -34 ${standing ? -184 : -128} Q -34 ${standing ? -218 : -162} -4 ${standing ? -222 : -166} Q -18 ${standing ? -200 : -144} -18 ${standing ? -172 : -116} Z`}
        fill={ANIME_PAL.hairHi}
        opacity={0.85}
      />
    </g>
  );
};

export const AnimeScene: React.FC<AnimeSceneProps> = ({ topic, progress, camScale, camPanX, frame }) => {
  const leafDrift = frame * 2.2;
  const motes = [
    [180, 320, 6], [340, 480, 8], [860, 380, 7], [620, 260, 5],
    [940, 640, 9], [260, 720, 6], [780, 520, 5], [460, 340, 7],
  ];
  const petals = [
    [140, 220], [420, 160], [760, 280], [920, 420], [310, 540],
  ];

  // Topic-specific transforms
  const tiltDeg = topic === 'horizonte_recto' ? interpolate(progress, [0, 1], [-8.5, 0]) : 0;
  const horizonY = topic === 'horizonte_recto' ? interpolate(progress, [0, 1], [960, 1280]) : 1140;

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

        <linearGradient id="lakeWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e88a9e" />
          <stop offset="35%" stopColor="#6c5ea3" />
          <stop offset="100%" stopColor="#21274a" />
        </linearGradient>
      </defs>

      {/* Base Sky */}
      <rect x={-200} y={-200} width={1480} height={2320} fill="url(#animeSky)" />

      {/* ─── TOPIC: MITO CÁMARA CARA ─── */}
      {topic === 'mito_camara' && (() => {
        const expensiveOp = Math.max(0, 1 - progress * 1.45);
        const expensiveScale = interpolate(progress, [0, 1], [1, 0.78]);
        const duoOp = Math.min(1, Math.max(0, (progress - 0.15) * 1.35));
        const duoScale = interpolate(duoOp, [0, 1], [0.82, 1]);
        const floatY = Math.sin(frame * 0.1) * 8;
        return (
          <g>
            {/* Soft twilight mountain horizon glow */}
            <circle cx={540} cy={880} r={340} fill="url(#sunGlow)" opacity={0.85} />
            <path d="M -40 1240 Q 260 1120 540 1200 T 1120 1160 L 1120 1920 L -40 1920 Z" fill="#2c2d52" stroke={ANIME_PAL.ink} strokeWidth={5} />

            {/* ACT 1 (Frame 0): Giant expensive pro camera surrounded by high price tags */}
            {expensiveOp > 0.01 && (
              <g opacity={expensiveOp} transform={`translate(540, ${(920 + floatY * 0.5).toFixed(1)}) scale(${expensiveScale.toFixed(3)})`}>
                {/* Massive pro DSLR body */}
                <rect x={-230} y={-145} width={460} height={280} rx={28} fill="#252438" stroke={ANIME_PAL.ink} strokeWidth={8} />
                {/* Pentaprism & hot shoe */}
                <path d="M -95 -145 L -65 -215 L 65 -215 L 95 -145 Z" fill="#32314a" stroke={ANIME_PAL.ink} strokeWidth={8} strokeLinejoin="round" />
                <rect x={-40} y={-232} width={80} height={18} rx={4} fill="#5c5e7d" stroke={ANIME_PAL.ink} strokeWidth={5} />
                {/* Grip & shutter dial */}
                <rect x={145} y={-172} width={54} height={28} rx={8} fill="#4b4d6b" stroke={ANIME_PAL.ink} strokeWidth={5} />
                <rect x={-215} y={-130} width={72} height={250} rx={18} fill="#1b1a2b" />
                {/* Giant telephoto lens */}
                <circle cx={15} cy={10} r={148} fill="#1a1929" stroke={ANIME_PAL.ink} strokeWidth={8} />
                <circle cx={15} cy={10} r={126} fill="#2c2d45" stroke={ANIME_PAL.red} strokeWidth={7} />
                <circle cx={15} cy={10} r={96} fill="#18223d" stroke={ANIME_PAL.ink} strokeWidth={6} />
                <circle cx={15} cy={10} r={66} fill="#2d4c7a" opacity={0.85} />
                {/* Anime glass reflection */}
                <ellipse cx={-18} cy={-26} rx={26} ry={14} fill="#a8e4ff" opacity={0.75} transform="rotate(-30 -18 -26)" />
                <circle cx={46} cy={38} r={10} fill="#ffffff" opacity={0.65} />

                {/* Floating high price tags around the giant camera */}
                {[
                  { x: -245, y: -185, rot: -14, label: '$4,999' },
                  { x: 240, y: -170, rot: 12, label: '$3,500' },
                  { x: -260, y: 120, rot: 9, label: '$$$' },
                  { x: 250, y: 135, rot: -11, label: 'PRO $$$' },
                ].map((tag, i) => (
                  <g
                    key={i}
                    transform={`translate(${tag.x}, ${(tag.y + Math.sin(frame * 0.14 + i) * 7).toFixed(1)}) rotate(${tag.rot})`}
                  >
                    <rect x={-96} y={-36} width={192} height={72} rx={14} fill="#ff4d5e" stroke={ANIME_PAL.ink} strokeWidth={6} />
                    <circle cx={-74} cy={0} r={8} fill="#fff9ef" stroke={ANIME_PAL.ink} strokeWidth={3} />
                    <text
                      x={10}
                      y={12}
                      textAnchor="middle"
                      fill="#fff9ef"
                      fontFamily="'Montserrat', sans-serif"
                      fontWeight="900"
                      fontSize="34"
                    >
                      {tag.label}
                    </text>
                  </g>
                ))}
              </g>
            )}

            {/* ACT 2 & 3: Smartphone + Simple Compact Camera side by side glowing with golden light */}
            {duoOp > 0.01 && (
              <g opacity={duoOp} transform={`translate(540, ${(930 + floatY * 0.4).toFixed(1)}) scale(${duoScale.toFixed(3)})`}>
                {/* Warm golden highlight halos behind both devices */}
                <circle cx={-195} cy={0} r={180} fill="url(#sunGlow)" opacity={0.65} />
                <circle cx={195} cy={0} r={180} fill="url(#sunGlow)" opacity={0.65} />

                {/* LEFT: Sleek cel-shaded Smartphone */}
                <g transform="translate(-195, 0)">
                  <rect x={-96} y={-168} width={192} height={336} rx={30} fill="#1f233b" stroke={ANIME_PAL.ink} strokeWidth={8} />
                  {/* Smartphone screen showing mini sunset photo + tiny grid */}
                  <rect x={-80} y={-146} width={160} height={292} rx={16} fill="url(#animeSky)" stroke={ANIME_PAL.ink} strokeWidth={4} />
                  <circle cx={-22} cy={-30} r={24} fill={ANIME_PAL.sunCore} />
                  <polygon points="-80,146 -10,18 80,146" fill="#635396" opacity={0.85} />
                  <line x1={-27} y1={-146} x2={-27} y2={146} stroke="#ffffff" strokeWidth={2.5} opacity={0.85} />
                  <line x1={27} y1={-146} x2={27} y2={146} stroke="#ffffff" strokeWidth={2.5} opacity={0.85} />
                  <line x1={-80} y1={-48} x2={80} y2={-48} stroke="#ffffff" strokeWidth={2.5} opacity={0.85} />
                  <line x1={-80} y1={48} x2={80} y2={48} stroke="#ffffff" strokeWidth={2.5} opacity={0.85} />
                  {/* Camera notch & home pill */}
                  <rect x={-26} y={-138} width={52} height={10} rx={5} fill="#14101d" />
                  <rect x={-32} y={132} width={64} height={6} rx={3} fill="#ffffff" opacity={0.75} />
                </g>

                {/* RIGHT: Simple Compact Camera */}
                <g transform="translate(195, 10)">
                  <rect x={-142} y={-98} width={284} height={196} rx={26} fill="#3a4b73" stroke={ANIME_PAL.ink} strokeWidth={8} />
                  <rect x={-142} y={-44} width={284} height={98} fill="#252c4a" />
                  {/* Shutter button & flash */}
                  <rect x={70} y={-118} width={44} height={20} rx={6} fill={ANIME_PAL.gold} stroke={ANIME_PAL.ink} strokeWidth={5} />
                  <rect x={-112} y={-78} width={44} height={22} rx={6} fill="#fff9cf" stroke={ANIME_PAL.ink} strokeWidth={4} />
                  {/* Compact lens */}
                  <circle cx={14} cy={6} r={70} fill="#1a1c30" stroke={ANIME_PAL.ink} strokeWidth={7} />
                  <circle cx={14} cy={6} r={50} fill="#2c4d7d" stroke={ANIME_PAL.gold} strokeWidth={4} />
                  <ellipse cx={-4} cy={-12} rx={16} ry={9} fill="#a8e4ff" opacity={0.8} transform="rotate(-30 -4 -12)" />
                </g>
              </g>
            )}
          </g>
        );
      })()}

      {/* ─── TOPIC 0 & 1: LA CUADRÍCULA 3x3 & REGLA DE TERCIOS ─── */}
      {(topic === 'que_es_cuadricula' || topic === 'regla_tercios') && (() => {
        const subjectX = topic === 'que_es_cuadricula' ? 720 : interpolate(progress, [0, 1], [540, 720]);
        const sunX = topic === 'que_es_cuadricula' ? 340 : interpolate(progress, [0, 1], [540, 340]);
        return (
          <g>
            <circle cx={sunX} cy={830} r={250} fill="url(#sunGlow)" />
            <circle cx={sunX} cy={830} r={80} fill={ANIME_PAL.sunCore} />
            {/* Soft distant mountains */}
            <polygon points="-60,1220 260,790 610,1220" fill="url(#distantPeak)" opacity={0.72} stroke={ANIME_PAL.ink} strokeWidth={4} />
            <polygon points="460,1240 840,740 1160,1240" fill="url(#distantPeak)" opacity={0.82} stroke={ANIME_PAL.ink} strokeWidth={4} />
            {/* Snowy cliff */}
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
            <AnimeTraveler x={subjectX} y={1142} frame={frame} />
          </g>
        );
      })()}

      {/* ─── TOPIC 2: HORIZONTE RECTO ─── */}
      {topic === 'horizonte_recto' && (
        <g transform={`rotate(${tiltDeg.toFixed(2)} 540 ${horizonY.toFixed(1)})`}>
          {/* Warm sunset sky above horizon */}
          <rect x={-300} y={-400} width={1680} height={horizonY + 410} fill="url(#animeSky)" />
          {/* Luminous sun sitting right above the horizon */}
          <circle cx={360} cy={horizonY - 120} r={240} fill="url(#sunGlow)" />
          <circle cx={360} cy={horizonY - 120} r={78} fill={ANIME_PAL.sunCore} />
          {/* Distant anime mountain silhouette resting on horizon */}
          <polygon
            points={`-200,${horizonY} 160,${horizonY - 260} 520,${horizonY}`}
            fill="#8869b8"
            stroke={ANIME_PAL.ink}
            strokeWidth={4}
          />
          <polygon
            points={`340,${horizonY} 720,${horizonY - 360} 1180,${horizonY}`}
            fill="url(#distantPeak)"
            stroke={ANIME_PAL.ink}
            strokeWidth={4}
          />
          {/* Calm twilight alpine lake below the horizon */}
          <rect x={-300} y={horizonY} width={1680} height={1100} fill="url(#lakeWater)" />
          <line x1={-300} y1={horizonY} x2={1380} y2={horizonY} stroke={ANIME_PAL.skyGold} strokeWidth={6} />
          {/* Sun reflection shimmer on the water */}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={360 - (70 - i * 11)}
              y={horizonY + 26 + i * 32}
              width={(70 - i * 11) * 2}
              height={10}
              rx={5}
              fill={ANIME_PAL.sunCore}
              opacity={(0.7 - i * 0.12).toFixed(2)}
            />
          ))}
        </g>
      )}

      {/* ─── TOPIC 3: LÍNEAS GUÍA ─── */}
      {topic === 'lineas_guia' && (() => {
        const clutterOp = Math.max(0, 1 - progress * 1.4);
        const pathOp = Math.min(1, progress * 1.3);
        return (
          <g>
            <circle cx={540} cy={780} r={240} fill="url(#sunGlow)" />
            <circle cx={540} cy={780} r={74} fill={ANIME_PAL.sunCore} />
            {/* Distant hills */}
            <path d="M -40 1040 Q 260 880 540 990 T 1120 960 L 1120 1920 L -40 1920 Z" fill="#5e4c8f" stroke={ANIME_PAL.ink} strokeWidth={4} />
            {/* Valley ground */}
            <rect x={0} y={1020} width={1080} height={900} fill="#252c4d" />

            {/* Frame 0: cluttered directionless rocks & uneven trees */}
            {clutterOp > 0.01 && (
              <g opacity={clutterOp}>
                {[
                  [140, 1220, 110, 60], [880, 1180, 130, 70], [280, 1460, 150, 75],
                  [780, 1420, 140, 68], [460, 1300, 110, 50], [160, 1660, 160, 80],
                ].map(([rx, ry, rw, rh], i) => (
                  <ellipse key={i} cx={rx} cy={ry} rx={rw} ry={rh} fill="#39406b" stroke={ANIME_PAL.ink} strokeWidth={4} />
                ))}
                {[120, 960, 260, 820, 380, 720].map((px, i) => (
                  <polygon
                    key={i}
                    points={`${px},${900 + (i % 3) * 80} ${px - 65},${1220 + (i % 3) * 80} ${px + 65},${1220 + (i % 3) * 80}`}
                    fill="#1b2645"
                    stroke={ANIME_PAL.ink}
                    strokeWidth={4}
                  />
                ))}
              </g>
            )}

            {/* Solved: converging anime wooden boardwalk + glowing stone pathway pointing straight to the traveler! */}
            {pathOp > 0.01 && (
              <g opacity={pathOp}>
                {/* Perspective road / boardwalk */}
                <polygon points="480,1040 600,1040 1040,1920 40,1920" fill="#463a6b" stroke={ANIME_PAL.ink} strokeWidth={5} />
                <polygon points="500,1040 580,1040 940,1920 140,1920" fill="#8b6fa8" stroke={ANIME_PAL.ink} strokeWidth={4} />
                {/* Perspective boardwalk planks */}
                {[0.12, 0.24, 0.38, 0.54, 0.72, 0.9].map((f, i) => {
                  const y = interpolate(f, [0, 1], [1060, 1900]);
                  const hw = interpolate(f, [0, 1], [50, 440]);
                  return <line key={i} x1={540 - hw} y1={y} x2={540 + hw} y2={y} stroke={ANIME_PAL.ink} strokeWidth={4} opacity={0.65} />;
                })}
                {/* Wooden railing posts on both sides */}
                <line x1={40} y1={1820} x2={475} y2={1010} stroke="#2a1d38" strokeWidth={18} />
                <line x1={1040} y1={1820} x2={605} y2={1010} stroke="#2a1d38" strokeWidth={18} />
                <line x1={40} y1={1820} x2={475} y2={1010} stroke={ANIME_PAL.mapleHi} strokeWidth={6} />
                <line x1={1040} y1={1820} x2={605} y2={1010} stroke={ANIME_PAL.mapleHi} strokeWidth={6} />
              </g>
            )}

            {/* Small traveler standing at the exact convergence focal point */}
            <AnimeTraveler x={540} y={1060} scale={0.76} standing frame={frame} />
          </g>
        );
      })()}

      {/* ─── TOPIC 4: ESPACIO NEGATIVO ─── */}
      {topic === 'espacio_negativo' && (() => {
        const clutterOp = Math.max(0, 1 - progress);
        const clutterSlide = interpolate(clutterOp, [0, 1], [180, 0]);
        const subjectX = interpolate(progress, [0, 1], [540, 720]);
        return (
          <g>
            <circle cx={320} cy={880} r={260} fill="url(#sunGlow)" />
            <circle cx={320} cy={880} r={82} fill={ANIME_PAL.sunCore} />
            <path d="M -60 1120 Q 240 1050 540 1110 T 1140 1080 L 1140 1920 L -60 1920 Z" fill="#6b619e" opacity={0.45} />

            {clutterOp > 0.01 && (
              <g opacity={clutterOp}>
                <g transform={`translate(0, ${(clutterSlide * 0.4).toFixed(1)})`}>
                  <polygon points="-40,1240 220,680 490,1240" fill="url(#distantPeak)" stroke={ANIME_PAL.ink} strokeWidth={4} />
                  <polygon points="360,1260 660,560 980,1260" fill="url(#distantPeak)" stroke={ANIME_PAL.ink} strokeWidth={4} />
                  <polygon points="680,1240 960,700 1180,1240" fill="#635396" stroke={ANIME_PAL.ink} strokeWidth={4} />
                  <path
                    d="M 760 960 L 760 800 L 800 800 L 800 840 L 840 840 L 840 760 L 900 760 L 900 850 L 950 850 L 950 960 Z"
                    fill="#3d3866"
                    stroke={ANIME_PAL.ink}
                    strokeWidth={4}
                  />
                </g>
                <g transform={`translate(${(-clutterSlide * 0.5).toFixed(1)}, 0)`}>
                  <ellipse cx={260} cy={430} rx={210} ry={52} fill="#e87a90" stroke={ANIME_PAL.ink} strokeWidth={3} />
                  <ellipse cx={780} cy={380} rx={240} ry={58} fill="#d66c8e" stroke={ANIME_PAL.ink} strokeWidth={3} />
                  <ellipse cx={540} cy={560} rx={280} ry={46} fill="#f29b7e" stroke={ANIME_PAL.ink} strokeWidth={3} />
                </g>
                <g transform={`translate(${(-clutterSlide).toFixed(1)}, ${(-clutterSlide * 0.6).toFixed(1)})`}>
                  <path d="M -30 980 Q 40 520 120 260 Q 320 210 620 180" fill="none" stroke="#241729" strokeWidth={34} strokeLinecap="round" />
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
            <AnimeTraveler x={subjectX} y={1142} frame={frame} />
          </g>
        );
      })()}

      {/* ─── TOPIC 5: ÁNGULO BAJO (BAJA LA CÁMARA) ─── */}
      {topic === 'baja_la_camara' && (() => {
        // Frame 0: high/eye-level flat downward perspective (horizon high at y=680, ground dominates, small flat subject)
        // Solved: low ground-level heroic upward perspective (horizon drops to y=1320, towering epic subject against sky + sunbeams!)
        const hY = interpolate(progress, [0, 1], [680, 1340]);
        const heroScale = interpolate(progress, [0, 1], [0.72, 1.55]);
        const heroY = interpolate(progress, [0, 1], [1080, 1260]);
        const sunY = interpolate(progress, [0, 1], [520, 860]);
        return (
          <g>
            <circle cx={540} cy={sunY} r={320} fill="url(#sunGlow)" />
            <circle cx={540} cy={sunY} r={105} fill={ANIME_PAL.sunCore} />

            {/* Epic anime low-angle sunbeams radiating behind hero when camera drops low */}
            {progress > 0.2 && (
              <g opacity={((progress - 0.2) * 0.45).toFixed(2)}>
                {[-48, -28, -10, 10, 28, 48].map((ang, i) => (
                  <polygon
                    key={i}
                    points="540,940 460,-100 620,-100"
                    fill={ANIME_PAL.skyGold}
                    transform={`rotate(${ang} 540 940)`}
                  />
                ))}
              </g>
            )}

            {/* Ground plane dropping low as camera goes down to ground level */}
            <rect x={-40} y={hY} width={1160} height={1920 - hY + 80} fill="#2a3256" stroke={ANIME_PAL.ink} strokeWidth={5} />
            <path d={`M -40 ${hY} Q 540 ${hY - 36} 1120 ${hY} L 1120 ${hY + 70} Q 540 ${hY + 26} -40 ${hY + 70} Z`} fill="url(#snowRidge)" />

            {/* Ground perspective lines that tilt dramatically upward as camera lowers */}
            {[-380, -180, 180, 380].map((dx, i) => (
              <line
                key={i}
                x1={540 + dx * 0.25}
                y1={hY}
                x2={540 + dx * 1.9}
                y2={1920}
                stroke="#434d7a"
                strokeWidth={4}
                opacity={0.55}
              />
            ))}

            {/* Towering anime hero standing tall against the golden sky */}
            <AnimeTraveler x={540} y={heroY} scale={heroScale} standing frame={frame} />
          </g>
        );
      })()}

      {/* Floating Golden Anime Light Motes & Drifting Autumn Petals */}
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
              opacity={0.8}
            />
          );
        })}
      </g>
    </svg>
  );
};
