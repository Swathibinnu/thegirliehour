"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Props = {
  initialNow: number;
  cutoff: number;
};

function getTimeLeft(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function PgWorkshopPriceBanner({ initialNow, cutoff }: Props) {
  const router = useRouter();
  const [now, setNow] = useState(initialNow);
  const earlyBirdActive = now < cutoff;

  useEffect(() => {
    const clockOffset = initialNow - Date.now();
    let refreshed = false;
    const interval = window.setInterval(() => {
      const currentTime = Date.now() + clockOffset;
      setNow(currentTime);
      if (!refreshed && currentTime >= cutoff) {
        refreshed = true;
        router.refresh();
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [cutoff, initialNow, router]);

  const timeLeft = getTimeLeft(cutoff - now);

  return (
    <aside
      aria-live="polite"
      className="mt-7 rounded-[22px] border border-[#e9cf7c] bg-[#fff1b7] p-5 text-[#754b56] md:flex md:items-center md:justify-between md:gap-6"
    >
      <div>
        <p className="text-xs font-bold uppercase tracking-[.13em]">
          {earlyBirdActive ? "Early-bird price ends tonight" : "Early-bird offer ended"}
        </p>
        <p className="mt-2 text-sm leading-6">
          {earlyBirdActive
            ? <>Register today for <strong>₹349</strong>. The workshop fee becomes <strong>₹399</strong> after midnight.</>
            : <>The early-bird price has ended. Registration is now <strong>₹399</strong>.</>}
        </p>
      </div>
      {earlyBirdActive && (
        <div className="mt-4 flex shrink-0 items-center gap-2 md:mt-0" aria-label="Time remaining until the early-bird price ends">
          {[
            { label: "hours", value: timeLeft.hours },
            { label: "minutes", value: timeLeft.minutes },
            { label: "seconds", value: timeLeft.seconds },
          ].map(({ label, value }) => (
            <div key={label} className="min-w-[58px] rounded-xl bg-white/80 px-2 py-2 text-center">
              <span className="block text-xl font-semibold tabular-nums">{pad(value)}</span>
              <span className="text-[9px] uppercase tracking-[.1em]">{label}</span>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
