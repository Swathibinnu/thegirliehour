"use client";

import Link from "next/link";
import { useState } from "react";

const links = [
  ["Community", "/community"],
  ["Events", "/events"],
  ["Wellness", "/wellness"],
  ["Experts", "/experts"],
  ["Her Stories", "/stories"],
  ["My profile", "/profile"],
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[#f0e1df] bg-[#fff8eb]/90 backdrop-blur">
      <div className="container">
        <div className="flex h-[76px] items-center justify-between gap-5">
          <Link href="/" className="shrink-0 leading-tight" onClick={() => setMenuOpen(false)}>
            <span className="block text-[19px] font-semibold tracking-[-.06em] text-[#754b56]">the girlie hour</span>
            <span className="mt-1 block text-[8px] tracking-[.22em] text-[#a16d7d]">CREATE • CONNECT • UNWIND</span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
            {links.map(([label, href]) => <Link className="nav-link" key={href} href={href}>{label}</Link>)}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/join" className="button-primary !px-3 !py-3 text-xs sm:!px-5 sm:text-[13px]">
              Join the community
            </Link>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d9a4b2] text-[#754b56] md:hidden"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 6 12 12M18 6 6 18" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          aria-hidden={!menuOpen}
          hidden={!menuOpen}
          className="border-t border-[#f0e1df] pb-4 pt-2 md:hidden"
        >
          {links.map(([label, href]) => (
            <Link
              className="block rounded-xl px-3 py-3 text-sm text-[#6d555c] hover:bg-[#f7dce5]"
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
