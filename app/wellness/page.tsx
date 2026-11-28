const categories = [
  ["PCOS & hormonal health", "Understand PCOS, symptoms, hormones and supportive everyday habits."],
  ["Endometriosis awareness", "Learn about symptoms, diagnosis conversations, treatment options and support."],
  ["Menstrual & period health", "Explore cycle education, common concerns and when to seek professional care."],
  ["Nutrition & fitness", "Build realistic approaches to nourishment, strength, movement and rest."],
  ["Expert-led wellness sessions", "Join educational sessions with appropriately qualified professionals."],
];

export default function WellnessPage() {
  return (
    <main className="container py-16">
      <p className="section-kicker">The wellness hub</p>
      <h1 className="mt-3 max-w-3xl text-5xl font-medium leading-tight tracking-[-.06em] text-[#754b56]">Getting to know yourself is a beautiful place to start.</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-[#806b70]">A thoughtful space for women's health education, expert conversations and practical wellbeing ideas — without judgement or unrealistic promises.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {categories.map(([title, description], i) => (
          <article key={title} className={`rounded-[22px] p-7 ${i % 2 ? "bg-[#f8e7a5]" : "bg-[#f7dce5]"}`}>
            <p className="text-xs tracking-widest text-[#a16d7d]">WELLNESS 0{i + 1}</p>
            <h2 className="mt-5 text-2xl font-medium text-[#754b56]">{title}</h2>
            <p className="mt-3 text-sm leading-7 text-[#765e65]">{description}</p>
          </article>
        ))}
      </div>
      <p className="mt-8 rounded-2xl border border-[#eadbd7] bg-white/70 p-5 text-xs leading-6 text-[#806b70]">The Girlie Hour shares general educational information, not personal diagnosis or treatment. Please consult a qualified healthcare professional for individual medical advice. Content should be reviewed by qualified experts before publication.</p>
    </main>
  );
}
