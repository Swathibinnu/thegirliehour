import { redirect } from "next/navigation";
import { ProfileWellnessTracker } from "@/components/profile-wellness-tracker";
import { createClient } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error && error.name !== "AuthSessionMissingError") {
    throw new Error(`Could not load your account: ${error.message}`);
  }
  if (!user) {
    redirect("/join?next=/profile");
  }

  const name = typeof user.user_metadata.full_name === "string"
    ? user.user_metadata.full_name
    : "";

  return (
    <main className="container py-16">
      <p className="section-kicker">Your space</p>
      <h1 className="mt-3 text-5xl font-medium tracking-[-.06em] text-[#754b56]">
        {name ? `Hello, ${name}` : "My profile"}
      </h1>
      <p className="mt-3 text-sm text-[#806b70]">{user.email}</p>
      <ProfileWellnessTracker userId={user.id} />
    </main>
  );
}
