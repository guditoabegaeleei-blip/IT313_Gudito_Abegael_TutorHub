
import React from 'react';
import {
  describe,
  test,
  expect,
  jest,
  beforeEach,
} from '@jest/globals';

import { render, fireEvent } from '@testing-library/react-native';

import HomeScreen from '../screens/HomeScreen';
import { useSessions } from '../hooks/useSessions';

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

const mockRefetch = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
}));

jest.mock('@/hooks/useBookings', () => ({
  useBookings: () => ({
    bookings: [],
  }),
}));

jest.mock('@/hooks/useSessions', () => ({
  useSessions: jest.fn(),
}));

jest.mock('@/store/useFilterStore', () => ({
  useFilterStore: (selector: (state: any) => any) =>
    selector({
      searchQuery: '',
      selectedCategory: 'All',
      setSearchQuery: () => {},
      setSelectedCategory: () => {},
      clearFilters: () => {},
    }),
}));

describe('HomeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    jest.mocked(useSessions).mockReturnValue({
      sessions: [mockSession],
      isLoading: false,
      isError: false,
      error: null,
      refetch: mockRefetch,
      isFetching: false,
    } as ReturnType<typeof useSessions>);
  });

  test('displays available sessions when data loads successfully', async () => {
    const { getByText } = await render(<HomeScreen />);

    expect(getByText('Explore Sessions')).toBeTruthy();
    expect(getByText('Available Sessions')).toBeTruthy();
    expect(getByText('Calculus 1')).toBeTruthy();
  });

  test('displays an error message when sessions fail to load', async () => {
    jest.mocked(useSessions).mockReturnValue({
      sessions: [],
      isLoading: false,
      isError: true,
      error: new Error('Network unavailable'),
      refetch: mockRefetch,
      isFetching: false,
    } as ReturnType<typeof useSessions>);

    const { getByText } = await render(<HomeScreen />);

    expect(getByText('Unable to Load Sessions')).toBeTruthy();
    expect(getByText('Network unavailable')).toBeTruthy();
    expect(getByText('Retry')).toBeTruthy();
  });

  test('calls refetch when Retry is pressed', async () => {
    jest.mocked(useSessions).mockReturnValue({
      sessions: [],
      isLoading: false,
      isError: true,
      error: new Error('Network unavailable'),
      refetch: mockRefetch,
      isFetching: false,
    } as ReturnType<typeof useSessions>);

    const { getByText } = await render(<HomeScreen />);

    fireEvent.press(getByText('Retry'));

    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });
});
