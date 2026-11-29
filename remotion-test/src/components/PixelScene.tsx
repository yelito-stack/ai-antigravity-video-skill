import React from 'react';

export const PAL = {
  sky: ['#2a1f5d', '#3c2570', '#582c85', '#7d348c', '#a93c84', '#d45175', '#f27462', '#fba160', '#fdc66b'],
  sunCore: '#fff6b3',
  sunGlow: '#ffe07d',
  cloudHi: '#ff9b7d',
  cloudMid: '#e86882',
  peakMid: '#b57ee0',
  peakShadow: '#643d99',
  ruin: '#522f82',
  ruinDark: '#361e5c',
  cliffDark: '#161738',
  cliffRim: '#ff8a6b',
  pineDark: '#10193b',
  pineLit: '#4876ba',
  cyan: '#6cebff',
  gold: '#ffe072',
  red: '#ff5e6c',
  green: '#69f0ae',
};

interface PixelSceneProps {
  clutterOpacity: number; // 1 = saturated clutter, 0 = clean open sky
  subjectX: number;       // logical pixel X (90 = center, 120 = right third)
  scale: number;          // subtle smooth camera drift
}

const PixelCircle: React.FC<{ cx: number; cy: number; r: number; fill: string; opacity?: number }> = ({
  cx,
  cy,
  r,
  fill,
  opacity = 1,
}) => {
  const rows: React.ReactNode[] = [];
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy));
    rows.push(
      <rect
        key={dy}
        x={Math.round(cx - dx)}
        y={Math.round(cy + dy)}
        width={dx * 2 + 1}
        height={1}
        fill={fill}
        opacity={opacity}
      />
    );
  }
  return <>{rows}</>;
};

const PixelPine: React.FC<{ x: number; baseY: number; h: number }> = ({ x, baseY, h }) => {
  const tiers = [0, 1, 2, 3];
  return (
    <g>
      {tiers.map((i) => {
        const ty = baseY - h + i * Math.round(h / 4);
        const tw = 3 + i * 2;
        return (
          <React.Fragment key={i}>
            <rect x={x - tw} y={ty} width={tw * 2} height={4} fill={PAL.pineDark} />
            <rect x={x - tw + 1} y={ty} width={tw} height={2} fill={PAL.pineLit} />
          </React.Fragment>
        );
      })}
    </g>
  );
};

