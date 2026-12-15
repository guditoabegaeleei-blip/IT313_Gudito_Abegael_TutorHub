
import type { TutorSession } from '@/types/tutoring';
import { supabase } from './supabase';

export async function getSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as TutorSession[];
}
