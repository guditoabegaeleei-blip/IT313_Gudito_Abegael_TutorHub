
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform, Linking } from 'react-native';

const REMINDER_PREFIX = 'tutorhub:reminder:';

export async function toggleReminder(
  bookingId: number,
  subject: string,
  room: string,
): Promise<'scheduled' | 'cancelled' | 'denied'> {
  const storageKey = `${REMINDER_PREFIX}${bookingId}`;

  // Cancel an existing reminder.
  const existingId = await AsyncStorage.getItem(storageKey);

  if (existingId) {
    await Notifications.cancelScheduledNotificationAsync(existingId);
    await AsyncStorage.removeItem(storageKey);
    return 'cancelled';
  }

  // Request notification permission.
  let permission = await Notifications.getPermissionsAsync();

  if (!permission.granted) {
    permission = await Notifications.requestPermissionsAsync();
  }

  if (!permission.granted) {
    if (!permission.canAskAgain) {
      await Linking.openSettings();
    }

    return 'denied';
  }

  // Try to create an Android notification channel.
  // If this fails, continue using the default channel.
  let channelCreated = false;

  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync(
        'tutorhub-reminders',
        {
          name: 'TutorHub Reminders',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
        },
      );

      channelCreated = true;
    } catch (error) {
      console.warn(
        'Unable to create notification channel. Using default channel.',
        error,
      );
    }
  }

  // Schedule a local notification for testing.
  const notificationId =
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Upcoming Tutoring Session: ${subject}`,
        body: `Your tutoring session will be held at ${room}.`,
        sound: true,
        ...(channelCreated && {
          channelId: 'tutorhub-reminders',
        }),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
        repeats: false,
      },
    });

  await AsyncStorage.setItem(storageKey, notificationId);

  return 'scheduled';
}
