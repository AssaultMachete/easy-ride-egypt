import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BookingSchema = z.object({
  rideId: z.string().uuid(),
  date: z.string().min(8).max(20),
  passengerName: z.string().trim().min(2).max(100),
  passengerPhone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل غير صحيح"),
  seats: z.array(z.number().int().min(1).max(60)).min(1).max(10),
});

export const createBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => BookingSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: ride, error: rerr } = await supabaseAdmin
      .from("rides")
      .select("id, price, from_location, to_location, departure_time, arrival_time, duration_min")
      .eq("id", data.rideId)
      .maybeSingle();
    if (rerr || !ride) throw new Error("الرحلة غير موجودة");
    const total = Number(ride.price) * data.seats.length;
    const { data: booking, error } = await supabaseAdmin
      .from("bookings")
      .insert({
        user_id: userId,
        ride_id: data.rideId,
        ride_date: data.date,
        passenger_name: data.passengerName,
        passenger_phone: data.passengerPhone,
        seats: data.seats.sort((a, b) => a - b).join(","),
        seats_count: data.seats.length,
        total,
      })
      .select()
      .single();
    if (error) {
      console.error("createBooking", error);
      throw new Error(`فشل حفظ الحجز: ${error.message}`);
    }
    return { booking, ride };
  });

export const getMyBooking = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: booking, error } = await supabaseAdmin
      .from("bookings")
      .select("*, rides(from_location, to_location, departure_time, arrival_time, duration_min)")
      .eq("id", data.id)
      .eq("user_id", userId)
      .maybeSingle();
    if (error) {
      console.error("getMyBooking", error);
      return { booking: null, error: error.message };
    }
    return { booking, error: null };
  });

export const passengerStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const { data, error } = await supabaseAdmin
      .from("bookings")
      .select("id, passenger_name, passenger_phone, ride_date, seats, seats_count, total, status, created_at, rides(from_location, to_location, departure_time, price)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("passengerStats", error);
      throw new Error(error.message);
    }
    const list = data ?? [];
    const spent = list.reduce((a, b) => a + Number(b.total), 0);
    const seats = list.reduce((a, b) => a + (b.seats_count ?? 0), 0);
    return { bookings: list, spent, seats, count: list.length };
  });
