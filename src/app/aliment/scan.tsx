import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Food } from '@/domain/types';
import { fetchProduct, OffError } from '@/services/off';
import { rememberFoods, useFood } from '@/store/food';
import { Button, Icon } from '@/ui/kit';
import { RADIUS, SPACE } from '@/ui/theme';

const sameCode = (a?: string, b?: string) => !!a && !!b && a.replace(/^0+/, '') === b.replace(/^0+/, '');

function localFood(code: string): Food | undefined {
  const s = useFood.getState();
  return [...s.customFoods, ...s.favorites, ...s.recents].find((f) => sameCode(f.barcode, code));
}

type State = { kind: 'scanning' } | { kind: 'loading'; code: string } | { kind: 'missing'; code: string; message: string };

export default function Scan() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ day?: string; meal?: string }>();
  const [permission, requestPermission] = useCameraPermissions();
  const [state, setState] = useState<State>({ kind: 'scanning' });
  const [manual, setManual] = useState('');
  const busy = useRef(false);

  const lookup = async (code: string) => {
    if (busy.current) return;
    busy.current = true;
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    const open = (f: Food) => {
      rememberFoods([f]);
      router.replace({ pathname: '/aliment/detail', params: { key: f.key, day: params.day, meal: params.meal } });
    };
    const local = localFood(code);
    if (local) return open(local);
    setState({ kind: 'loading', code });
    try {
      const food = await fetchProduct(code);
      if (food) return open(food);
      setState({ kind: 'missing', code, message: 'Ce produit n’est pas dans Open Food Facts, ou sans valeurs nutritionnelles.' });
    } catch (e) {
      setState({ kind: 'missing', code, message: e instanceof OffError ? e.message : 'La recherche a échoué.' });
    }
  };

  const retry = () => {
    busy.current = false;
    setState({ kind: 'scanning' });
  };

  const onScan = (r: BarcodeScanningResult) => {
    if (state.kind === 'scanning') void lookup(r.data);
  };

  return (
    <View style={styles.fill}>
      {permission?.granted && state.kind === 'scanning' ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
          onBarcodeScanned={onScan}
        />
      ) : null}

      <View style={[styles.top, { paddingTop: insets.top + SPACE.s }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Fermer" style={styles.close}>
          <Icon name="xmark" size={18} color="#fff" glyph="✕" />
        </Pressable>
      </View>

      <View style={styles.center}>
        {!permission ? null : !permission.granted ? (
          <View style={styles.panel}>
            <Text style={styles.title}>Accès à la caméra</Text>
            <Text style={styles.text}>La caméra sert uniquement à lire le code-barres des aliments.</Text>
            {permission.canAskAgain ? (
              <Button label="Autoriser la caméra" onPress={() => void requestPermission()} />
            ) : (
              <Text style={styles.text}>Autorise la caméra dans Réglages, puis Expo Go (ou Muscu).</Text>
            )}
          </View>
        ) : state.kind === 'scanning' ? (
          <View style={styles.frame} />
        ) : state.kind === 'loading' ? (
          <View style={styles.panel}>
            <ActivityIndicator color="#fff" />
            <Text style={styles.text}>Recherche du code {state.code}…</Text>
          </View>
        ) : (
          <View style={styles.panel}>
            <Text style={styles.title}>Produit introuvable</Text>
            <Text style={styles.text}>{state.message}</Text>
            <Button
              label="Créer cet aliment"
              onPress={() => router.replace({ pathname: '/aliment/nouveau', params: { barcode: state.code, day: params.day, meal: params.meal } })}
            />
            <Button label="Scanner à nouveau" kind="secondary" onPress={retry} />
          </View>
        )}
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + SPACE.l }]}>
        <Text style={styles.text}>Vise le code-barres. Ou tape-le :</Text>
        <View style={{ flexDirection: 'row', gap: SPACE.s }}>
          <TextInput
            value={manual}
            onChangeText={setManual}
            keyboardType="number-pad"
            placeholder="7610000000000"
            placeholderTextColor="#8A8F96"
            style={styles.input}
            accessibilityLabel="Code-barres"
            onSubmitEditing={() => manual.trim() && void lookup(manual.trim())}
          />
          <Button label="Chercher" disabled={manual.trim().length < 6} onPress={() => void lookup(manual.trim())} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  top: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: SPACE.l, zIndex: 2 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACE.xl },
  frame: { width: '80%', height: 160, borderRadius: RADIUS.group, borderWidth: 3, borderColor: '#F2B90F' },
  panel: { backgroundColor: 'rgba(30,32,35,0.92)', borderRadius: RADIUS.group, padding: SPACE.xl, gap: SPACE.m, alignSelf: 'stretch' },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  text: { color: '#D5D8DC', fontSize: 15, lineHeight: 21 },
  bottom: { paddingHorizontal: SPACE.l, gap: SPACE.s, backgroundColor: 'rgba(0,0,0,0.6)', paddingTop: SPACE.l },
  input: { flex: 1, backgroundColor: 'rgba(255,255,255,0.12)', color: '#fff', borderRadius: RADIUS.control, paddingHorizontal: SPACE.m, fontSize: 17 },
});
