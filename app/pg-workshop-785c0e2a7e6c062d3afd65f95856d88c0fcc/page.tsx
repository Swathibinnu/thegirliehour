import type { Metadata } from "next";
import QRCode from "qrcode";
import { PgWorkshopRegistrationForm } from "@/components/pg-workshop-registration-form";

export const metadata: Metadata = {
  title: "Trinket Tray Workshop Registration | The Girlie Hour",
  description: "Private registration for The Girlie Hour's PG trinket tray workshop.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

const UPI_ID = "swathivanneladas-1@okhdfcbank";
const WORKSHOP_PRICE = 399;
const UPI_LINK = `upi://pay?${new URLSearchParams({
  pa: UPI_ID,
  pn: "The Girlie Hour",
  am: String(WORKSHOP_PRICE),
  cu: "INR",
  tn: "PG Trinket Tray Workshop",
})}`;

const workshopDates = [
  { value: "2026-12-06", label: "Sunday, 6 December" },
];

export default async function PgWorkshopRegistrationPage() {
  const paymentQr = await QRCode.toDataURL(UPI_LINK, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 240,
    color: {
      dark: "#3d2930",
      light: "#ffffff",
    },
  });
  const whatsappNumber = (process.env.NEXT_PUBLIC_PG_WORKSHOP_WHATSAPP ?? "").replace(/\D/g, "");

  return (
    <main className="container py-12 md:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="section-kicker">A little creative afternoon · Hyderabad</p>
        <h1 className="mt-3 text-4xl font-medium tracking-[-.06em] text-[#754b56] md:text-5xl">
          Trinket tray workshop
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#806b70]">
          Join me for my first little workshop at my PG. Pick the day that works for you, pay using the UPI QR, then share your details and payment screenshot so I can confirm your spot.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-[1fr_280px]">
          <section className="rounded-[24px] border border-[#efdfdf] bg-white/80 p-6 md:p-8">
            <p className="section-kicker">Choose a day</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {workshopDates.map((date) => (
                <span key={date.value} className="rounded-full border border-[#eadbd7] bg-[#fffdf9] px-4 py-2 text-sm text-[#754b56]">
                  {date.label}
                </span>
              ))}
            </div>
            <p className="mt-6 text-2xl font-medium text-[#754b56]">₹399 <span className="text-sm font-normal text-[#806b70]">per person</span></p>
            <ol className="mt-5 space-y-3 text-sm leading-6 text-[#806b70]">
              <li><span className="font-semibold text-[#754b56]">1.</span> Pay ₹399 to the UPI ID shown, or scan the QR with your UPI app.</li>
              <li><span className="font-semibold text-[#754b56]">2.</span> Choose your day and submit your name, WhatsApp number and payment screenshot.</li>
              <li><span className="font-semibold text-[#754b56]">3.</span> I’ll check the payment and message you to confirm your spot.</li>
            </ol>
            <p className="mt-5 rounded-xl bg-[#fff5dc] p-4 text-xs leading-5 text-[#754b56]">
              Your registration is saved as pending until I verify the payment. Please don’t upload a screenshot that shows unrelated account details.
            </p>
            {whatsappNumber && (
              <a
                className="button-secondary mt-5 inline-flex"
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hi! I have a question about the trinket tray workshop.")}`}
                target="_blank"
                rel="noreferrer"
              >
                Questions? Message me on WhatsApp
              </a>
            )}
          </section>

          <aside className="flex flex-col items-center rounded-[24px] border border-[#efdfdf] bg-white p-6 text-center">
            <p className="section-kicker">UPI payment</p>
            {/* The QR is generated from the organizer's supplied UPI ID and workshop amount. */}
            <img src={paymentQr} alt="UPI payment QR for ₹399 to The Girlie Hour" width={240} height={240} className="mt-4 rounded-xl" />
            <p className="mt-3 text-xs text-[#806b70]">Scan to pay ₹399</p>
            <p className="mt-2 break-all text-sm font-semibold text-[#754b56]">{UPI_ID}</p>
            <a href={UPI_LINK} className="button-primary mt-5 w-full text-center">
              Open UPI app
            </a>
          </aside>
        </div>

        <PgWorkshopRegistrationForm />
      </div>
    </main>
  );
}
