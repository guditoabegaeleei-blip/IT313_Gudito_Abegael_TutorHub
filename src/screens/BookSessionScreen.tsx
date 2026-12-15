
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

import { useSessions } from '../hooks/useSessions';
import { useBookings } from '../hooks/useBookings';
import { hasConflict } from '../utils/hasConflict';
import type { TutorSession } from '../types/tutoring';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

export default function BookSessionScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const { sessions } = useSessions();

  const {
    bookings,
    bookSession,
    isBooking,
  } = useBookings();

  const session = sessions.find(
    (item) => item.id === sessionId
  );

  const bookedSessions: TutorSession[] = bookings
    .map((booking) =>
      sessions.find(
        (item) => item.id === booking.session_id
      )
    )
    .filter(
      (item): item is TutorSession => item !== undefined
    );

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');

  const [studentIdError, setStudentIdError] = useState('');
  const [topicError, setTopicError] = useState('');

  const [conflictSession, setConflictSession] =
    useState<TutorSession | null>(null);

  const [allowConflict, setAllowConflict] = useState(false);

  if (!session) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Session not found.</Text>
      </View>
    );
  }

  const resetConflict = () => {
    setConflictSession(null);
    setAllowConflict(false);
  };

  const submitBooking = async () => {
    try {
      await bookSession({
        sessionId: session.id,
        studentId: studentId.trim(),
        topic: topic.trim(),
      });

      Alert.alert(
        'Booking Successful!',
        'Your tutoring session has been booked.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Booking Failed',
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
    }
  };

  const handleBooking = () => {
    let hasError = false;

    if (!/^\d{10}$/.test(studentId.trim())) {
      setStudentIdError(
        'Student ID must contain exactly 10 digits.'
      );
      hasError = true;
    } else {
      setStudentIdError('');
    }

    if (topic.trim().length < 5) {
      setTopicError(
        'Topic must be at least 5 characters.'
      );
      hasError = true;
    } else {
      setTopicError('');
    }

    if (hasError) return;

    if (!allowConflict) {
      const conflict = hasConflict(
        session,
        bookedSessions
      );

      if (conflict) {
        setConflictSession(conflict);
        setAllowConflict(true);
        return;
      }
    }

    Alert.alert(
      'Booking Confirmation',
      `You selected ${session.subject}.\n\nStudent ID: ${studentId.trim()}\nTopic: ${topic.trim()}`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          onPress: () => {
            void submitBooking();
          },
        },
      ]
    );
  };

  const formatTime = (time: string) => time.slice(0, 5);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.card}>
        <Text style={styles.title}>Book a Session</Text>

        <Text style={styles.subject}>
          {session.subject}
        </Text>

        <Text style={styles.label}>Student ID</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your 10-digit student ID"
          placeholderTextColor="#A5A1AA"
          value={studentId}
          onChangeText={(value) => {
            setStudentId(
              value.replace(/[^0-9]/g, '').slice(0, 10)
            );
            setStudentIdError('');
            resetConflict();
          }}
          keyboardType="number-pad"
          maxLength={10}
        />

        {studentIdError !== '' && (
          <Text style={styles.errorText}>
            {studentIdError}
          </Text>
        )}

        <Text style={styles.label}>Topic to Learn</Text>

        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="What topic do you want to learn?"
          placeholderTextColor="#A5A1AA"
          value={topic}
          onChangeText={(value) => {
            setTopic(value);
            setTopicError('');
            resetConflict();
          }}
          multiline
          textAlignVertical="top"
        />

        {topicError !== '' && (
          <Text style={styles.errorText}>
            {topicError}
          </Text>
        )}

        {conflictSession && (
          <View style={styles.conflictBox}>
            <Text style={styles.conflictTitle}>
              Schedule Conflict Detected!
            </Text>

            <Text style={styles.conflictText}>
              You already have a booking that overlaps
              with this session.
            </Text>

            <Text style={styles.conflictDetails}>
              Conflicting session: {conflictSession.subject}
            </Text>

            <Text style={styles.conflictDetails}>
              Day: {conflictSession.day}
            </Text>

            <Text style={styles.conflictDetails}>
              Time: {formatTime(conflictSession.start_time)}
              {' - '}
              {formatTime(conflictSession.end_time)}
            </Text>

            <Text style={styles.conflictNote}>
              Choose another session or continue booking anyway.
            </Text>
          </View>
        )}

        <Pressable
          style={[
            styles.button,
            isBooking && styles.disabledButton,
          ]}
          onPress={handleBooking}
          disabled={isBooking}
        >
          {isBooking ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              {allowConflict
                ? 'Book Anyway'
                : 'Confirm Booking'}
            </Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111116',
  },
  content: {
    padding: 20,
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#211E25',
    padding: 20,
    borderRadius: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F3F1F3',
    marginBottom: 10,
  },
  subject: {
    fontSize: 16,
    color: '#C17A91',
    fontWeight: '600',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F3F1F3',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#45404A',
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
    color: '#F3F1F3',
    backgroundColor: '#17151B',
  },
  multiline: {
    minHeight: 100,
  },
  errorText: {
    color: '#FF7777',
    fontSize: 12,
    marginTop: 5,
  },
  conflictBox: {
    backgroundColor: '#3A2029',
    borderWidth: 1,
    borderColor: '#A34B64',
    borderRadius: 10,
    padding: 14,
    marginTop: 20,
  },
  conflictTitle: {
    color: '#FF9BAD',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  conflictText: {
    color: '#F3F1F3',
    fontSize: 13,
    marginBottom: 10,
  },
  conflictDetails: {
    color: '#F3F1F3',
    fontSize: 13,
    marginBottom: 5,
  },
  conflictNote: {
    color: '#D9B6C0',
    fontSize: 12,
    marginTop: 8,
  },
  button: {
    backgroundColor: '#641F35',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 25,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
