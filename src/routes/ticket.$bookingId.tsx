import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, MapPin, Clock, Ticket as TicketIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EgyptMap } from "@/components/EgyptMap";
import { findLocation } from "@/data/ismailia";
import { formatEGP, formatDateShort, formatDuration } from "@/lib/format";
import { getMyBooking } from "@/lib/bookings.functions";
import { supabase } from "@/integrations/supabase/client";

interface BookingData {
  id: string;
  ride_date: string;
  passenger_name: string;
  passenger_phone: string;
  seats: string;
  total: number;
  rides: {
    from_location: string;
    to_location: string;
    departure_time: string;
    arrival_time: string;
    duration_min: number;
  } | null;
}

export const Route = createFileRoute("/ticket/$bookingId")({
  component: TicketPage,
});

function TicketPage() {
  const { bookingId } = Route.useParams();
  const navigate = useNavigate();
  const fetchBooking = useServerFn(getMyBooking);
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        navigate({ to: "/login", search: { redirect: `/ticket/${bookingId}` } });
        return;
      }
      fetchBooking({ data: { id: bookingId } }).then((res) => {
        if (!res.booking) setError("التذكرة غير موجودة");
        else setBooking(res.booking as BookingData);
      });
    });
  }, [bookingId, fetchBooking, navigate]);

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground">{error}</p>
        <Link to="/" className="text-primary underline mt-2 inline-block">العودة للرئيسية</Link>
      </div>
    );
  }
  if (!booking || !booking.rides) {
    return <div className="container mx-auto px-4 py-16 text-center text-muted-foreground">جاري تحميل التذكرة...</div>;
  }

  const seatsArr = booking.seats.split(",").map(Number);
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full font-semibold">
          <CheckCircle2 className="h-5 w-5" /> تم تأكيد الحجز بنجاح
        </div>
      </div>

      <Card className="overflow-hidden border-2 mb-6">
        <div className="bg-primary text-primary-foreground p-6 flex items-center justify-between">
          <div>
            <div className="text-sm opacity-80">رحلة</div>
            <div className="text-xl font-bold">{booking.rides.from_location} ← {booking.rides.to_location}</div>
          </div>
          <TicketIcon className="h-10 w-10 opacity-80" />
        </div>

        <div className="p-6 grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div className="grid grid-cols-3 items-center text-center gap-2">
              <div>
                <div className="text-xs text-muted-foreground">المغادرة</div>
                <div className="text-2xl font-extrabold">{booking.rides.departure_time}</div>
                <div className="text-sm text-muted-foreground">{booking.rides.from_location}</div>
              </div>
              <div className="text-center">
                <div className="border-t-2 border-dashed border-muted-foreground/40 relative">
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
                    {formatDuration(booking.rides.duration_min)}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">الوصول</div>
                <div className="text-2xl font-extrabold">{booking.rides.arrival_time}</div>
                <div className="text-sm text-muted-foreground">{booking.rides.to_location}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t text-sm">
              <Field label="رقم الحجز" value={booking.id.slice(0, 8)} />
              <Field label="التاريخ" value={formatDateShort(booking.ride_date)} />
              <Field label="الاسم" value={booking.passenger_name} />
              <Field label="الموبايل" value={booking.passenger_phone} />
              <Field label="المقاعد" value={booking.seats} />
              <Field label="الإجمالي" value={formatEGP(Number(booking.total))} highlight />
            </div>
          </div>

          <div className="flex flex-col items-center justify-center border-r-2 border-dashed ps-6">
            <div className="bg-white p-3 rounded-lg border">
              <QRCodeSVG value={booking.id} size={140} />
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-mono">{booking.id.slice(0, 8)}</p>
          </div>
        </div>
      </Card>

      <LiveTracking booking={booking} seatsCount={seatsArr.length} />

      <div className="flex justify-center gap-3 mt-6">
        <Link to="/"><Button variant="outline">حجز رحلة جديدة</Button></Link>
        <Button onClick={() => window.print()}>طباعة التذكرة</Button>
      </div>
    </div>
  );
}

function Field({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={highlight ? "text-primary font-extrabold text-base" : "font-semibold"}>{value}</div>
    </div>
  );
}

function LiveTracking({ booking, seatsCount }: { booking: BookingData; seatsCount: number }) {
  const from = findLocation(booking.rides!.from_location);
  const to = findLocation(booking.rides!.to_location);
  const [progress, setProgress] = useState(0.1);
  useEffect(() => {
    const id = setInterval(() => setProgress((p) => (p >= 0.95 ? 0.1 : p + 0.05)), 3000);
    return () => clearInterval(id);
  }, []);
  if (!from || !to) return null;
  const bus = { lat: from.lat + (to.lat - from.lat) * progress, lng: from.lng + (to.lng - from.lng) * progress };
  const etaMin = Math.max(1, Math.round(booking.rides!.duration_min * (1 - progress)));
  void seatsCount;
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold flex items-center gap-2"><MapPin className="h-5 w-5 text-accent" />التتبع المباشر</h3>
        <div className="text-sm text-muted-foreground flex items-center gap-1">
          <Clock className="h-4 w-4" /> الوصول المتوقع خلال {etaMin} دقيقة
        </div>
      </div>
      <EgyptMap from={from} to={to} bus={bus} height="350px" />
    </Card>
  );
}
