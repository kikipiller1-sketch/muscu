import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { dayKey } from '@/domain/dates';
import { lastPortion, mealForHour } from '@/domain/foodLog';
import { nutrientsFor } from '@/domain/nutrition';
import type { MealId } from '@/domain/types';
import { findFood, useFood } from '@/store/food';
import { isMeal, MEAL_SHORT } from '@/ui/food';
import { Button, Empty, formatNumber, Icon, Muted, Num, NumberInput, Screen, Section, Segmented } from '@/ui/kit';
import { FONT, MACRO_COLOR, RADIUS, SPACE, useColors } from '@/ui/theme';

export default function FoodDetail() {
  const c = useColors();
  const params = useLocalSearchParams<{ key?: string; entryId?: string; day?: string; meal?: string }>();
  const day = params.day ?? dayKey();
  const logs = useFood((s) => s.logs);
  const favorites = useFood((s) => s.favorites);
  const entry = params.entryId ? logs[day]?.find((e) => e.id === params.entryId) : undefined;
  const food = entry?.food ?? (params.key ? findFood(params.key) : undefined);
  const [grams, setGrams] = useState(() => entry?.grams ?? (food ? lastPortion(logs, food) : 100));
  const [meal, setMeal] = useState<MealId>(entry?.meal ?? (isMeal(params.meal) ? params.meal : mealForHour(new Date().getHours())));

  if (!food) {
    return (
      <Screen>
        <Empty title="Aliment introuvable" text="Recherche-le à nouveau." />
      </Screen>
    );
  }
  const n = nutrientsFor(food, grams);
  const fav = favorites.some((f) => f.key === food.key);
  const portions = [...new Set([food.servingG, 50, 100, 150, 200].filter((x): x is number => !!x))];

  const save = () => {
    const store = useFood.getState();
    if (entry) store.updateEntry(day, entry.id, { grams, meal });
    else store.add(day, meal, [{ food, grams }]);
    router.dismissAll();
  };

  return (
    <Screen title={food.name} subtitle={[food.brand, food.barcode].filter(Boolean).join(' · ') || undefined}>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <Pressable onPress={() => useFood.getState().toggleFavorite(food)} hitSlop={10} accessibilityRole="button" accessibilityLabel={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
              <Icon name={fav ? 'star.fill' : 'star'} size={24} color={fav ? c.yellow : c.primaryText} glyph={fav ? '★' : '☆'} />
            </Pressable>
          ),
        }}
      />
      <Section>
        <View style={{ padding: SPACE.l, gap: SPACE.l }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.m }}>
            <NumberInput label="Quantité en grammes" value={grams} onChange={setGrams} size={34} width={120} />
            <Text style={{ color: c.muted, fontSize: 18 }}>g</Text>
            <View style={{ flex: 1 }} />
            <View style={{ alignItems: 'flex-end' }}>
              <Num size={34}>{Math.round(n.kcal)}</Num>
              <Muted>kcal</Muted>
            </View>
          </View>
          <View style={styles.chips}>
            {portions.map((p) => (
              <Pressable key={p} onPress={() => setGrams(p)} accessibilityRole="button" style={[styles.chip, { backgroundColor: p === grams ? c.primary : c.fill }]}>
                <Text style={{ color: p === grams ? c.onPrimary : c.ink, fontSize: 15 }}>
                  {p === food.servingG ? `1 portion (${p} g)` : `${p} g`}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: SPACE.l }}>
            <Macro label="Protéines" value={n.protein} color={MACRO_COLOR.protein} />
            <Macro label="Glucides" value={n.carbs} color={MACRO_COLOR.carbs} />
            <Macro label="Lipides" value={n.fat} color={MACRO_COLOR.fat} />
          </View>
        </View>
      </Section>
      <View style={{ marginBottom: SPACE.xl }}>
        <Segmented options={MEAL_SHORT} value={meal} onChange={setMeal} />
      </View>
      <Button label={entry ? 'Enregistrer' : 'Ajouter'} big disabled={grams <= 0} onPress={save} />
      {entry ? (
        <Button
          label="Retirer de ce repas"
          kind="danger"
          onPress={() => {
            useFood.getState().removeEntry(day, entry.id);
            router.back();
          }}
          style={{ marginTop: SPACE.s }}
        />
      ) : null}
      <Muted style={{ marginTop: SPACE.xl }}>
        Pour 100 g : {Math.round(food.per100.kcal)} kcal, {formatNumber(food.per100.protein, 1)} g de protéines, {formatNumber(food.per100.carbs, 1)} g de glucides, {formatNumber(food.per100.fat, 1)} g de lipides.
      </Muted>
      <Button
        label={food.source === 'custom' ? 'Modifier cet aliment' : 'Valeurs fausses ? Créer ma version'}
        kind="plain"
        onPress={() => router.push({ pathname: '/aliment/nouveau', params: { from: food.key, day, meal } })}
        style={{ marginTop: SPACE.s }}
      />
    </Screen>
  );
}

function Macro({ label, value, color }: { label: string; value: number; color: string }) {
  const c = useColors();
  return (
    <View style={{ flex: 1 }}>
      <View style={{ height: 4, borderRadius: 2, backgroundColor: color, marginBottom: SPACE.s, width: 28 }} />
      <Text style={{ color: c.ink }}>
        <Text style={{ fontFamily: FONT.numeral, fontSize: 22 }}>{formatNumber(value, 1)}</Text> g
      </Text>
      <Muted>{label}</Muted>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  chip: { paddingHorizontal: SPACE.m, paddingVertical: SPACE.s, borderRadius: RADIUS.pill },
});
