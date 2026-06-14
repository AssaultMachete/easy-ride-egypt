import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

// رقم محفظة استلام الدفع أونلاين
export const PAYMENT_WALLET = "01092701564";
// مهلة الدفع أونلاين قبل الإلغاء التلقائي (بالدقائق)
const ONLINE_PAYMENT_DEADLINE_MIN = 15;

// يلغي تلقائياً الحجوزات الأونلاين غير المدفوعة بعد انتهاء المهلة
async function cancelStaleOnlineBookings() {
  const cutoff = new Date(Date.now() - ONLINE_PAYMENT_DEADLINE_MIN * 60 * 1000).toISOString();
  await supabaseAdmin
    .from("bookings")
    .update({ status: "cancelled", payment_status: "cancelled" })
    .eq("payment_method", "online")
    .eq("payment_status", "awaiting_payment")
    .lt("created_at", cutoff);
}

const BookingSchema = z.object({
  rideId: z.string().uuid(),
  date: z.string().min(8).max(20),
  passengerName: z.string().trim().min(2).max(100),
  passengerPhone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل غير صحيح"),
  seats: z.array(z.number().int().min(1).max(60)).min(1).max(10),
  paymentMethod: z.enum(["online", "offline"]).default("offline"),
});

export const createBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => BookingSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: ride, error: rerr } = await supabaseAdmin
      .from("rides")
      .select("id, price, from_location, to_location, departure_time, arrival_time, duration_min, driver_id")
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
        payment_method: data.paymentMethod,
        payment_status: data.paymentMethod === "online" ? "paid" : "pending",
      })
      .select()
      .single();
    if (error) {
      console.error("createBooking", error);
      throw new Error(`فشل حفظ الحجز: ${error.message}`);
    }

    // Notifications: one for the passenger, one for the driver
    const route = `${ride.from_location} ← ${ride.to_location}`;
    const seatsStr = data.seats.sort((a, b) => a - b).join(", ");
    const payLabel = data.paymentMethod === "online" ? "دفع أونلاين (مدفوع)" : "دفع كاش عند الصعود";
    const notifs: Array<{
      user_id: string;
      type: string;
      title: string;
      body: string;
      booking_id: string;
      ride_id: string;
    }> = [
      {
        user_id: userId,
        type: "booking_confirmed",
        title: "تم تأكيد حجزك",
        body: `حجزك على رحلة ${route} بتاريخ ${data.date} (مقاعد: ${seatsStr}) تم بنجاح. طريقة الدفع: ${payLabel}.`,
        booking_id: booking.id,
        ride_id: ride.id,
      },
    ];

    if (ride.driver_id) {
      const { data: driver } = await supabaseAdmin
        .from("drivers")
        .select("user_id")
        .eq("id", ride.driver_id)
        .maybeSingle();
      if (driver?.user_id) {
        notifs.push({
          user_id: driver.user_id,
          type: "new_booking",
          title: "حجز جديد على رحلتك",
          body: `${data.passengerName} (${data.passengerPhone}) حجز ${data.seats.length} مقعد على رحلة ${route} بتاريخ ${data.date}. طريقة الدفع: ${payLabel}.`,
          booking_id: booking.id,
          ride_id: ride.id,
        });
      }
    }

    const { error: nerr } = await supabaseAdmin.from("notifications").insert(notifs);
    if (nerr) console.error("createBooking notifications", nerr);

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
      .select("id, passenger_name, passenger_phone, ride_date, seats, seats_count, total, status, payment_method, payment_status, created_at, rides(from_location, to_location, departure_time, price)")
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
