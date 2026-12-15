
import { create } from 'zustand';
import type { Booking } from '@/types/tutoring';

type BookingsStore = {
  bookings: Booking[];
  addBooking: (
    booking: Omit<Booking, 'id' | 'created_at' | 'checked_in'>
  ) => void;
  cancelBooking: (bookingId: number) => void;
};

export const useBookingsStore = create<BookingsStore>((set) => ({
  bookings: [],

  addBooking: (booking) =>
    set((state) => ({
      bookings: [
        ...state.bookings,
        {
          ...booking,
          id: Date.now(),
          checked_in: false,
          created_at: new Date().toISOString(),
        },
      ],
    })),

  cancelBooking: (bookingId) =>
    set((state) => ({
      bookings: state.bookings.filter(
        (booking) => booking.id !== bookingId
      ),
    })),
}));
