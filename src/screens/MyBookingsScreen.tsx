
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  Pressable,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';

import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { distanceM } from '@/utils/distance';
import { toggleReminder } from '@/services/reminderApi';

const REMINDER_PREFIX = 'tutorhub:reminder:';

const DAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DAY_LABELS: Record<string, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
};

export default function MyBookingsScreen() {
  const {
    bookings,
    isLoading,
    isError,
    refetch,
    isFetching,
    cancelSession,
    isCancelling,
    checkInSession,
    isCheckingIn,
  } = useBookings();

  const { sessions } = useSessions();

  const [reminderStates, setReminderStates] = useState<
    Record<number, boolean>
  >({});
  const [reminderBusyId, setReminderBusyId] = useState<number | null>(null);

  const myBookings = bookings
    .map((booking) => ({
      booking,
      session: sessions.find(
        (session) => session.id === booking.session_id
      ),
    }))
    .filter((item) => item.session !== undefined);

  // Group bookings by weekday.
  const sections = DAY_ORDER
    .map((day) => ({
      day,
      title: DAY_LABELS[day],
      data: myBookings.filter((item) => item.session?.day === day),
    }))
    .filter((section) => section.data.length > 0);

  // Restore saved reminder status when the screen opens.
  useEffect(() => {
    let active = true;

    const loadReminders = async () => {
      try {
        const entries = await Promise.all(
          bookings.map(async (booking) => {
            const savedId = await AsyncStorage.getItem(
              `${REMINDER_PREFIX}${booking.id}`
            );

            return [booking.id, savedId !== null] as const;
          })
        );

        if (active) {
          setReminderStates(Object.fromEntries(entries));
        }
      } catch {
        // Reminder status will remain at its default value.
      }
    };

    void loadReminders();

    return () => {
      active = false;
    };
  }, [bookings]);

  const handleCheckIn = async (
    bookingId: number,
    latitude: number,
    longitude: number
  ) => {
    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        if (!permission.canAskAgain) {
          Alert.alert(
            'Location Permission Blocked',
            'Please enable location permission in your device settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Open Settings',
                onPress: () => {
                  void Linking.openSettings();
                },
              },
            ]
          );
        } else {
          Alert.alert(
            'Permission Required',
            'TutorHub needs your location to verify your check-in.'
          );
        }
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const distance = distanceM(
        latitude,
        longitude,
        position.coords.latitude,
        position.coords.longitude
      );

      if (distance > 200) {
        Alert.alert(
          'Check-in Refused',
          `You are approximately ${Math.round(distance)} meters away from the tutoring room. You must be within 200 meters to check in.`
        );
        return;
      }

      await checkInSession(bookingId);

      Alert.alert(
        'Check-in Successful!',
        'You are within 200 meters of the tutoring room. Your attendance has been recorded.'
      );
    } catch (error) {
      Alert.alert(
        'Check-in Failed',
        error instanceof Error
          ? error.message
          : 'Unable to verify your location. Please try again.'
      );
    }
  };

  const handleReminder = async (
    bookingId: number,
    subject: string,
    room: string
  ) => {
    try {
      setReminderBusyId(bookingId);

      const result = await toggleReminder(bookingId, subject, room);

      if (result === 'scheduled') {
        setReminderStates((previous) => ({
          ...previous,
          [bookingId]: true,
        }));

        Alert.alert(
          'Reminder Set!',
          'You will receive a notification in 5 seconds.'
        );
      } else if (result === 'cancelled') {
        setReminderStates((previous) => ({
          ...previous,
          [bookingId]: false,
        }));

        Alert.alert(
          'Reminder Cancelled',
          'Your session reminder has been cancelled.'
        );
      } else {
        Alert.alert(
          'Notification Permission Required',
          'Please allow notifications in your device settings to receive reminders.'
        );
      }
    } catch (error) {
      Alert.alert(
        'Reminder Error',
        error instanceof Error
          ? error.message
          : 'Unable to update your reminder. Please try again.'
      );
    } finally {
      setReminderBusyId(null);
    }
  };

  const handleCancel = (bookingId: number) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'Keep Booking', style: 'cancel' },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelSession(bookingId);
              Alert.alert('Cancelled', 'Your booking has been cancelled.');
            } catch (error) {
              Alert.alert(
                'Cancellation Failed',
                error instanceof Error
                  ? error.message
                  : 'Please try again.'
              );
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#C17A91" />
        <Text style={styles.statusText}>Loading your bookings...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>Unable to load bookings</Text>
        <Text style={styles.description}>
          Please check your internet connection.
        </Text>
        <Pressable
          style={styles.retryButton}
          onPress={() => {
            void refetch();
          }}
        >
          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Bookings</Text>
      <Text style={styles.subtitle}>
        Your booked tutoring sessions, organized by day
      </Text>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.booking.id.toString()}
        refreshing={isFetching}
        onRefresh={() => {
          void refetch();
        }}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={
          myBookings.length === 0 ? styles.emptyList : styles.list
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.icon}>📚</Text>
            <Text style={styles.emptyTitle}>No Bookings Yet</Text>
            <Text style={styles.description}>
              Your booked tutoring sessions will appear here.
              Explore available sessions and book one to get started.
            </Text>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.dayHeader}>
            <Text style={styles.dayTitle}>{section.title}</Text>
            <Text style={styles.dayCount}>
              {section.data.length}{' '}
              {section.data.length === 1 ? 'session' : 'sessions'}
            </Text>
          </View>
        )}
        renderItem={({ item }) => {
          const session = item.session!;

          return (
            <View style={styles.bookingCard}>
              <Text style={styles.category}>{session.category}</Text>

              <Text style={styles.subject}>{session.subject}</Text>

              <Text style={styles.detail}>
                Tutor: {session.tutor}
              </Text>

              <Text style={styles.detail}>
                Schedule: {session.day} · {session.start_time} - {session.end_time}
              </Text>

              <Text style={styles.detail}>
                Room: {session.room}
              </Text>

              <View style={styles.divider} />

              <Text style={styles.detail}>
                Student ID: {item.booking.student_id}
              </Text>

              <Text style={styles.detail}>
                Topic: {item.booking.topic}
              </Text>

              <Text
                style={[
                  styles.bookingStatus,
                  item.booking.checked_in && styles.checkedInStatus,
                ]}
              >
                {item.booking.checked_in ? '✓ Checked In' : 'Not Checked In'}
              </Text>

              {!item.booking.checked_in && (
                <Pressable
                  style={[
                    styles.checkInButton,
                    isCheckingIn && styles.disabledButton,
                  ]}
                  onPress={() => {
                    void handleCheckIn(
                      item.booking.id,
                      session.lat,
                      session.lng
                    );
                  }}
                  disabled={isCheckingIn || reminderBusyId !== null}
                >
                  {isCheckingIn ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.checkInButtonText}>
                      Check In
                    </Text>
                  )}
                </Pressable>
              )}

              <Pressable
                style={[
                  styles.reminderButton,
                  reminderStates[item.booking.id] &&
                    styles.reminderActiveButton,
                  reminderBusyId === item.booking.id &&
                    styles.disabledButton,
                ]}
                onPress={() => {
                  void handleReminder(
                    item.booking.id,
                    session.subject,
                    session.room
                  );
                }}
                disabled={
                  reminderBusyId !== null ||
                  isCheckingIn ||
                  isCancelling
                }
              >
                {reminderBusyId === item.booking.id ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.reminderButtonText}>
                    {reminderStates[item.booking.id]
                      ? 'Cancel Reminder'
                      : 'Remind Me'}
                  </Text>
                )}
              </Pressable>

              <Pressable
                style={[
                  styles.cancelButton,
                  (isCancelling || isCheckingIn || reminderBusyId !== null) &&
                    styles.disabledButton,
                ]}
                onPress={() => handleCancel(item.booking.id)}
                disabled={
                  isCancelling ||
                  isCheckingIn ||
                  reminderBusyId !== null
                }
              >
                <Text style={styles.cancelButtonText}>
                  Cancel Booking
                </Text>
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111116',
    padding: 20,
  },
  center: {
    flex: 1,
    backgroundColor: '#111116',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#F3F1F3',
  },
  subtitle: {
    fontSize: 14,
    color: '#A5A1AA',
    marginTop: 5,
    marginBottom: 20,
  },
  list: {
    paddingBottom: 20,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#191747',
    borderLeftWidth: 4,
    borderLeftColor: '#C17A91',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 12,
    marginTop: 5,
  },
  dayTitle: {
    color: '#F3F1F3',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dayCount: {
    color: '#C3BEC7',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: '#211E25',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
  },
  icon: {
    fontSize: 45,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#C17A91',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#A5A1AA',
    textAlign: 'center',
    lineHeight: 22,
  },
  bookingCard: {
    backgroundColor: '#211E25',
    borderRadius: 16,
    padding: 18,
    marginBottom: 15,
  },
  category: {
    color: '#C17A91',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  subject: {
    color: '#F3F1F3',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  detail: {
    color: '#C3BEC7',
    fontSize: 14,
    lineHeight: 23,
  },
  divider: {
    height: 1,
    backgroundColor: '#45404A',
    marginVertical: 12,
  },
  bookingStatus: {
    color: '#C17A91',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 10,
  },
  checkedInStatus: {
    color: '#70C99A',
  },
  checkInButton: {
    backgroundColor: '#191747',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
    borderWidth: 1,
    borderColor: '#46418B',
  },
  checkInButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  reminderButton: {
    backgroundColor: '#45404A',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#716875',
  },
  reminderActiveButton: {
    backgroundColor: '#191747',
    borderColor: '#46418B',
  },
  reminderButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  cancelButton: {
    backgroundColor: '#641F35',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    opacity: 0.5,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  statusText: {
    color: '#F3F1F3',
    marginTop: 12,
  },
  retryButton: {
    backgroundColor: '#641F35',
    padding: 12,
    paddingHorizontal: 25,
    borderRadius: 10,
    marginTop: 18,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
