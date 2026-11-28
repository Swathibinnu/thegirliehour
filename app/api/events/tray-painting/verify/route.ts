import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  TRAY_PAINTING_CURRENCY,
  TRAY_PAINTING_PRICE_PAISE,
} from "@/lib/events/tray-painting";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

type PaymentData = {
  id?: string;
  order_id?: string;
  amount?: number;
  currency?: string;
  status?: string;
};

function isValidSignature(orderId: string, paymentId: string, signature: string, secret: string) {
  if (!/^[a-f\d]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
  const supplied = Buffer.from(signature, "hex");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payment verification request." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payment verification request." }, { status: 400 });
  }

  const { orderId, paymentId, signature } = body as Record<string, unknown>;
  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string" ||
    orderId.length > 64 ||
    paymentId.length > 64
  ) {
    return NextResponse.json({ error: "Invalid payment verification request." }, { status: 400 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
  }
  if (!isValidSignature(orderId, paymentId, signature, keySecret)) {
    return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (error) {
    console.error("Supabase event registration storage is not configured.", error);
    return NextResponse.json({ error: "Payment verification is temporarily unavailable." }, { status: 503 });
  }

  const { data: registration, error: lookupError } = await admin
    .from("event_registrations")
    .select("id, registration_status, razorpay_payment_id")
    .eq("razorpay_order_id", orderId)
    .maybeSingle();
  if (lookupError) {
    console.error("Could not find event registration for payment.", lookupError);
    return NextResponse.json({ error: "Payment verification is temporarily unavailable." }, { status: 500 });
  }
  if (!registration) {
    return NextResponse.json({ error: "No registration was found for this payment." }, { status: 404 });
  }
  if (registration.registration_status === "paid") {
    if (registration.razorpay_payment_id === paymentId) {
      return NextResponse.json({ status: "paid" });
    }
    return NextResponse.json({ error: "This registration has already been paid." }, { status: 409 });
  }

  let paymentResponse: Response;
  try {
    paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      },
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not reach Razorpay to verify the payment.", error);
    return NextResponse.json({ error: "Could not verify payment. Please contact the event organiser." }, { status: 502 });
  }

  if (!paymentResponse.ok) {
    console.error("Razorpay payment lookup failed with status", paymentResponse.status);
    return NextResponse.json({ error: "Could not verify payment. Please contact the event organiser." }, { status: 502 });
  }

  const payment = (await paymentResponse.json()) as PaymentData;
  if (
    payment.id !== paymentId ||
    payment.order_id !== orderId ||
    payment.amount !== TRAY_PAINTING_PRICE_PAISE ||
    payment.currency !== TRAY_PAINTING_CURRENCY ||
    payment.status !== "captured"
  ) {
    return NextResponse.json({ error: "Payment is not captured yet. Please contact the event organiser if you were charged." }, { status: 409 });
  }

  const { data: updated, error: updateError } = await admin
    .from("event_registrations")
    .update({
      registration_status: "paid",
      razorpay_payment_id: paymentId,
      paid_at: new Date().toISOString(),
    })
    .eq("id", registration.id)
    .eq("registration_status", "pending")
    .select("id")
    .maybeSingle();
  if (updateError) {
    console.error("Could not mark event registration as paid.", updateError);
    return NextResponse.json({ error: "Payment could not be recorded. Please contact the event organiser." }, { status: 500 });
  }

  if (!updated) {
    const { data: latest, error: latestError } = await admin
      .from("event_registrations")
      .select("registration_status, razorpay_payment_id")
      .eq("id", registration.id)
      .maybeSingle();
    if (latestError || latest?.registration_status !== "paid" || latest.razorpay_payment_id !== paymentId) {
      console.error("Event registration payment confirmation was not persisted.", latestError);
      return NextResponse.json({ error: "Payment could not be recorded. Please contact the event organiser." }, { status: 500 });
    }
  }

  return NextResponse.json({ status: "paid" });
}
