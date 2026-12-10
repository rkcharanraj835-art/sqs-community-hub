import { useState } from "react";

import { updateProfile } from "../services/profileService";
import { uploadAvatar } from "../services/storageService";

export function useProfile() {
  const [loading, setLoading] = useState(false);

  async function saveProfile(userId, values) {
    setLoading(true);

    try {
      let avatar = null;

      // Upload new avatar if selected
      if (values.avatarFile) {
        avatar = await uploadAvatar(values.avatarFile, userId);
      }

      const updates = {
        username: values.username,
        ign: values.ign,
        bio: values.bio,
      };

      // Only overwrite avatar if a new one was uploaded
      if (avatar) {
        updates.avatar = avatar;
      }

      const profile = await updateProfile(userId, updates);

      return profile;
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    saveProfile,
  };
}