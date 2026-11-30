import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  formatEventDate,
  getTrayPaintingEventDate,
} from "@/lib/events/tray-painting";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const eventDate = getTrayPaintingEventDate();
  const supabase = await createClient();
  const { data: publishedEvents } = await supabase
    .from("events")
    .select("id, title, description, category, venue, event_date, price, currency")
    .eq("status", "published")
    .gte("event_date", new Date().toISOString())
    .order("event_date", { ascending: true })
    .limit(12);

  return (
    <main className="container py-16">
      <p className="section-kicker">Make a little plan</p>
      <h1 className="mt-3 text-5xl font-medium tracking-[-.06em] text-[#754b56]">Events & workshops</h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-[#806b70]">Creative afternoons, coffee meetups and experiences that make it easier to meet your people.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {(publishedEvents ?? []).map((event) => (
          <article key={event.id} className="card overflow-hidden">
            <div className="bg-[#f7dce5] p-8">
              <p className="section-kicker">{event.category}{event.venue ? ` · ${event.venue}` : ""}</p>
              <h2 className="mt-4 text-3xl font-medium text-[#754b56]">{event.title}</h2>
              {event.description && <p className="mt-2 text-sm text-[#765e65]">{event.description}</p>}
              <p className="mt-6 text-sm font-semibold text-[#754b56]">
                {new Intl.DateTimeFormat("en", { dateStyle: "long", timeStyle: "short" }).format(new Date(event.event_date))}
              </p>
            </div>
            <div className="p-6">
              <p className="text-sm">{Number(event.price) === 0 ? "Free" : `${event.currency} ${event.price}`}</p>
              <Link href="/join" className="button-primary mt-5">Join to RSVP</Link>
            </div>
          </article>
        ))}
        {eventDate ? (
          <article className="card overflow-hidden">
            <div className="bg-[#f7dce5] p-8">
              <p className="section-kicker">Creative workshop · Hyderabad</p>
              <h2 className="mt-4 text-3xl font-medium text-[#754b56]">Create & Unwind</h2>
              <p className="mt-2 text-sm text-[#765e65]">POP tray painting workshop</p>
              <p className="mt-6 text-sm font-semibold text-[#754b56]">{formatEventDate(eventDate)}</p>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between text-sm"><span>₹399 per person</span><span className="pill">Limited seats</span></div>
              <p className="mt-3 text-xs leading-6 text-[#806b70]">Venue details shared after registration confirmation. Check the event organiser's current availability before promoting this event.</p>
              <Link href="/events/tray-painting" className="button-primary mt-5">Register &amp; pay</Link>
            </div>
          </article>
        ) : (
          <article className="flex min-h-[300px] flex-col justify-center rounded-[22px] border border-dashed border-[#d9a4b2] bg-[#fffdf7] p-8">
            <p className="section-kicker">Upcoming workshops</p>
            <h2 className="mt-4 text-3xl font-medium text-[#754b56]">A new creative get-together is in the works.</h2>
            <p className="mt-3 text-sm leading-7 text-[#806b70]">Event details and registration will appear here when they are ready to be announced.</p>
          </article>
        )}
        <article className="flex min-h-[300px] flex-col justify-center rounded-[22px] border border-dashed border-[#d9a4b2] bg-[#fffdf7] p-8">
          <p className="section-kicker">More little moments coming</p>
          <h2 className="mt-4 text-3xl font-medium text-[#754b56]">Coffee dates, craft tables & more.</h2>
          <p className="mt-3 text-sm leading-7 text-[#806b70]">New meetups and workshops will be added here. Join the community to hear when registrations open.</p>
          <Link href="/join" className="button-secondary mt-6 w-fit">Get updates</Link>
        </article>
      </div>
    </main>
  );
}
