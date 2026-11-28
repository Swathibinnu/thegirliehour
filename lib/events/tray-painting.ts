export const TRAY_PAINTING_PRICE_PAISE = 39_900;
export const TRAY_PAINTING_CURRENCY = "INR";
export const TRAY_PAINTING_SLUG = "tray-painting";

export function getTrayPaintingEventDate(): string | null {
  const value = process.env.TRAY_PAINTING_EVENT_DATE?.trim();
  if (!value) return null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("TRAY_PAINTING_EVENT_DATE must use YYYY-MM-DD format.");
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error("TRAY_PAINTING_EVENT_DATE must be a valid calendar date.");
  }

  return value;
}

export function formatEventDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}
