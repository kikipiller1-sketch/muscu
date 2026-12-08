import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Switch, Text, View } from 'react-native';

import { EQUIPMENT_LABEL, MUSCLE_LABEL } from '@/domain/exercises';
import type { Equipment, Muscle } from '@/domain/types';
import { usePrograms } from '@/store/programs';
import { Button, Field, Muted, Screen, Section } from '@/ui/kit';
import { SPACE, useColors } from '@/ui/theme';
import { Choice } from '@/ui/Choice';

export default function NewExercise() {
  const c = useColors();
  const params = useLocalSearchParams<{ name?: string }>();
  const [name, setName] = useState(params.name ?? '');
  const [muscle, setMuscle] = useState<Muscle>('pectoraux');
  const [equipment, setEquipment] = useState<Equipment>('machine');
  const [compound, setCompound] = useState(false);

  const save = () => {
    usePrograms.getState().addCustomExercise({ name: name.trim(), muscle, equipment, compound });
    router.back();
  };

  return (
    <Screen>
      <Section>
        <Field label="Nom" value={name} onChangeText={setName} placeholder="ex. Tirage poitrine Technogym" autoFocus />
      </Section>
      <Choice title="Muscle principal" options={MUSCLE_LABEL} value={muscle} onChange={setMuscle} />
      <Choice title="Matériel" options={EQUIPMENT_LABEL} value={equipment} onChange={setEquipment} />
      <Section>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: SPACE.l, gap: SPACE.m }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.ink, fontSize: 16 }}>Polyarticulaire</Text>
            <Muted>Plusieurs articulations bougent (squat, développé…). Sert aux répétitions proposées.</Muted>
          </View>
          <Switch value={compound} onValueChange={setCompound} />
        </View>
      </Section>
      <Button label="Créer l'exercice" big disabled={!name.trim()} onPress={save} />
    </Screen>
  );
}
