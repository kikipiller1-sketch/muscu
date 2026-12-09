import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { dayKey, formatDateFr, parseDay } from "@/domain/dates";
import {
  average7,
  exerciseRecords,
  exercisesDone,
  sessionsPerWeek,
} from "@/domain/stats";
import { useFood } from "@/store/food";
import { useHistory } from "@/store/history";
import { latestWeight, useProfile, useTargets } from "@/store/profile";
import { BarChart, LineChart } from "@/ui/charts";
import { InsightList } from "@/ui/InsightList";
import {
  Button,
  Empty,
  formatNumber,
  Muted,
  Num,
  NumberInput,
  Row,
  Screen,
  Section,
} from "@/ui/kit";
import { Toast, useToast } from "@/ui/Toast";
import { useInsights } from "@/ui/useInsights";
import { SPACE, useColors } from "@/ui/theme";

export default function Progres() {
  const c = useColors();
  const sessions = useHistory((s) => s.sessions);
  const weights = useProfile((s) => s.weights);
  const logs = useFood((s) => s.logs);
  const targets = useTargets();
  const [kg, setKg] = useState(latestWeight(weights) ?? 0);
  const [showAll, setShowAll] = useState(false);

  const today = dayKey();
  const weeks = sessionsPerWeek(sessions, 8).map((w) => {
    const d = parseDay(w.weekStart);
    return { label: `${d.getDate()}.${d.getMonth() + 1}`, value: w.count };
  });
  const avg = average7(logs, today);
  const done = exercisesDone(sessions);
  const finished = sessions
    .filter((s) => s.endedAt !== undefined)
    .sort((a, b) => b.endedAt! - a.endedAt!);
  const lastKg = latestWeight(weights);
  const insights = useInsights();
  const toast = useToast();

  return (
    <View style={{ flex: 1 }}>
      <Screen tab title="Progrès">
        <Section title="Bilan">
          {insights.length > 0 ? (
            <InsightList insights={insights} onToast={toast.show} />
          ) : (
            <Empty
              title="Rien à signaler"
              text="Le bilan regarde tes séances, ton poids et tes repas, et te prévient quand quelque chose bloque."
            />
          )}
        </Section>

        <Section title="Poids du corps">
          <View style={{ padding: SPACE.l, gap: SPACE.l }}>
            {weights.length > 0 ? (
              <LineChart
                label="Poids du corps"
                points={weights.map((w) => ({
                  x: parseDay(w.day).getTime(),
                  y: w.kg,
                }))}
                formatY={(n) => `${formatNumber(n, 1)} kg`}
                formatX={(x) => formatDateFr(x)}
              />
            ) : (
              <Muted>
                Note ton poids de temps en temps (le matin, à jeun) pour suivre
                la courbe et calculer tes objectifs.
              </Muted>
            )}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: SPACE.m,
              }}
            >
              <Text style={{ color: c.ink, fontSize: 16, flex: 1 }}>
                Poids aujourd’hui
              </Text>
              <NumberInput
                label="Poids du jour en kilos"
                value={kg}
                onChange={setKg}
                width={90}
                size={24}
              />
              <Text style={{ color: c.muted }}>kg</Text>
              <Button
                label="Noter"
                disabled={kg < 20 || kg > 300}
                onPress={() => useProfile.getState().setWeight(today, kg)}
              />
            </View>
            {lastKg !== undefined &&
            weights[weights.length - 1].day !== today ? (
              <Muted>Dernière pesée : {formatNumber(lastKg, 1)} kg.</Muted>
            ) : null}
          </View>
        </Section>

        <Section title="Séances par semaine">
          <View style={{ padding: SPACE.l }}>
            <BarChart
              items={weeks}
              label="Séances terminées par semaine, 8 dernières semaines"
              unit={(n) => `${n} séance${n > 1 ? "s" : ""}`}
            />
            <Muted>
              Semaines commençant le lundi indiqué. Touche une colonne pour voir
              sa valeur.
            </Muted>
          </View>
        </Section>

        <Section title="Alimentation, moyenne sur 7 jours">
          {avg.days === 0 ? (
            <Empty
              title="Rien de noté cette semaine"
              text="Les moyennes apparaissent dès que tu notes tes repas."
            />
          ) : (
            <View style={{ padding: SPACE.l, gap: SPACE.m }}>
              <View style={{ flexDirection: "row", gap: SPACE.xl }}>
                <Tile
                  label="Calories par jour"
                  value={`${Math.round(avg.kcal)}`}
                  target={targets ? `objectif ${targets.kcal}` : undefined}
                />
                <Tile
                  label="Protéines par jour"
                  value={`${Math.round(avg.protein)} g`}
                  target={targets ? `objectif ${targets.protein} g` : undefined}
                />
              </View>
              <Muted>
                Calculé sur {avg.days} jour{avg.days > 1 ? "s" : ""} noté
                {avg.days > 1 ? "s" : ""}.
              </Muted>
            </View>
          )}
        </Section>

        <Section title="Exercices">
          {done.length === 0 ? (
            <Empty
              title="Pas encore de séance terminée"
              text="Tes records et courbes par exercice apparaîtront ici."
            />
          ) : (
            done.map((e, i) => {
              const r = exerciseRecords(e.exerciseId, sessions);
              return (
                <Row
                  key={e.exerciseId}
                  title={e.name}
                  subtitle={
                    r
                      ? `Record ${formatNumber(r.maxWeight.weight)} kg × ${r.maxWeight.reps} · ${e.count} séance${e.count > 1 ? "s" : ""}`
                      : undefined
                  }
                  onPress={() =>
                    router.push({
                      pathname: "/exercice/[id]",
                      params: { id: e.exerciseId },
                    })
                  }
                  last={i === done.length - 1}
                />
              );
            })
          )}
        </Section>

        {finished.length > 0 ? (
          <Section title="Historique">
            {(showAll ? finished : finished.slice(0, 5)).map((s, i, list) => (
              <Row
                key={s.id}
                title={s.name}
                subtitle={`${formatDateFr(s.endedAt!)} · ${s.exercises.length} exercice${s.exercises.length > 1 ? "s" : ""}`}
                onPress={() =>
                  router.push({
                    pathname: "/seance-passee/[id]",
                    params: { id: s.id },
                  })
                }
                last={
                  i === list.length - 1 && (showAll || finished.length <= 5)
                }
              />
            ))}
            {!showAll && finished.length > 5 ? (
              <Row
                title={`Voir les ${finished.length} séances`}
                onPress={() => setShowAll(true)}
                chevron={false}
                last
              />
            ) : null}
          </Section>
        ) : null}
      </Screen>
      <Toast
        message={toast.message}
        action={toast.action}
        onHide={toast.hide}
      />
    </View>
  );
}

function Tile({
  label,
  value,
  target,
}: {
  label: string;
  value: string;
  target?: string;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Muted>{label}</Muted>
      <Num size={34}>{value}</Num>
      {target ? <Muted>{target}</Muted> : null}
    </View>
  );
}
