"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

const answers = {
  join: {
    title: "Joining the community",
    text: "Choose “Join the community” and create an account. If you already have an account, switch to Sign in. After signing in, you can continue to member pages and wellness guides.",
    href: "/join",
    link: "Join or sign in",
  },
  events: {
    title: "Event registration",
    text: "Open Events & workshops to see events currently announced. Use the registration button on an event card to reserve a place. If an event or payment is not working, send us a message below and include the event name—never send card details or passwords.",
    href: "/events",
    link: "View events",
  },
  questions: {
    title: "Something else?",
    text: "Send the team an enquiry using the form below. Please do not include passwords, payment-card details, or private health information.",
    href: null,
    link: "",
  },
};

type Topic = keyof typeof answers;

export function HelpAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setIsSubmitting(true);

    let response: Response;
    try {
      response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: `${selectedTopic ? `[${answers[selectedTopic].title}] ` : ""}${message.trim()}`,
        }),
      });
    } catch {
      setStatus("We couldn't send your message due to a connection problem. Please try again.");
      setIsSubmitting(false);
      return;
    }

    const result = await response.json().catch(() => null) as {
      error?: string;
      saved?: boolean;
      notificationSent?: boolean;
    } | null;
    if (!response.ok && !result?.saved) {
      setStatus(result?.error ?? "We couldn't send your message. Please try again.");
      setIsSubmitting(false);
      return;
    }

    setStatus(
      result?.notificationSent
        ? "Thanks—your enquiry was recorded, and an email alert was sent to the owner."
        : "Thanks—your enquiry was recorded, but the owner email alert could not be sent. Please also check Table Editor → contact_messages.",
    );
    setName("");
    setEmail("");
    setMessage("");
    setIsSubmitting(false);
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen && (
        <section
          aria-label="Help assistant"
          className="mb-3 w-[min(360px,calc(100vw-2.5rem))] overflow-hidden rounded-3xl border border-[#eadbd7] bg-[#fffdf9] shadow-[0_16px_50px_rgba(70,45,52,.2)]"
        >
          <div className="flex items-start justify-between gap-4 bg-[#f7dce5] p-5">
            <div>
              <p className="section-kicker">The Girlie Hour</p>
              <h2 className="mt-1 text-xl font-medium text-[#754b56]">How can we help?</h2>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full p-2 text-[#754b56] hover:bg-white/60"
              aria-label="Close help assistant"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          <div className="max-h-[min(65vh,520px)] space-y-4 overflow-y-auto p-5">
            <p className="text-sm leading-6 text-[#765e65]">
              Pick a topic for quick help, or send the team an enquiry.
            </p>
            <div className="grid gap-2">
              {(Object.keys(answers) as Topic[]).map((topic) => (
                <button
                  type="button"
                  key={topic}
                  onClick={() => {
                    setSelectedTopic(topic);
                    setShowForm(topic === "questions");
                    setStatus("");
                  }}
                  className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold text-[#754b56] ${
                    selectedTopic === topic ? "border-[#b98293] bg-[#f7dce5]" : "border-[#eadbd7] bg-white"
                  }`}
                >
                  {answers[topic].title}
                </button>
              ))}
            </div>

            {selectedTopic && (
              <div className="rounded-2xl bg-[#fff8eb] p-4">
                <p className="text-sm leading-6 text-[#765e65]">{answers[selectedTopic].text}</p>
                {answers[selectedTopic].href && (
                  <Link href={answers[selectedTopic].href} className="mt-3 inline-block text-sm font-semibold text-[#754b56] underline underline-offset-4">
                    {answers[selectedTopic].link}
                  </Link>
                )}
              </div>
            )}

            {selectedTopic && selectedTopic !== "questions" && !showForm && (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="text-sm font-semibold text-[#754b56] underline underline-offset-4"
              >
                Still need help? Contact us
              </button>
            )}

            {showForm && (
              <form onSubmit={submitEnquiry} className="space-y-3">
                <label className="block text-xs font-semibold text-[#754b56]">
                  Your name
                  <input
                    required
                    maxLength={120}
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#eadbd7] bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="block text-xs font-semibold text-[#754b56]">
                  Email
                  <input
                    required
                    type="email"
                    maxLength={254}
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#eadbd7] bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="block text-xs font-semibold text-[#754b56]">
                  How can we help?
                  <textarea
                    required
                    minLength={5}
                    maxLength={2000}
                    rows={4}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    className="mt-1 w-full resize-y rounded-xl border border-[#eadbd7] bg-white px-3 py-2 text-sm"
                    placeholder="Please don't include passwords or payment details."
                  />
                </label>
                <button type="submit" className="button-primary w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Sending…" : "Send enquiry"}
                </button>
              </form>
            )}

            {status && (
              <p role={status.startsWith("We couldn't") ? "alert" : "status"} className="rounded-xl bg-[#f8e7a5] p-3 text-xs leading-5 text-[#754b56]">
                {status}
              </p>
            )}
            <p className="text-[11px] leading-5 text-[#967e83]">
              This help assistant uses prepared answers; it is not monitored live. For urgent matters, contact the appropriate service directly.
            </p>
          </div>
        </section>
      )}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close help assistant" : "Open help assistant"}
        className="button-primary ml-auto flex min-h-12 items-center gap-2 shadow-lg"
      >
        <span aria-hidden="true">{isOpen ? "×" : "♡"}</span>
        <span>{isOpen ? "Close" : "Help"}</span>
      </button>
    </div>
  );
}
