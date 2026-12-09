import { useMemo } from 'react';

import { computeInsights, type Insight } from '@/domain/insights';
import { useFood } from '@/store/food';
import { useHistory } from '@/store/history';
import { useInsightsStore } from '@/store/insights';
import { useProfile } from '@/store/profile';
import { useActiveProgram, usePrograms } from '@/store/programs';

/** Conseils du bilan, sans ceux masqués, et sans « changer d'exercice » si l'exercice n'est pas dans le programme suivi. */
export function useInsights(): Insight[] {
  const sessions = useHistory((s) => s.sessions);
  const program = useActiveProgram();
  const custom = usePrograms((s) => s.customExercises);
  const weights = useProfile((s) => s.weights);
  const profile = useProfile((s) => s.profile);
  const logs = useFood((s) => s.logs);
  const lightWeeks = useInsightsStore((s) => s.lightWeeks);
  const dismissed = useInsightsStore((s) => s.dismissed);

  return useMemo(() => {
    const now = new Date();
    const inProgram = new Set(program?.days.flatMap((d) => d.blocks.map((b) => b.exerciseId)) ?? []);
    return computeInsights({ sessions, program, custom, weights, profile, logs, lightWeeks, now })
      .filter((i) => !((dismissed[i.id] ?? 0) > now.getTime()))
      .map((i) => ({ ...i, actions: i.actions.filter((a) => a.type !== 'swap' || inProgram.has(a.exerciseId)) }));
  }, [sessions, program, custom, weights, profile, logs, lightWeeks, dismissed]);
}
