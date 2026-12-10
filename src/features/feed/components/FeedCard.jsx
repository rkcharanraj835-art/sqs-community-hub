import { motion } from "framer-motion";

function FeedCard({ post }) {
  const username = post.profiles?.username || "SQS member";
  const createdAt = post.created_at ? new Date(post.created_at) : null;
  const formattedDate = createdAt && !Number.isNaN(createdAt.valueOf())
    ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(createdAt)
    : "";

  return (
    <motion.article
      whileHover={{ y: -2 }}
      className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
    >
      <header className="flex min-w-0 items-center gap-3">
        {post.profiles?.avatar ? (
          <img
            src={post.profiles.avatar}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-12 w-12 shrink-0 rounded-full border border-sky-300/40 object-cover"
          />
        ) : (
          <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-300/15 font-bold text-sky-100">
            {username.slice(0, 1).toUpperCase()}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-bold text-white">{username}</h2>
          {post.profiles?.role && <p className="text-sm text-sky-200">{post.profiles.role}</p>}
        </div>
        {formattedDate && (
          <time className="shrink-0 text-xs text-slate-400" dateTime={createdAt.toISOString()}>
            {formattedDate}
          </time>
        )}
      </header>

      {post.content && (
        <p className="mt-5 whitespace-pre-wrap break-words leading-7 text-slate-200">
          {post.content}
        </p>
      )}

      {post.image && (
        <img
          src={post.image}
          alt="Image shared with this post"
          loading="lazy"
          decoding="async"
          className="mt-5 max-h-[36rem] w-full rounded-2xl bg-black/20 object-contain"
        />
      )}
    </motion.article>
  );
}

export default FeedCard;
