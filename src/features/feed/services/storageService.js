import { supabase } from "../../../lib/supabase";
import { imageExtension, validateCommunityImage } from "../../profile/services/imageValidation";

export async function uploadPostImage(file, userId) {
  if (!supabase) throw new Error("Image uploads are not configured.");
  const validationError = validateCommunityImage(file);
  if (validationError) throw new Error(validationError);

  const fileName = `${userId}/${crypto.randomUUID()}.${imageExtension(file)}`;

  const { error } = await supabase.storage
    .from("post-images")
    .upload(fileName, file, { contentType: file.type });

  if (error) throw error;

  const {
    data: { publicUrl },
  } = supabase.storage
    .from("post-images")
    .getPublicUrl(fileName);

  return publicUrl;
}
