
import React from 'react';
import { describe, test, expect, jest } from '@jest/globals';
import { render, fireEvent } from '@testing-library/react-native';

import SessionCard from '../components/SessionCard';
import type { TutorSession } from '../types/tutoring';

const mockSession: TutorSession = {
  id: 1,
  subject: 'Calculus 1',
  tutor: 'Maria Santos',
  category: 'Math',
  description: 'Learn basic calculus concepts.',
  day: 'Mon',
  start_time: '13:00',
  end_time: '14:30',
  room: 'Room 101',
  lat: 8.485,
  lng: 124.65,
  seats: 20,
  color: '#641F35',
};

describe('SessionCard', () => {
  test('displays session information correctly', async () => {
    const { getByText } = await render(
      <SessionCard
        session={mockSession}
        booked={false}
        onPress={() => {}}
      />
    );

    expect(getByText('Calculus 1')).toBeTruthy();
    expect(getByText('Math · Mon · 13:00–14:30')).toBeTruthy();
    expect(getByText('Learn basic calculus concepts.')).toBeTruthy();
    expect(getByText('Room 101')).toBeTruthy();
  });

  test('displays Booked badge when session is booked', async () => {
    const { getByText } = await render(
      <SessionCard
        session={mockSession}
        booked={true}
        onPress={() => {}}
      />
    );

    expect(getByText('Booked')).toBeTruthy();
  });

  test('calls onPress when the card is pressed', async () => {
    const handlePress = jest.fn();

    const { getByText } = await render(
      <SessionCard
        session={mockSession}
        booked={false}
        onPress={handlePress}
      />
    );

    fireEvent.press(getByText('Calculus 1'));

    expect(handlePress).toHaveBeenCalledTimes(1);
  });
});
