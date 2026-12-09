import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { dayKey } from "@/domain/dates";
import { findExercise } from "@/domain/exercises";
import { mealForHour } from "@/domain/foodLog";
import { nextDay } from "@/domain/program";
import { doneSetCount } from "@/domain/session";
import { dailyTotals, sessionsPerWeek } from "@/domain/stats";
import { useActive } from "@/store/active";
import { useFood } from "@/store/food";
import { useHistory } from "@/store/history";
import { useTargets } from "@/store/profile";
import { useActiveProgram, usePrograms } from "@/store/programs";
import { beginSession } from "@/ui/actions";
import { InsightList } from "@/ui/InsightList";
import { Bar, Button, Icon, Muted, Num, Screen, Section } from "@/ui/kit";
import { Toast, useToast } from "@/ui/Toast";
import { useInsights } from "@/ui/useInsights";
import { FONT, MACRO_COLOR, RADIUS, SPACE, useColors } from "@/ui/theme";

const WEEKDAYS = [
  "dimanche",
  "lundi",
  "mardi",
  "mercredi",
  "jeudi",
  "vendredi",
  "samedi",
];
const MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

export default function Today() {
  const c = useColors();
  const now = new Date();
  const active = useActive((s) => s.session);
  const program = useActiveProgram();
  const custom = usePrograms((s) => s.customExercises);
  const sessions = useHistory((s) => s.sessions);
  const entries = useFood((s) => s.logs[dayKey(now)]);
  const targets = useTargets();
  const day = program ? nextDay(program, sessions) : undefined;
  const totals = dailyTotals(entries ?? []);
  const thisWeek = sessionsPerWeek(sessions, 1, now)[0].count;
  const insights = useInsights();
  const toast = useToast();

  return (
    <View style={{ flex: 1 }}>
      <Screen
        tab
        title="Aujourd’hui"
        subtitle={`${WEEKDAYS[now.getDay()]} ${now.getDate()} ${MONTHS[now.getMonth()]}`}
        right={
          <Pressable
            onPress={() => router.push("/profil")}
            accessibilityLabel="Profil et réglages"
            hitSlop={12}
            style={{ paddingBottom: 6 }}
          >
            <Icon
              name="person.crop.circle"
              size={28}
              color={c.blueText}
              glyph="☺"
            />
          </Pressable>
        }
      >
        {active ? (
          <View style={[styles.hero, { backgroundColor: c.blue }]}>
            <Text style={[styles.heroLabel, { color: "#DCE6F5" }]}>
              Séance en cours
            </Text>
            <Text style={[styles.heroTitle, { color: "#fff" }]}>
              {active.name}
            </Text>
            <Text style={{ color: "#DCE6F5", marginBottom: SPACE.l }}>
              {doneSetCount(active)} série{doneSetCount(active) > 1 ? "s" : ""}{" "}
              faite{doneSetCount(active) > 1 ? "s" : ""}
            </Text>
            <Button
              label="Reprendre"
              big
              kind="secondary"
              onPress={() => router.push("/seance")}
            />
          </View>
        ) : program && day ? (
          <View style={[styles.hero, { backgroundColor: c.surface }]}>
            <Text style={[styles.heroLabel, { color: c.muted }]}>
              Prochaine séance · {program.name}
            </Text>
            <Text style={[styles.heroTitle, { color: c.ink }]}>{day.name}</Text>
            <Muted style={{ marginBottom: SPACE.l }}>
              {day.blocks.length === 0
                ? "Aucun exercice dans ce jour pour le moment."
                : day.blocks
                    .map((b) => findExercise(b.exerciseId, custom)?.name ?? "—")
                    .join(", ")}
            </Muted>
            <Button
              label="Démarrer la séance"
              big
              onPress={() => beginSession(program, day)}
            />
          </View>
        ) : (
          <View style={[styles.hero, { backgroundColor: c.surface }]}>
            <Text style={[styles.heroTitle, { color: c.ink }]}>
              Pas encore de programme
            </Text>
            <Muted style={{ marginBottom: SPACE.l }}>
              Réponds à trois questions et l’appli te propose un programme que
              tu pourras modifier.
            </Muted>
            <Button
              label="Proposer un programme"
              big
              onPress={() => router.push("/generer")}
            />
            <Button
              label="Séance libre"
              kind="plain"
              onPress={() => beginSession(null, null)}
              style={{ marginTop: SPACE.s }}
            />
          </View>
        )}

        {insights.length > 0 ? (
          <Section title="Bilan">
            <InsightList insights={insights} max={3} onToast={toast.show} />
          </Section>
        ) : null}

        <Section title="Alimentation">
          {targets ? (
            <View style={{ padding: SPACE.l, gap: SPACE.l }}>
              <Macro
                label="Calories"
                value={totals.kcal}
                target={targets.kcal}
                unit="kcal"
                color={c.ink}
              />
              <Macro
                label="Protéines"
                value={totals.protein}
                target={targets.protein}
                unit="g"
                color={MACRO_COLOR.protein}
              />
            </View>
          ) : (
            <View style={{ padding: SPACE.l, gap: SPACE.m }}>
              <Muted>
                Renseigne ton poids, ta taille et ton objectif pour calculer tes
                calories du jour.
              </Muted>
              <Button
                label="Remplir mon profil"
                kind="secondary"
                onPress={() => router.push("/profil")}
              />
            </View>
          )}
          <View style={[styles.actions, { borderTopColor: c.line }]}>
            <Button
              label="Scanner"
              kind="plain"
              icon={
                <Icon name="barcode.viewfinder" color={c.blueText} glyph="▥" />
              }
              onPress={() =>
                router.push({
                  pathname: "/aliment/scan",
                  params: {
                    day: dayKey(now),
                    meal: mealForHour(now.getHours()),
                  },
                })
              }
              style={{ flex: 1 }}
            />
            <Button
              label="Ajouter"
              kind="plain"
              icon={<Icon name="plus" color={c.blueText} glyph="+" />}
              onPress={() =>
                router.push({
                  pathname: "/aliment/recherche",
                  params: {
                    day: dayKey(now),
                    meal: mealForHour(now.getHours()),
                  },
                })
              }
              style={{ flex: 1 }}
            />
          </View>
        </Section>

        <Section title="Cette semaine">
          <View
            style={{
              padding: SPACE.l,
              flexDirection: "row",
              alignItems: "baseline",
              gap: SPACE.s,
            }}
          >
            <Num size={40}>{thisWeek}</Num>
            <Muted>
              séance{thisWeek > 1 ? "s" : ""} terminée{thisWeek > 1 ? "s" : ""}
              {program ? ` sur ${program.days.length} prévues` : ""}
            </Muted>
          </View>
        </Section>
      </Screen>
      <Toast
        message={toast.message}
        action={toast.action}
        onHide={toast.hide}
      />
    </View>
  );
}

