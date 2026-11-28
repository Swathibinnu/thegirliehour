import Link from "next/link";
import { TrayPaintingRegistrationForm } from "@/components/tray-painting-registration-form";
import {
  formatEventDate,
  getTrayPaintingEventDate,
} from "@/lib/events/tray-painting";

export const dynamic = "force-dynamic";

export default function TrayPaintingRegistrationPage() {
  const eventDate = getTrayPaintingEventDate();
  const isClosed = eventDate !== null && eventDate < new Date().toISOString().slice(0, 10);

  return (
    <main className="container py-16">
      <div className="mx-auto max-w-xl rounded-[28px] border border-[#efdfdf] bg-white/75 p-8 md:p-10">
        <Link href="/events" className="text-sm text-[#806b70] hover:text-[#754b56]">
          ← Back to events
        </Link>
        <p className="section-kicker mt-8">Creative workshop · Hyderabad</p>
        <h1 className="mt-3 text-4xl font-medium tracking-[-.06em] text-[#754b56]">Create &amp; Unwind</h1>
        <p className="mt-2 text-sm text-[#765e65]">POP tray painting workshop</p>
        <p className="mt-4 text-sm font-semibold text-[#754b56]">
          {eventDate ? formatEventDate(eventDate) : "Date to be announced"}
        </p>
        <p className="mt-2 text-sm text-[#806b70]">₹399 per person</p>
        <p className="mt-4 text-sm leading-7 text-[#806b70]">
          {eventDate
            ? "Enter your details below to reserve your place. Payment is securely processed by Razorpay."
            : "Registration and payment will open once the event date is announced."}
        </p>
        <TrayPaintingRegistrationForm
          eventDate={eventDate}
          isClosed={isClosed}
        />
      </div>
    </main>
  );
}
