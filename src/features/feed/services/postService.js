import { supabase } from "../../../lib/supabase";

export async function createPost(post) {
  if (!supabase) throw new Error("The community feed is not configured.");
  const content = typeof post.content === "string" ? post.content.trim() : "";
  if (!post.user_id || (!content && !post.image) || content.length > 2000) {
    throw new Error("Add a message or image. Posts are limited to 2,000 characters.");
  }

  const { data, error } = await supabase
    .from("posts")
    .insert({
      user_id: post.user_id,
      content,
      image: post.image || null,
      likes: 0,
      comments: 0,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function getPosts() {
  if (!supabase) throw new Error("The community feed is not configured.");

  const { data, error } = await supabase
    .from("posts")
    .select(`
      *,
      profiles (
        username,
        avatar,
        role
      )
    `)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw error;

  return data;
}
