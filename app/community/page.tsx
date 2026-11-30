import Link from "next/link";
import { CommunityFeed } from "@/components/community-feed";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error && error.name !== "AuthSessionMissingError") {
    throw new Error(`Could not load the community: ${error.message}`);
  }

  let initialPosts: {
    id: string;
    content: string;
    created_at: string;
    user_id: string;
    authorName: string;
  }[] = [];

  if (user) {
    const { data: posts, error: postsError } = await supabase
      .from("community_posts")
      .select("id, content, created_at, user_id")
      .order("created_at", { ascending: false })
      .limit(50);

    if (postsError) throw new Error(`Could not load the community feed: ${postsError.message}`);

    initialPosts = (posts ?? []).map((post) => ({
      ...post,
      authorName: post.user_id === user.id ? "You" : "Community member",
    }));
  }

  return (
    <main className="container py-16">
      <p className="section-kicker">Find your people</p>
      <h1 className="mt-3 text-5xl font-medium tracking-[-.06em] text-[#754b56]">Friendship has a place here.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[#806b70]">
        A warm, low-pressure space for women to meet, share experiences and make everyday life feel a little more connected.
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
      {user ? (
        <section className="mt-16 border-t border-[#eadbd7] pt-10">
          <p className="section-kicker">Member community</p>
          <h2 className="mt-3 text-4xl font-medium tracking-[-.06em] text-[#754b56]">The Girlie Hour feed</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#806b70]">
            Share a little update, start a conversation, or find someone for the next plan.
          </p>
          <CommunityFeed initialPosts={initialPosts} currentUserId={user.id} />
        </section>
      ) : (
        <section className="mt-16 rounded-3xl bg-[#fffdf7] p-8 text-center">
          <p className="section-kicker">A little more connection</p>
          <h2 className="mt-3 text-3xl font-medium text-[#754b56]">Join us to meet your people.</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#806b70]">
            Become a member to access the community feed and join conversations.
          </p>
          <Link href="/join?next=/community" className="button-primary mt-6">Join the community</Link>
        </section>
      )}
    </main>
  );
}
