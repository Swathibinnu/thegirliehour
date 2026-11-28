import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  getTrayPaintingEventDate,
  TRAY_PAINTING_CURRENCY,
  TRAY_PAINTING_PRICE_PAISE,
  TRAY_PAINTING_SLUG,
} from "@/lib/events/tray-painting";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

type RazorpayOrder = {
  id?: string;
  amount?: number;
  currency?: string;
};

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit valid registration details." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Please submit valid registration details." }, { status: 400 });
  }

  const { fullName, email } = body as Record<string, unknown>;
  if (
    typeof fullName !== "string" ||
    fullName.trim().length < 2 ||
    fullName.trim().length > 120 ||
    typeof email !== "string" ||
    email.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return NextResponse.json({ error: "Enter a valid name and email address." }, { status: 400 });
  }

  let eventDate: string | null;
  try {
    eventDate = getTrayPaintingEventDate();
  } catch (error) {
    console.error("Tray painting event date configuration is invalid.", error);
    return NextResponse.json({ error: "Event registration is temporarily unavailable." }, { status: 500 });
  }
  if (!eventDate) {
    return NextResponse.json({ error: "Registration will open once the event date is announced." }, { status: 409 });
  }
  if (eventDate < new Date().toISOString().slice(0, 10)) {
    return NextResponse.json({ error: "Registration for this event has closed." }, { status: 409 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return NextResponse.json({ error: "Online payment is not configured yet. Please try again later." }, { status: 503 });
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (error) {
    console.error("Supabase event registration storage is not configured.", error);
    return NextResponse.json({ error: "Event registration is temporarily unavailable." }, { status: 503 });
  }

  let orderResponse: Response;
  try {
    orderResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: TRAY_PAINTING_PRICE_PAISE,
        currency: TRAY_PAINTING_CURRENCY,
        receipt: randomUUID(),
        notes: {
          event_slug: TRAY_PAINTING_SLUG,
          event_date: eventDate,
        },
      }),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not reach Razorpay to create the event order.", error);
    return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 502 });
  }

  if (!orderResponse.ok) {
    console.error("Razorpay order creation failed with status", orderResponse.status);
    return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 502 });
  }

  const order = (await orderResponse.json()) as RazorpayOrder;
  if (
    typeof order.id !== "string" ||
    order.amount !== TRAY_PAINTING_PRICE_PAISE ||
    order.currency !== TRAY_PAINTING_CURRENCY
  ) {
    console.error("Razorpay returned an invalid order response.");
    return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 502 });
  }

  const { error: insertError } = await admin.from("event_registrations").insert({
    event_slug: TRAY_PAINTING_SLUG,
    event_date: eventDate,
    full_name: fullName.trim(),
    email: email.trim().toLowerCase(),
    amount: TRAY_PAINTING_PRICE_PAISE,
    currency: TRAY_PAINTING_CURRENCY,
    razorpay_order_id: order.id,
  });
  if (insertError) {
    console.error("Could not save pending event registration.", insertError);
    return NextResponse.json({ error: "Could not save your registration. Please try again." }, { status: 500 });
  }

  return NextResponse.json({
    keyId,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
  });
}
