import { useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { dayKey } from '@/domain/dates';
import { ACTIVITY, computeTargets, NUTRITION_GOAL } from '@/domain/nutrition';
import { OFF_CREDIT } from '@/domain/off';
import type { Activity, NutritionGoal, Profile, Sex, Targets } from '@/domain/types';
import { applyBackup, exportBackup, pickBackup } from '@/services/backup';
import { latestWeight, useProfile } from '@/store/profile';
import { Choice } from '@/ui/Choice';
import { confirm, inform } from '@/ui/dialogs';
import { Button, Field, formatNumber, Muted, parseNumber, Screen, Section, Segmented } from '@/ui/kit';
import { SPACE, useColors } from '@/ui/theme';

const ACTIVITY_SHORT: Record<Activity, string> = { sedentaire: 'Sédentaire', leger: 'Léger', modere: 'Modéré', actif: 'Actif', 'tres-actif': 'Très actif' };

export default function ProfileScreen() {
  const c = useColors();
  const stored = useProfile((s) => s.profile);
  const weights = useProfile((s) => s.weights);
  const [sex, setSex] = useState<Sex>(stored?.sex ?? 'homme');
  const [birthYear, setBirthYear] = useState(stored ? String(stored.birthYear) : '');
  const [height, setHeight] = useState(stored ? String(stored.heightCm) : '');
  const [weight, setWeight] = useState(latestWeight(weights) !== undefined ? formatNumber(latestWeight(weights)!, 1) : '');
  const [activity, setActivity] = useState<Activity>(stored?.activity ?? 'modere');
  const [goal, setGoal] = useState<NutritionGoal>(stored?.nutritionGoal ?? 'maintien');
  const [override, setOverride] = useState<Record<keyof Targets, string>>({
    kcal: stored?.override?.kcal?.toString() ?? '',
    protein: stored?.override?.protein?.toString() ?? '',
    carbs: stored?.override?.carbs?.toString() ?? '',
    fat: stored?.override?.fat?.toString() ?? '',
  });

  const year = Number(birthYear);
  const cm = parseNumber(height);
  const kg = parseNumber(weight);
  const thisYear = new Date().getFullYear();
  const valid = Number.isInteger(year) && year > thisYear - 100 && year <= thisYear - 12 && !!cm && cm >= 120 && cm <= 230 && !!kg && kg >= 30 && kg <= 300;

  const overrideValues: Partial<Targets> = {};
  (Object.keys(override) as (keyof Targets)[]).forEach((k) => {
    const n = parseNumber(override[k]);
    if (override[k].trim() && n !== null) overrideValues[k] = Math.round(n);
  });
  const draft: Profile | null = valid ? { sex, birthYear: year, heightCm: cm!, activity, nutritionGoal: goal, override: overrideValues } : null;
  const computed = draft ? computeTargets({ ...draft, override: undefined }, kg!) : null;

  const save = () => {
    if (!draft) return;
    useProfile.getState().setProfile(draft);
    if (kg !== latestWeight(weights)) useProfile.getState().setWeight(dayKey(), kg!);
    inform('Profil enregistré', `Objectif du jour : ${computeTargets(draft, kg!).kcal} kcal.`);
  };

  const restore = async () => {
    try {
      const res = await pickBackup();
      if (!res) return;
      if (!res.ok) return inform('Restauration impossible', res.error);
      const n = res.data.history.sessions.length;
      if (await confirm('Restaurer cette sauvegarde ?', `Elle contient ${n} séance${n > 1 ? 's' : ''}. Toutes les données actuelles seront remplacées.`, 'Restaurer', true)) {
        applyBackup(res.data);
        inform('Sauvegarde restaurée');
      }
    } catch {
      inform('Restauration impossible', 'Le fichier n’a pas pu être lu.');
    }
  };

  return (
    <Screen>
      <Section title="Toi">
        <View style={{ padding: SPACE.l, paddingBottom: SPACE.s }}>
          <Segmented options={[{ value: 'homme' as Sex, label: 'Homme' }, { value: 'femme' as Sex, label: 'Femme' }]} value={sex} onChange={setSex} />
        </View>
        <Field label="Année de naissance" value={birthYear} onChangeText={setBirthYear} keyboardType="number-pad" placeholder="2008" maxLength={4} />
        <Field label="Taille" suffix="cm" value={height} onChangeText={setHeight} keyboardType="decimal-pad" placeholder="178" />
        <Field label="Poids" suffix="kg" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="70" />
      </Section>

      <Choice title="Activité" options={ACTIVITY_SHORT} value={activity} onChange={setActivity} />
      <Muted style={{ marginTop: -SPACE.l, marginBottom: SPACE.xl, paddingHorizontal: SPACE.xs }}>{ACTIVITY[activity].label}</Muted>

      <View style={{ gap: SPACE.s, marginBottom: SPACE.xl }}>
        <Text style={{ color: c.muted, fontSize: 15, fontWeight: '600', paddingHorizontal: SPACE.xs }}>Objectif</Text>
        <Segmented
          options={(Object.keys(NUTRITION_GOAL) as NutritionGoal[]).map((g) => ({ value: g, label: g === 'perte' ? 'Perdre' : g === 'maintien' ? 'Garder' : 'Prendre' }))}
          value={goal}
          onChange={setGoal}
        />
        <Muted style={{ paddingHorizontal: SPACE.xs }}>{NUTRITION_GOAL[goal].label}</Muted>
      </View>

      <Section title="Objectifs du jour (laisse vide pour le calcul automatique)">
        <Field label="Calories" suffix="kcal" value={override.kcal} onChangeText={(v) => setOverride({ ...override, kcal: v })} keyboardType="number-pad" placeholder={computed ? String(computed.kcal) : '—'} />
        <Field label="Protéines" suffix="g" value={override.protein} onChangeText={(v) => setOverride({ ...override, protein: v })} keyboardType="number-pad" placeholder={computed ? String(computed.protein) : '—'} />
        <Field label="Glucides" suffix="g" value={override.carbs} onChangeText={(v) => setOverride({ ...override, carbs: v })} keyboardType="number-pad" placeholder={computed ? String(computed.carbs) : '—'} />
        <Field label="Lipides" suffix="g" value={override.fat} onChangeText={(v) => setOverride({ ...override, fat: v })} keyboardType="number-pad" placeholder={computed ? String(computed.fat) : '—'} />
      </Section>
      <Muted style={{ marginTop: -SPACE.m, marginBottom: SPACE.xl, paddingHorizontal: SPACE.xs }}>
        Calcul indicatif (formule de Mifflin-St Jeor). Pour perdre du poids, l’appli ne descend jamais sous ton métabolisme de base. Ce n’est pas un avis médical.
      </Muted>
      <Button label="Enregistrer le profil" big disabled={!valid} onPress={save} />
      {!valid ? <Muted style={{ marginTop: SPACE.s, paddingHorizontal: SPACE.xs }}>Remplis l’année de naissance, la taille et le poids.</Muted> : null}

      <Section title="Sauvegarde" style={{ marginTop: SPACE.xxl }}>
        <View style={{ padding: SPACE.l, gap: SPACE.m }}>
          <Muted>
            {Platform.OS === 'web'
              ? 'Sur le site, tes données restent dans ce navigateur, sur ce téléphone. Exporte une sauvegarde de temps en temps pour ne rien perdre si tu changes de téléphone ou de navigateur.'
              : 'Tes données restent sur ce téléphone. Exporte une sauvegarde de temps en temps (dans Fichiers ou iCloud Drive) pour ne rien perdre si tu changes de téléphone.'}
          </Muted>
          <Button label="Exporter une sauvegarde" kind="secondary" onPress={() => void exportBackup().catch(() => inform('Export impossible', 'Réessaie dans un moment.'))} />
          <Button label="Restaurer une sauvegarde" kind="plain" onPress={restore} />
        </View>
      </Section>

      <Muted style={{ textAlign: 'center', fontSize: 12 }}>{OFF_CREDIT}</Muted>
      <Muted style={{ textAlign: 'center', fontSize: 12, marginTop: SPACE.xs }}>Muscu 1.0</Muted>
    </Screen>
  );
}