function Macro({
  label,
  value,
  target,
  unit,
  color,
}: {
  label: string;
  value: number;
  target: number;
  unit: string;
  color: string;
}) {
  const c = useColors();
  const left = Math.round(target - value);
  return (
    <View style={{ gap: SPACE.s }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "baseline",
          justifyContent: "space-between",
        }}
      >
        <Text style={{ color: c.ink, fontSize: 16 }}>{label}</Text>
        <Text style={{ color: c.muted, fontSize: 14 }}>
          <Text
            style={{ fontFamily: FONT.numeral, fontSize: 24, color: c.ink }}
          >
            {Math.round(value)}
          </Text>{" "}
          / {target} {unit}
        </Text>
      </View>
      <Bar value={value} target={target} color={color} />
      <Muted>
        {left >= 0
          ? `Reste ${left} ${unit}`
          : `${-left} ${unit} au-dessus de l'objectif`}
      </Muted>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: RADIUS.group + 4,
    padding: SPACE.xl,
    marginBottom: SPACE.xl,
  },
  heroLabel: { fontSize: 14, fontWeight: "600", marginBottom: SPACE.xs },
  heroTitle: {
    fontFamily: FONT.display,
    fontSize: 34,
    lineHeight: 38,
    marginBottom: SPACE.xs,
  },
  actions: {
    flexDirection: "row",
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: SPACE.xs,
  },
});
