import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { validateCommunityImage } from "../services/imageValidation";

function EditProfileModal({ open, onClose, profile, onSave, loading }) {
  const [form, setForm] = useState({ username: "", ign: "", bio: "" });
  const [avatarFile, setAvatarFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!profile) return;
    setForm({
      username: profile.username || "",
      ign: profile.ign || "",
      bio: profile.bio || "",
    });
    setAvatarFile(null);
    setFileError("");
  }, [profile, open]);

  useEffect(() => {
    if (!open) return undefined;

    const previousFocus = document.activeElement;
    const focusable = dialogRef.current?.querySelectorAll("button, input, textarea");
    focusable?.[0]?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) onClose();
      if (event.key === "Tab" && focusable?.length) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, loading, onClose]);

  if (!open) return null;

  function handleSubmit(event) {
    event.preventDefault();
    onSave({ ...form, username: form.username.trim(), ign: form.ign.trim(), avatarFile });
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0B1220] p-5 shadow-2xl sm:p-7"
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="edit-profile-title" className="text-2xl font-bold text-white">Edit profile</h2>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close profile editor"
            className="rounded-full border border-white/10 p-2 text-slate-300 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300 disabled:opacity-50"
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="profile-avatar" className="mb-2 block text-sm font-medium text-slate-200">Profile image</label>
            <input
              id="profile-avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={loading}
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                const validationError = file ? validateCommunityImage(file) : "";
                setFileError(validationError);
                setAvatarFile(validationError ? null : file);
                if (validationError) event.target.value = "";
              }}
              aria-describedby={fileError ? "profile-avatar-error" : "profile-avatar-help"}
              className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-white"
            />
            <p id="profile-avatar-help" className="mt-1 text-xs text-slate-500">JPEG, PNG, WebP or GIF · up to 5 MB</p>
            {fileError && <p id="profile-avatar-error" role="alert" className="mt-1 text-sm text-red-200">{fileError}</p>}
          </div>

          <div>
            <label htmlFor="profile-username" className="mb-2 block text-sm font-medium text-slate-200">Display name</label>
            <input
              id="profile-username"
              value={form.username}
              onChange={(event) => setForm({ ...form, username: event.target.value })}
              required
              maxLength={40}
              autoComplete="nickname"
              className="w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-300/20"
            />
          </div>

          <div>
            <label htmlFor="profile-ign" className="mb-2 block text-sm font-medium text-slate-200">Mech Arena in-game name</label>
            <input
              id="profile-ign"
              value={form.ign}
              onChange={(event) => setForm({ ...form, ign: event.target.value })}
              maxLength={40}
              className="w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-300/20"
            />
          </div>

          <div>
            <label htmlFor="profile-bio" className="mb-2 block text-sm font-medium text-slate-200">About you</label>
            <textarea
              id="profile-bio"
              rows={4}
              value={form.bio}
              onChange={(event) => setForm({ ...form, bio: event.target.value })}
              maxLength={250}
              className="w-full resize-y rounded-xl border border-white/10 bg-white/5 p-4 text-white focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-300/20"
            />
            <p className="mt-1 text-right text-xs text-slate-500">{form.bio.length}/250</p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-white/15 px-5 py-3 font-semibold text-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || Boolean(fileError)}
              className="rounded-xl bg-sky-300 px-6 py-3 font-bold text-slate-950 hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-100 disabled:cursor-wait disabled:opacity-50"
            >
              {loading ? "Saving…" : "Save profile"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditProfileModal;
