
import React from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';

import type { TutorSession } from '../types/tutoring';

type SessionCardProps = {
  session: TutorSession;
  booked: boolean;
  conflict?: boolean;
  onPress: () => void;
};

function SessionCard({
  session,
  booked,
  conflict = false,
  onPress,
}: SessionCardProps) {
  const accentColor = session.color || '#F2A93B';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.colorBar,
          { backgroundColor: accentColor },
        ]}
      />

      <View
        style={[
          styles.circle,
          { backgroundColor: accentColor },
        ]}
      >
        <Text style={styles.initial}>
          {session.subject.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.subject}>
            {session.subject}
          </Text>

          {booked && (
            <Text style={styles.badge}>
              Booked
            </Text>
          )}

          {conflict && !booked && (
            <Text style={styles.conflictBadge}>
              Conflict
            </Text>
          )}
        </View>

        <Text style={styles.category}>
          {session.category} · {session.day} ·{' '}
          {session.start_time}–{session.end_time}
        </Text>

        <Text
          style={styles.description}
          numberOfLines={2}
        >
          {session.description}
        </Text>

        <View style={styles.bottomRow}>
          <Text style={styles.room}>
            {session.room}
          </Text>

          <Text style={styles.viewDetails}>
            View Details →
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

// F19: Prevent unnecessary re-rendering
export default React.memo(SessionCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#211E25',
    padding: 14,
    marginHorizontal: 12,
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#38313C',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
      default: {},
    }),
  },

  pressed: {
    opacity: 0.78,
    borderColor: '#A9792D',
  },

  colorBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },

  circle: {
    width: 44,
    height: 44,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  initial: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  content: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
  },

  subject: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#F3F1F3',
    flexShrink: 1,
  },

  badge: {
    backgroundColor: '#641F35',
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },

  conflictBadge: {
    backgroundColor: '#7A321F',
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },

  category: {
    fontSize: 11,
    color: '#F2A93B',
    marginTop: 5,
    fontWeight: '600',
  },

  description: {
    fontSize: 12,
    color: '#A5A1AA',
    marginTop: 8,
    lineHeight: 18,
  },

  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },

  room: {
    fontSize: 10,
    color: '#89858F',
    flex: 1,
  },

  viewDetails: {
    fontSize: 10,
    color: '#F2A93B',
    fontWeight: 'bold',
  },
});
