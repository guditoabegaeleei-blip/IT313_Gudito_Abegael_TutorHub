
import { useQuery } from '@tanstack/react-query';
import { getSessions } from '@/services/sessionsApi';

export function useSessions() {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['sessions'],
    queryFn: getSessions,
  });

  return {
    sessions: data ?? [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  };
}
