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

type WebAudio = { ctx: AudioContext; nodes: Map<string, OscillatorNode[]> };
let webAudio: WebAudio | null = null;

/** Sur le site : trois bips programmés à la fin du repos (page ouverte seulement). */
function scheduleWebBeep(seconds: number): string | undefined {
  try {
    const w = globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
    const Ctx = w.AudioContext ?? w.webkitAudioContext;
    if (!Ctx || seconds < 1) return undefined;
    if (!webAudio) webAudio = { ctx: new Ctx(), nodes: new Map() };
    const { ctx, nodes } = webAudio;
    void ctx.resume();
    const id = `beep-${Date.now()}-${Math.random()}`;
    const start = ctx.currentTime + seconds;
    const oscillators = [0, 0.3, 0.6].map((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, start + offset);
      gain.gain.exponentialRampToValueAtTime(0.4, start + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start + offset);
      osc.stop(start + offset + 0.22);
      return osc;
    });
    nodes.set(id, oscillators);
    return id;
  } catch {
    return undefined;
  }
}

/** Programme l'alerte de fin de repos (sur iPhone : sonne aussi écran verrouillé). */
export async function scheduleRestAlert(seconds: number, next: string): Promise<string | undefined> {
  if (Platform.OS === 'web') return scheduleWebBeep(seconds);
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
  if (id && webAudio?.nodes.has(id)) {
    for (const osc of webAudio.nodes.get(id)!) {
      try {
        osc.stop();
      } catch {
        // déjà arrêté
      }
    }
    webAudio.nodes.delete(id);
    return;
  }
  if (!supported || !id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // déjà partie
  }
}
