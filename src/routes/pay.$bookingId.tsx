import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Loader2, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatEGP, formatDateShort } from "@/lib/format";
import { getMyBooking, confirmOnlinePayment } from "@/lib/bookings.functions";
import { supabase } from "@/integrations/supabase/client";

const WALLET = "01092701564";

interface BookingData {
  id: string;
  ride_date: string;
  total: number;
  status: string;
  payment_method: string;
  payment_status: string;
  rides: { from_location: string; to_location: string } | null;
}

export const Route = createFileRoute("/pay/$bookingId")({
  component: PayPage,
});

function PayPage() {
  const { bookingId } = Route.useParams();
  const navigate = useNavigate();
  const fetchBooking = useServerFn(getMyBooking);
  const confirmPay = useServerFn(confirmOnlinePayment);

  const [booking, setBooking] = useState<BookingData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        navigate({ to: "/login", search: { redirect: `/pay/${bookingId}` } });
        return;
      }
      fetchBooking({ data: { id: bookingId } }).then((res) => {
        if (!res.booking) setError("الحجز غير موجود");
        else setBooking(res.booking as BookingData);
      });
    });
  }, [bookingId, fetchBooking, navigate]);

  const copyWallet = async () => {
    try { await navigator.clipboard.writeText(WALLET); toast.success("تم نسخ الرقم"); }
    catch { /* ignore */ }
  };

  const onConfirm = async () => {
    setSubmitting(true);
    try {
      await confirmPay({ data: { bookingId, reference: reference || undefined } });
      toast.success("تم تأكيد الدفع وتثبيت حجزك!");
      navigate({ to: "/ticket/$bookingId", params: { bookingId } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "فشل تأكيد الدفع");
    } finally {
      setSubmitting(false);
    }
  };

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground">{error}</p>
        <Link to="/" className="text-primary underline mt-2 inline-block">العودة للرئيسية</Link>
      </div>
    );
  }

  if (!booking) {
    return <div className="container mx-auto px-4 py-16 text-center text-muted-foreground">جاري التحميل...</div>;
  }

  const cancelled = booking.status === "cancelled" || booking.payment_status === "cancelled";
  const paid = booking.payment_status === "paid";

  return (
    <div className="container mx-auto px-4 py-8 max-w-lg">
      <Card className="p-6 space-y-5">
        <div className="text-center space-y-1">
          <Wallet className="h-10 w-10 mx-auto text-primary" />
          <h1 className="text-2xl font-extrabold">الدفع أونلاين</h1>
          <p className="text-sm text-muted-foreground">
            {booking.rides ? `${booking.rides.from_location} ← ${booking.rides.to_location}` : ""} • {formatDateShort(booking.ride_date)}
          </p>
        </div>

        {cancelled ? (
          <div className="rounded-lg bg-destructive/10 text-destructive p-4 text-center text-sm font-semibold">
            انتهت مهلة الدفع وتم إلغاء هذا الحجز. احجز من جديد لو لسه عايز تسافر.
          </div>
        ) : paid ? (
          <div className="rounded-lg bg-accent/10 p-4 text-center text-sm font-semibold">
            تم تأكيد الدفع بالفعل.
          </div>
        ) : (
          <>
            <div className="rounded-lg border p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">المبلغ المطلوب</span>
                <span className="text-xl font-extrabold text-primary">{formatEGP(Number(booking.total))}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">حوّل على محفظة</span>
                <button onClick={copyWallet} className="inline-flex items-center gap-1 font-bold text-foreground" dir="ltr">
                  {WALLET} <Copy className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                حوّل المبلغ على الرقم ده (فودافون كاش)، وبعدها اضغط «أكدت الدفع».
                لو معملتش كده خلال 15 دقيقة هيتلغي الحجز تلقائياً.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">رقم عملية التحويل (اختياري)</label>
              <Input
                placeholder="مثلاً: 7XXXXXXX"
                inputMode="numeric"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </div>

            <Button className="w-full" size="lg" onClick={onConfirm} disabled={submitting}>
              {submitting ? (<><Loader2 className="h-4 w-4 animate-spin ms-2" />جاري التأكيد...</>) :
                (<><ShieldCheck className="h-4 w-4 ms-2" />أكدت الدفع</>)}
            </Button>
          </>
        )}

        <Link to="/" className="block text-center text-sm text-muted-foreground hover:text-foreground">العودة للرئيسية</Link>
      </Card>
    </div>
  );
}
