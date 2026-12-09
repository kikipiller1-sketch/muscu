import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { generateProgram, GOAL_LABEL, type SessionMinutes } from '@/domain/program';
import type { FitnessGoal } from '@/domain/types';
import { usePrograms } from '@/store/programs';
import { Button, Muted, Screen, Section, Segmented } from '@/ui/kit';
import { SPACE, useColors } from '@/ui/theme';

const GOALS: { value: FitnessGoal; label: string; hint: string }[] = [
  { value: 'force', label: 'Force', hint: 'Charges lourdes, 3 à 6 répétitions, longs repos.' },
  { value: 'muscle', label: 'Muscle', hint: 'Prise de muscle, 6 à 12 répétitions.' },
  { value: 'endurance', label: 'Endurance', hint: 'Charges légères, 12 à 20 répétitions, repos courts.' },
];

const SPLIT: Record<number, string> = {
  2: 'Corps entier, deux séances différentes.',
  3: 'Corps entier, trois séances différentes.',
  4: 'Haut du corps et bas du corps, deux fois chacun.',
  5: 'Poussée, tirage, jambes, puis haut et bas du corps.',
  6: 'Poussée, tirage, jambes, deux fois chacun.',
};

export default function Generer() {
  const c = useColors();
  const add = usePrograms((s) => s.add);
  const params = useLocalSearchParams<{ days?: string; goal?: string }>();
  const [goal, setGoal] = useState<FitnessGoal>(GOALS.some((g) => g.value === params.goal) ? (params.goal as FitnessGoal) : 'muscle');
  const [days, setDays] = useState(() => {
    const d = Number(params.days);
    return d >= 2 && d <= 6 ? d : 4;
  });
  const [minutes, setMinutes] = useState<SessionMinutes>(60);

  const create = () => {
    const p = generateProgram({ goal, daysPerWeek: days, minutes });
    add(p, true);
    router.dismiss();
    router.push({ pathname: '/programme/[id]', params: { id: p.id } });
  };

  return (
    <Screen>
      <Question title="Ton objectif">
        <Segmented options={GOALS} value={goal} onChange={setGoal} />
        <Muted>{GOALS.find((g) => g.value === goal)!.hint}</Muted>
      </Question>
      <Question title="Jours par semaine">
        <Segmented options={[2, 3, 4, 5, 6].map((n) => ({ value: n, label: String(n) }))} value={days} onChange={setDays} />
        <Muted>{SPLIT[days]}</Muted>
      </Question>
      <Question title="Durée d'une séance">
        <Segmented
          options={([45, 60, 75, 90] as SessionMinutes[]).map((m) => ({ value: m, label: `${m} min` }))}
          value={minutes}
          onChange={setMinutes}
        />
        <Muted>
          {minutes === 45 ? 4 : minutes === 60 ? 5 : minutes === 75 ? 6 : 7} exercices par séance, échauffement non compris.
        </Muted>
      </Question>
      <Section>
        <View style={{ padding: SPACE.l, gap: SPACE.xs }}>
          <Text style={{ color: c.ink, fontSize: 16, fontWeight: '600' }}>
            {GOAL_LABEL[goal]} · {days} jours · {minutes} min
          </Text>
          <Muted>Tu pourras changer chaque exercice, les séries, les répétitions et les repos ensuite.</Muted>
        </View>
      </Section>
      <Button label="Créer ce programme" big onPress={create} />
    </Screen>
  );
}

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  const c = useColors();
  return (
    <View style={{ gap: SPACE.s, marginBottom: SPACE.xl }}>
      <Text style={{ color: c.ink, fontSize: 17, fontWeight: '600' }}>{title}</Text>
      {children}
    </View>
  );
}
