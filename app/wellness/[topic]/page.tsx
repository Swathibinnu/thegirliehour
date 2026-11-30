import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getWellnessTopic, wellnessTopics } from "@/lib/wellness/topics";

export function generateStaticParams() {
  return wellnessTopics.map(({ slug }) => ({ topic: slug }));
}

export default async function WellnessTopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic: slug } = await params;
  const topic = getWellnessTopic(slug);
  if (!topic) notFound();

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error && error.name !== "AuthSessionMissingError") {
    throw new Error(`Could not verify community membership: ${error.message}`);
  }
  if (!user) {
    redirect(`/join?next=${encodeURIComponent(`/wellness/${topic.slug}`)}`);
  }

  return (
    <main className="container py-16">
      <Link href="/wellness" className="text-sm font-semibold text-[#754b56] underline underline-offset-4">
        ← All wellness topics
      </Link>
      <article className="mx-auto mt-8 max-w-3xl">
        <p className="section-kicker">Member awareness guide</p>
        <h1 className="mt-3 text-4xl font-medium tracking-[-.06em] text-[#754b56] md:text-5xl">
          {topic.title}
        </h1>
        <p className="mt-5 text-base leading-8 text-[#765e65]">{topic.introduction}</p>
        <div className="mt-10 space-y-5">
          {topic.sections.map((section) => (
            <section key={section.heading} className="card p-6 md:p-8">
              <h2 className="text-2xl font-medium text-[#754b56]">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-4 text-sm leading-7 text-[#765e65]">
                  {paragraph}
                </p>
              ))}
              {section.points && (
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[#765e65]">
                  {section.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>
        <p className="mt-6 rounded-2xl border border-[#eadbd7] bg-white/70 p-5 text-xs leading-6 text-[#806b70]">
          This guide is for general awareness, not medical advice, diagnosis, or treatment, and has not been reviewed by a clinician. For personal concerns or urgent symptoms, contact a qualified healthcare professional or local emergency service.
        </p>
      </article>
    </main>
  );
}