export const PixelScene: React.FC<PixelSceneProps> = ({ clutterOpacity, subjectX, scale }) => {
  const bandH = Math.ceil(200 / PAL.sky.length);
  const stars = [
    [28, 36], [56, 52], [142, 40], [74, 28], [116, 58], [38, 76], [96, 44],
  ];
  const clutterPeaks = [
    [24, 96, 44], [74, 86, 52], [128, 92, 48], [162, 106, 42],
  ];
  const clutterClouds = [
    [18, 42, 54, 10], [82, 36, 62, 12], [138, 54, 48, 10],
    [34, 78, 56, 10], [112, 82, 58, 12], [68, 110, 64, 10],
  ];
  const clutterRuins = [
    [12, 152, 24, 26], [140, 146, 26, 30], [44, 162, 20, 20], [108, 158, 22, 24],
  ];
  const clutterPines = [
    [14, 198, 40], [34, 202, 34], [54, 196, 38], [74, 204, 30],
    [112, 198, 36], [134, 202, 42], [156, 196, 38], [170, 204, 34],
  ];
  const birds = [
    [30, 60], [45, 65], [100, 50], [115, 56], [148, 72], [62, 92],
  ];

  const baseY = 186;
  const sx = Math.round(subjectX);

  return (
    <svg
      viewBox="0 0 180 320"
      width={1080}
      height={1920}
      shapeRendering="crispEdges"
      style={{
        position: 'absolute',
        inset: 0,
        imageRendering: 'pixelated',
        transform: `scale(${scale.toFixed(4)})`,
        transformOrigin: 'center center',
      }}
    >
      {/* Stepped twilight sunset sky */}
      {PAL.sky.map((col, i) => (
        <React.Fragment key={col}>
          <rect x={0} y={i * bandH} width={180} height={bandH + 1} fill={col} />
          {i < PAL.sky.length - 1 &&
            Array.from({ length: 45 }, (_, k) => (
              <rect
                key={k}
                x={k * 4 + (i % 2) * 2}
                y={(i + 1) * bandH - 1}
                width={2}
                height={1}
                fill={PAL.sky[i + 1]}
              />
            ))}
        </React.Fragment>
      ))}
      <rect x={0} y={198} width={180} height={122} fill={PAL.cliffDark} />

      {/* Subtle stars revealed when the sky clears */}
      {clutterOpacity < 0.8 && (
        <g opacity={(1 - clutterOpacity) * 0.9}>
          {stars.map(([x, y], idx) => (
            <rect key={idx} x={x} y={y} width={2} height={2} fill={PAL.sunCore} />
          ))}
        </g>
      )}

      {/* Soft low sun on left balancing the lone subject on right third */}
      <PixelCircle cx={52} cy={152} r={18} fill={PAL.sunGlow} opacity={0.22} />
      <PixelCircle cx={52} cy={152} r={11} fill={PAL.sunCore} opacity={0.92} />

      {/* Saturated pixel clutter (visible from frame 0, clears smoothly mid-audio) */}
      {clutterOpacity > 0.01 && (
        <g opacity={clutterOpacity}>
          {clutterPeaks.map(([px, py, hw], idx) => (
            <g key={idx}>
              {Array.from({ length: 35 }, (_, r) => {
                const row = r * 3;
                const w = Math.max(1, Math.round((row / 105) * hw));
                return (
                  <rect
                    key={r}
                    x={px - w}
                    y={py + row}
                    width={w * 2}
                    height={3}
                    fill={r % 2 === 0 ? PAL.peakMid : PAL.peakShadow}
                  />
                );
              })}
            </g>
          ))}
          {clutterClouds.map(([cx, cy, cw, ch], idx) => (
            <g key={idx}>
              <rect x={Math.round(cx - cw / 2)} y={cy} width={cw} height={ch} fill={PAL.cloudMid} />
              <rect x={Math.round(cx - cw * 0.35)} y={cy - 4} width={Math.round(cw * 0.7)} height={5} fill={PAL.cloudHi} />
            </g>
          ))}
          {clutterRuins.map(([rx, ry, rw, rh], idx) => (
            <g key={idx}>
              <rect x={rx} y={ry} width={rw} height={rh} fill={PAL.ruin} />
              <rect x={rx + 4} y={ry - 8} width={8} height={10} fill={PAL.ruinDark} />
            </g>
          ))}
          {clutterPines.map(([px, py, ph], idx) => (
            <PixelPine key={idx} x={px} baseY={py} h={ph} />
          ))}
          {birds.map(([bx, by], idx) => (
            <g key={idx}>
              <rect x={bx} y={by} width={4} height={2} fill="#1a1130" />
              <rect x={bx + 3} y={by + 1} width={3} height={2} fill="#1a1130" />
            </g>
          ))}
        </g>
      )}

      {/* Minimal silhouette ridge + single lone pixel subject */}
      <g>
        <rect x={sx - 16} y={baseY} width={32} height={4} fill={PAL.cliffDark} />
        <rect x={sx - 28} y={baseY + 4} width={56} height={6} fill={PAL.cliffDark} />
        <rect x={0} y={baseY + 10} width={180} height={320 - (baseY + 10)} fill={PAL.cliffDark} />
        <rect x={sx - 12} y={baseY} width={24} height={2} fill={PAL.cliffRim} />
        {/* Lone traveler figure */}
        <rect x={sx - 3} y={baseY - 10} width={2} height={10} fill="#100a20" />
        <rect x={sx + 1} y={baseY - 10} width={2} height={10} fill="#100a20" />
        <rect x={sx - 5} y={baseY - 22} width={10} height={12} fill="#ff6b7a" />
        <rect x={sx - 3} y={baseY - 22} width={4} height={10} fill={PAL.gold} />
        <rect x={sx - 4} y={baseY - 30} width={8} height={8} fill="#f7e6d4" />
        <rect x={sx - 5} y={baseY - 31} width={10} height={3} fill="#1a1238" />
      </g>
    </svg>
  );
};
