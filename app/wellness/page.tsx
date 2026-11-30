import Link from "next/link";
import { wellnessTopics } from "@/lib/wellness/topics";

export default function WellnessPage() {
  return (
    <main className="container py-16">
      <p className="section-kicker">The wellness hub</p>
      <h1 className="mt-3 max-w-3xl text-5xl font-medium leading-tight tracking-[-.06em] text-[#754b56]">Getting to know yourself is a beautiful place to start.</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-[#806b70]">A thoughtful space for women's health education and practical wellbeing ideas — without judgement or unrealistic promises. Join the community to explore each topic.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {wellnessTopics.map((topic, i) => (
          <Link
            href={`/wellness/${topic.slug}`}
            key={topic.slug}
            className={`rounded-[22px] p-7 transition-transform hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#754b56] ${i % 2 ? "bg-[#f8e7a5]" : "bg-[#f7dce5]"}`}
          >
            <p className="text-xs tracking-widest text-[#a16d7d]">WELLNESS 0{i + 1}</p>
            <h2 className="mt-5 text-2xl font-medium text-[#754b56]">{topic.title}</h2>
            <p className="mt-3 text-sm leading-7 text-[#765e65]">{topic.description}</p>
            <span className="mt-5 inline-block text-sm font-semibold text-[#754b56]">Read awareness guide →</span>
          </Link>
        ))}
      </div>
      <p className="mt-8 rounded-2xl border border-[#eadbd7] bg-white/70 p-5 text-xs leading-6 text-[#806b70]">These awareness guides provide general information only. They are not medical advice, diagnosis, or treatment, and have not been reviewed by a clinician. Please consult a qualified healthcare professional about personal concerns.</p>
    </main>
  );
}
