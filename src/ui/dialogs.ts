import { ActionSheetIOS, Alert, Platform } from 'react-native';

/** Demande une confirmation. Résout `true` si l'action est confirmée. */
export function confirm(title: string, message: string, action: string, destructive = false): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: 'Annuler', style: 'cancel', onPress: () => resolve(false) },
      { text: action, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
    ]),
  );
}

export function inform(title: string, message?: string) {
  if (Platform.OS === 'web') window.alert(message ? `${title}\n\n${message}` : title);
  else Alert.alert(title, message);
}

/** Menu d'actions. Résout l'index choisi, ou -1. */
export function choose(title: string, options: { label: string; destructive?: boolean }[]): Promise<number> {
  if (Platform.OS === 'ios') {
    return new Promise((resolve) =>
      ActionSheetIOS.showActionSheetWithOptions(
        {
          title,
          options: [...options.map((o) => o.label), 'Annuler'],
          cancelButtonIndex: options.length,
          destructiveButtonIndex: options.map((o, i) => (o.destructive ? i : -1)).filter((i) => i >= 0),
        },
        (i) => resolve(i === options.length ? -1 : i),
      ),
    );
  }
  if (Platform.OS === 'web') {
    const text = window.prompt(`${title}\n${options.map((o, i) => `${i + 1}. ${o.label}`).join('\n')}\n\nNuméro :`);
    const n = Number(text) - 1;
    return Promise.resolve(Number.isInteger(n) && n >= 0 && n < options.length ? n : -1);
  }
  return new Promise((resolve) =>
    Alert.alert(title, undefined, [
      ...options.map((o, i) => ({ text: o.label, style: o.destructive ? ('destructive' as const) : ('default' as const), onPress: () => resolve(i) })),
      { text: 'Annuler', style: 'cancel', onPress: () => resolve(-1) },
    ]),
  );
}

/** Demande un texte (iOS : Alert.prompt). */
export function ask(title: string, initial = ''): Promise<string | null> {
  if (Platform.OS === 'web') return Promise.resolve(window.prompt(title, initial));
  if (Platform.OS === 'ios') {
    return new Promise((resolve) =>
      Alert.prompt(title, undefined, [
        { text: 'Annuler', style: 'cancel', onPress: () => resolve(null) },
        { text: 'OK', onPress: (v?: string) => resolve(v ?? '') },
      ], 'plain-text', initial),
    );
  }
  return Promise.resolve(initial);
}
