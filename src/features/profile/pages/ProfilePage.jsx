import { useState } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { useProfile } from "../hooks/useProfile";
import EditProfileModal from "../components/EditProfileModal";
import ProfileHeader from "../components/ProfileHeader";
import ProfileOverview from "../components/ProfileOverview";

function ProfilePage() {
  const { user, profile, profileLoading, authError, refreshUser, setProfile } = useAuth();
  const { saveProfile, loading } = useProfile();
  const [editing, setEditing] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function handleSave(values) {
    setSaveError("");
    try {
      const updatedProfile = await saveProfile(user.id, values);
      setProfile(updatedProfile);
      setEditing(false);
    } catch (error) {
      console.error("Unable to update member profile.", error);
      setSaveError(error.message || "Your profile could not be saved. Please try again.");
    }
  }

  if (profileLoading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#080b12]" role="status" aria-live="polite">
        <p className="text-slate-200">Loading your profile…</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-[70vh] bg-[#080b12] px-5 py-32">
        <div className="mx-auto max-w-2xl rounded-2xl border border-amber-300/20 bg-amber-300/5 p-8 text-center">
          <h1 className="text-2xl font-bold text-white">Profile unavailable</h1>
          <p role="alert" className="mt-3 text-amber-100">
            {authError || "Your member profile could not be loaded."}
          </p>
          <button
            type="button"
            onClick={() => refreshUser().catch((error) => {
              console.error("Unable to refresh member profile.", error);
              setSaveError("Your profile could not be reloaded. Please try again.");
            })}
            className="mt-5 rounded-xl border border-white/20 px-5 py-2.5 font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            Try again
          </button>
          {saveError && <p role="alert" className="mt-3 text-sm text-red-200">{saveError}</p>}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080b12] py-28 sm:py-32">
      <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6">
        <ProfileHeader profile={profile} user={user} onEdit={() => setEditing(true)} />
        {saveError && <p role="alert" className="rounded-xl border border-red-300/20 bg-red-300/5 p-4 text-red-200">{saveError}</p>}
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
          <ProfileOverview profile={profile} />
        </div>
      </div>
      <EditProfileModal
        open={editing}
        onClose={() => setEditing(false)}
        profile={profile}
        onSave={handleSave}
        loading={loading}
      />
    </main>
  );
}

export default ProfilePage;
