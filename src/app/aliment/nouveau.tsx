import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { findFood, useFood } from '@/store/food';
import { Button, Field, formatNumber, Muted, parseNumber, Screen, Section } from '@/ui/kit';
import { SPACE } from '@/ui/theme';

export default function NewFood() {
  const params = useLocalSearchParams<{ from?: string; barcode?: string; name?: string; day?: string; meal?: string }>();
  const source = params.from ? findFood(params.from) : undefined;
  const editing = source?.source === 'custom';
  const num = (n: number | undefined) => (n === undefined ? '' : formatNumber(n, 1));
  const [name, setName] = useState(source?.name ?? params.name ?? '');
  const [brand, setBrand] = useState(source?.brand ?? '');
  const [barcode, setBarcode] = useState(source?.barcode ?? params.barcode ?? '');
  const [kcal, setKcal] = useState(num(source?.per100.kcal));
  const [protein, setProtein] = useState(num(source?.per100.protein));
  const [carbs, setCarbs] = useState(num(source?.per100.carbs));
  const [fat, setFat] = useState(num(source?.per100.fat));
  const [serving, setServing] = useState(num(source?.servingG));

  const values = [kcal, protein, carbs, fat].map((v) => (v.trim() === '' ? 0 : parseNumber(v)));
  const valid = name.trim() !== '' && kcal.trim() !== '' && values.every((v) => v !== null);

  const save = () => {
    const [k, p, c, f] = values as number[];
    const food = useFood.getState().saveCustomFood({
      key: editing ? source!.key : undefined,
      name: name.trim(),
      brand: brand.trim() || undefined,
      barcode: barcode.trim() || undefined,
      per100: { kcal: k, protein: p, carbs: c, fat: f },
      servingG: parseNumber(serving) || undefined,
    });
    router.replace({ pathname: '/aliment/detail', params: { key: food.key, day: params.day, meal: params.meal } });
  };

  return (
    <Screen>
      <Section>
        <Field label="Nom" value={name} onChangeText={setName} placeholder="ex. Flocons d’avoine" />
        <Field label="Marque" value={brand} onChangeText={setBrand} placeholder="facultatif" />
        <Field label="Code-barres" value={barcode} onChangeText={setBarcode} placeholder="facultatif" keyboardType="number-pad" />
      </Section>
      <Section title="Pour 100 g (voir l’étiquette)">
        <Field label="Énergie" suffix="kcal" value={kcal} onChangeText={setKcal} keyboardType="decimal-pad" placeholder="0" />
        <Field label="Protéines" suffix="g" value={protein} onChangeText={setProtein} keyboardType="decimal-pad" placeholder="0" />
        <Field label="Glucides" suffix="g" value={carbs} onChangeText={setCarbs} keyboardType="decimal-pad" placeholder="0" />
        <Field label="Lipides" suffix="g" value={fat} onChangeText={setFat} keyboardType="decimal-pad" placeholder="0" />
      </Section>
      <Section title="Portion habituelle">
        <Field label="Une portion" suffix="g" value={serving} onChangeText={setServing} keyboardType="decimal-pad" placeholder="facultatif" />
      </Section>
      <Muted style={{ marginBottom: SPACE.l }}>
        Si l’étiquette indique seulement des kJ, divise par 4,184 pour obtenir les kcal.
      </Muted>
      <Button label={editing ? 'Enregistrer' : 'Créer l’aliment'} big disabled={!valid} onPress={save} />
      {editing ? (
        <Button
          label="Supprimer cet aliment"
          kind="danger"
          onPress={() => {
            useFood.getState().removeCustomFood(source!.key);
            router.dismissAll();
          }}
          style={{ marginTop: SPACE.s }}
        />
      ) : null}
    </Screen>
  );
}
