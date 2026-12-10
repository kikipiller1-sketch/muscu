import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';

import { animFor, ASPECT, boxOf, drawFrame, phase, type Tone } from '@/anim';
import type { Exercise } from '@/domain/types';
import { useAnimTime, useReducedMotion } from './animClock';
import { Icon } from './kit';
import { useColors } from './theme';

const PERIOD = 2600;

/**
 * Silhouette animée d'un exercice. `still` affiche la position finale sans bouger (listes longues).
 * Avec « Réduire les animations », l'image reste fixe et un bouton ▶ lance le mouvement.
 */
export function ExerciseAnim({
  exercise,
  width = 120,
  still = false,
  offset = 0,
  bg,
}: {
  exercise: Exercise;
  width?: number;
  still?: boolean;
  /** Décalage (0–1) pour que plusieurs silhouettes ne bougent pas en même temps. */
  offset?: number;
  /** Couleur du fond sous la silhouette (sert aux liserés). */
  bg?: string;
}) {
  const c = useColors();
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const anim = animFor(exercise);
  const moving = !!anim && !still && (!reduced || playing);
  const t = useAnimTime(moving);
  if (!anim) return <View style={{ width, height: width * ASPECT }} />;

  const u = moving ? phase(t / PERIOD + offset) : 1;
  const color: Record<Tone, string> = { ...c.anim, cut: bg ?? c.surface };
  const shapes = drawFrame(anim, u);
  return (
    <View style={{ width, height: width * ASPECT }} accessible accessibilityRole="image" accessibilityLabel={`Animation : ${exercise.name}`}>
      <Svg width={width} height={width * ASPECT} viewBox={boxOf(anim).join(' ')}>
        {shapes.map((s, i) =>
          s.k === 'line' ? (
            <Line key={i} x1={s.a[0]} y1={s.a[1]} x2={s.b[0]} y2={s.b[1]} stroke={color[s.tone]} strokeWidth={s.w} strokeLinecap="round" />
          ) : s.k === 'circle' ? (
            <Circle key={i} cx={s.c[0]} cy={s.c[1]} r={s.r} fill={color[s.tone]} />
          ) : (
            <Rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={color[s.tone]} />
          ),
        )}
      </Svg>
      {reduced && !still ? (
        <Pressable
          onPress={() => setPlaying((p) => !p)}
          accessibilityRole="button"
          accessibilityLabel={playing ? 'Arrêter l’animation' : 'Lancer l’animation'}
          style={[styles.play, { backgroundColor: c.fill }]}>
          <Icon name={playing ? 'pause.fill' : 'play.fill'} size={14} color={c.ink} glyph={playing ? '❚❚' : '▶'} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  play: { position: 'absolute', right: 4, bottom: 4, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
