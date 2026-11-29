import React from 'react';
import { PAL } from './PixelScene';

interface CameraHudProps {
  gridProgress: number;   // 0..1
  dotsScale: number;      // 0..1
  focusX: number;         // 540 (center) -> 720 (right third)
  focusY: number;
  focusColor: string;
  crossScale: number;     // > 0 from frame 0
  checkScale: number;     // pops in with spring()
  badgeText: string;
  badgeScale: number;
  frame: number;
}

export const CameraHud: React.FC<CameraHudProps> = ({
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
  const pulse = 1 + Math.sin(frame * 0.22) * 0.08;
  const sz = 92;
  const arm = 28;
  const x0 = focusX - sz, x1 = focusX + sz, y0 = focusY - sz, y1 = focusY + sz;
  const bracketPaths = [
    `M ${x0} ${y0 + arm} L ${x0} ${y0} L ${x0 + arm} ${y0}`,
    `M ${x1 - arm} ${y0} L ${x1} ${y0} L ${x1} ${y0 + arm}`,
    `M ${x0} ${y1 - arm} L ${x0} ${y1} L ${x0 + arm} ${y1}`,
    `M ${x1 - arm} ${y1} L ${x1} ${y1} L ${x1} ${y1 - arm}`,
  ];

  const powerPoints: [number, number][] = [
    [360, 640], [720, 640],
    [360, 1280], [720, 1280],
  ];

  return (
    <>
      {/* Subtle dark scrim (rgba(0,0,0,0.25)) separating background from guides & text */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.25)',
          pointerEvents: 'none',
        }}
      />

      {/* Pure SVG high-contrast camera HUD & 3x3 Rule-of-Thirds grid */}
      <svg
        viewBox="0 0 1080 1920"
        width={1080}
        height={1920}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* High-contrast 3x3 grid: 4px bright white core + 2px solid black border on each side (8px underlay) */}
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
          powerPoints.map(([px, py], idx) => {
            const isActive = idx === 3;
            const col = isActive ? PAL.cyan : PAL.gold;
            const ro = (isActive ? 34 : 22) * dotsScale * pulse;
            const ri = (isActive ? 16 : 11) * dotsScale;
            return (
              <g key={idx}>
                <rect x={px - ro} y={py - ro} width={ro * 2} height={ro * 2} fill={col} opacity={0.28} />
                <rect x={px - ri} y={py - ri} width={ri * 2} height={ri * 2} fill={col} stroke="#000000" strokeWidth={5} />
              </g>
            );
          })}

        {/* Square pixel focus reticle */}
        {bracketPaths.map((d, i) => (
          <React.Fragment key={i}>
            <path d={d} fill="none" stroke="#000000" strokeWidth={12} strokeLinecap="square" />
            <path d={d} fill="none" stroke={focusColor} strokeWidth={6} strokeLinecap="square" />
          </React.Fragment>
        ))}

        {/* Red X alert (visible right from frame 0!) */}
        {crossScale > 0.01 && (
          <g transform={`translate(${focusX}, ${focusY - 148}) scale(${crossScale.toFixed(3)})`}>
            <rect x={-46} y={-46} width={92} height={92} fill="#180e24" stroke={PAL.red} strokeWidth={6} />
            <path d="M -22 -22 L 22 22 M 22 -22 L -22 22" stroke={PAL.red} strokeWidth={11} strokeLinecap="square" />
          </g>
        )}

        {/* Green Checkmark (pops in with spring() when background clears) */}
        {checkScale > 0.01 && (
          <g transform={`translate(${focusX}, ${focusY - 148}) scale(${checkScale.toFixed(3)})`}>
            <rect x={-48} y={-48} width={96} height={96} fill="#180e24" stroke={PAL.green} strokeWidth={6} />
            <path d="M -24 2 L -6 20 L 26 -18" fill="none" stroke={PAL.green} strokeWidth={11} strokeLinecap="square" />
          </g>
        )}
      </svg>

      {/* Top camera telemetry & step badge (no bottom bar) */}
      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 56,
          right: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontFamily: "'VT323', monospace",
            fontSize: 40,
            letterSpacing: 2,
            color: 'rgba(255, 250, 240, 0.92)',
            background: 'rgba(22, 13, 30, 0.78)',
            border: '3px solid rgba(255, 255, 255, 0.25)',
            padding: '6px 18px',
            textShadow: '0 3px 0 rgba(0,0,0,0.7)',
          }}
        >
          ⚡ AUTO
        </div>

        <div
          style={{
            fontFamily: "'Pixelify Sans', monospace",
            fontWeight: 700,
            fontSize: 38,
            letterSpacing: 1,
            color: '#1a1124',
            background: PAL.gold,
            border: '4px solid #1a1124',
            boxShadow: '0 6px 0 #1a1124, inset 0 -4px 0 rgba(190,115,20,0.45)',
            padding: '10px 26px',
            textTransform: 'uppercase',
            transform: `scale(${badgeScale.toFixed(3)})`,
            opacity: Math.min(1, badgeScale),
          }}
        >
          {badgeText}
        </div>

        <div
          style={{
            fontFamily: "'VT323', monospace",
            fontSize: 40,
            letterSpacing: 2,
            color: 'rgba(255, 250, 240, 0.92)',
            background: 'rgba(22, 13, 30, 0.78)',
            border: '3px solid rgba(255, 255, 255, 0.25)',
            padding: '6px 18px',
            textShadow: '0 3px 0 rgba(0,0,0,0.7)',
          }}
        >
          1/250s · f/2.8
        </div>
      </div>
    </>
  );
};
