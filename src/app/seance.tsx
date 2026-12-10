import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, Vibration, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { findExercise } from '@/domain/exercises';
import { lastDoneSets } from '@/domain/progression';
import { addSet, doneSetCount, removeExercise, removeSet, restRemaining, setWeight, updateSet } from '@/domain/session';
import type { SessionExercise } from '@/domain/types';
import { useActive } from '@/store/active';
import { useHistory } from '@/store/history';
import { usePrograms } from '@/store/programs';
import { choose, confirm } from '@/ui/dialogs';
import { ExerciseAnim } from '@/ui/ExerciseAnim';
import { useNow } from '@/ui/hooks';
import { Button, formatNumber, formatRest, Icon, Muted, Num, NumberInput } from '@/ui/kit';
import { FONT, RADIUS, SPACE, useColors } from '@/ui/theme';

export default function LiveSession() {
  useKeepAwake();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const session = useActive((s) => s.session);
  const restEndsAt = useActive((s) => s.restEndsAt);
  const now = useNow(1000);

  if (!session) {
    return (
      <View style={[styles.fill, { backgroundColor: c.bg, paddingTop: insets.top + SPACE.xl, padding: SPACE.l, gap: SPACE.l }]}>
        <Text style={[styles.title, { color: c.ink }]}>Aucune séance en cours</Text>
        <Button label="Retour" onPress={() => router.back()} />
      </View>
    );
  }

  const done = doneSetCount(session);
  // L'exercice en cours (le premier pas terminé) est le seul animé.
  const current = session.exercises.findIndex((e) => e.sets.length === 0 || e.sets.some((x) => !x.done));
  const total = session.exercises.reduce((n, e) => n + e.sets.length, 0);
  const minutes = Math.floor((now - session.startedAt) / 60000);

  const finish = async () => {
    if (done === 0) {
      if (await confirm('Aucune série validée', 'Abandonner cette séance ? Rien ne sera enregistré.', 'Abandonner', true)) {
        useActive.getState().cancel();
        router.back();
      }
      return;
    }
    if (done < total && !(await confirm('Terminer la séance ?', `${total - done} série(s) non validée(s) ne seront pas enregistrées.`, 'Terminer'))) return;
    const saved = useActive.getState().finish();
    if (saved) router.replace({ pathname: '/seance-passee/[id]', params: { id: saved.id, fresh: '1' } });
    else router.back();
  };

  const abandon = async () => {
    if (await confirm('Abandonner la séance ?', 'Les séries notées seront perdues.', 'Abandonner', true)) {
      useActive.getState().cancel();
      router.back();
    }
  };

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      <View style={[styles.header, { paddingTop: insets.top + SPACE.s, borderBottomColor: c.line, backgroundColor: c.bg }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Réduire la séance">
          <Icon name="chevron.down" size={22} color={c.primaryText} glyph="⌄" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headTitle, { color: c.ink }]} numberOfLines={1}>
            {session.name}
          </Text>
          <Muted>
            {minutes} min · {done}/{total} séries
          </Muted>
        </View>
        <Button label="Terminer" onPress={finish} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: SPACE.l, paddingBottom: insets.bottom + (restEndsAt ? 200 : 60) }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets>
        {session.exercises.map((e, i) => (
          <ExerciseCard key={e.id} ex={e} index={i} current={i === current} />
        ))}
        {session.exercises.length === 0 ? <Muted style={{ marginBottom: SPACE.l }}>Ajoute un premier exercice pour commencer.</Muted> : null}
        <View style={{ gap: SPACE.s }}>
          <Button label="Ajouter un exercice" kind="secondary" big onPress={() => router.push({ pathname: '/exercices', params: { mode: 'session' } })} />
          <Button label="Abandonner la séance" kind="danger" onPress={abandon} />
        </View>
      </ScrollView>

      {restEndsAt ? <RestBar /> : null}
    </View>
  );
}

