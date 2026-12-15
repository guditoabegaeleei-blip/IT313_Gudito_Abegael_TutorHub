
import React from 'react';
import {
  describe,
  test,
  expect,
  jest,
  beforeEach,
} from '@jest/globals';

import { render, fireEvent } from '@testing-library/react-native';

import BookSessionScreen from '../screens/BookSessionScreen';
import { useSessions } from '../hooks/useSessions';
import { useBookings } from '../hooks/useBookings';

const mockSession = {
  id: 1,
  subject: 'Calculus 1',
  tutor: 'Maria Santos',
  category: 'Math' as const,
  description: 'Learn basic calculus concepts.',
  day: 'Mon' as const,
  start_time: '13:00',
  end_time: '14:30',
  room: 'Room 101',
  lat: 8.485,
  lng: 124.65,
  seats: 20,
  color: '#641F35',
};

jest.mock('../hooks/useSessions', () => ({
  useSessions: jest.fn(),
}));

jest.mock('../hooks/useBookings', () => ({
  useBookings: jest.fn(),
}));

jest.mock('../utils/hasConflict', () => ({
  hasConflict: jest.fn(() => null),
}));

describe('BookSessionScreen validation', () => {
  const mockBookSession = jest.fn();
  const mockGoBack = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    jest.mocked(useSessions).mockReturnValue({
      sessions: [mockSession],
      isLoading: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
      isFetching: false,
    } as ReturnType<typeof useSessions>);

    jest.mocked(useBookings).mockReturnValue({
      bookings: [],
      isLoading: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
      isFetching: false,
      bookSession: mockBookSession,
      isBooking: false,
      bookingError: null,
      cancelSession: jest.fn(),
      isCancelling: false,
      checkInSession: jest.fn(),
      isCheckingIn: false,
    } as ReturnType<typeof useBookings>);
  });

  const renderScreen = async () =>
    await render(
      <BookSessionScreen
        route={{ params: { sessionId: 1 } } as any}
        navigation={{ goBack: mockGoBack } as any}
      />
    );

  test('displays both validation errors when fields are empty', async () => {
    const { getByText } = await renderScreen();

    await fireEvent.press(getByText('Confirm Booking'));

    expect(
      getByText('Student ID must contain exactly 10 digits.')
    ).toBeTruthy();

    expect(
      getByText('Topic must be at least 5 characters.')
    ).toBeTruthy();

    expect(mockBookSession).not.toHaveBeenCalled();
  });

  test('displays Student ID error when ID is invalid', async () => {
    const { getByText, getByPlaceholderText } =
      await renderScreen();

    await fireEvent.changeText(
      getByPlaceholderText('Enter your 10-digit student ID'),
      '12345'
    );

    await fireEvent.changeText(
      getByPlaceholderText('What topic do you want to learn?'),
      'Calculus basics'
    );

    await fireEvent.press(getByText('Confirm Booking'));

    expect(
      getByText('Student ID must contain exactly 10 digits.')
    ).toBeTruthy();

    expect(mockBookSession).not.toHaveBeenCalled();
  });

  test('displays Topic error when topic is too short', async () => {
    const { getByText, getByPlaceholderText } =
      await renderScreen();

    await fireEvent.changeText(
      getByPlaceholderText('Enter your 10-digit student ID'),
      '1234567890'
    );

    await fireEvent.changeText(
      getByPlaceholderText('What topic do you want to learn?'),
      'Math'
    );

    await fireEvent.press(getByText('Confirm Booking'));

    expect(
      getByText('Topic must be at least 5 characters.')
    ).toBeTruthy();

    expect(mockBookSession).not.toHaveBeenCalled();
  });
});
