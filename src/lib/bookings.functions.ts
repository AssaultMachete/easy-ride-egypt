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
    const isOnline = data.paymentMethod === "online";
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
        status: isOnline ? "pending_payment" : "confirmed",
        payment_status: isOnline ? "awaiting_payment" : "pending",
      })
      .select()
      .single();
    if (error) {
      console.error("createBooking", error);
      throw new Error(`فشل حفظ الحجز: ${error.message}`);
    }

    const route = `${ride.from_location} ← ${ride.to_location}`;
    const seatsStr = data.seats.sort((a, b) => a - b).join(", ");

    if (isOnline) {
      // لسه متدفعش — نبعت للراكب تعليمات الدفع فقط، والسواق هيتبلّغ بعد تأكيد الدفع
      await supabaseAdmin.from("notifications").insert([
        {
          user_id: userId,
          type: "payment_pending",
          title: "في انتظار الدفع",
          body: `حوّل ${total} ج على محفظة ${PAYMENT_WALLET} ثم أكّد الدفع خلال ${ONLINE_PAYMENT_DEADLINE_MIN} دقيقة لتثبيت حجزك على رحلة ${route} بتاريخ ${data.date} (مقاعد: ${seatsStr}). غير كده هيتلغي الحجز تلقائياً.`,
          booking_id: booking.id,
          ride_id: ride.id,
        },
      ]);
      return { booking, ride, wallet: PAYMENT_WALLET, requiresPayment: true };
    }

    // كاش عند الصعود — نأكد الحجز ونبلّغ السواق فوراً
    const payLabel = "دفع كاش عند الصعود";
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

    return { booking, ride, wallet: PAYMENT_WALLET, requiresPayment: false };
  });

// تأكيد الدفع أونلاين من الراكب — يثبّت الحجز ويبلّغ السواق ببيانات الراكب
export const confirmOnlinePayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      bookingId: z.string().uuid(),
      reference: z.string().trim().max(60).optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { userId } = context;
    await cancelStaleOnlineBookings();

    const { data: booking, error: berr } = await supabaseAdmin
      .from("bookings")
      .select("*, rides(from_location, to_location, driver_id)")
      .eq("id", data.bookingId)
      .eq("user_id", userId)
      .maybeSingle();
    if (berr || !booking) throw new Error("الحجز غير موجود");
    if (booking.payment_method !== "online") throw new Error("هذا الحجز ليس دفع أونلاين");
    if (booking.status === "cancelled" || booking.payment_status === "cancelled")
      throw new Error("انتهت مهلة الدفع وتم إلغاء الحجز");
    if (booking.payment_status === "paid") return { ok: true, already: true };

    const { error: uerr } = await supabaseAdmin
      .from("bookings")
      .update({ payment_status: "paid", status: "confirmed" })
      .eq("id", booking.id)
      .eq("user_id", userId);
    if (uerr) throw new Error(uerr.message);

    const ride = (booking as any).rides as { from_location: string; to_location: string; driver_id: string | null } | null;
    const route = ride ? `${ride.from_location} ← ${ride.to_location}` : "";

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
        title: "تم تأكيد الدفع",
        body: `تم استلام الدفع أونلاين وتثبيت حجزك على رحلة ${route} بتاريخ ${booking.ride_date}.`,
        booking_id: booking.id,
        ride_id: booking.ride_id,
      },
    ];

    if (ride?.driver_id) {
      const { data: driver } = await supabaseAdmin
        .from("drivers")
        .select("user_id")
        .eq("id", ride.driver_id)
        .maybeSingle();
      if (driver?.user_id) {
        notifs.push({
          user_id: driver.user_id,
          type: "new_booking",
          title: "حجز مدفوع أونلاين على رحلتك",
          body: `${booking.passenger_name} (${booking.passenger_phone}) دفع أونلاين وحجز ${booking.seats_count} مقعد على رحلة ${route} بتاريخ ${booking.ride_date}.`,
          booking_id: booking.id,
          ride_id: booking.ride_id,
        });
      }
    }
    await supabaseAdmin.from("notifications").insert(notifs);

    return { ok: true, already: false };
  });

export const getMyBooking = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const { userId } = context;
    await cancelStaleOnlineBookings();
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
    await cancelStaleOnlineBookings();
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
