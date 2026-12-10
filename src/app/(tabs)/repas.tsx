import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { addDays, dayKey, formatDayFr } from '@/domain/dates';
import { MEALS, nutrientsFor } from '@/domain/nutrition';
import { dailyTotals } from '@/domain/stats';
import type { MealId } from '@/domain/types';
import { useFood } from '@/store/food';
import { useTargets } from '@/store/profile';
import { ask } from '@/ui/dialogs';
import { Bar, Icon, Muted, Num, Row, Screen, Section } from '@/ui/kit';
import { FONT, MACRO_COLOR, SPACE, useColors } from '@/ui/theme';

export default function Repas() {
  const c = useColors();
  const [day, setDay] = useState(dayKey());
  const entries = useFood((s) => s.logs[day]) ?? [];
  const targets = useTargets();
  const totals = dailyTotals(entries);
  const today = dayKey();

  const add = (meal: MealId) => router.push({ pathname: '/aliment/recherche', params: { day, meal } });

  return (
    <Screen
      tab
      title="Repas"
      right={
        <Pressable
          onPress={() => router.push({ pathname: '/aliment/scan', params: { day, meal: 'collations' } })}
          accessibilityRole="button"
          accessibilityLabel="Scanner un code-barres"
          hitSlop={12}
          style={{ paddingBottom: 6 }}>
          <Icon name="barcode.viewfinder" size={28} color={c.primaryText} glyph="▥" />
        </Pressable>
      }>
      <View style={styles.dayNav}>
        <Pressable onPress={() => setDay(addDays(day, -1))} hitSlop={12} accessibilityRole="button" accessibilityLabel="Jour précédent" style={styles.arrow}>
          <Icon name="chevron.left" color={c.primaryText} glyph="‹" />
        </Pressable>
        <Pressable onPress={() => setDay(today)} accessibilityRole="button" accessibilityLabel="Revenir à aujourd'hui">
          <Text style={{ color: c.ink, fontSize: 17, fontWeight: '600' }}>{formatDayFr(day, today)}</Text>
        </Pressable>
        <Pressable onPress={() => setDay(addDays(day, 1))} hitSlop={12} accessibilityRole="button" accessibilityLabel="Jour suivant" style={styles.arrow}>
          <Icon name="chevron.right" color={c.primaryText} glyph="›" />
        </Pressable>
      </View>

      <Section>
        <View style={{ padding: SPACE.l, gap: SPACE.m }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: SPACE.s }}>
            <Num size={44}>{Math.round(totals.kcal)}</Num>
            <Muted>{targets ? `/ ${targets.kcal} kcal` : 'kcal'}</Muted>
          </View>
          {targets ? <Bar value={totals.kcal} target={targets.kcal} color={c.ink} height={10} /> : null}
          <View style={{ flexDirection: 'row', gap: SPACE.l, marginTop: SPACE.xs }}>
            <MacroCol label="Protéines" value={totals.protein} target={targets?.protein} color={MACRO_COLOR.protein} />
            <MacroCol label="Glucides" value={totals.carbs} target={targets?.carbs} color={MACRO_COLOR.carbs} />
            <MacroCol label="Lipides" value={totals.fat} target={targets?.fat} color={MACRO_COLOR.fat} />
          </View>
          {!targets ? (
            <Pressable onPress={() => router.push('/profil')} accessibilityRole="button">
              <Text style={{ color: c.primaryText, fontSize: 15 }}>Remplir mon profil pour avoir des objectifs</Text>
            </Pressable>
          ) : null}
        </View>
      </Section>

      {MEALS.map((meal) => {
        const list = entries.filter((e) => e.meal === meal.id);
        const kcal = dailyTotals(list).kcal;
        return (
          <Section
            key={meal.id}
            title={list.length ? `${meal.label} · ${Math.round(kcal)} kcal` : meal.label}
            action={
              <Pressable onPress={() => add(meal.id)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Ajouter au ${meal.label}`}>
                <Text style={{ color: c.primaryText, fontSize: 15, fontWeight: '600' }}>Ajouter</Text>
              </Pressable>
            }>
            {list.length === 0 ? (
              <Row title="Rien de noté" subtitle="Touche pour ajouter un aliment" onPress={() => add(meal.id)} chevron={false} last />
            ) : (
              <>
                {list.map((e, i) => (
                  <Row
                    key={e.id}
                    title={e.food.name}
                    subtitle={`${Math.round(e.grams)} g · P ${Math.round(nutrientsFor(e.food, e.grams).protein)} g`}
                    detail={`${Math.round(nutrientsFor(e.food, e.grams).kcal)} kcal`}
                    onPress={() => router.push({ pathname: '/aliment/detail', params: { entryId: e.id, day } })}
                    last={i === list.length - 1 && list.length < 2}
                  />
                ))}
                {list.length >= 2 ? (
                  <Row
                    title="Enregistrer ce repas"
                    subtitle="Pour l'ajouter en un toucher une prochaine fois"
                    onPress={async () => {
                      const name = await ask('Nom du repas', meal.label);
                      if (name !== null) useFood.getState().saveMeal(name, list.map((e) => ({ food: e.food, grams: e.grams })));
                    }}
                    chevron={false}
                    last
                  />
                ) : null}
              </>
            )}
          </Section>
        );
      })}
    </Screen>
  );
}

function MacroCol({ label, value, target, color }: { label: string; value: number; target?: number; color: string }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, gap: SPACE.xs }}>
      <Text style={{ color: c.muted, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: c.ink, fontSize: 14 }}>
        <Text style={{ fontFamily: FONT.numeral, fontSize: 20 }}>{Math.round(value)}</Text>
        {target ? ` / ${target} g` : ' g'}
      </Text>
      <Bar value={value} target={target ?? 0} color={color} height={6} />
    </View>
  );
}

const styles = StyleSheet.create({
  dayNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACE.l, marginTop: -SPACE.m },
  arrow: { padding: SPACE.s },
});
