import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { dayKey } from '@/domain/dates';
import { normalize } from '@/domain/exercises';
import { lastPortion, mealForHour } from '@/domain/foodLog';
import { nutrientsFor, sumNutrients } from '@/domain/nutrition';
import { OFF_CREDIT } from '@/domain/off';
import type { Food, MealId, SavedMeal } from '@/domain/types';
import { OffError, searchFoods } from '@/services/off';
import { rememberFoods, useFood } from '@/store/food';
import { confirm } from '@/ui/dialogs';
import { foodSubtitle, isMeal, MEAL_SHORT, mealLabel } from '@/ui/food';
import { Button, Empty, Icon, Muted, Row, Screen, Section, Segmented } from '@/ui/kit';
import { RADIUS, SPACE, useColors } from '@/ui/theme';
import { Toast, useToast } from '@/ui/Toast';

type Tab = 'recents' | 'favoris' | 'perso' | 'repas';

export default function FoodSearch() {
  const c = useColors();
  const params = useLocalSearchParams<{ day?: string; meal?: string }>();
  const day = params.day ?? dayKey();
  const [meal, setMeal] = useState<MealId>(isMeal(params.meal) ? params.meal : mealForHour(new Date().getHours()));
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('recents');
  const [online, setOnline] = useState<Food[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  const { recents, favorites, customFoods, savedMeals, logs } = useFood();

  const local = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];
    const seen = new Set<string>();
    return [...customFoods, ...favorites, ...recents].filter((f) => {
      if (seen.has(f.key) || !normalize(`${f.name} ${f.brand ?? ''}`).includes(q)) return false;
      seen.add(f.key);
      return true;
    });
  }, [query, customFoods, favorites, recents]);

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const found = await searchFoods(query);
      rememberFoods(found);
      setOnline(found);
    } catch (e) {
      setError(e instanceof OffError ? e.message : 'La recherche a échoué. Réessaie.');
      setOnline(null);
    } finally {
      setLoading(false);
    }
  };

  const open = (f: Food) => {
    rememberFoods([f]);
    router.push({ pathname: '/aliment/detail', params: { key: f.key, day, meal } });
  };

  const quickAdd = (f: Food) => {
    const grams = lastPortion(logs, f);
    useFood.getState().add(day, meal, [{ food: f, grams }]);
    toast.show(`${f.name} : ${Math.round(grams)} g ajoutés au ${mealLabel(meal).toLowerCase()}`);
  };

  const addMeal = (m: SavedMeal) => {
    useFood.getState().add(day, meal, m.items);
    toast.show(`« ${m.name} » ajouté au ${mealLabel(meal).toLowerCase()}`);
  };

  const foodRows = (list: Food[], emptyTitle: string, emptyText: string) =>
    list.length === 0 ? (
      <Empty title={emptyTitle} text={emptyText} />
    ) : (
      list.map((f, i) => (
        <Row
          key={f.key}
          title={f.name}
          subtitle={foodSubtitle(f)}
          onPress={() => open(f)}
          chevron={false}
          last={i === list.length - 1}
          right={
            <Pressable onPress={() => quickAdd(f)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Ajouter ${f.name}, portion habituelle`}>
              <Icon name="plus.circle.fill" size={28} color={c.blueText} glyph="⊕" />
            </Pressable>
          }
        />
      ))
    );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Screen>
        <Segmented options={MEAL_SHORT} value={meal} onChange={setMeal} />
        <View style={[styles.searchRow, { marginTop: SPACE.l }]}>
          <TextInput
            value={query}
            onChangeText={(t) => {
              setQuery(t);
              setOnline(null);
              setError(null);
            }}
            onSubmitEditing={search}
            returnKeyType="search"
            placeholder="Chercher un aliment ou une marque"
            placeholderTextColor={c.muted}
            autoCorrect={false}
            clearButtonMode="while-editing"
            style={[styles.search, { backgroundColor: c.fill, color: c.ink }]}
          />
          <Pressable
            onPress={() => router.push({ pathname: '/aliment/scan', params: { day, meal } })}
            accessibilityRole="button"
            accessibilityLabel="Scanner un code-barres"
            style={[styles.scan, { backgroundColor: c.fill }]}>
            <Icon name="barcode.viewfinder" size={24} color={c.blueText} glyph="▥" />
          </Pressable>
        </View>

        {query.trim() ? (
          <>
            {local.length > 0 ? <Section title="Dans tes aliments">{foodRows(local, '', '')}</Section> : null}
            <Section title="Open Food Facts">
              {loading ? (
                <View style={{ padding: SPACE.xl }}>
                  <ActivityIndicator />
                </View>
              ) : error ? (
                <Empty title="Recherche impossible" text={error} />
              ) : online ? (
                foodRows(online, 'Aucun résultat', 'Essaie un autre mot, le nom de la marque, ou crée l’aliment.')
              ) : (
                <Row title={`Chercher « ${query.trim()} » en ligne`} onPress={search} last />
              )}
            </Section>
          </>
        ) : (
          <>
            <View style={{ marginTop: SPACE.l, marginBottom: SPACE.m }}>
              <Segmented
                options={[
                  { value: 'recents' as Tab, label: 'Récents' },
                  { value: 'favoris' as Tab, label: 'Favoris' },
                  { value: 'perso' as Tab, label: 'Mes aliments' },
                  { value: 'repas' as Tab, label: 'Repas' },
                ]}
                value={tab}
                onChange={setTab}
              />
            </View>
            <Section>
              {tab === 'recents' && foodRows(recents, 'Pas encore d’aliment récent', 'Les aliments que tu notes apparaîtront ici, prêts à être ajoutés en un toucher.')}
              {tab === 'favoris' && foodRows(favorites, 'Pas de favori', 'Ouvre un aliment et touche l’étoile pour le garder ici.')}
              {tab === 'perso' && foodRows(customFoods, 'Aucun aliment créé', 'Crée un aliment quand il manque dans la base ou que ses valeurs sont fausses.')}
              {tab === 'repas' &&
                (savedMeals.length === 0 ? (
                  <Empty title="Aucun repas enregistré" text="Dans l’onglet Repas, un repas de deux aliments ou plus peut être enregistré pour être ajouté d’un coup." />
                ) : (
                  savedMeals.map((m, i) => (
                    <Row
                      key={m.id}
                      title={m.name}
                      subtitle={`${m.items.length} aliments · ${Math.round(sumNutrients(m.items.map((x) => nutrientsFor(x.food, x.grams))).kcal)} kcal`}
                      onPress={() => addMeal(m)}
                      onLongPress={async () => {
                        if (await confirm('Supprimer ce repas enregistré ?', m.name, 'Supprimer', true)) useFood.getState().removeSavedMeal(m.id);
                      }}
                      chevron={false}
                      right={<Icon name="plus.circle.fill" size={28} color={c.blueText} glyph="⊕" />}
                      last={i === savedMeals.length - 1}
                    />
                  ))
                ))}
            </Section>
          </>
        )}

        <Button label="Créer un aliment" kind="plain" onPress={() => router.push({ pathname: '/aliment/nouveau', params: { day, meal, name: query } })} />
        <Muted style={{ textAlign: 'center', marginTop: SPACE.m, fontSize: 12 }}>{OFF_CREDIT}</Muted>
      </Screen>
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', gap: SPACE.s, marginBottom: SPACE.s },
  search: { flex: 1, borderRadius: RADIUS.control, paddingHorizontal: SPACE.m, paddingVertical: SPACE.m, fontSize: 16 },
  scan: { width: 48, borderRadius: RADIUS.control, alignItems: 'center', justifyContent: 'center' },
});
