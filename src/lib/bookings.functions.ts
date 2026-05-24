import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const GATEWAY = "https://connector-gateway.lovable.dev/google_sheets/v4";
const SHEET_TAB = "Bookings";
const RANGE = `${SHEET_TAB}!A:K`;

function getEnv() {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const sheetsKey = process.env.GOOGLE_SHEETS_API_KEY;
  const sheetId = process.env.BOOKINGS_SHEET_ID;
  if (!lovableKey) throw new Error("LOVABLE_API_KEY is not configured");
  if (!sheetsKey) throw new Error("GOOGLE_SHEETS_API_KEY is not configured");
  if (!sheetId) throw new Error("BOOKINGS_SHEET_ID is not configured");
  return { lovableKey, sheetsKey, sheetId };
}

const baseHeaders = (lovableKey: string, sheetsKey: string) => ({
  Authorization: `Bearer ${lovableKey}`,
  "X-Connection-Api-Key": sheetsKey,
  "Content-Type": "application/json",
});

const BookingSchema = z.object({
  bookingId: z.string().min(1).max(64),
  name: z.string().trim().min(2).max(100),
  phone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل غير صحيح"),
  email: z.string().email().max(255),
  from: z.string().min(1).max(50),
  to: z.string().min(1).max(50),
  date: z.string().min(1).max(50),
  seats: z.string().min(1).max(200),
  total: z.number().min(0).max(1000000),
  company: z.string().min(1).max(100),
});

export const appendBooking = createServerFn({ method: "POST" })
  .inputValidator((d) => BookingSchema.parse(d))
  .handler(async ({ data }) => {
    const { lovableKey, sheetsKey, sheetId } = getEnv();
    const bookedAt = new Date().toISOString();
    const row = [
      data.bookingId,
      data.name,
      data.phone,
      data.email,
      data.from,
      data.to,
      data.date,
      data.seats,
      data.total,
      data.company,
      bookedAt,
    ];

    const url = `${GATEWAY}/spreadsheets/${sheetId}/values/${SHEET_TAB}!A:K:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
    const res = await fetch(url, {
      method: "POST",
      headers: baseHeaders(lovableKey, sheetsKey),
      body: JSON.stringify({ values: [row] }),
    });
    const body = await res.text();
    if (!res.ok) {
      console.error("Sheets append failed", res.status, body);
      throw new Error(`فشل حفظ الحجز [${res.status}]: ${body}`);
    }
    return { ok: true, bookingId: data.bookingId, bookedAt };
  });

export interface BookingRow {
  bookingId: string;
  name: string;
  phone: string;
  email: string;
  from: string;
  to: string;
  date: string;
  seats: string;
  total: number;
  company: string;
  bookedAt: string;
}

export const listBookings = createServerFn({ method: "GET" }).handler(async () => {
  const { lovableKey, sheetsKey, sheetId } = getEnv();
  const url = `${GATEWAY}/spreadsheets/${sheetId}/values/${RANGE}`;
  const res = await fetch(url, {
    method: "GET",
    headers: baseHeaders(lovableKey, sheetsKey),
  });
  const body = await res.text();
  if (!res.ok) {
    console.error("Sheets read failed", res.status, body);
    return { rows: [] as BookingRow[], error: `فشل قراءة البيانات [${res.status}]` };
  }
  const parsed = JSON.parse(body) as { values?: string[][] };
  const values = parsed.values ?? [];
  // Skip header row if present (first column "Booking ID" or "bookingId")
  const dataRows = values.filter((r, i) => {
    if (i === 0) {
      const first = (r[0] || "").toLowerCase();
      if (first.includes("booking") || first.includes("id")) return false;
    }
    return r.length > 0;
  });
  const rows: BookingRow[] = dataRows.map((r) => ({
    bookingId: r[0] || "",
    name: r[1] || "",
    phone: r[2] || "",
    email: r[3] || "",
    from: r[4] || "",
    to: r[5] || "",
    date: r[6] || "",
    seats: r[7] || "",
    total: Number(r[8]) || 0,
    company: r[9] || "",
    bookedAt: r[10] || "",
  }));
  return { rows, error: null };
});
