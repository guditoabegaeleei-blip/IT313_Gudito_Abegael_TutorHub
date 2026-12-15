
import { supabase } from './supabase';

export async function signUp(
  studentId: string,
  password: string,
  fullName: string
) {
  const email = `${studentId.trim()}@tutorhub.app`;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        student_id: studentId.trim(),
      },
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function signIn(studentId: string, password: string) {
  const email = `${studentId.trim()}@tutorhub.app`;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}
