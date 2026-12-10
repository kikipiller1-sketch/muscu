import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { formatDateFr, formatDuration } from '@/domain/dates';
import { e1rm, exerciseHistory } from '@/domain/stats';
import { useHistory } from '@/store/history';
import { confirm } from '@/ui/dialogs';
import { Button, Empty, formatNumber, Muted, Num, Row, Screen, Section } from '@/ui/kit';
import { SPACE, useColors } from '@/ui/theme';

export default function PastSession() {
  const c = useColors();
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const sessions = useHistory((s) => s.sessions);
  const session = sessions.find((s) => s.id === id);

  if (!session || session.endedAt === undefined) {
    return (
      <Screen>
        <Empty title="Séance introuvable" />
      </Screen>
    );
  }

  const earlier = sessions.filter((s) => s.id !== session.id && (s.endedAt ?? 0) < session.endedAt!);
  const records = session.exercises.filter((e) => {
    const before = exerciseHistory(e.exerciseId, earlier);
    if (before.length === 0) return false;
    const best = Math.max(...before.map((p) => p.bestE1rm));
    return Math.max(...e.sets.map((s) => e1rm(s.weight, s.reps))) > best;
  });
  const sets = session.exercises.reduce((n, e) => n + e.sets.length, 0);
  const volume = session.exercises.reduce((v, e) => v + e.sets.reduce((a, s) => a + s.weight * s.reps, 0), 0);

  return (
    <Screen title={fresh ? 'Séance enregistrée' : session.name} subtitle={`${fresh ? `${session.name} · ` : ''}${formatDateFr(session.endedAt)}`}>
      <View style={{ flexDirection: 'row', gap: SPACE.xl, marginBottom: SPACE.xl }}>
        <Stat value={formatDuration(session.endedAt - session.startedAt)} label="durée" />
        <Stat value={String(sets)} label="séries" />
        <Stat value={`${Math.round(volume).toLocaleString('fr-CH')} kg`} label="soulevés" />
      </View>
      {records.length > 0 ? (
        <View style={{ backgroundColor: c.primary, borderRadius: 14, padding: SPACE.l, marginBottom: SPACE.xl }}>
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Nouveau record</Text>
          <Text style={{ color: '#fff', fontSize: 15, marginTop: 2 }}>{records.map((r) => r.exerciseName).join(', ')}</Text>
        </View>
      ) : null}
      <Section title="Exercices">
        {session.exercises.map((e, i) => (
          <Row
            key={e.id}
            title={e.exerciseName}
            subtitle={e.sets.map((s) => `${formatNumber(s.weight)} × ${s.reps}`).join(' · ')}
            onPress={() => router.push({ pathname: '/exercice/[id]', params: { id: e.exerciseId } })}
            last={i === session.exercises.length - 1}
          />
        ))}
      </Section>
      {fresh ? <Button label="Fermer" big onPress={() => router.back()} /> : null}
      <Button
        label="Supprimer cette séance"
        kind="danger"
        onPress={async () => {
          if (await confirm('Supprimer cette séance ?', 'Elle disparaîtra de l’historique et des courbes.', 'Supprimer', true)) {
            useHistory.getState().remove(session.id);
            router.back();
          }
        }}
        style={{ marginTop: SPACE.s }}
      />
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View>
      <Num size={30}>{value}</Num>
      <Muted>{label}</Muted>
    </View>
  );
}
