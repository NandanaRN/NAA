import React, { useMemo } from 'react';

interface TempleMandalaProps {
  className?: string;
  color?: string;
  accent?: string;
  strokeWidth?: number;
}

const polar = (cx: number, cy: number, r: number, angleDeg: number) => {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
};

const petalPath = (cx: number, cy: number, angle: number, rIn: number, rOut: number, widthDeg: number) => {
  const half = widthDeg / 2;
  const baseL = polar(cx, cy, rIn, angle - half);
  const baseR = polar(cx, cy, rIn, angle + half);
  const tip = polar(cx, cy, rOut, angle);
  const bulge = rIn + (rOut - rIn) * 0.65;
  const ctlL = polar(cx, cy, bulge, angle - half * 1.35);
  const ctlR = polar(cx, cy, bulge, angle + half * 1.35);
  return [
    `M ${baseL.x.toFixed(2)} ${baseL.y.toFixed(2)}`,
    `Q ${ctlL.x.toFixed(2)} ${ctlL.y.toFixed(2)} ${tip.x.toFixed(2)} ${tip.y.toFixed(2)}`,
    `Q ${ctlR.x.toFixed(2)} ${ctlR.y.toFixed(2)} ${baseR.x.toFixed(2)} ${baseR.y.toFixed(2)}`,
    'Z',
  ].join(' ');
};

const scallopPath = (cx: number, cy: number, r: number, count: number, bump: number) => {
  const step = 360 / count;
  let d = '';
  for (let i = 0; i < count; i++) {
    const a0 = i * step;
    const a1 = a0 + step;
    const p0 = polar(cx, cy, r, a0);
    const p1 = polar(cx, cy, r, a1);
    if (i === 0) d += `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} `;
    const mid = polar(cx, cy, r + bump, a0 + step / 2);
    d += `Q ${mid.x.toFixed(2)} ${mid.y.toFixed(2)} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} `;
  }
  return d + 'Z';
};

const zigzagPath = (cx: number, cy: number, rOut: number, rIn: number, teeth: number) => {
  const step = 360 / teeth;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const pa = polar(cx, cy, rOut, i * step);
    const pb = polar(cx, cy, rIn, i * step + step / 2);
    if (i === 0) d += `M ${pa.x.toFixed(2)} ${pa.y.toFixed(2)} `;
    else d += `L ${pa.x.toFixed(2)} ${pa.y.toFixed(2)} `;
    d += `L ${pb.x.toFixed(2)} ${pb.y.toFixed(2)} `;
  }
  return d + 'Z';
};

const starPath = (cx: number, cy: number, rOut: number, rIn: number, points: number) => {
  let d = '';
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? rOut : rIn;
    const p = polar(cx, cy, r, (i * 180) / points);
    d += i === 0 ? `M ${p.x} ${p.y}` : ` L ${p.x} ${p.y}`;
  }
  return d + ' Z';
};

