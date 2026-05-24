import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Loader2, Ticket } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { getRideById } from "@/data/rides";
import { findGov } from "@/data/governorates";
import { SeatGrid } from "@/components/SeatGrid";
import { EgyptMap } from "@/components/EgyptMap";
import { formatEGP, formatDateShort, formatDuration } from "@/lib/format";
import { appendBooking } from "@/lib/bookings.functions";

interface SearchParams {
  d?: string;
  p?: number;
}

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
  email: z.string().email("بريد إلكتروني غير صحيح").max(255),
});

type FormValues = z.infer<typeof Schema>;

function BookingPage() {
  const { rideId } = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const ride = useMemo(() => getRideById(rideId), [rideId]);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const append = useServerFn(appendBooking);

  const form = useForm<FormValues>({
    resolver: zodResolver(Schema),
    defaultValues: { name: "", phone: "", email: "" },
  });

  if (!ride) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-lg text-muted-foreground">الرحلة غير موجودة.</p>
        <Link to="/" className="text-primary underline mt-4 inline-block">
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  const total = selectedSeats.length * ride.price;
  const passengersNeeded = search.p ?? 1;
  const dateStr = search.d || new Date().toISOString().slice(0, 10);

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
    if (selectedSeats.length === 0) {
      toast.error("اختر مقعد واحد على الأقل");
      return;
    }
    if (selectedSeats.length !== passengersNeeded) {
      toast.error(`لازم تختار ${passengersNeeded} مقعد`);
      return;
    }
    setSubmitting(true);
    const bookingId = "BK" + Date.now().toString().slice(-8) + Math.floor(Math.random() * 100);
    try {
      await append({
        data: {
          bookingId,
          name: values.name,
          phone: values.phone,
          email: values.email,
          from: ride.from,
          to: ride.to,
          date: dateStr,
          seats: selectedSeats.sort((a, b) => a - b).join(","),
          total,
          company: ride.company,
        },
      });
      // Store ticket data for the ticket page (sessionStorage)
      const ticket = {
        bookingId,
        ...values,
        from: ride.from,
        to: ride.to,
        date: dateStr,
        seats: selectedSeats.sort((a, b) => a - b),
        total,
        company: ride.company,
        departure: ride.departure,
        arrival: ride.arrival,
        durationMin: ride.durationMin,
      };
      sessionStorage.setItem(`ticket_${bookingId}`, JSON.stringify(ticket));
      toast.success("تم تأكيد الحجز بنجاح!");
      navigate({ to: "/ticket/$bookingId", params: { bookingId } });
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

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">اختار مقعدك</h2>
            <SeatGrid
              totalSeats={ride.totalSeats}
              reservedSeats={ride.reservedSeats}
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
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم بالكامل</FormLabel>
                      <FormControl>
                        <Input placeholder="مثلاً: محمد أحمد" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم الموبايل</FormLabel>
                      <FormControl>
                        <Input placeholder="01xxxxxxxxx" inputMode="numeric" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>البريد الإلكتروني</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="name@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin ms-2" />
                      جاري تأكيد الحجز...
                    </>
                  ) : (
                    <>
                      <Ticket className="h-4 w-4 ms-2" />
                      تأكيد الحجز
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </Card>
        </div>

        <aside className="lg:col-span-1">
          <Card className="p-6 sticky top-20 space-y-4">
            <h3 className="text-lg font-bold border-b pb-2">ملخص الحجز</h3>
            <Row label="شركة النقل" value={ride.company} />
            <Row label="المسار" value={`${ride.from} ← ${ride.to}`} />
            <Row label="التاريخ" value={formatDateShort(dateStr)} />
            <Row label="الموعد" value={`${ride.departure} → ${ride.arrival}`} />
            <Row label="المدة" value={formatDuration(ride.durationMin)} />
            <Row
              label="المقاعد"
              value={selectedSeats.length ? selectedSeats.sort((a, b) => a - b).join(", ") : "—"}
            />
            <div className="border-t pt-3 flex justify-between text-lg font-extrabold">
              <span>الإجمالي:</span>
              <span className="text-primary">{formatEGP(total)}</span>
            </div>
            <div className="pt-2">
              <EgyptMap from={findGov(ride.from)} to={findGov(ride.to)} height="200px" />
            </div>
          </Card>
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
