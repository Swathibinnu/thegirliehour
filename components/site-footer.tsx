import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[#efdfdf] bg-[#f7dce5]/55 py-10">
      <div className="container grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-xl font-semibold tracking-[-.05em] text-[#754b56]">the girlie hour</p>
          <p className="mt-2 max-w-xs text-sm leading-6 text-[#765e65]">A little time for herself. A community for every woman.</p>
        </div>
        <div className="text-sm leading-7 text-[#765e65]">
          <p className="font-semibold text-[#754b56]">Explore</p>
          <Link className="block" href="/events">Events & workshops</Link>
          <Link className="block" href="/wellness">Wellness hub</Link>
          <Link className="block" href="/experts">Expert sessions</Link>
        </div>
        <div className="text-sm leading-7 text-[#765e65]">
          <p className="font-semibold text-[#754b56]">Good to know</p>
          <p>Women supporting women</p>
          <p>Privacy · Terms · Contact</p>
          <p className="mt-2 text-xs">Wellness content is educational and does not replace professional medical care.</p>
        </div>
      </div>
      <div className="container mt-8 border-t border-[#e8cbd4] pt-5 text-xs text-[#8d727a]">© {new Date().getFullYear()} The Girlie Hour. Made with care.</div>
    </footer>
  );
}
