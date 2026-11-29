import React from 'react';
import { interpolate } from 'remotion';
import { ANIME_PAL, AnimeTopic } from './AnimeScene';

interface AnimeHudProps {
  topic: AnimeTopic;
  progress: number;
  finaleProgress?: number;
  gridProgress: number;
  dotsScale: number;
  focusX: number;
  focusY: number;
  focusColor: string;
  crossScale: number;
  questionScale?: number;
  checkScale: number;
  titleText: string;
  badgeScale: number;
  frame: number;
}

export const AnimeHud: React.FC<AnimeHudProps> = ({
  topic,
  progress,
  finaleProgress = 0,
  gridProgress,
  dotsScale,
  focusX,
  focusY,
  focusColor,
  crossScale,
  questionScale = 0,
  checkScale,
  titleText,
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

  const showGrid =
    topic === 'que_es_cuadricula' ||
    topic === 'mito_camara' ||
    topic === 'regla_tercios' ||
    topic === 'horizonte_recto' ||
    topic === 'espacio_negativo';

  return (
    <>
      {/* Subtle dark scrim separating guides & captions from bright sunset */}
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
        {/* Topic 0: 9 equal cells briefly illuminating during "Dividen la pantalla en nueve cuadros iguales." */}
        {topic === 'que_es_cuadricula' && progress > 0.05 && finaleProgress < 0.95 && (() => {
          const cellFade = Math.min(1, progress * 1.4) * Math.max(0, 1 - finaleProgress * 1.4);
          const cells = [];
          for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
              const idx = row * 3 + col;
              const wave = 0.55 + 0.45 * Math.sin(frame * 0.16 - idx * 0.55);
              cells.push(
                <rect
                  key={idx}
                  x={col * 360 + 8}
                  y={row * 640 + 8}
                  width={344}
                  height={624}
                  rx={12}
                  fill={ANIME_PAL.gold}
                  opacity={(cellFade * 0.22 * wave).toFixed(3)}
                />
              );
            }
          }
          return <g>{cells}</g>;
        })()}

        {/* High-contrast 3x3 guide lines: 4px bright white + 2px solid black border (8px underlay) */}
        {showGrid && gridProgress > 0.01 && (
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

        {/* Topic 2 extra guide: Horizon level bar (-8.5° red -> 0° glowing cyan/gold on lower third y=1280) */}
        {topic === 'horizonte_recto' && (() => {
          const deg = interpolate(progress, [0, 1], [-8.5, 0]);
          const hy = interpolate(progress, [0, 1], [960, 1280]);
          const col = progress > 0.7 ? ANIME_PAL.green : ANIME_PAL.red;
          return (
            <g transform={`rotate(${deg.toFixed(2)} 540 ${hy.toFixed(1)})`}>
              <line x1={120} y1={hy} x2={960} y2={hy} stroke="#000000" strokeWidth={12} strokeLinecap="round" />
              <line x1={120} y1={hy} x2={960} y2={hy} stroke={col} strokeWidth={6} strokeLinecap="round" />
            </g>
          );
        })()}

        {/* Topic 3 extra guide: High-contrast converging perspective leading lines */}
        {topic === 'lineas_guia' && gridProgress > 0.01 && (() => {
          const rays: [number, number, number, number][] = [
            [40, 1900, 495, 1020],
            [1040, 1900, 585, 1020],
            [0, 1540, 470, 980],
            [1080, 1540, 610, 980],
          ];
          return (
            <g>
              {rays.map(([x1, y1, x2, y2], idx) => {
                const ex = interpolate(gridProgress, [0, 1], [x1, x2]);
                const ey = interpolate(gridProgress, [0, 1], [y1, y2]);
                return (
                  <React.Fragment key={idx}>
                    <line x1={x1} y1={y1} x2={ex} y2={ey} stroke="#000000" strokeWidth={12} strokeLinecap="round" />
                    <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={ANIME_PAL.gold} strokeWidth={6} strokeLinecap="round" />
                  </React.Fragment>
                );
              })}
              {[0, 0.5].map((off, k) => {
                const p = ((frame * 0.03) + off) % 1;
                return [-1, 1].map((side) => {
                  const px = interpolate(p, [0, 1], [side < 0 ? 100 : 980, 540 + side * 46]);
                  const py = interpolate(p, [0, 1], [1820, 1030]);
                  return (
                    <circle
                      key={`${k}-${side}`}
                      cx={px}
                      cy={py}
                      r={13}
                      fill={ANIME_PAL.cyan}
                      stroke="#000000"
                      strokeWidth={4}
                      opacity={(1 - p * 0.35).toFixed(2)}
                    />
                  );
                });
              })}
            </g>
          );
        })()}

        {/* Topic 5 extra guide: Low-angle upward perspective arrows with solid black border */}
        {topic === 'baja_la_camara' && gridProgress > 0.01 && (
          <g opacity={Math.min(1, gridProgress)}>
            {[260, 820].map((x, idx) => {
              const xTop = idx === 0 ? 370 : 710;
              const yStart = 1360;
              const yEnd = interpolate(gridProgress, [0, 1], [1360, 740]);
              const xCur = interpolate(gridProgress, [0, 1], [x, xTop]);
              return (
                <React.Fragment key={idx}>
                  <line x1={x} y1={yStart} x2={xCur} y2={yEnd} stroke="#000000" strokeWidth={12} strokeLinecap="round" />
                  <line x1={x} y1={yStart} x2={xCur} y2={yEnd} stroke={ANIME_PAL.gold} strokeWidth={6} strokeLinecap="round" />
                </React.Fragment>
              );
            })}
          </g>
        )}

        {/* Golden/white intersection power points for grid topics */}
        {showGrid &&
          dotsScale > 0.01 &&
          points.map(([px, py], idx) => {
            const allBright = topic === 'que_es_cuadricula';
            const isActive = allBright || (topic === 'horizonte_recto' ? idx >= 2 : idx === 3);
            const col = allBright ? (idx === 1 ? ANIME_PAL.green : ANIME_PAL.gold) : isActive ? ANIME_PAL.gold : '#ffffff';
            const ro = (allBright ? 44 : isActive ? 32 : 20) * dotsScale * pulse;
            const ri = (allBright ? 20 : isActive ? 14 : 10) * dotsScale;
            return (
              <g key={idx}>
                <circle cx={px} cy={py} r={ro} fill={col} opacity={allBright ? 0.38 : 0.3} />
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

        {/* Frame-0 eye-catching question marker for que_es_cuadricula */}
        {questionScale > 0.01 && (
          <g transform={`translate(${focusX}, ${focusY}) scale(${questionScale.toFixed(3)})`}>
            <circle cx={0} cy={0} r={58} fill="#1d1426" stroke={ANIME_PAL.gold} strokeWidth={8} />
            <text
              x={0}
              y={24}
              textAnchor="middle"
              fill={ANIME_PAL.gold}
              fontFamily="'M PLUS Rounded 1c', 'Montserrat', sans-serif"
              fontWeight="900"
              fontSize="74"
            >
              ?
            </text>
          </g>
        )}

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

      {/* Top anime/manga camera telemetry, yellow title & subtle MÓVIL O CÁMARA scope pill (TikTok safe zone: top >= 190px) */}
      <div
        style={{
          position: 'absolute',
          top: 190,
          left: 60,
          right: 60,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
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
            {titleText}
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

        {/* Subtle scope pill right below the yellow title (inside TikTok safe zone) */}
        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 800,
            fontSize: 21,
            letterSpacing: 2.5,
            color: 'rgba(255, 249, 239, 0.92)',
            background: 'rgba(22, 18, 36, 0.72)',
            border: '2px solid rgba(255, 212, 102, 0.5)',
            borderRadius: 999,
            padding: '6px 22px',
            boxShadow: '0 4px 12px rgba(10, 8, 22, 0.45)',
          }}
        >
          MÓVIL O CÁMARA
        </div>
      </div>
    </>
  );
};
