
import { supabase } from './supabase';
import type { Booking } from '@/types/tutoring';

export async function getBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Booking[];
}

export async function createBooking(
  sessionId: number,
  studentId: string,
  topic: string
): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      session_id: sessionId,
      student_id: studentId,
      topic: topic.trim(),
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Booking;
}

export async function cancelBooking(bookingId: number): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function updateBookingCheckIn(
  bookingId: number
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId);

  if (error) {
    throw new Error(error.message);
  }
}
