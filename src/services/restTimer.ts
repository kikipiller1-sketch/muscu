import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const supported = Platform.OS !== 'web';

export function configureNotifications() {
  if (!supported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: false, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

let asked = false;

async function allowed(): Promise<boolean> {
  if (!supported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (asked || !current.canAskAgain) return false;
  asked = true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Programme l'alerte de fin de repos (sonne aussi écran verrouillé). */
export async function scheduleRestAlert(seconds: number, next: string): Promise<string | undefined> {
  try {
    if (seconds < 1 || !(await allowed())) return undefined;
    return await Notifications.scheduleNotificationAsync({
      content: { title: 'Repos terminé', body: next, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.round(seconds) },
    });
  } catch {
    return undefined;
  }
}

export async function cancelRestAlert(id: string | null | undefined) {
  if (!supported || !id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // déjà partie
  }
}
