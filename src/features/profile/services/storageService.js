import { supabase } from "../../../lib/supabase";
import { imageExtension, validateCommunityImage } from "./imageValidation";

export async function uploadAvatar(file, userId) {
  if (!supabase) throw new Error("Image uploads are not configured.");
  const validationError = validateCommunityImage(file);
  if (validationError) throw new Error(validationError);

  const filePath = `${userId}/avatar.${imageExtension(file)}`;

  const { error } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, {
      upsert: true,
      contentType: file.type,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("avatars")
    .getPublicUrl(filePath);

  return data.publicUrl;
}
