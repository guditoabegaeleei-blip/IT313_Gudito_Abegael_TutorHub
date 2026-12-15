
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '@/context/AuthContext';

import {
  getBookings,
  createBooking,
  cancelBooking,
  updateBookingCheckIn,
} from '@/services/bookingsApi';

export function useBookings() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Separate cache for every authenticated user
  const bookingsKey = ['bookings', user?.id];

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: bookingsKey,
    queryFn: getBookings,
    enabled: !!user?.id,
  });

  const bookMutation = useMutation({
    mutationFn: ({
      sessionId,
      studentId,
      topic,
    }: {
      sessionId: number;
      studentId: string;
      topic: string;
    }) => createBooking(sessionId, studentId, topic),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: bookingsKey,
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: cancelBooking,

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: bookingsKey,
      });
    },
  });

  const checkInMutation = useMutation({
    mutationFn: updateBookingCheckIn,

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: bookingsKey,
      });
    },
  });

  return {
    bookings: data ?? [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,

    bookSession: bookMutation.mutateAsync,
    isBooking: bookMutation.isPending,
    bookingError: bookMutation.error,

    cancelSession: cancelMutation.mutateAsync,
    isCancelling: cancelMutation.isPending,

    checkInSession: checkInMutation.mutateAsync,
    isCheckingIn: checkInMutation.isPending,
  };
}
