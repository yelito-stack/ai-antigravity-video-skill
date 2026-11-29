import React from 'react';
import { ANIME_PAL } from './AnimeScene';

interface AnimeHudProps {
  gridProgress: number;
  dotsScale: number;
  focusX: number;
  focusY: number;
  focusColor: string;
  crossScale: number;
  checkScale: number;
  badgeText: string;
  badgeScale: number;
  frame: number;
}

export const AnimeHud: React.FC<AnimeHudProps> = ({
  gridProgress,
  dotsScale,
  focusX,
  focusY,
  focusColor,
  crossScale,
  checkScale,
  badgeText,
  badgeScale,
  frame,
}) => {
  const pulse = 1 + Math.sin(frame * 0.2) * 0.08;
  const sz = 104;
  const arm = 30;
  const x0 = focusX - sz, x1 = focusX + sz, y0 = focusY - sz, y1 = focusY + sz;
  const brackets = [
    `M ${x0} ${y0 + arm} L ${x0} ${y0} L ${x0 + arm} ${y0}`,
    `M ${x1 - arm} ${y0} L ${x1} ${y0} L ${x1} ${y0 + arm}`,
    `M ${x0} ${y1 - arm} L ${x0} ${y1} L ${x0 + arm} ${y1}`,
    `M ${x1 - arm} ${y1} L ${x1} ${y1} L ${x1} ${y1 - arm}`,
  ];

  const points: [number, number][] = [
    [360, 640], [720, 640],
    [360, 1280], [720, 1280],
  ];

  return (
    <>
      {/* Subtle dark scrim separating guides & anime captions from bright sunset */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(16, 12, 28, 0.22)',
          pointerEvents: 'none',
        }}
      />

      <svg
        viewBox="0 0 1080 1920"
        width={1080}
        height={1920}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* High-contrast 3x3 guide lines: 4px white core + 2px solid black border (8px black underlay) */}
        {gridProgress > 0.01 && (
          <g opacity={Math.min(1, gridProgress)}>
            {[360, 720].map((x) => (
              <React.Fragment key={x}>
                <line x1={x} y1={0} x2={x} y2={Math.round(1920 * gridProgress)} stroke="#000000" strokeWidth={8} />
                <line x1={x} y1={0} x2={x} y2={Math.round(1920 * gridProgress)} stroke="#ffffff" strokeWidth={4} />
              </React.Fragment>
            ))}
            {[640, 1280].map((y) => (
              <React.Fragment key={y}>
                <line x1={0} y1={y} x2={Math.round(1080 * gridProgress)} y2={y} stroke="#000000" strokeWidth={8} />
                <line x1={0} y1={y} x2={Math.round(1080 * gridProgress)} y2={y} stroke="#ffffff" strokeWidth={4} />
              </React.Fragment>
            ))}
          </g>
        )}

        {/* Golden/cyan intersection power points */}
        {dotsScale > 0.01 &&
          points.map(([px, py], idx) => {
            const isActive = idx === 3;
            const col = isActive ? ANIME_PAL.gold : '#ffffff';
            const ro = (isActive ? 32 : 20) * dotsScale * pulse;
            const ri = (isActive ? 14 : 10) * dotsScale;
            return (
              <g key={idx}>
                <circle cx={px} cy={py} r={ro} fill={col} opacity={0.3} />
                <circle cx={px} cy={py} r={ri} fill={col} stroke="#000000" strokeWidth={5} />
              </g>
            );
          })}

        {/* Rounded anime focus brackets */}
        {brackets.map((d, i) => (
          <React.Fragment key={i}>
            <path d={d} fill="none" stroke="#000000" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} fill="none" stroke={focusColor} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </React.Fragment>
        ))}

        {/* Red X alert right from frame 0 */}
        {crossScale > 0.01 && (
          <g transform={`translate(${focusX}, ${focusY - 165}) scale(${crossScale.toFixed(3)})`}>
            <circle cx={0} cy={0} r={52} fill="#1d1426" stroke={ANIME_PAL.red} strokeWidth={7} />
            <path d="M -22 -22 L 22 22 M 22 -22 L -22 22" stroke={ANIME_PAL.red} strokeWidth={11} strokeLinecap="round" />
          </g>
        )}

        {/* Emerald Green Checkmark popping in with spring() */}
        {checkScale > 0.01 && (
          <g transform={`translate(${focusX}, ${focusY - 165}) scale(${checkScale.toFixed(3)})`}>
            <circle cx={0} cy={0} r={54} fill="#1d1426" stroke={ANIME_PAL.green} strokeWidth={7} />
            <path d="M -24 2 L -6 20 L 26 -18" fill="none" stroke={ANIME_PAL.green} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </svg>

      {/* Top anime/manga camera telemetry & title pill (TikTok safe zone: top >= 190px, side margins >= 60px) */}
      <div
        style={{
          position: 'absolute',
          top: 190,
          left: 60,
          right: 60,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 800,
            fontSize: 28,
            letterSpacing: 1.5,
            color: '#fff9ef',
            background: 'rgba(24, 18, 36, 0.82)',
            border: '3px solid rgba(255, 255, 255, 0.35)',
            borderRadius: 14,
            padding: '10px 20px',
            boxShadow: '0 4px 0 #140f1e',
          }}
        >
          ⚡ AUTO
        </div>

        <div
          style={{
            fontFamily: "'M PLUS Rounded 1c', 'Montserrat', sans-serif",
            fontWeight: 900,
            fontSize: 34,
            letterSpacing: 1,
            color: '#1b1426',
            background: ANIME_PAL.gold,
            border: '4px solid #1b1426',
            borderRadius: 18,
            boxShadow: '0 7px 0 #1b1426',
            padding: '10px 28px',
            transform: `scale(${badgeScale.toFixed(3)})`,
            opacity: Math.min(1, badgeScale),
          }}
        >
          {badgeText}
        </div>

        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 800,
            fontSize: 26,
            letterSpacing: 1,
            color: '#fff9ef',
            background: 'rgba(24, 18, 36, 0.82)',
            border: '3px solid rgba(255, 255, 255, 0.35)',
            borderRadius: 14,
            padding: '10px 18px',
            boxShadow: '0 4px 0 #140f1e',
          }}
        >
          f/1.8
        </div>
      </div>
    </>
  );
};
