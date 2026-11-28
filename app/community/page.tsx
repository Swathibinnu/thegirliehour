import Link from "next/link";
export default function CommunityPage() {
  return (
    <main className="container py-16">
      <p className="section-kicker">Find your people</p>
      <h1 className="mt-3 text-5xl font-medium tracking-[-.06em] text-[#754b56]">Friendship has a place here.</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-[#806b70]">A warm, low-pressure space for women to meet, share experiences and make everyday life feel a little more connected.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {["Coffee & conversations", "Friendship circles", "City outings"].map((x, i) => <div key={x} className={`rounded-3xl p-7 ${i===1?"bg-[#f8e7a5]":"bg-[#f7dce5]"}`}><p className="text-3xl text-[#754b56]">{["☕","♡","✿"][i]}</p><h2 className="mt-6 text-2xl font-medium text-[#754b56]">{x}</h2><p className="mt-3 text-sm leading-7 text-[#765e65]">Small, welcoming experiences designed to help you feel comfortable showing up as yourself.</p></div>)}
      </div>
      <Link href="/events" className="button-primary mt-9">See upcoming events</Link>
    </main>
  );
}
