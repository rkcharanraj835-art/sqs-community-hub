import { supabase } from "../../../lib/supabase";

export async function createProfile(user) {
  if (!supabase) throw new Error("Member sign-in is not configured.");

  const displayName = user.user_metadata?.full_name || user.email?.split("@")[0] || "SQS Pilot";
  const { error } = await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      email: user.email,
      username: displayName,
      ign: "",
      avatar: user.user_metadata?.avatar_url ?? null,
      role: "Member",
    }, { onConflict: "id", ignoreDuplicates: true });

  if (error) throw error;
}

export async function getProfile(userId) {
  if (!supabase) throw new Error("Member sign-in is not configured.");

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;

  return data;
}

export async function updateProfile(userId, updates) {
  if (!supabase) throw new Error("Member sign-in is not configured.");

  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select()
    .single();

  if (error) throw error;

  return data;
}
