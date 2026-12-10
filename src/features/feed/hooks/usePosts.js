import { useCallback, useEffect, useState } from "react";
import { createPost, getPosts } from "../services/postService";

export function usePosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getPosts();
      setPosts(data || []);
    } catch (loadError) {
      console.error("Unable to load community posts.", loadError);
      setError("Community posts could not be loaded. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const addPost = useCallback(async (post) => {
    const newPost = await createPost(post);
    setPosts((currentPosts) => [newPost, ...currentPosts]);
    return newPost;
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  return { posts, loading, error, loadPosts, addPost };
}