const TempleMandala: React.FC<TempleMandalaProps> = ({
  className = '',
  color = '#B91C1C',
  accent = '#D97706',
  strokeWidth = 0.6,
}) => {
  const art = useMemo(() => {
    const C = 200;

    const outerPetals = Array.from({ length: 24 }, (_, i) =>
      petalPath(C, C, i * 15, 108, 156, 11)
    );
    const innerPetals = Array.from({ length: 12 }, (_, i) =>
      petalPath(C, C, i * 30, 54, 98, 20)
    );
    const dotsOuter = Array.from({ length: 36 }, (_, i) => polar(C, C, 174, i * 10));
    const dotsInner = Array.from({ length: 16 }, (_, i) => polar(C, C, 44, i * 22.5));
    const templeArches = Array.from({ length: 16 }, (_, i) => {
      const a = i * 22.5;
      const baseL = polar(C, C, 186, a - 7);
      const baseR = polar(C, C, 186, a + 7);
      const tip = polar(C, C, 198, a);
      const shoulderL = polar(C, C, 196, a - 4);
      const shoulderR = polar(C, C, 196, a + 4);
      return [
        `M ${baseL.x.toFixed(2)} ${baseL.y.toFixed(2)}`,
        `Q ${shoulderL.x.toFixed(2)} ${shoulderL.y.toFixed(2)} ${tip.x.toFixed(2)} ${tip.y.toFixed(2)}`,
        `Q ${shoulderR.x.toFixed(2)} ${shoulderR.y.toFixed(2)} ${baseR.x.toFixed(2)} ${baseR.y.toFixed(2)}`,
      ].join(' ');
    });

    return {
      outerPetals,
      innerPetals,
      dotsOuter,
      dotsInner,
      templeArches,
      scallop: scallopPath(C, C, 162, 48, 7),
      zigzag: zigzagPath(C, C, 104, 94, 36),
      star: starPath(C, C, 36, 14, 8),
    };
  }, []);

  const sw = strokeWidth;

  return (
    <svg viewBox="0 0 400 400" className={className} fill="none" aria-hidden="true">
      {/* Outermost temple scallop crown */}
      <path d={art.scallop} stroke={color} strokeWidth={sw} opacity="0.9" />
      <circle cx="200" cy="200" r="160" stroke={color} strokeWidth={sw} />
      <circle cx="200" cy="200" r="157" stroke={accent} strokeWidth={sw * 0.7} opacity="0.7" />

      {/* Temple arch crown (shikhara-inspired) */}
      <g stroke={accent} strokeWidth={sw * 0.9} opacity="0.85">
        {art.templeArches.map((d, i) => (
          <path key={`ta-${i}`} d={d} />
        ))}
      </g>
      <circle cx="200" cy="200" r="186" stroke={color} strokeWidth={sw * 0.6} opacity="0.5" strokeDasharray="1 6" />

      {/* Dot ring */}
      <g fill={accent} opacity="0.9">
        {art.dotsOuter.map((p, i) => (
          <circle key={`do-${i}`} cx={p.x} cy={p.y} r="1.6" />
        ))}
      </g>

      {/* Outer lotus — 24 petals */}
      <g stroke={color} strokeWidth={sw} opacity="0.95">
        {art.outerPetals.map((d, i) => (
          <path key={`op-${i}`} d={d} />
        ))}
      </g>
      {/* Inner vein on alternate petals */}
      <g stroke={accent} strokeWidth={sw * 0.6} opacity="0.7">
        {art.outerPetals.map((d, i) =>
          i % 2 === 0 ? <path key={`ov-${i}`} d={d} fill={accent} fillOpacity="0.08" /> : null
        )}
      </g>

      <circle cx="200" cy="200" r="106" stroke={color} strokeWidth={sw} />
      <circle cx="200" cy="200" r="103" stroke={accent} strokeWidth={sw * 0.6} strokeDasharray="3 4" />

      {/* Zigzag ritual band */}
      <path d={art.zigzag} stroke={accent} strokeWidth={sw * 0.8} opacity="0.85" />
      <circle cx="200" cy="200" r="92" stroke={color} strokeWidth={sw * 0.7} opacity="0.6" />

      {/* Inner lotus — 12 petals */}
      <g stroke={color} strokeWidth={sw} opacity="0.95">
        {art.innerPetals.map((d, i) => (
          <path key={`ip-${i}`} d={d} />
        ))}
      </g>
      <g fill={color} fillOpacity="0.1" stroke="none">
        {art.innerPetals.map((d, i) => (
          <path key={`if-${i}`} d={d} />
        ))}
      </g>

      <circle cx="200" cy="200" r="52" stroke={color} strokeWidth={sw} />
      <circle cx="200" cy="200" r="49" stroke={accent} strokeWidth={sw * 0.7} opacity="0.8" />

      {/* Inner dots */}
      <g fill={color} opacity="0.85">
        {art.dotsInner.map((p, i) => (
          <circle key={`di-${i}`} cx={p.x} cy={p.y} r="1.4" />
        ))}
      </g>

      {/* Yantra star core */}
      <path d={art.star} stroke={accent} strokeWidth={sw} opacity="0.95" />
      <path d={art.star} stroke={color} strokeWidth={sw * 0.7} transform="rotate(22.5 200 200)" opacity="0.7" />

      {/* Bindu */}
      <circle cx="200" cy="200" r="14" stroke={color} strokeWidth={sw} />
      <circle cx="200" cy="200" r="10" stroke={accent} strokeWidth={sw * 0.8} />
      <circle cx="200" cy="200" r="5" fill={color} />
      <circle cx="200" cy="200" r="2" fill={accent} />
    </svg>
  );
};

export default TempleMandala;
