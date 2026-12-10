import { BarlowCondensed_600SemiBold, BarlowCondensed_700Bold, useFonts } from '@expo-google-fonts/barlow-condensed';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { configureNotifications } from '@/services/restTimer';
import { useActive } from '@/store/active';
import { useFood } from '@/store/food';
import { useHistory } from '@/store/history';
import { useProfile } from '@/store/profile';
import { usePrograms } from '@/store/programs';
import { useInsightsStore } from '@/store/insights';
import { useHydrated } from '@/store/storage';
import { useColors } from '@/ui/theme';

void SplashScreen.preventAutoHideAsync();
configureNotifications();

// Sur le site : demander au navigateur de ne pas effacer les données de Muscu.
if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
  void navigator.storage?.persist?.().catch(() => undefined);
}

const STORES = [useProfile, usePrograms, useHistory, useActive, useFood, useInsightsStore];

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ BarlowCondensed_600SemiBold, BarlowCondensed_700Bold });
  const hydrated = useHydrated(STORES);
  const c = useColors();
  const ready = (fontsLoaded || !!fontError) && hydrated;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const base = c.scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, background: c.bg, card: c.bg, text: c.ink, primary: c.primaryText, border: c.line } };

  return (
    <ThemeProvider value={theme}>
      <StatusBar style={c.scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerBackTitle: 'Retour',
          headerTintColor: c.primaryText,
          headerStyle: { backgroundColor: c.bg },
          headerTitleStyle: { color: c.ink },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: c.bg },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Accueil' }} />
        <Stack.Screen name="seance" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="generer" options={{ title: 'Proposer un programme', presentation: 'modal' }} />
        <Stack.Screen name="programme/[id]" options={{ title: 'Programme' }} />
        <Stack.Screen name="jour" options={{ title: 'Jour' }} />
        <Stack.Screen name="exercices" options={{ title: 'Choisir un exercice', presentation: 'modal' }} />
        <Stack.Screen name="exercice-nouveau" options={{ title: 'Nouvel exercice', presentation: 'modal' }} />
        <Stack.Screen name="exercice/[id]" options={{ title: 'Exercice' }} />
        <Stack.Screen name="fiche/[id]" options={{ title: 'Exercice', presentation: 'modal' }} />
        <Stack.Screen name="seance-passee/[id]" options={{ title: 'Séance' }} />
        <Stack.Screen name="aliment/recherche" options={{ title: 'Ajouter un aliment', presentation: 'modal' }} />
        <Stack.Screen name="aliment/scan" options={{ title: 'Scanner', presentation: 'fullScreenModal', headerShown: false }} />
        <Stack.Screen name="aliment/detail" options={{ title: 'Aliment' }} />
        <Stack.Screen name="aliment/nouveau" options={{ title: 'Nouvel aliment' }} />
        <Stack.Screen name="profil" options={{ title: 'Profil et réglages' }} />
      </Stack>
    </ThemeProvider>
  );
}
