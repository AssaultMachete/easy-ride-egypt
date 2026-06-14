import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export interface DriverProfile {
  id: string;
  full_name: string;
  phone: string;
  bus_number: string | null;
  line_governorate: string | null;
  line_from: string | null;
  line_to: string | null;
  status: string;
  photo_url: string | null;
}

// Public-safe driver profile any passenger can view (excludes license number)
export const getDriverProfile = createServerFn({ method: "GET" })
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const { data: row, error } = await supabaseAdmin
      .from("drivers")
      .select("id, full_name, phone, bus_number, line_governorate, line_from, line_to, status, photo_url")
      .eq("id", data.id)
      .maybeSingle();
    if (error) {
      console.error("getDriverProfile", error);
      return { driver: null as DriverProfile | null, error: error.message };
    }
    return { driver: (row as DriverProfile | null), error: null };
  });

export interface DriverRow {
  id: string;
  full_name: string;
  phone: string;
  license_number: string | null;
  bus_number: string | null;
  line_governorate: string | null;
  line_from: string | null;
  line_to: string | null;
  status: string;
}

async function getDriverForUser(supabase: any, userId: string): Promise<DriverRow | null> {
  const { data, error } = await supabase
    .from("drivers")
    .select("id, full_name, phone, license_number, bus_number, line_governorate, line_from, line_to, status")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as DriverRow) ?? null;
}

export const getMyDriver = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const driver = await getDriverForUser(context.supabase, context.userId);
    return { driver };
  });

const LineSchema = z.object({
  line_governorate: z.string().trim().min(2).max(50),
  line_from: z.string().trim().min(2).max(80),
  line_to: z.string().trim().min(2).max(80),
});

export const driverUpdateLine = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => LineSchema.parse(d))
  .handler(async ({ data, context }) => {
    const driver = await getDriverForUser(context.supabase, context.userId);
    if (!driver) throw new Error("لا يوجد حساب سائق مرتبط بك");
    if (data.line_from === data.line_to) throw new Error("نقطة البداية والنهاية لازم يكونوا مختلفين");
    const { error } = await context.supabase
      .from("drivers")
      .update({
        line_governorate: data.line_governorate,
        line_from: data.line_from,
        line_to: data.line_to,
      })
      .eq("id", driver.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const driverListRides = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const driver = await getDriverForUser(context.supabase, context.userId);
    if (!driver) return { rides: [], driver: null };
    const { data, error } = await context.supabase
      .from("rides")
      .select("id, from_location, to_location, departure_time, arrival_time, duration_min, price, total_seats, active")
      .eq("driver_id", driver.id)
      .order("departure_time");
    if (error) throw new Error(error.message);
    return { rides: data ?? [], driver };
  });

const RideSchema = z.object({
  from_location: z.string().trim().min(2).max(80),
  to_location: z.string().trim().min(2).max(80),
  departure_time: z.string().trim().regex(/^\d{2}:\d{2}$/, "وقت غير صحيح"),
  arrival_time: z.string().trim().regex(/^\d{2}:\d{2}$/, "وقت غير صحيح"),
  duration_min: z.number().int().min(5).max(1440),
  price: z.number().min(1).max(2000),
  total_seats: z.number().int().min(1).max(14),
});

export const driverCreateRide = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => RideSchema.parse(d))
  .handler(async ({ data, context }) => {
    const driver = await getDriverForUser(context.supabase, context.userId);
    if (!driver) throw new Error("لا يوجد حساب سائق مرتبط بك");
    if (!driver.line_from || !driver.line_to) throw new Error("لازم تحدد خطك الأول قبل إضافة رحلات");

    const onLine =
      (data.from_location === driver.line_from && data.to_location === driver.line_to) ||
      (data.from_location === driver.line_to && data.to_location === driver.line_from);
    if (!onLine) throw new Error(`الرحلة لازم تكون على خطك المحدد فقط (${driver.line_from} ↔ ${driver.line_to})`);

    const { data: row, error } = await context.supabase
      .from("rides")
      .insert({
        driver_id: driver.id,
        from_location: data.from_location,
        to_location: data.to_location,
        departure_time: data.departure_time,
        arrival_time: data.arrival_time,
        duration_min: data.duration_min,
        price: data.price,
        total_seats: data.total_seats,
        active: true,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { ride: row };
  });

export const driverStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // إلغاء الحجوزات الأونلاين غير المدفوعة بعد انتهاء المهلة (15 دقيقة)
    const cutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    await supabaseAdmin
      .from("bookings")
      .update({ status: "cancelled", payment_status: "cancelled" })
      .eq("payment_method", "online")
      .eq("payment_status", "awaiting_payment")
      .lt("created_at", cutoff);

    const driver = await getDriverForUser(context.supabase, context.userId);
    if (!driver) return { driver: null, bookings: [], revenue: 0, passengers: 0, ridesCount: 0 };

    const { data: rides, error: ridesErr } = await context.supabase
      .from("rides")
      .select("id")
      .eq("driver_id", driver.id);
    if (ridesErr) throw new Error(ridesErr.message);

    const rideIds = (rides ?? []).map((r: { id: string }) => r.id);
    if (rideIds.length === 0) {
      return { driver, bookings: [], revenue: 0, passengers: 0, ridesCount: 0 };
    }

    const { data: bookings, error: bErr } = await context.supabase
      .from("bookings")
      .select("id, passenger_name, passenger_phone, ride_date, seats, seats_count, total, status, payment_method, payment_status, created_at, rides(from_location, to_location, departure_time, price)")
      .in("ride_id", rideIds)
      .not("status", "in", "(pending_payment,cancelled)")
      .order("created_at", { ascending: false });
    if (bErr) throw new Error(bErr.message);

    const list = bookings ?? [];
    const revenue = list.reduce((a: number, b: { total: number }) => a + Number(b.total), 0);
    const passengers = list.reduce((a: number, b: { seats_count: number }) => a + (b.seats_count ?? 0), 0);
    return { driver, bookings: list, revenue, passengers, ridesCount: rideIds.length };
  });

export const driverDeleteRide = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const driver = await getDriverForUser(context.supabase, context.userId);
    if (!driver) throw new Error("لا يوجد حساب سائق مرتبط بك");
    const { error } = await context.supabase
      .from("rides")
      .delete()
      .eq("id", data.id)
      .eq("driver_id", driver.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
