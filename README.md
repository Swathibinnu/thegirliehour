# The Girlie Hour — starter implementation

A Next.js App Router + TypeScript + Tailwind + Supabase starter for a women's lifestyle and wellness community.

## Decisions implemented
- Membership: free
- Events: free RSVP and paid booking flows
- Payment provider: Razorpay Checkout with server-side order creation, signature/payment verification and captured-payment webhook

## Stack
- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth + PostgreSQL
- Razorpay Checkout (credentials configured through server-only environment variables)

## Setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Create a Supabase project.
4. Copy `.env.example` to `.env.local`:
   ```sh
   cp .env.example .env.local
   ```
5. In your Supabase project's **Settings → API**, copy the project URL and publishable key into `.env.local`. Add the service-role/secret key as `SUPABASE_SERVICE_ROLE_KEY` for server-only registration storage:
   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SERVICE_ROLE_KEY
   ```
   Replace the example values with your project's actual values. A legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` also works. Never expose the service-role/secret key in a `NEXT_PUBLIC_` variable or share it publicly.
6. Run `supabase/migrations/0001_initial_schema.sql`, `supabase/migrations/0002_event_registrations.sql`, `supabase/migrations/0003_private_wellness_trackers.sql`, and `supabase/migrations/0004_member_feed.sql` in the Supabase SQL editor or with Supabase CLI.
7. Add the Razorpay **Test Mode** key ID and key secret from the Razorpay dashboard to `.env.local` as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. Keep the secret server-only; never use a `NEXT_PUBLIC_` prefix.
8. Leave `TRAY_PAINTING_EVENT_DATE` blank while the workshop is not ready to be announced. Its public event card and detail page stay hidden until this is set to the confirmed `YYYY-MM-DD` (for example `2026-12-20`). Restart the dev server after changing environment variables; redeploy after changing it in production.
9. In Razorpay, configure a webhook pointing to `https://<your-domain>/api/payments/razorpay/webhook`, subscribe to `payment.captured`, and put its webhook secret in `RAZORPAY_WEBHOOK_SECRET`.
10. Start the app with `npm run dev`. Test checkout using Razorpay test credentials before switching to live keys.

### Enquiry email alerts

The Help assistant saves enquiries to `public.contact_messages` and sends an owner notification through Resend when configured. Create a Resend API key, verify a sending domain, then set `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (for example `The Girlie Hour <help@your-verified-domain>`), and `ENQUIRY_NOTIFICATION_EMAIL` (the owner inbox) in `.env.local` and Vercel. Keep the API key server-only. Add the values in Vercel's Production environment and redeploy; restart the dev server after local changes. If email delivery is unavailable, the enquiry remains saved and the submitter is told to check the database record.

The Supabase URL and publishable key are required by the app's middleware on every request. If you see “Your project's URL and Key are required to create a Supabase client,” check that `.env.local` exists in the project root, both values are filled in correctly, and the dev server has been restarted.

Members can create an account or sign in from **Join the community**. Their optional period and daily food logs are stored in tables protected by row-level security so accounts cannot access one another's records. Supabase project owners with direct database access can still access stored records; do not log information you are uncomfortable storing.

## Supabase
The migration creates profiles, events, bookings, payments, experts, wellness sessions, articles, stories, newsletter subscribers and contact messages. RLS is enabled. Public users can read published content; authenticated users can manage their own profile and bookings; admin-only operations use the `profiles.role` value checked in SQL policies.

For production, create the first admin role using a trusted SQL editor / server-side administrative process. Never let users set their own role. The signup trigger always creates a `member` profile.

## Booking/payment notes
- Tray Painting is hidden from the public events listing and its detail page returns not found until `TRAY_PAINTING_EVENT_DATE` is set. Once announced, the registration form creates a Razorpay order for ₹399 on the server and opens Razorpay Checkout.
- Payment amount is fixed and validated server-side; the server verifies the Razorpay signature and confirms the captured payment with Razorpay before marking a guest registration as paid.
- Guest registration records are private to server-side service-role access. Keep `SUPABASE_SERVICE_ROLE_KEY` and `RAZORPAY_KEY_SECRET` secret.
- Configure and verify Razorpay test credentials first. Before public launch, add rate limiting, capacity controls, and an event cancellation/refund process.
- The confirmation screen is not a substitute for reconciling payment records with Razorpay. Do not treat client-side callbacks as proof of payment.

## Privacy and compliance
- This starter does not collect diagnosis, cycle, or other sensitive health information.
- Stories are private in the base table; public stories are exposed through `published_stories`, a view that omits the author ID.
- Obtain separate consent for photography, testimonials and public stories.
- Have a qualified professional review medical content. The platform is educational, not a diagnosis or treatment service.

## Brand
Blush `#F7DCE5`, cream `#FFF8EB`, butter yellow `#F8E7A5`, rose `#D9A4B2`, plum `#754B56`.
