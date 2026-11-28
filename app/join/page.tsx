"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function JoinPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              date_of_birth: dateOfBirth,
            },
          },
        });
        if (error) {
          const eligibilityMessage = /date of birth|required|18 years|aged 18/i.test(error.message)
            ? "We couldn't verify account eligibility with those details. Please check your date of birth and try again."
            : error.message;
          throw new Error(eligibilityMessage);
        }
        if (data.session) {
          router.push("/profile");
          router.refresh();
          return;
        }
        setMessage("Account created. Check your email for a confirmation link, then sign in to open your profile.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        router.push("/profile");
        router.refresh();
        return;
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="container py-16">
      <div className="mx-auto max-w-xl rounded-[28px] border border-[#efdfdf] bg-white/75 p-8 md:p-10">
        <p className="section-kicker">You belong here</p>
        <h1 className="mt-3 text-4xl font-medium tracking-[-.06em] text-[#754b56]">
          {mode === "signup" ? "Join The Girlie Hour" : "Welcome back"}
        </h1>
        <p className="mt-4 text-sm leading-7 text-[#806b70]">
          {mode === "signup"
            ? "Create your account to join the community. Period and daily wellness tracking in your profile is optional."
            : "Sign in to view your private profile and wellness logs."}
        </p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          {mode === "signup" && (
            <>
              <label className="block text-xs font-semibold text-[#754b56]">
                Full name
                <input
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#b98293]"
                  placeholder="Your name"
                />
              </label>
              <label className="block text-xs font-semibold text-[#754b56]">
                Date of birth
                <input
                  required
                  type="date"
                  max={new Date().toISOString().slice(0, 10)}
                  autoComplete="bday"
                  value={dateOfBirth}
                  onChange={(event) => setDateOfBirth(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#b98293]"
                />
                <span className="mt-1 block font-normal text-[#806b70]">Used to verify account eligibility.</span>
              </label>
            </>
          )}
          <label className="block text-xs font-semibold text-[#754b56]">
            Email address
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#b98293]"
              placeholder="you@example.com"
            />
          </label>
          <label className="block text-xs font-semibold text-[#754b56]">
            Password
            <input
              required
              type="password"
              minLength={8}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#b98293]"
              placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
            />
          </label>
          {mode === "signup" && (
            <label className="flex items-start gap-3 text-xs leading-5 text-[#765e65]">
              <input required type="checkbox" className="mt-1 accent-[#754b56]" />
              I confirm that I meet the community&apos;s eligibility requirements and agree to the community terms and privacy policy.
            </label>
          )}
          <button className="button-primary w-full disabled:opacity-60" type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Please wait…"
              : mode === "signup"
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        {message && (
          <p role="status" className="mt-4 rounded-xl bg-[#f8e7a5] p-3 text-sm text-[#754b56]">
            {message}
          </p>
        )}
        <p className="mt-6 text-center text-sm text-[#806b70]">
          {mode === "signup" ? "Already a member?" : "New to The Girlie Hour?"}{" "}
          <button
            type="button"
            className="font-semibold text-[#754b56] underline underline-offset-2"
            onClick={() => {
              setMode(mode === "signup" ? "signin" : "signup");
              setMessage("");
            }}
          >
            {mode === "signup" ? "Sign in" : "Create an account"}
          </button>
        </p>
        <p className="mt-5 text-[11px] leading-5 text-[#967e83]">
          Tracking is optional. Only save details you are comfortable storing in your account.
        </p>
      </div>
    </main>
  );
}
