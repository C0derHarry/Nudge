import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { NudgeConfig } from '../types';
import { Store } from '../data/mmkv/store';

// Frequency cap: no more than one nudge per day
const NUDGE_COOLDOWN_MS = 23 * 60 * 60 * 1000; // 23 hours

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export const NotificationService = {
  async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'web') return false;

    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;

    const { status } = await Notifications.requestPermissionsAsync();
    Store.setNotificationPermissionAsked();
    return status === 'granted';
  },

  async schedule(nudge: NudgeConfig): Promise<void> {
    const hasPermission = await NotificationService.requestPermission();
    if (!hasPermission) return;

    // Frequency cap
    const lastNudgeStr = Store.getLastNudgeDate();
    if (lastNudgeStr) {
      const elapsed = Date.now() - new Date(lastNudgeStr).getTime();
      if (elapsed < NUDGE_COOLDOWN_MS) return;
    }

    await NotificationService.cancelAll();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: nudge.title,
        body: nudge.body,
        sound: false,
      },
      trigger: {
        date: nudge.scheduledFor,
        type: Notifications.SchedulableTriggerInputTypes.DATE,
      },
    });

    Store.setLastNudgeDate(new Date().toISOString());
  },

  async cancel(identifier: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  },

  async cancelAll(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },

  addNotificationResponseListener(
    handler: (response: Notifications.NotificationResponse) => void
  ): Notifications.EventSubscription {
    return Notifications.addNotificationResponseReceivedListener(handler);
  },
};
