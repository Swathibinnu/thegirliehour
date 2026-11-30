import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const MAX_MESSAGE_LENGTH = 2100;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS_PER_WINDOW = 5;
const submissionsByIp = new Map<string, number[]>();

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isAllowedOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

function isRateLimited(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip =
    request.headers.get("x-real-ip") ??
    forwardedFor?.split(",")[0]?.trim() ??
    "unknown";
  const now = Date.now();
  const recent = (submissionsByIp.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
  );
  if (recent.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    submissionsByIp.set(ip, recent);
    return true;
  }
  recent.push(now);
  if (submissionsByIp.size >= 1000 && !submissionsByIp.has(ip)) {
    const oldestIp = submissionsByIp.keys().next().value;
    if (oldestIp) submissionsByIp.delete(oldestIp);
  }
  submissionsByIp.set(ip, recent);
  return false;
}

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 10_000) {
    return NextResponse.json({ error: "Enquiry is too large." }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit a valid enquiry." }, { status: 400 });
  }

  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ error: "Please submit a valid enquiry." }, { status: 400 });
  }

  const body = payload as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (
    name.length < 1 ||
    name.length > MAX_NAME_LENGTH ||
    email.length > MAX_EMAIL_LENGTH ||
    !isValidEmail(email) ||
    message.length < 5 ||
    message.length > MAX_MESSAGE_LENGTH
  ) {
    return NextResponse.json({ error: "Please enter a valid name, email, and message." }, { status: 400 });
  }

  if (isRateLimited(request)) {
    return NextResponse.json(
      { error: "Too many enquiries. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  const supabase = await createClient();
  const { error: insertError } = await supabase.from("contact_messages").insert({
    name,
    email,
    message,
    status: "new",
  });
  if (insertError) {
    console.error("Could not save an enquiry:", insertError.message);
    return NextResponse.json({ error: "We couldn't record your enquiry. Please try again." }, { status: 500 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const to = process.env.ENQUIRY_NOTIFICATION_EMAIL;
  if (!apiKey || !from || !to) {
    console.error("Enquiry notification is not configured; enquiry was saved.");
    return NextResponse.json({ saved: true, notificationSent: false }, { status: 202 });
  }

  let mailResponse: Response;
  try {
    mailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: "New enquiry — The Girlie Hour",
        text: [
          "A new enquiry was submitted on The Girlie Hour.",
          "",
          `Name: ${name}`,
          `Email: ${email}`,
          "",
          "Message:",
          message,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error("Could not send enquiry notification:", error);
    return NextResponse.json({ saved: true, notificationSent: false }, { status: 202 });
  }

  if (!mailResponse.ok) {
    console.error("Email provider rejected enquiry notification:", mailResponse.status);
    return NextResponse.json({ saved: true, notificationSent: false }, { status: 202 });
  }

  return NextResponse.json({ saved: true, notificationSent: true }, { status: 201 });
}
