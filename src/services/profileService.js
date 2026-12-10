import { supabase } from "../lib/supabase";

export async function createProfile(user) {
  const { error } = await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      email: user.email,
      username: user.user_metadata.full_name,
      ign: "",
      avatar: user.user_metadata.avatar_url,
    });

  if (error) {
    console.error("Profile Error:", error);
  } else {
    console.log("Profile created!");
  }
}

export async function getProfile(id) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Get Profile Error:", error);
    return null;
  }

  return data;
}