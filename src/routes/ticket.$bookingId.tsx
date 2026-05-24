import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, MapPin, Clock, Ticket as TicketIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EgyptMap } from "@/components/EgyptMap";
import { findGov } from "@/data/governorates";
import { formatEGP, formatDateShort, formatDuration } from "@/lib/format";

interface TicketData {
  bookingId: string;
  name: string;
  phone: string;
  email: string;
  from: string;
  to: string;
  date: string;
  seats: number[];
  total: number;
  company: string;
  departure: string;
  arrival: string;
  durationMin: number;
}

export const Route = createFileRoute("/ticket/$bookingId")({
  component: TicketPage,
});

function TicketPage() {
  const { bookingId } = Route.useParams();
  const [ticket, setTicket] = useState<TicketData | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem(`ticket_${bookingId}`);
    if (raw) setTicket(JSON.parse(raw));
  }, [bookingId]);

  if (!ticket) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground">لم يتم العثور على بيانات التذكرة.</p>
        <Link to="/" className="text-primary underline mt-2 inline-block">
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full font-semibold">
          <CheckCircle2 className="h-5 w-5" />
          تم تأكيد الحجز بنجاح
        </div>
      </div>

      {/* Digital Ticket */}
      <Card className="overflow-hidden border-2 mb-6">
        <div className="bg-primary text-primary-foreground p-6 flex items-center justify-between">
          <div>
            <div className="text-sm opacity-80">شركة النقل</div>
            <div className="text-xl font-bold">{ticket.company}</div>
          </div>
          <TicketIcon className="h-10 w-10 opacity-80" />
        </div>

        <div className="p-6 grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div className="grid grid-cols-3 items-center text-center gap-2">
              <div>
                <div className="text-xs text-muted-foreground">المغادرة</div>
                <div className="text-2xl font-extrabold">{ticket.departure}</div>
                <div className="text-sm text-muted-foreground">{ticket.from}</div>
              </div>
              <div className="text-center">
                <div className="border-t-2 border-dashed border-muted-foreground/40 relative">
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
                    {formatDuration(ticket.durationMin)}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">الوصول</div>
                <div className="text-2xl font-extrabold">{ticket.arrival}</div>
                <div className="text-sm text-muted-foreground">{ticket.to}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t text-sm">
              <Field label="رقم الحجز" value={ticket.bookingId} />
              <Field label="التاريخ" value={formatDateShort(ticket.date)} />
              <Field label="الاسم" value={ticket.name} />
              <Field label="الموبايل" value={ticket.phone} />
              <Field label="المقاعد" value={ticket.seats.join(", ")} />
              <Field label="الإجمالي" value={formatEGP(ticket.total)} highlight />
            </div>
          </div>

          <div className="flex flex-col items-center justify-center border-r-2 border-dashed ps-6">
            <div className="bg-white p-3 rounded-lg border">
              <QRCodeSVG value={ticket.bookingId} size={140} />
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-mono">{ticket.bookingId}</p>
          </div>
        </div>
      </Card>

      {/* Live Tracking */}
      <LiveTracking ticket={ticket} />

      <div className="flex justify-center gap-3 mt-6">
        <Link to="/">
          <Button variant="outline">حجز رحلة جديدة</Button>
        </Link>
        <Button onClick={() => window.print()}>طباعة التذكرة</Button>
      </div>
    </div>
  );
}

function Field({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={highlight ? "text-primary font-extrabold text-base" : "font-semibold"}>
        {value}
      </div>
    </div>
  );
}

function LiveTracking({ ticket }: { ticket: TicketData }) {
  const from = useMemo(() => findGov(ticket.from), [ticket.from]);
  const to = useMemo(() => findGov(ticket.to), [ticket.to]);
  const [progress, setProgress] = useState(0.1);

  useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) => (p >= 0.95 ? 0.1 : p + 0.05));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  if (!from || !to) return null;

  const bus = {
    lat: from.lat + (to.lat - from.lat) * progress,
    lng: from.lng + (to.lng - from.lng) * progress,
  };
  const etaMin = Math.max(1, Math.round(ticket.durationMin * (1 - progress)));

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <MapPin className="h-5 w-5 text-accent" />
          التتبع المباشر
        </h3>
        <div className="text-sm text-muted-foreground flex items-center gap-1">
          <Clock className="h-4 w-4" />
          الوصول المتوقع خلال {etaMin} دقيقة
        </div>
      </div>
      <EgyptMap from={from} to={to} bus={bus} height="350px" />
    </Card>
  );
}
