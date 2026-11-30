import Link from "next/link";

const pillars = [
  { number: "01", title: "Create", copy: "Hands-on workshops, little creative escapes and new things to try.", tone: "bg-[#f7dce5]" },
  { number: "02", title: "Connect", copy: "Coffee dates, meetups and the kind of friendships that feel easy.", tone: "bg-[#f8e7a5]" },
  { number: "03", title: "Unwind", copy: "Thoughtful conversations about women's health, movement and wellbeing.", tone: "bg-[#f2e9df]" },
];

const topics = [
  ["PCOS & hormonal health", "pcos-hormonal-health"],
  ["Endometriosis awareness", "endometriosis-awareness"],
  ["Menstrual & period health", "menstrual-period-health"],
  ["Nutrition & fitness", "nutrition-fitness"],
];

export default function HomePage() {
  return (
    <main>
      <section className="relative bg-[#f7dce5]">
        <div className="container grid min-h-[590px] items-center gap-10 py-16 md:grid-cols-[1.08fr_.92fr] md:py-20">
          <div className="relative z-10">
            <p className="section-kicker">Your space. Your people. Your hour.</p>
            <h1 className="mt-5 max-w-[650px] text-5xl font-medium leading-[1.04] tracking-[-.065em] text-[#754b56] md:text-7xl">
              A little more <span className="italic">you</span> in every day.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-[#765e65]">
              A welcoming community for women to make friends, get creative, try something new and feel more at home in their wellbeing.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/events" className="button-primary">Explore upcoming events</Link>
              <Link href="/community" className="button-secondary">Find your people</Link>
            </div>
            <p className="mt-7 text-xs tracking-wide text-[#986f7c]">Hyderabad beginnings · Women of all backgrounds welcome</p>
          </div>
          <div className="relative mx-auto flex aspect-[.92] w-full max-w-[430px] items-center justify-center">
            <div className="absolute inset-[7%] rotate-[-7deg] rounded-[48%_52%_44%_56%] bg-[#fff8eb]" />
            <div className="absolute inset-[15%] rotate-[8deg] rounded-[46%_54%_55%_45%] border border-[#d9a4b2]" />
            <div className="relative flex h-[300px] w-[300px] flex-col items-center justify-center rounded-full bg-[#f8e7a5] text-center shadow-[0_20px_60px_rgba(117,75,86,.10)] md:h-[340px] md:w-[340px]">
              <span className="text-6xl text-[#754b56]">✿</span>
              <span className="mt-3 text-3xl font-medium tracking-[-.06em] text-[#754b56]">the girlie<br/>hour</span>
              <span className="mt-3 text-[9px] tracking-[.22em] text-[#986f7c]">CREATE • CONNECT • UNWIND</span>
            </div>
            <span className="absolute right-2 top-12 rotate-12 rounded-full bg-white px-4 py-3 text-xs text-[#754b56] shadow-sm">come as you are ♡</span>
            <span className="absolute bottom-12 left-0 -rotate-6 rounded-full bg-white px-4 py-3 text-xs text-[#754b56] shadow-sm">leave with a little joy</span>
          </div>
        </div>
      </section>

      <section className="container py-20">
        <div className="mx-auto max-w-xl text-center">
          <p className="section-kicker">More than a meetup</p>
          <h2 className="mt-3 text-4xl font-medium tracking-[-.055em] text-[#754b56]">A space to be, become & belong.</h2>
          <p className="mt-4 text-sm leading-7 text-[#806b70]">Some days call for creativity. Some call for connection. And some call for taking better care of yourself. There is room for all of it here.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {pillars.map((item) => (
            <article className={`rounded-[24px] p-7 ${item.tone}`} key={item.number}>
              <p className="text-xs tracking-widest text-[#9b7180]">{item.number}</p>
              <h3 className="mt-8 text-3xl font-medium tracking-[-.05em] text-[#754b56]">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-[#765e65]">{item.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#fffdf7] py-20">
        <div className="container grid items-center gap-10 md:grid-cols-[.9fr_1.1fr]">
          <div>
            <p className="section-kicker">The wellness corner</p>
            <h2 className="mt-3 text-4xl font-medium tracking-[-.055em] text-[#754b56]">Wellness, without the pressure.</h2>
            <p className="mt-4 text-sm leading-7 text-[#806b70]">Clear, compassionate conversations and expert-led learning to help you understand your body and build habits that support you.</p>
            <Link href="/wellness" className="button-secondary mt-7">Explore the wellness hub</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {topics.map(([topic, slug], i) => (
              <Link href={`/wellness/${slug}`} key={slug} className={`rounded-2xl p-5 ${i % 2 === 0 ? "bg-[#f7dce5]" : "bg-[#f8e7a5]"}`}>
                <span className="text-xs text-[#a16d7d]">0{i + 1}</span>
                <p className="mt-4 text-lg font-medium text-[#754b56]">{topic}</p>
                <span className="mt-3 inline-block text-xs font-semibold text-[#754b56]">Member guide →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-20">
        <div className="rounded-[30px] bg-[#754b56] px-7 py-12 text-center text-white md:px-16">
          <p className="text-xs tracking-[.2em] text-[#f8e7a5]">YOUR HOUR STARTS HERE</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-4xl font-medium tracking-[-.05em] md:text-5xl">Come solo. Leave with new stories — and maybe new friends.</h2>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[#f5dfe6]">Find your next workshop, join a meetup or simply explore a community made for women.</p>
          <Link href="/join" className="mt-8 inline-flex rounded-full bg-[#f8e7a5] px-6 py-3 text-sm font-semibold text-[#754b56]">Join The Girlie Hour</Link>
        </div>
      </section>
    </main>
  );
}
