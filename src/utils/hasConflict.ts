import type { TutorSession } from '../types/tutoring';

export function hasConflict(
  candidate: TutorSession,
  bookedSessions: TutorSession[]
): TutorSession | null {
  const toMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  for (const booked of bookedSessions) {
    if (candidate.day !== booked.day) continue;
    if (candidate.id === booked.id) continue;

    const candidateStart = toMinutes(candidate.start_time);
    const candidateEnd = toMinutes(candidate.end_time);
    const bookedStart = toMinutes(booked.start_time);
    const bookedEnd = toMinutes(booked.end_time);

    const overlaps =
      candidateStart < bookedEnd &&
      candidateEnd > bookedStart;

    if (overlaps) return booked;
  }

  return null;
}
