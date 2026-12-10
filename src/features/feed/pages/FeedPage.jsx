import CreatePost from "../components/CreatePost";
import FeedList from "../components/FeedList";
import { usePosts } from "../hooks/usePosts";

function FeedPage() {
  const { posts, loading, error, loadPosts, addPost } = usePosts();

  async function publishPost(post) {
    await addPost(post);
    await loadPosts();
  }

  return (
    <main className="min-h-screen bg-[#080b12]">
      <div className="mx-auto max-w-5xl px-6 py-10">

        <h1 className="text-5xl font-bold text-white">
          Community Feed
        </h1>

        <p className="mt-4 text-slate-400">
          Stay updated with tournaments, announcements and community posts.
        </p>

        <CreatePost onCreate={publishPost} />

        {loading ? (
          <p role="status" aria-live="polite" className="mt-8 text-center text-slate-300">
            Loading community posts…
          </p>
        ) : error ? (
          <div className="rounded-2xl border border-red-300/20 bg-red-300/5 p-8 text-center">
            <p role="alert" className="text-red-200">{error}</p>
            <button
              type="button"
              onClick={loadPosts}
              className="mt-4 rounded-xl border border-white/20 px-5 py-2 text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
            >
              Try again
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 px-6 py-12 text-center">
            <h2 className="text-xl font-bold text-white">No posts yet</h2>
            <p className="mt-2 text-slate-400">Start the conversation with a community update.</p>
          </div>
        ) : (
          <FeedList posts={posts} />
        )}

      </div>
    </main>
  );
}

export default FeedPage;