function ExerciseCard({ ex, index, current }: { ex: SessionExercise; index: number; current: boolean }) {
  const c = useColors();
  const custom = usePrograms((s) => s.customExercises);
  const exercise = findExercise(ex.exerciseId, custom);
  const edit = useActive((s) => s.edit);
  const validate = useActive((s) => s.validateSet);
  const history = useHistory((s) => s.sessions);
  const last = lastDoneSets(ex.exerciseId, history);
  const allDone = ex.sets.length > 0 && ex.sets.every((x) => x.done);

  const [menuOpen, setMenuOpen] = useState(false);
  const replace = () => router.push({ pathname: '/exercices', params: { mode: 'session-replace', exIdx: String(index) } });
  const menu = async () => {
    if (Platform.OS === 'web') return setMenuOpen((o) => !o);
    const i = await choose(ex.exerciseName, [
      { label: 'Remplacer l’exercice' },
      { label: 'Retirer la dernière série' },
      { label: 'Retirer l’exercice', destructive: true },
    ]);
    if (i === 0) replace();
    if (i === 1 && ex.sets.length > 0) edit((s) => removeSet(s, index, ex.sets.length - 1));
    if (i === 2) edit((s) => removeExercise(s, index));
  };

  return (
    <View style={[styles.card, { backgroundColor: c.surface }]}>
      <View style={styles.cardHead}>
        {exercise ? (
          <Pressable
            onPress={() => router.push({ pathname: '/fiche/[id]', params: { id: exercise.id } })}
            accessibilityRole="button"
            accessibilityLabel={`Voir la fiche : ${exercise.name}`}
            style={[styles.thumb, { backgroundColor: c.fill }]}>
            <ExerciseAnim exercise={exercise} width={current ? 84 : 60} still={!current} bg={c.fill} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={[styles.exName, { color: allDone ? c.muted : c.ink }]}>{ex.exerciseName}</Text>
          <Muted>
            {ex.repsMin === ex.repsMax ? ex.repsMin : `${ex.repsMin}–${ex.repsMax}`} répétitions · repos {formatRest(ex.restSec)}
          </Muted>
        </View>
        <Pressable onPress={menu} hitSlop={12} accessibilityRole="button" accessibilityLabel={`Options pour ${ex.exerciseName}`}>
          <Icon name="ellipsis.circle" size={24} color={c.primaryText} glyph="⋯" />
        </Pressable>
      </View>

      {menuOpen ? (
        <View style={styles.webMenu}>
          <Button label="Remplacer" kind="secondary" onPress={() => (setMenuOpen(false), replace())} />
          <Button
            label="Retirer une série"
            kind="secondary"
            disabled={ex.sets.length === 0}
            onPress={() => edit((s) => removeSet(s, index, ex.sets.length - 1))}
          />
          <Button label="Retirer l’exercice" kind="danger" onPress={() => (setMenuOpen(false), edit((s) => removeExercise(s, index)))} />
        </View>
      ) : null}
      {ex.increase ? (
        <View style={[styles.badge, { backgroundColor: c.primaryTint }]}>
          <Text style={[styles.badgeText, { color: c.primaryText }]}>
            Toutes tes séries étaient au maximum la dernière fois : +{formatNumber(ex.increase)} kg proposés
          </Text>
        </View>
      ) : null}
      {ex.light ? (
        <View style={[styles.badge, { backgroundColor: c.fill }]}>
          <Text style={[styles.badgeText, { color: c.ink }]}>Semaine légère : charges −10 % par rapport à la dernière fois</Text>
        </View>
      ) : null}
      {last ? <Muted style={{ marginBottom: SPACE.s }}>Dernière fois : {last.map((s) => `${formatNumber(s.weight)} × ${s.reps}`).join(', ')}</Muted> : null}

      <View style={styles.setHead}>
        <Text style={[styles.colIdx, { color: c.muted }]}>Série</Text>
        <Text style={[styles.colLabel, { color: c.muted, width: 84 }]}>kg</Text>
        <View style={{ width: 16 }} />
        <Text style={[styles.colLabel, { color: c.muted, width: 64 }]}>reps</Text>
        <View style={{ flex: 1 }} />
      </View>
      {ex.sets.map((set, j) => (
        <View key={j} style={[styles.setRow, set.done && { opacity: 0.85 }]}>
          <Num size={22} color={c.muted} style={{ width: 44 }}>
            {j + 1}
          </Num>
          <NumberInput label={`Charge série ${j + 1}`} value={set.weight} width={84} onChange={(w) => edit((s) => setWeight(s, index, j, w))} />
          <Text style={{ color: c.muted, width: 16, textAlign: 'center', fontSize: 18 }}>×</Text>
          <NumberInput label={`Répétitions série ${j + 1}`} value={set.reps} width={64} decimals={false} onChange={(r) => edit((s) => updateSet(s, index, j, { reps: r }))} />
          <View style={{ flex: 1 }} />
          <Pressable
            onPress={() => {
              if (!set.done && Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              validate(index, j);
            }}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: set.done }}
            accessibilityLabel={`Valider la série ${j + 1}`}
            hitSlop={8}
            style={[styles.check, set.done ? { backgroundColor: c.green, borderColor: c.green } : { borderColor: c.line }]}>
            <Icon name="checkmark" size={22} color={set.done ? '#fff' : c.muted} glyph="✓" />
          </Pressable>
        </View>
      ))}
      <Button label="Ajouter une série" kind="plain" onPress={() => edit((s) => addSet(s, index))} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} />
    </View>
  );
}

