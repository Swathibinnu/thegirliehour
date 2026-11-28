import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

type CapturedPayment = {
  id?: string;
  order_id?: string;
  amount?: number;
  currency?: string;
  status?: string;
};

type RazorpayWebhook = {
  event?: string;
  payload?: {
    payment?: {
      entity?: CapturedPayment;
    };
  };
};

function isValidWebhookSignature(body: string, signature: string, secret: string) {
  if (!/^[a-f\d]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(body).digest();
  const supplied = Buffer.from(signature, "hex");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export async function POST(request: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error("Razorpay webhook secret is not configured.");
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  if (!signature || !isValidWebhookSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  let payload: RazorpayWebhook;
  try {
    payload = JSON.parse(rawBody) as RazorpayWebhook;
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }

  if (payload.event !== "payment.captured") {
    return NextResponse.json({ received: true });
  }

  const payment = payload.payload?.payment?.entity;
  if (
    !payment ||
    typeof payment.id !== "string" ||
    typeof payment.order_id !== "string" ||
    typeof payment.amount !== "number" ||
    typeof payment.currency !== "string" ||
    payment.status !== "captured"
  ) {
    return NextResponse.json({ error: "Invalid captured payment payload." }, { status: 400 });
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (error) {
    console.error("Supabase event registration storage is not configured.", error);
    return NextResponse.json({ error: "Webhook processing is temporarily unavailable." }, { status: 503 });
  }

  const { data: registration, error: lookupError } = await admin
    .from("event_registrations")
    .select("id, registration_status, razorpay_payment_id, amount, currency")
    .eq("razorpay_order_id", payment.order_id)
    .maybeSingle();
  if (lookupError) {
    console.error("Could not find registration for Razorpay webhook.", lookupError);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
  if (!registration) {
    return NextResponse.json({ error: "Registration not found." }, { status: 404 });
  }
  if (payment.amount !== registration.amount || payment.currency !== registration.currency) {
    console.error("Razorpay webhook amount does not match the stored registration.", payment.order_id);
    return NextResponse.json({ error: "Payment details do not match the registration." }, { status: 400 });
  }
  if (registration.registration_status === "paid") {
    return registration.razorpay_payment_id === payment.id
      ? NextResponse.json({ received: true })
      : NextResponse.json({ error: "Registration was paid with another payment." }, { status: 409 });
  }

  const { data: updated, error: updateError } = await admin
    .from("event_registrations")
    .update({
      registration_status: "paid",
      razorpay_payment_id: payment.id,
      paid_at: new Date().toISOString(),
    })
    .eq("id", registration.id)
    .eq("registration_status", "pending")
    .select("id")
    .maybeSingle();
  if (updateError) {
    console.error("Could not mark webhook registration as paid.", updateError);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
  if (!updated) {
    const { data: latest, error: latestError } = await admin
      .from("event_registrations")
      .select("registration_status, razorpay_payment_id")
      .eq("id", registration.id)
      .maybeSingle();
    if (latestError || latest?.registration_status !== "paid" || latest.razorpay_payment_id !== payment.id) {
      console.error("Razorpay webhook confirmation was not persisted.", latestError);
      return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
