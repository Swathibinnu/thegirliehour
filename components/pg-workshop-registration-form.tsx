"use client";

import { useState, type FormEvent } from "react";

type RegistrationResponse = {
  error?: string;
  saved?: boolean;
};

export function PgWorkshopRegistrationForm() {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);
      const response = await fetch("/api/pg-workshop-registrations", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as RegistrationResponse;
      if (!response.ok || !result.saved) {
        throw new Error(result.error ?? "Could not save your registration. Please try again.");
      }

      setIsSaved(true);
      setMessage("Thanks! Your registration and payment screenshot are saved. I’ll check the payment and message you to confirm your spot.");
      event.currentTarget.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your registration. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mt-8 rounded-[24px] border border-[#efdfdf] bg-white/80 p-6 md:p-8">
      <p className="section-kicker">Save your spot</p>
      <h2 className="mt-2 text-2xl font-medium text-[#754b56]">Registration details</h2>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-xs font-semibold text-[#754b56]">
          Your name
          <input
            name="fullName"
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
            className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm font-normal outline-none focus:border-[#b98293]"
            placeholder="Your name"
            disabled={isSaved}
          />
        </label>
        <label className="block text-xs font-semibold text-[#754b56]">
          WhatsApp number
          <input
            name="whatsappNumber"
            required
            type="tel"
            autoComplete="tel"
            minLength={10}
            maxLength={20}
            className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm font-normal outline-none focus:border-[#b98293]"
            placeholder="+91 98765 43210"
            disabled={isSaved}
          />
        </label>
        <input type="hidden" name="workshopDate" value="2026-12-06" />
        <p className="rounded-xl bg-[#fff5dc] p-4 text-sm text-[#754b56]">
          Workshop day: <span className="font-semibold">Sunday, 6 December</span>
        </p>
        <label className="block text-xs font-semibold text-[#754b56]">
          Payment screenshot
          <input
            name="paymentScreenshot"
            required
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="mt-2 block w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-[#f7dce5] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#754b56]"
            disabled={isSaved}
          />
          <span className="mt-1 block font-normal text-[#806b70]">JPG, PNG or WebP · up to 5 MB</span>
        </label>
        <button className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={isSubmitting || isSaved}>
          {isSaved ? "Registration received" : isSubmitting ? "Saving registration…" : "Submit registration"}
        </button>
      </form>
      {message && (
        <p role="status" className="mt-4 rounded-xl bg-[#f8e7a5] p-4 text-sm leading-6 text-[#754b56]">
          {message}
        </p>
      )}
      <p className="mt-4 text-xs leading-5 text-[#967e83]">
        Your details and screenshot are only used to manage this workshop and verify your payment.
      </p>
    </section>
  );
}
