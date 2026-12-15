
import { describe, test, expect } from '@jest/globals';
import { filterSessions } from '../utils/filterSessions';
import type { TutorSession } from '../types/tutoring';

const sessions: TutorSession[] = [
  {
    id: 1,
    subject: 'Calculus 1',
    tutor: 'Maria Santos',
    category: 'Math',
    description: 'Mathematics tutoring',
    day: 'Mon',
    start_time: '13:00',
    end_time: '14:30',
    room: 'Room 101',
    lat: 8.485,
    lng: 124.65,
    seats: 20,
    color: '#641F35',
  },
  {
    id: 2,
    subject: 'Java Programming',
    tutor: 'Juan Dela Cruz',
    category: 'Programming',
    description: 'Programming tutoring',
    day: 'Tue',
    start_time: '10:00',
    end_time: '11:30',
    room: 'Room 102',
    lat: 8.485,
    lng: 124.65,
    seats: 15,
    color: '#191747',
  },
  {
    id: 3,
    subject: 'General Science',
    tutor: 'Ana Reyes',
    category: 'Science',
    description: 'Science tutoring',
    day: 'Wed',
    start_time: '09:00',
    end_time: '10:30',
    room: 'Room 103',
    lat: 8.485,
    lng: 124.65,
    seats: 10,
    color: '#641F35',
  },
];

describe('filterSessions', () => {
  test('filters sessions by subject', () => {
    const result = filterSessions(sessions, 'calculus', 'All');

    expect(result).toHaveLength(1);
    expect(result[0].subject).toBe('Calculus 1');
  });

  test('filters sessions by tutor name', () => {
    const result = filterSessions(sessions, 'juan', 'All');

    expect(result).toHaveLength(1);
    expect(result[0].tutor).toBe('Juan Dela Cruz');
  });

  test('filters sessions by category', () => {
    const result = filterSessions(sessions, '', 'Math');

    expect(result).toHaveLength(1);
    expect(result[0].category).toBe('Math');
  });

  test('combines search and category filters', () => {
    const result = filterSessions(sessions, 'java', 'Programming');

    expect(result).toHaveLength(1);
    expect(result[0].subject).toBe('Java Programming');
  });

  test('returns all sessions when search is empty and category is All', () => {
    const result = filterSessions(sessions, '', 'All');

    expect(result).toHaveLength(3);
  });

  test('returns empty array when no session matches', () => {
    const result = filterSessions(sessions, 'biology', 'All');

    expect(result).toHaveLength(0);
  });

  test('ignores extra spaces and letter casing', () => {
    const result = filterSessions(sessions, '  CALCULUS  ', 'All');

    expect(result).toHaveLength(1);
    expect(result[0].subject).toBe('Calculus 1');
  });
});
