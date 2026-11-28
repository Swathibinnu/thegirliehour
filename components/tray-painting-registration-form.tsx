"use client";

import Script from "next/script";
import { type FormEvent, useState } from "react";

type OrderResponse = {
  error?: string;
  keyId?: string;
  orderId?: string;
  amount?: number;
  currency?: string;
};

type VerifyResponse = {
  error?: string;
  status?: string;
};

type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = {
  open(): void;
  on(event: "payment.failed", callback: (response: { error?: { description?: string } }) => void): void;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string };
  theme: { color: string };
  handler: (response: RazorpaySuccess) => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

type Props = {
  eventDate: string | null;
  isClosed: boolean;
};

export function TrayPaintingRegistrationForm({ eventDate, isClosed }: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [scriptReady, setScriptReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isPaid, setIsPaid] = useState(false);

  if (!eventDate) {
    return (
      <p className="mt-6 rounded-xl bg-[#f8e7a5] p-4 text-sm leading-6 text-[#754b56]">
        Registration is not open yet. Check back once the workshop date is announced.
      </p>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (isClosed) {
      setMessage("Registration for this event has closed.");
      return;
    }
    if (!scriptReady || !window.Razorpay) {
      setMessage("Payment checkout is still loading. Please try again in a moment.");
      return;
    }

    setIsSubmitting(true);
    try {
      const orderResponse = await fetch("/api/events/tray-painting/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email }),
      });
      const order = (await orderResponse.json()) as OrderResponse;
      if (!orderResponse.ok || !order.keyId || !order.orderId || !order.amount || !order.currency) {
        throw new Error(order.error ?? "Could not start payment. Please try again.");
      }

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "The Girlie Hour",
        description: "Create & Unwind — POP tray painting workshop",
        order_id: order.orderId,
        prefill: { name: fullName.trim(), email: email.trim() },
        theme: { color: "#754b56" },
        handler: async (payment) => {
          setIsSubmitting(true);
          try {
            const verifyResponse = await fetch("/api/events/tray-painting/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: payment.razorpay_order_id,
                paymentId: payment.razorpay_payment_id,
                signature: payment.razorpay_signature,
              }),
            });
            const verification = (await verifyResponse.json()) as VerifyResponse;
            if (!verifyResponse.ok || verification.status !== "paid") {
              throw new Error(verification.error ?? "Payment could not be verified.");
            }
            setIsPaid(true);
            setMessage("Payment confirmed! Your place is reserved. Please keep your Razorpay payment confirmation for your records.");
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "Payment could not be verified. Please contact the event organiser.");
          } finally {
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => setIsSubmitting(false),
        },
      });
      checkout.on("payment.failed", (failure) => {
        setIsSubmitting(false);
        setMessage(failure.error?.description ?? "Payment did not complete. You can try again.");
      });
      checkout.open();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not start payment. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {eventDate && (
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
          onLoad={() => setScriptReady(true)}
          onError={() => setMessage("Could not load Razorpay checkout. Please refresh and try again.")}
        />
      )}
      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <p className="text-xs leading-5 text-[#806b70]">
          Your name and email are used to manage this event registration.
        </p>
        <label className="block text-xs font-semibold text-[#754b56]">
          Full name
          <input
            required
            disabled={isPaid}
            autoComplete="name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#b98293] disabled:opacity-60"
            placeholder="Your name"
          />
        </label>
        <label className="block text-xs font-semibold text-[#754b56]">
          Email address
          <input
            required
            type="email"
            disabled={isPaid}
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#eadbd7] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#b98293] disabled:opacity-60"
            placeholder="you@example.com"
          />
        </label>
        {!isPaid && (
          <button
            className="button-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={isSubmitting || isClosed}
          >
            {isClosed
              ? "Registration closed"
              : isSubmitting
                ? "Please wait…"
                : "Register & pay ₹399"}
          </button>
        )}
      </form>
      {message && (
        <p role="status" className="mt-4 rounded-xl bg-[#f8e7a5] p-3 text-sm text-[#754b56]">
          {message}
        </p>
      )}
      <p className="mt-5 text-[11px] leading-5 text-[#967e83]">
        Payment is confirmed by the server before your registration is marked as paid.
      </p>
    </>
  );
}