function RestBar() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const restEndsAt = useActive((s) => s.restEndsAt);
  const restTotal = useActive((s) => s.restTotal);
  const { adjustRest, stopRest } = useActive.getState();
  const now = useNow(250, !!restEndsAt);
  const left = restRemaining(restEndsAt, now);
  const fired = useRef<number | null>(null);

  useEffect(() => {
    if (!restEndsAt || left > 0 || fired.current === restEndsAt) return;
    fired.current = restEndsAt;
    if (Date.now() - restEndsAt < 3000 && Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Vibration.vibrate([0, 300, 150, 300]);
    }
    stopRest();
  }, [left, restEndsAt, stopRest]);

  const ratio = restTotal > 0 ? left / restTotal : 0;
  return (
    <View style={[styles.rest, { paddingBottom: insets.bottom + SPACE.m, backgroundColor: c.yellow }]} accessibilityLiveRegion="polite">
      <View style={[styles.restTrack, { backgroundColor: 'rgba(0,0,0,0.12)' }]}>
        <View style={{ width: `${ratio * 100}%`, height: '100%', backgroundColor: 'rgba(0,0,0,0.45)' }} />
      </View>
      <View style={styles.restRow}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#2B2200', fontSize: 14, fontWeight: '600' }}>Repos</Text>
          <Text style={{ fontFamily: FONT.display, fontSize: 52, lineHeight: 56, color: '#1A1400', fontVariant: ['tabular-nums'] }}>
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </Text>
        </View>
        <RestButton label="−15 s" onPress={() => adjustRest(-15)} />
        <RestButton label="+15 s" onPress={() => adjustRest(15)} />
        <RestButton label="Passer" onPress={stopRest} strong />
      </View>
    </View>
  );
}

function RestButton({ label, onPress, strong = false }: { label: string; onPress: () => void; strong?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.restBtn, { backgroundColor: strong ? '#1A1400' : 'rgba(0,0,0,0.12)', opacity: pressed ? 0.7 : 1 }]}>
      <Text style={{ color: strong ? '#F2B90F' : '#1A1400', fontSize: 15, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { fontFamily: FONT.display, fontSize: 32 },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m, paddingHorizontal: SPACE.l, paddingBottom: SPACE.m, borderBottomWidth: StyleSheet.hairlineWidth },
  headTitle: { fontFamily: FONT.display, fontSize: 26, lineHeight: 30 },
  card: { borderRadius: RADIUS.group, padding: SPACE.l, marginBottom: SPACE.l },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.m, marginBottom: SPACE.s },
  exName: { fontSize: 18, fontWeight: '600', lineHeight: 23 },
  webMenu: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s, marginBottom: SPACE.s },
  thumb: { borderRadius: RADIUS.control, padding: 2 },
  badge: { borderRadius: RADIUS.control, paddingHorizontal: SPACE.m, paddingVertical: SPACE.s, marginBottom: SPACE.s },
  badgeText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  setHead: { flexDirection: 'row', alignItems: 'center', marginTop: SPACE.xs, marginBottom: SPACE.xs },
  colIdx: { width: 44, fontSize: 13 },
  colLabel: { fontSize: 13, textAlign: 'center' },
  setRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACE.xs + 2 },
  check: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  rest: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: SPACE.l, paddingTop: 0 },
  restTrack: { height: 6, marginHorizontal: -SPACE.l, marginBottom: SPACE.m },
  restRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  restBtn: { paddingHorizontal: SPACE.m, paddingVertical: SPACE.m, borderRadius: RADIUS.control, minWidth: 56, alignItems: 'center' },
});
