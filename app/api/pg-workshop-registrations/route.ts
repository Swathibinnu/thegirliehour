import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPgWorkshopPrice } from "@/lib/events/pg-workshop-pricing";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const PAYMENT_BUCKET = "pg-workshop-payment-proofs";
const WORKSHOP_DATES = new Set(["2026-12-06"]);
const submissionsByIp = new Map<string, number[]>();

function isAllowedOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

function isRateLimited(request: NextRequest) {
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const recent = (submissionsByIp.get(ip) ?? []).filter((timestamp) => now - timestamp < 60 * 60 * 1000);
  if (recent.length >= 5) {
    submissionsByIp.set(ip, recent);
    return true;
  }
  recent.push(now);
  submissionsByIp.set(ip, recent);
  return false;
}

async function getImageType(file: File): Promise<"image/jpeg" | "image/png" | "image/webp" | null> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return "image/webp";
  return null;
}

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_FILE_SIZE + 100_000) {
    return NextResponse.json({ error: "The image must be 5 MB or smaller." }, { status: 413 });
  }
  if (isRateLimited(request)) {
    return NextResponse.json({ error: "Too many registration attempts. Please try again later." }, { status: 429 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Please submit valid registration details." }, { status: 400 });
  }

  const fullName = formData.get("fullName");
  const whatsappNumber = formData.get("whatsappNumber");
  const workshopDate = formData.get("workshopDate");
  const screenshot = formData.get("paymentScreenshot");
  const normalizedPhone = typeof whatsappNumber === "string" ? whatsappNumber.trim() : "";
  const digitsOnlyPhone = normalizedPhone.replace(/\D/g, "");

  if (
    typeof fullName !== "string" ||
    fullName.trim().length < 2 ||
    fullName.trim().length > 120 ||
    typeof whatsappNumber !== "string" ||
    normalizedPhone.length < 10 ||
    normalizedPhone.length > 20 ||
    digitsOnlyPhone.length < 10 ||
    digitsOnlyPhone.length > 15 ||
    typeof workshopDate !== "string" ||
    !WORKSHOP_DATES.has(workshopDate) ||
    !(screenshot instanceof File) ||
    screenshot.size === 0 ||
    screenshot.size > MAX_FILE_SIZE
  ) {
    return NextResponse.json({ error: "Enter your name and WhatsApp number, choose a workshop day and attach a payment image up to 5 MB." }, { status: 400 });
  }

  const imageType = await getImageType(screenshot);
  if (!imageType) {
    return NextResponse.json({ error: "Upload a valid JPG, PNG or WebP payment screenshot." }, { status: 400 });
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (error) {
    console.error("PG workshop registration storage is not configured.", error);
    return NextResponse.json({ error: "Registration is temporarily unavailable. Please contact the organiser." }, { status: 503 });
  }

  const extension = imageType === "image/jpeg" ? "jpg" : imageType === "image/png" ? "png" : "webp";
  const screenshotPath = `${workshopDate}/${randomUUID()}.${extension}`;
  const { error: uploadError } = await admin.storage.from(PAYMENT_BUCKET).upload(screenshotPath, screenshot, {
    contentType: imageType,
    upsert: false,
  });
  if (uploadError) {
    console.error("Could not save PG workshop payment screenshot.", uploadError.message);
    return NextResponse.json({ error: "Could not save your payment screenshot. Please try again." }, { status: 500 });
  }

  const { error: insertError } = await admin.from("pg_workshop_registrations").insert({
    full_name: fullName.trim(),
    whatsapp_number: normalizedPhone,
    workshop_date: workshopDate,
    amount: getPgWorkshopPrice(),
    currency: "INR",
    payment_screenshot_path: screenshotPath,
    payment_status: "pending",
  });
  if (insertError) {
    const { error: cleanupError } = await admin.storage.from(PAYMENT_BUCKET).remove([screenshotPath]);
    if (cleanupError) {
      console.error("Could not clean up an orphaned PG workshop screenshot.", cleanupError.message);
    }
    console.error("Could not save PG workshop registration.", insertError.message);
    return NextResponse.json({ error: "Could not save your registration. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ saved: true }, { status: 201 });
}
