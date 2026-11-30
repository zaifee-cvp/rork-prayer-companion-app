import React from 'react';
import Svg, { Circle, Line, G, Text as SvgText, Rect } from 'react-native-svg';

interface MiniQiblaCompassProps {
  size: number;
  /** Bearing to the Kaaba from true north, degrees. */
  qiblaAngle: number;
  /** Device heading in degrees, or null when the compass isn't available (dial stays north-up). */
  heading: number | null;
  isDark: boolean;
  accent: string;
}

const LABELS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

/** Compact compass for the Home card: the dial turns with the phone, the needle points to the Kaaba. */
export default function MiniQiblaCompass({ size, qiblaAngle, heading, isDark, accent }: MiniQiblaCompassProps) {
  const c = size / 2;
  const r = size / 2 - 18;
  const ink = isDark ? '#E6E6E8' : '#3A3A3D';
  const faint = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.12)';
  const rad = ((qiblaAngle - 90) * Math.PI) / 180;
  const kx = c + r * Math.cos(rad);
  const ky = c + r * Math.sin(rad);

  return (
    <Svg width={size} height={size}>
      <G rotation={heading !== null ? -heading : 0} origin={`${c}, ${c}`}>
        <Circle cx={c} cy={c} r={r} stroke={faint} strokeWidth={1.5} fill="none" />
        <Circle cx={c} cy={c} r={r * 0.62} stroke={faint} strokeWidth={1} strokeDasharray="2,3" fill="none" />
        {Array.from({ length: 8 }, (_, i) => {
          const a = ((i * 45 - 90) * Math.PI) / 180;
          const major = i % 2 === 0;
          return (
            <Line
              key={`t${i}`}
              x1={c + (r - (major ? 6 : 4)) * Math.cos(a)}
              y1={c + (r - (major ? 6 : 4)) * Math.sin(a)}
              x2={c + r * Math.cos(a)}
              y2={c + r * Math.sin(a)}
              stroke={i === 0 ? '#D0453A' : faint}
              strokeWidth={major ? 2 : 1.2}
            />
          );
        })}
        {LABELS.map((label, i) => {
          const a = ((i * 45 - 90) * Math.PI) / 180;
          const lr = r + 10;
          const major = i % 2 === 0;
          return (
            <SvgText
              key={label}
              x={c + lr * Math.cos(a)}
              y={c + lr * Math.sin(a) + 4}
              fontSize={major ? 12 : 9}
              fontWeight={major ? '700' : '500'}
              fill={label === 'N' ? '#D0453A' : ink}
              textAnchor="middle"
            >
              {label}
            </SvgText>
          );
        })}
        <Line x1={c} y1={c} x2={kx} y2={ky} stroke={accent} strokeWidth={3} strokeLinecap="round" />
        {/* Kaaba marker */}
        <Circle cx={kx} cy={ky} r={10} fill="#E3B341" stroke={isDark ? '#1A1A1C' : '#FFFFFF'} strokeWidth={2} />
        <Rect x={kx - 4.5} y={ky - 4.5} width={9} height={9} rx={1} fill="#1A1A1C" />
        <Rect x={kx - 4.5} y={ky - 2.2} width={9} height={1.4} fill="#E3B341" />
      </G>
      <Circle cx={c} cy={c} r={4} fill={accent} />
    </Svg>
  );
}
