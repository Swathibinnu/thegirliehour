import Link from "next/link";

const message = "Sign in to track your period dates and daily diet";

export function WellnessSignInBanner() {
  return (
    <aside className="wellness-banner" aria-label="Wellness tracking">
      <Link
        href="/join"
        className="wellness-banner-link"
        aria-label={`${message} in your private profile`}
      >
        <span className="wellness-banner-track" aria-hidden="true">
          <span>{message} <span className="wellness-banner-star">✿</span> </span>
          <span>{message} <span className="wellness-banner-star">✿</span> </span>
          <span>{message} <span className="wellness-banner-star">✿</span> </span>
          <span>{message} <span className="wellness-banner-star">✿</span> </span>
        </span>
      </Link>
    </aside>
  );
}
