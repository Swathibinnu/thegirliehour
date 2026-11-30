"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type FeedPost = {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  authorName: string;
};

export function CommunityFeed({
  initialPosts,
  currentUserId,
}: {
  initialPosts: FeedPost[];
  currentUserId: string;
}) {
  const [posts, setPosts] = useState(initialPosts);
  const [content, setContent] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  async function submitPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsPosting(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("community_posts")
      .insert({ user_id: currentUserId, content: content.trim() })
      .select("id, content, created_at, user_id")
      .single();

    if (error) {
      setErrorMessage(error.message);
      setIsPosting(false);
      return;
    }

    setPosts((current) => [
      { ...data, authorName: "You" },
      ...current,
    ]);
    setContent("");
    setIsPosting(false);
  }

  async function deletePost(postId: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from("community_posts")
      .delete()
      .eq("id", postId);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    setPosts((current) => current.filter((post) => post.id !== postId));
  }

  return (
    <section className="mt-10">
      <form onSubmit={submitPost} className="card p-5">
        <label className="text-xs font-semibold text-[#754b56]" htmlFor="community-post">
          Share with the community
        </label>
        <textarea
          id="community-post"
          required
          maxLength={1000}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          className="mt-3 min-h-28 w-full resize-y rounded-2xl border border-[#eadbd7] bg-white px-4 py-3 text-sm leading-6 outline-none focus:border-[#b98293]"
          placeholder="Ask, celebrate, or make a little plan..."
        />
        <div className="mt-3 flex items-center justify-between gap-4">
          <span className="text-xs text-[#967e83]">{content.length}/1000</span>
          <button type="submit" className="button-primary" disabled={isPosting || !content.trim()}>
            {isPosting ? "Posting…" : "Post"}
          </button>
        </div>
      </form>

      {errorMessage && (
        <p role="alert" className="mt-4 rounded-xl bg-[#f8e7a5] p-3 text-sm text-[#754b56]">
          {errorMessage}
        </p>
      )}

      <div className="mt-6 space-y-4">
        {posts.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#d9a4b2] p-8 text-center text-sm text-[#806b70]">
            The feed is ready for its first hello.
          </p>
        ) : (
          posts.map((post) => (
            <article key={post.id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#754b56]">{post.authorName}</p>
                  <time className="mt-1 block text-xs text-[#967e83]" dateTime={post.created_at}>
                    {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(post.created_at))}
                  </time>
                </div>
                {post.user_id === currentUserId && (
                  <button
                    type="button"
                    className="text-xs font-semibold text-[#a16d7d] underline underline-offset-2"
                    onClick={() => void deletePost(post.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#5e4a50]">{post.content}</p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
