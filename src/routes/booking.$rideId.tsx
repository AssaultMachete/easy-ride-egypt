import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Loader2, Ticket, Banknote, CreditCard } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

import { findLocation } from "@/data/ismailia";
import { SeatGrid } from "@/components/SeatGrid";
import { DriverProfileCard } from "@/components/DriverProfileCard";
import { EgyptMap } from "@/components/EgyptMap";
import { formatEGP, formatDateShort, formatDuration } from "@/lib/format";
import { getRide, type RideRow } from "@/lib/rides.functions";
import { createBooking } from "@/lib/bookings.functions";
import { supabase } from "@/integrations/supabase/client";

interface SearchParams { d?: string; p?: number }

export const Route = createFileRoute("/booking/$rideId")({
  validateSearch: (s: Record<string, unknown>): SearchParams => ({
    d: typeof s.d === "string" ? s.d : undefined,
    p: typeof s.p === "number" ? s.p : Number(s.p) || 1,
  }),
  component: BookingPage,
});

const Schema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(100),
  phone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل مصري غير صحيح"),
});
type FormValues = z.infer<typeof Schema>;

function BookingPage() {
  const { rideId } = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const fetchRide = useServerFn(getRide);
  const submitBooking = useServerFn(createBooking);

  const [ride, setRide] = useState<RideRow | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [authedUser, setAuthedUser] = useState<{ email: string } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"online" | "offline">("offline");

  useEffect(() => {
    fetchRide({ data: { id: rideId } }).then((r) => setRide(r.ride));
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (u) setAuthedUser({ email: u.email ?? "" });
    });
  }, [rideId, fetchRide]);

  const form = useForm<FormValues>({ resolver: zodResolver(Schema), defaultValues: { name: "", phone: "" } });

  const passengersNeeded = search.p ?? 1;
  const dateStr = search.d || new Date().toISOString().slice(0, 10);
  const total = useMemo(() => (ride ? selectedSeats.length * Number(ride.price) : 0), [ride, selectedSeats]);

  if (!ride) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-lg text-muted-foreground">جاري تحميل بيانات الرحلة...</p>
      </div>
    );
  }

  const toggleSeat = (n: number) => {
    setSelectedSeats((cur) => {
      if (cur.includes(n)) return cur.filter((x) => x !== n);
      if (cur.length >= passengersNeeded) {
        toast.warning(`تقدر تختار ${passengersNeeded} مقعد فقط`);
        return cur;
      }
      return [...cur, n];
    });
  };

  const onSubmit = async (values: FormValues) => {
    if (!authedUser) {
      toast.error("لازم تسجل دخول الأول");
      navigate({ to: "/login", search: { redirect: window.location.pathname + window.location.search } });
      return;
    }
    if (selectedSeats.length !== passengersNeeded) {
      toast.error(`لازم تختار ${passengersNeeded} مقعد`);
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitBooking({
        data: {
          rideId: ride.id,
          date: dateStr,
          passengerName: values.name,
          passengerPhone: values.phone,
          seats: selectedSeats,
          paymentMethod,
        },
      });
      if (res.requiresPayment) {
        toast.info("اتبع خطوات الدفع لتثبيت الحجز");
        navigate({ to: "/pay/$bookingId", params: { bookingId: res.booking.id } });
      } else {
        toast.success("تم تأكيد الحجز بنجاح!");
        navigate({ to: "/ticket/$bookingId", params: { bookingId: res.booking.id } });
      }
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "فشل حفظ الحجز");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-4">
        <ArrowRight className="h-4 w-4" /> العودة للبحث
      </Link>

      {!authedUser && (
        <Card className="p-4 mb-4 bg-accent/10 border-accent text-sm">
          محتاج تسجل دخول علشان تكمل الحجز.{" "}
          <Link to="/login" className="text-primary font-bold underline">سجل دخول</Link>{" أو "}
          <Link to="/signup" className="text-primary font-bold underline">أنشئ حساب</Link>
        </Card>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">اختار مقعدك</h2>
            <SeatGrid
              totalSeats={ride.total_seats}
              reservedSeats={[]}
              selectedSeats={selectedSeats}
              onToggle={toggleSeat}
            />
            <p className="text-center text-sm text-muted-foreground mt-4">
              مطلوب: <strong className="text-foreground">{passengersNeeded}</strong> مقعد —
              مختار: <strong className="text-foreground">{selectedSeats.length}</strong>
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">بيانات الراكب</h2>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>الاسم بالكامل</FormLabel>
                    <FormControl><Input placeholder="مثلاً: محمد أحمد" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>رقم الموبايل</FormLabel>
                    <FormControl><Input placeholder="01xxxxxxxxx" inputMode="numeric" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="space-y-2">
                  <p className="text-sm font-medium">طريقة الدفع</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("offline")}
                      className={`rounded-lg border p-3 text-center transition ${
                        paymentMethod === "offline"
                          ? "border-accent bg-accent/10 font-bold text-accent-foreground"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      <Banknote className="h-5 w-5 mx-auto mb-1" />
                      كاش عند الصعود
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("online")}
                      className={`rounded-lg border p-3 text-center transition ${
                        paymentMethod === "online"
                          ? "border-primary bg-primary/10 font-bold text-primary"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      <CreditCard className="h-5 w-5 mx-auto mb-1" />
                      دفع أونلاين
                    </button>
                  </div>
                  {paymentMethod === "online" && (
                    <p className="text-xs text-muted-foreground">
                      هتحوّل المبلغ على محفظة <strong dir="ltr">01092701564</strong> وتأكد الدفع خلال 15 دقيقة، وإلا هيتلغي الحجز تلقائياً.
                    </p>
                  )}
                </div>

                <Button type="submit" size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={submitting}>
                  {submitting ? (<><Loader2 className="h-4 w-4 animate-spin ms-2" />جاري التأكيد...</>) :
                    (<><Ticket className="h-4 w-4 ms-2" />{paymentMethod === "online" ? `ادفع واحجز ${formatEGP(total)}` : "تأكيد الحجز"}</>)}
                </Button>
              </form>
            </Form>
          </Card>
        </div>

        <aside className="lg:col-span-1 space-y-6">
          <Card className="p-6 sticky top-20 space-y-4">
            <h3 className="text-lg font-bold border-b pb-2">ملخص الحجز</h3>
            <Row label="المسار" value={`${ride.from_location} ← ${ride.to_location}`} />
            <Row label="التاريخ" value={formatDateShort(dateStr)} />
            <Row label="الموعد" value={`${ride.departure_time} → ${ride.arrival_time}`} />
            <Row label="المدة" value={formatDuration(ride.duration_min)} />
            <Row label="السعر للمقعد" value={formatEGP(Number(ride.price))} />
            <Row label="المقاعد" value={selectedSeats.length ? selectedSeats.sort((a,b)=>a-b).join(", ") : "—"} />
            <div className="border-t pt-3 flex justify-between text-lg font-extrabold">
              <span>الإجمالي:</span>
              <span className="text-primary">{formatEGP(total)}</span>
            </div>
            <div className="pt-2">
              <EgyptMap from={findLocation(ride.from_location)} to={findLocation(ride.to_location)} height="200px" />
            </div>
          </Card>
          <DriverProfileCard driverId={ride.driver_id} />
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
    </div>
  );
}
