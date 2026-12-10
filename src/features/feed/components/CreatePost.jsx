import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../../../hooks/useAuth";
import { validateCommunityImage } from "../../profile/services/imageValidation";
import { uploadPostImage } from "../services/storageService";

const MAX_POST_LENGTH = 2000;

function CreatePost({ onCreate }) {
  const { user, profile } = useAuth();
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!preview) return undefined;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function handleImageChange(event) {
    const file = event.target.files?.[0] ?? null;
    setError("");
    setSuccess("");
    if (!file) {
      setImage(null);
      setPreview("");
      return;
    }

    const validationError = validateCommunityImage(file);
    if (validationError) {
      event.target.value = "";
      setImage(null);
      setPreview("");
      setError(validationError);
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handlePost(event) {
    event.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent && !image) {
      setError("Add a message or an image before posting.");
      return;
    }
    if (trimmedContent.length > MAX_POST_LENGTH) {
      setError(`Posts must be ${MAX_POST_LENGTH} characters or fewer.`);
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const imageUrl = image ? await uploadPostImage(image, user.id) : null;
      await onCreate({
        user_id: user.id,
        content: trimmedContent,
        image: imageUrl,
        likes: 0,
        comments: 0,
      });
      setContent("");
      setImage(null);
      setPreview("");
      setSuccess("Your post was published.");
    } catch (postError) {
      console.error("Unable to publish community post.", postError);
      setError(postError.message || "Your post could not be published. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.form
      onSubmit={handlePost}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8 rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
    >
      <div className="mb-5 flex items-center gap-3">
        {profile?.avatar ? (
          <img
            src={profile.avatar}
            alt=""
            className="h-11 w-11 rounded-full border border-sky-300/40 object-cover"
          />
        ) : (
          <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-300/15 font-bold text-sky-100">
            {(profile?.username || "S").slice(0, 1).toUpperCase()}
          </span>
        )}
        <div>
          <h2 className="font-semibold text-white">{profile?.username || "SQS member"}</h2>
          <p className="text-sm text-slate-400">Share an update with the community</p>
        </div>
      </div>

      <label htmlFor="post-content" className="sr-only">Post message</label>
      <textarea
        id="post-content"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        maxLength={MAX_POST_LENGTH}
        placeholder="Share a match highlight or community update…"
        rows={4}
        className="w-full resize-y rounded-2xl border border-white/10 bg-[#0F172A] p-4 text-white placeholder:text-slate-500 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-300/20"
      />
      <p className="mt-2 text-right text-xs text-slate-500" aria-live="polite">
        {content.length}/{MAX_POST_LENGTH}
      </p>

      {preview && (
        <div className="mt-4">
          <img src={preview} alt="Selected post image preview" className="max-h-80 w-full rounded-2xl object-contain" />
          <button
            type="button"
            onClick={() => { setImage(null); setPreview(""); }}
            className="mt-2 rounded-lg px-3 py-2 text-sm text-slate-300 underline hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
          >
            Remove image
          </button>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label htmlFor="post-image" className="sr-only">Attach an image</label>
          <input
            id="post-image"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleImageChange}
            className="max-w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:font-medium file:text-white hover:file:bg-white/15"
          />
          <p className="mt-1 text-xs text-slate-500">JPEG, PNG, WebP or GIF · up to 5 MB</p>
        </div>
        <button
          type="submit"
          disabled={loading || !user}
          className="rounded-xl bg-sky-300 px-6 py-3 font-bold text-slate-950 transition hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-100 disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? "Publishing…" : "Publish post"}
        </button>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-red-200">{error}</p>}
      {success && <p role="status" className="mt-4 text-sm text-emerald-200">{success}</p>}
    </motion.form>
  );
}

export default CreatePost;
