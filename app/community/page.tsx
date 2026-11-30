import Link from "next/link";
import { redirect } from "next/navigation";
import { CommunityFeed } from "@/components/community-feed";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error && error.name !== "AuthSessionMissingError") {
    throw new Error(`Could not load the community: ${error.message}`);
  }
  if (!user) redirect("/join?next=/community");

  const { data: posts, error: postsError } = await supabase
    .from("community_posts")
    .select("id, content, created_at, user_id")
    .order("created_at", { ascending: false })
    .limit(50);

  if (postsError) throw new Error(`Could not load the community feed: ${postsError.message}`);

  const initialPosts = (posts ?? []).map((post) => ({
    ...post,
    authorName: post.user_id === user.id ? "You" : "Community member",
  }));

  return (
    <main className="container py-16">
      <p className="section-kicker">Member community</p>
      <h1 className="mt-3 text-5xl font-medium tracking-[-.06em] text-[#754b56]">The Girlie Hour feed</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[#806b70]">
        Share a little update, start a conversation, or find someone for the next plan.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          ["Coffee & conversations", "☕"],
          ["Friendship circles", "♡"],
          ["City outings", "✿"],
        ].map(([title, icon], index) => (
          <div
            key={title}
            className={`rounded-3xl p-7 ${index === 1 ? "bg-[#f8e7a5]" : "bg-[#f7dce5]"}`}
          >
            <p className="text-3xl text-[#754b56]">{icon}</p>
            <h2 className="mt-6 text-2xl font-medium text-[#754b56]">{title}</h2>
            <p className="mt-3 text-sm leading-7 text-[#765e65]">
              Small, welcoming experiences designed to help you feel comfortable showing up as yourself.
            </p>
          </div>
        ))}
      </div>
      <Link href="/events" className="button-secondary mt-6 inline-flex">See upcoming events</Link>
      <CommunityFeed initialPosts={initialPosts} currentUserId={user.id} />
    </main>
  );
}
