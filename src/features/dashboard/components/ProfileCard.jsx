import { useState } from "react";
import { motion } from "framer-motion";
import { User, Gamepad2, ShieldCheck, Pencil } from "lucide-react";

import { useAuth } from "../../../hooks/useAuth";
import { useProfile } from "../../profile/hooks/useProfile";
import EditProfileModal from "../../profile/components/EditProfileModal";

function ProfileCard() {
  const { user, profile, setProfile } = useAuth();

  const { saveProfile, loading } = useProfile();

  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSave(values) {
    setErrorMessage("");
    try {
      const updatedProfile = await saveProfile(user.id, values);

      // Instant UI update
      setProfile(updatedProfile);

      setOpen(false);
    } catch (error) {
      console.error("Unable to update member profile.", error);
      setErrorMessage(error.message || "Your profile could not be saved. Please try again.");
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: -25 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="overflow-hidden rounded-[32px] border border-sky-500/20 bg-white/5 backdrop-blur-xl"
      >
        {/* Banner */}

        <div className="relative h-32 bg-gradient-to-r from-sky-500/20 via-sky-400/10 to-transparent">
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
            {profile?.avatar ? (
              <img
                src={profile.avatar}
                alt=""
                className="h-24 w-24 rounded-full border-4 border-[#080b12] object-cover shadow-[0_0_25px_rgba(96,165,250,.4)]"
              />
            ) : (
              <span aria-hidden="true" className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#080b12] bg-sky-300/15 text-2xl font-bold text-sky-100">
                {(profile?.username || "S").slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
        </div>

        <div className="px-8 pb-8 pt-16 text-center">

          <h2 className="text-2xl font-bold text-white">
            {profile?.username}
          </h2>

          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-4 py-1 text-sm text-sky-300">
            <ShieldCheck size={16} />
            {profile?.role}
          </div>

          <div className="mt-8 space-y-5">

            <div className="flex items-center gap-3 text-slate-300">
              <Gamepad2 size={18} className="text-sky-400" />
              <span>{profile?.ign || "No IGN added"}</span>
            </div>

            <div className="flex items-start gap-3 text-slate-300">
              <User size={18} className="mt-1 text-sky-400" />

              <p className="text-left text-sm leading-6">
                {profile?.bio || "No bio added yet."}
              </p>
            </div>

          </div>

          {errorMessage && <p role="alert" className="mt-5 text-left text-sm text-red-200">{errorMessage}</p>}
          <button
            type="button"
            onClick={() => setOpen(true)}
            disabled={!profile}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-300 py-3 font-semibold text-slate-950 transition hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Pencil size={18} />
            Edit Profile
          </button>

        </div>
      </motion.div>

      <EditProfileModal
        open={open}
        onClose={() => setOpen(false)}
        profile={profile}
        onSave={handleSave}
        loading={loading}
      />
    </>
  );
}

export default ProfileCard;
