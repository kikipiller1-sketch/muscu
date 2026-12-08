import { useState } from 'react';
import { Pressable, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { nearestIndex, niceTicks } from '@/domain/chartMath';
import { SPACE, useColors } from './theme';

const PAD = { top: 16, right: 16, bottom: 24, left: 40 };

export interface Point {
  x: number;
  y: number;
}

/**
 * Courbe d'une seule série : trait 2 px, léger voile dessous, point final avec anneau,
 * valeur à la fin. Toucher la courbe affiche le point le plus proche.
 */
export function LineChart({
  points,
  height = 190,
  formatY,
  formatX,
  label,
}: {
  points: Point[];
  height?: number;
  formatY: (n: number) => string;
  formatX: (x: number) => string;
  label: string;
}) {
  const c = useColors();
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const ys = points.map((p) => p.y);
  const ticks = niceTicks(Math.min(...ys), Math.max(...ys));
  const yMin = ticks[0];
  const yMax = ticks[ticks.length - 1];
  const xMin = points[0]?.x ?? 0;
  const xMax = points[points.length - 1]?.x ?? 1;
  const w = Math.max(1, width - PAD.left - PAD.right);
  const h = height - PAD.top - PAD.bottom;
  const sx = (x: number) => PAD.left + (xMax === xMin ? w / 2 : ((x - xMin) / (xMax - xMin)) * w);
  const sy = (y: number) => PAD.top + h - ((y - yMin) / (yMax - yMin || 1)) * h;

  const line = points.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
  const area = points.length > 1 ? `${line} L${sx(xMax)},${PAD.top + h} L${sx(xMin)},${PAD.top + h} Z` : '';
  const shown = selected ?? points.length - 1;
  const sp = points[shown];

  const touch = (e: GestureResponderEvent) => setSelected(nearestIndex(points.map((p) => sx(p.x)), e.nativeEvent.locationX));

  return (
    <View onLayout={onLayout} accessible accessibilityLabel={`${label}. Dernière valeur ${sp ? formatY(sp.y) : 'aucune'}.`}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACE.xs, minHeight: 20 }}>
        <Text style={{ color: c.muted, fontSize: 13 }}>{sp ? formatX(sp.x) : ''}</Text>
        <Text style={{ color: c.ink, fontSize: 13, fontWeight: '600' }}>{sp ? formatY(sp.y) : ''}</Text>
      </View>
      {width > 0 ? (
        <Pressable onPressIn={touch} onPressOut={() => setSelected(null)} onTouchMove={touch}>
          <Svg width={width} height={height}>
            {ticks.map((t) => (
              <Line key={t} x1={PAD.left} x2={width - PAD.right} y1={sy(t)} y2={sy(t)} stroke={c.line} strokeWidth={1} />
            ))}
            {ticks.map((t) => (
              <SvgText key={`l${t}`} x={PAD.left - 8} y={sy(t) + 4} fontSize={11} fill={c.muted} textAnchor="end">
                {formatY(t)}
              </SvgText>
            ))}
            <SvgText x={sx(xMin)} y={height - 6} fontSize={11} fill={c.muted} textAnchor={points.length > 1 ? 'start' : 'middle'}>
              {formatX(xMin)}
            </SvgText>
            {points.length > 1 ? (
              <SvgText x={sx(xMax)} y={height - 6} fontSize={11} fill={c.muted} textAnchor="end">
                {formatX(xMax)}
              </SvgText>
            ) : null}
            {area ? <Path d={area} fill={c.chart} fillOpacity={0.1} /> : null}
            {points.length > 1 ? <Path d={line} stroke={c.chart} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
            {selected !== null && sp ? <Line x1={sx(sp.x)} x2={sx(sp.x)} y1={PAD.top} y2={PAD.top + h} stroke={c.muted} strokeWidth={1} /> : null}
            {sp ? <Circle cx={sx(sp.x)} cy={sy(sp.y)} r={5} fill={c.chart} stroke={c.surface} strokeWidth={2} /> : null}
          </Svg>
        </Pressable>
      ) : (
        <View style={{ height }} />
      )}
    </View>
  );
}

/** Colonnes d'une seule série, bout arrondi de 4 px, valeur au sommet de la dernière colonne. */
export function BarChart({
  items,
  height = 150,
  label,
  unit,
}: {
  items: { label: string; value: number }[];
  height?: number;
  label: string;
  unit: (n: number) => string;
}) {
  const c = useColors();
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const max = Math.max(1, ...items.map((i) => i.value));
  const ticks = niceTicks(0, max, 3);
  const top = ticks[ticks.length - 1];
  const pad = { ...PAD, left: 28 };
  const w = Math.max(1, width - pad.left - pad.right);
  const h = height - pad.top - pad.bottom;
  const band = w / Math.max(1, items.length);
  const barW = Math.min(24, band * 0.6);
  const sy = (v: number) => pad.top + h - (v / top) * h;
  const focus = selected ?? items.length - 1;

  const bar = (x: number, v: number) => {
    const y = sy(v);
    const r = Math.min(4, (pad.top + h - y) / 2, barW / 2);
    const b = pad.top + h;
    return `M${x},${b} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + barW - r},${y} Q${x + barW},${y} ${x + barW},${y + r} L${x + barW},${b} Z`;
  };

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={`${label}. ${items.map((i) => `${i.label} : ${unit(i.value)}`).join(', ')}.`}>
      {width > 0 ? (
        <Pressable
          onPressIn={(e) => setSelected(Math.min(items.length - 1, Math.max(0, Math.floor((e.nativeEvent.locationX - pad.left) / band))))}
          onPressOut={() => setSelected(null)}>
          <Svg width={width} height={height}>
            {ticks.map((t) => (
              <Line key={t} x1={pad.left} x2={width - pad.right} y1={sy(t)} y2={sy(t)} stroke={c.line} strokeWidth={1} />
            ))}
            {ticks.map((t) => (
              <SvgText key={`l${t}`} x={pad.left - 8} y={sy(t) + 4} fontSize={11} fill={c.muted} textAnchor="end">
                {t}
              </SvgText>
            ))}
            {items.map((it, i) => {
              const x = pad.left + band * i + (band - barW) / 2;
              return (
                <Path key={it.label + i} d={it.value > 0 ? bar(x, it.value) : ''} fill={c.chart} fillOpacity={i === focus ? 1 : 0.55} />
              );
            })}
            {items.map((it, i) => (
              <SvgText key={`x${i}`} x={pad.left + band * i + band / 2} y={height - 6} fontSize={11} fill={i === focus ? c.ink : c.muted} textAnchor="middle">
                {it.label}
              </SvgText>
            ))}
            {items[focus] ? (
              <SvgText
                x={pad.left + band * focus + band / 2}
                y={sy(items[focus].value) - 6}
                fontSize={13}
                fontWeight="600"
                fill={c.ink}
                textAnchor="middle">
                {String(items[focus].value)}
              </SvgText>
            ) : null}
          </Svg>
        </Pressable>
      ) : (
        <View style={{ height }} />
      )}
    </View>
  );
}
