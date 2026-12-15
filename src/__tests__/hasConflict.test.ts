
import { describe, test, expect } from '@jest/globals';
import { hasConflict } from '../utils/hasConflict';
import type { TutorSession } from '../types/tutoring';

const createSession = (
  id: number,
  day: TutorSession['day'],
  start_time: string,
  end_time: string
): TutorSession => ({
  id,
  subject: 'Calculus 1',
  tutor: 'Test Tutor',
  category: 'Math',
  description: 'Test session',
  day,
  start_time,
  end_time,
  room: 'Room 101',
  lat: 8.485,
  lng: 124.65,
  seats: 20,
  color: '#641F35',
});

describe('hasConflict', () => {
  const bookedSession = createSession(1, 'Mon', '13:00', '14:30');

  test('detects overlapping sessions on the same day', () => {
    const candidate = createSession(2, 'Mon', '14:00', '15:30');

    expect(hasConflict(candidate, [bookedSession])).toEqual(bookedSession);
  });

  test('does not detect conflict when sessions only touch', () => {
    const candidate = createSession(2, 'Mon', '14:30', '16:00');

    expect(hasConflict(candidate, [bookedSession])).toBeNull();
  });

  test('does not detect conflict on different days', () => {
    const candidate = createSession(2, 'Tue', '13:00', '14:30');

    expect(hasConflict(candidate, [bookedSession])).toBeNull();
  });

  test('returns null when there are no booked sessions', () => {
    const candidate = createSession(2, 'Mon', '13:30', '14:00');

    expect(hasConflict(candidate, [])).toBeNull();
  });

  test('ignores the same session ID', () => {
    expect(hasConflict(bookedSession, [bookedSession])).toBeNull();
  });

  test('detects a candidate that completely contains a booked session', () => {
    const candidate = createSession(2, 'Mon', '12:00', '15:00');

    expect(hasConflict(candidate, [bookedSession])).toEqual(bookedSession);
  });

  test('detects a candidate that starts at the same time', () => {
    const candidate = createSession(2, 'Mon', '13:00', '14:00');

    expect(hasConflict(candidate, [bookedSession])).toEqual(bookedSession);
  });

  test('detects a candidate that ends inside a booked session', () => {
    const candidate = createSession(2, 'Mon', '12:00', '13:30');

    expect(hasConflict(candidate, [bookedSession])).toEqual(bookedSession);
  });

  test('checks all booked sessions until a conflict is found', () => {
    const nonConflicting = createSession(3, 'Tue', '09:00', '10:00');
    const conflicting = createSession(4, 'Mon', '14:00', '15:00');
    const candidate = createSession(5, 'Mon', '13:30', '14:30');

    expect(
      hasConflict(candidate, [nonConflicting, conflicting])
    ).toEqual(conflicting);
  });
});
