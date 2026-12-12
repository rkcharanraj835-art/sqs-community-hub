import { supabase } from "../lib/supabase";

function requireSupabase() {
  if (!supabase) {
    throw new Error("");
  }
}

export async function signInWithGoogle() {
  requireSupabase();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.origin,
    },
  });

  if (error) throw error;

  return data;
}

export async function signOutUser() {
  requireSupabase();

  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}

export async function getCurrentUser() {
  requireSupabase();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}
