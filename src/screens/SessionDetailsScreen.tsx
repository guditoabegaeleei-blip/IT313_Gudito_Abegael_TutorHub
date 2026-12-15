
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSessions } from '@/hooks/useSessions';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

export default function SessionDetailsScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;
  const { sessions } = useSessions();

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  if (!session) {
    return (
      <View style={styles.container}>
        <Text style={styles.notFound}>Session not found.</Text>
      </View>
    );
  }

  const accentColor = session.color || '#641F35';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.accentLine,
          { backgroundColor: accentColor },
        ]}
      />

      <View style={styles.card}>
        <View
          style={[
            styles.initial,
            { backgroundColor: accentColor },
          ]}
        >
          <Text style={styles.initialText}>
            {session.subject.charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.title}>{session.subject}</Text>

        <View
          style={[
            styles.categoryBadge,
            {
              backgroundColor: `${accentColor}30`,
              borderColor: accentColor,
            },
          ]}
        >
          <Text style={[styles.category, { color: accentColor }]}>
            {session.category}
          </Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.label}>Tutor</Text>
        <Text style={styles.value}>{session.tutor}</Text>

        <Text style={styles.label}>Description</Text>
        <Text style={styles.value}>{session.description}</Text>

        <Text style={styles.label}>Schedule</Text>
        <Text style={styles.value}>
          {session.day}, {session.start_time} - {session.end_time}
        </Text>

        <Text style={styles.label}>Room</Text>
        <Text style={styles.value}>{session.room}</Text>

        <Text style={styles.label}>Available Seats</Text>
        <Text style={styles.value}>{session.seats}</Text>
      </View>

      <Pressable
        style={[
          styles.button,
          { backgroundColor: accentColor },
        ]}
        onPress={() =>
          navigation.navigate('BookSession', {
            sessionId: session.id,
          })
        }
      >
        <Text style={styles.buttonText}>Book This Session</Text>
      </Pressable>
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
    paddingBottom: 35,
  },
  accentLine: {
    height: 5,
    borderRadius: 5,
    marginBottom: 18,
  },
  card: {
    backgroundColor: '#211E25',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#38313C',
    padding: 21,
  },
  initial: {
    width: 70,
    height: 70,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 18,
  },
  initialText: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#F3F1F3',
    textAlign: 'center',
  },
  categoryBadge: {
    alignSelf: 'center',
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 12,
    marginBottom: 20,
  },
  category: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#38313C',
    marginBottom: 8,
  },
  label: {
    color: '#A5A1AA',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 17,
  },
  value: {
    color: '#F3F1F3',
    fontSize: 15,
    marginTop: 6,
    lineHeight: 23,
  },
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  notFound: {
    color: '#F3F1F3',
    fontSize: 17,
    textAlign: 'center',
    marginTop: 40,
  },
});
