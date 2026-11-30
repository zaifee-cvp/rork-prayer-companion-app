import React from 'react';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';

/* Original decorative vectors for the redesign (no city landmarks). All take a
 * colour so they follow the theme; they are decorative and hidden from screen readers. */

function Minaret({ x, top, base, w, color }: { x: number; top: number; base: number; w: number; color: string }) {
  const balcony = top + (base - top) * 0.28;
  return (
    <G>
      <Path d={`M${x} ${top} L${x + w / 2} ${top - w * 1.6} L${x + w} ${top} Z`} fill={color} />
      <Rect x={x} y={top} width={w} height={base - top} fill={color} />
      <Rect x={x - w * 0.35} y={balcony} width={w * 1.7} height={w * 0.45} rx={1} fill={color} />
    </G>
  );
}

function Dome({ cx, base, r, color }: { cx: number; base: number; r: number; color: string }) {
  const top = base - r * 1.25;
  return (
    <G>
      <Path
        d={`M${cx - r} ${base} Q${cx - r * 1.05} ${top + r * 0.35} ${cx} ${top} Q${cx + r * 1.05} ${top + r * 0.35} ${cx + r} ${base} Z`}
        fill={color}
      />
      <Rect x={cx - 0.8} y={top - r * 0.35} width={1.6} height={r * 0.35} fill={color} />
    </G>
  );
}

/** Pointed (Islamic) arch outline. */
function Arch({ x, y, w, h, color, sw }: { x: number; y: number; w: number; h: number; color: string; sw: number }) {
  const sp = y + h * 0.45; // spring line
  return (
    <Path
      d={`M${x} ${y + h} L${x} ${sp} Q${x} ${y + h * 0.12} ${x + w / 2} ${y} Q${x + w} ${y + h * 0.12} ${x + w} ${sp} L${x + w} ${y + h}`}
      stroke={color}
      strokeWidth={sw}
      fill="none"
    />
  );
}

/** Header decoration: a row of nested arches and a generic mosque silhouette at the right. */
export function HeaderDecor({ width, height, color }: { width: number; height: number; color: string }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 400 170" preserveAspectRatio="xMaxYMax slice" pointerEvents="none">
      {[150, 205, 260, 315, 370].map((x, i) => (
        <G key={x} opacity={0.5 + i * 0.1}>
          <Arch x={x} y={40} w={44} h={130} color={color} sw={1.2} />
          <Arch x={x + 7} y={58} w={30} h={112} color={color} sw={0.8} />
        </G>
      ))}
      <G opacity={0.9}>
        <Minaret x={262} top={70} base={170} w={8} color={color} />
        <Minaret x={378} top={70} base={170} w={8} color={color} />
        <Rect x="285" y="122" width="88" height="48" fill={color} />
        <Dome cx={329} base={124} r={30} color={color} />
        <Dome cx={296} base={128} r={10} color={color} />
        <Dome cx={362} base={128} r={10} color={color} />
      </G>
      <Path d="M329 22 a8 8 0 1 0 5 14 a6.2 6.2 0 1 1 -5 -14 Z" fill={color} />
    </Svg>
  );
}

/** App logo mark: mosque outline. */
export function MosqueLogo({ size = 40, color = '#6B9E91' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Rect x="6" y="38" width="36" height="4" rx="1" fill={color} />
      <Rect x="9" y="20" width="4" height="18" fill={color} />
      <Path d="M9 20 L11 14 L13 20 Z" fill={color} />
      <Rect x="35" y="20" width="4" height="18" fill={color} />
      <Path d="M35 20 L37 14 L39 20 Z" fill={color} />
      <Path d="M15 38 L15 28 Q15 17 24 15 Q33 17 33 28 L33 38 Z" fill="none" stroke={color} strokeWidth={2.4} />
      <Path d="M20 38 L20 32 Q24 28 28 32 L28 38" fill="none" stroke={color} strokeWidth={2} />
      <Rect x="23.2" y="9" width="1.6" height="6" fill={color} />
      <Circle cx="24" cy="7.5" r="2" fill={color} />
    </Svg>
  );
}

/** Mosque silhouette with crescent for the next-prayer card. */
export function HeroMosque({ width = 150, height = 110, color = '#FFFFFF' }: { width?: number; height?: number; color?: string }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 150 110" pointerEvents="none">
      <Dome cx={75} base={92} r={34} color={color} />
      <Rect x="35" y="88" width="80" height="22" fill={color} />
      <Dome cx={30} base={100} r={12} color={color} />
      <Dome cx={120} base={100} r={12} color={color} />
      <Minaret x={8} top={52} base={110} w={6} color={color} />
      <Minaret x={136} top={52} base={110} w={6} color={color} />
      <Path d="M75 10 a9 9 0 1 0 6 16 a7 7 0 1 1 -6 -16 Z" fill={color} />
    </Svg>
  );
}

/** Prayer beads (tasbih) icon in the Lucide outline style. */
export function TasbihIcon({ size = 30, color = '#6B9E91', strokeWidth = 1.8 }: { size?: number; color?: string; strokeWidth?: number }) {
  const beads = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    return { x: 12 + 7 * Math.cos(a), y: 10 + 7 * Math.sin(a) };
  });
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth}>
      {beads.map((b, i) => (
        <Circle key={i} cx={b.x} cy={b.y} r={1.6} />
      ))}
      <Path d="M12 17 L12 20" strokeLinecap="round" />
      <Circle cx="12" cy="21.6" r="1.4" />
    </Svg>
  );
}
