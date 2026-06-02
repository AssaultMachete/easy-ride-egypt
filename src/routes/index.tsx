import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { CalendarIcon, MapPin, Search, Clock, Users, Bus as BusIcon, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { LOCATIONS, GOVERNORATES, findLocation } from "@/data/ismailia";

const govOf = (city: string) => LOCATIONS.find((l) => l.name === city)?.governorate;
import { listRides, type RideRow } from "@/lib/rides.functions";
import { EgyptMap } from "@/components/EgyptMap";
import { formatEGP, formatDuration, formatDateShort } from "@/lib/format";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) navigate({ to: "/welcome", replace: true });
    });
  }, [navigate]);

  const list = useServerFn(listRides);
  const { data } = useQuery({ queryKey: ["rides"], queryFn: () => list() });
  const allRides = data?.rides ?? [];

  const [governorate, setGovernorate] = useState<string>("");
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [passengers, setPassengers] = useState<string>("1");
  const [searched, setSearched] = useState(false);
  const [hovered, setHovered] = useState<RideRow | null>(null);

  // قائمة المدن المتاحة: داخل المحافظة المختارة، أو كل المحافظات
  const cityOptions = useMemo(
    () => (governorate ? LOCATIONS.filter((l) => l.governorate === governorate) : LOCATIONS),
    [governorate],
  );

  const results = useMemo(() => {
    if (!searched) return [];
    return allRides.filter(
      (r) =>
        (!governorate ||
          govOf(r.from_location) === governorate ||
          govOf(r.to_location) === governorate) &&
        (!from || r.from_location === from) &&
        (!to || r.to_location === to),
    );
  }, [allRides, governorate, from, to, searched]);


  const mapFrom = hovered ? findLocation(hovered.from_location) : findLocation(from);
  const mapTo = hovered ? findLocation(hovered.to_location) : findLocation(to);

  return (
    <div>
      <section className="bg-gradient-to-bl from-primary via-primary to-primary/80 text-primary-foreground">
        <div className="container mx-auto px-4 py-16 md:py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4">احجز رحلتك في كل محافظات مصر</h1>
          <p className="text-lg md:text-xl text-primary-foreground/90 max-w-2xl mx-auto">
            رحلات ميكروباص في كل محافظات مصر وضواحيها — اختر محافظتك ومقعدك واتتبع رحلتك لحظة بلحظة.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 -mt-10 md:-mt-12 relative z-10">
        <Card className="p-4 md:p-6 shadow-xl border-2">
          <form
            className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 items-end"
            onSubmit={(e) => {
              e.preventDefault();
              setSearched(true);
              setTimeout(
                () => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }),
                50,
              );
            }}
          >
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">المحافظة</Label>
              <Select
                value={governorate}
                onValueChange={(v) => { setGovernorate(v === "__all" ? "" : v); setFrom(""); setTo(""); }}
              >
                <SelectTrigger><SelectValue placeholder="كل المحافظات" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all">كل المحافظات</SelectItem>
                  {GOVERNORATES.map((g) => (<SelectItem key={g.name} value={g.name}>{g.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">من</Label>
              <Select value={from} onValueChange={setFrom}>
                <SelectTrigger><SelectValue placeholder="اختر المدينة" /></SelectTrigger>
                <SelectContent>
                  {cityOptions.map((g) => (<SelectItem key={g.name} value={g.name}>{g.name}{governorate ? "" : ` — ${g.governorate}`}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">إلى</Label>
              <Select value={to} onValueChange={setTo}>
                <SelectTrigger><SelectValue placeholder="اختر المدينة" /></SelectTrigger>
                <SelectContent>
                  {cityOptions.map((g) => (<SelectItem key={g.name} value={g.name}>{g.name}{governorate ? "" : ` — ${g.governorate}`}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>


            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">التاريخ</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start font-normal", !date && "text-muted-foreground")}>
                    <CalendarIcon className="ms-2 h-4 w-4" />
                    {date ? format(date, "PPP", { locale: ar }) : "اختر التاريخ"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={date} onSelect={setDate}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus className={cn("p-3 pointer-events-auto")} />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">عدد الركاب</Label>
              <Select value={passengers} onValueChange={setPassengers}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((n) => (<SelectItem key={n} value={String(n)}>{n}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" size="lg" className="h-10">
              <Search className="ms-2 h-4 w-4" />
              ابحث عن الرحلات
            </Button>
          </form>
        </Card>
      </section>

      <section id="results" className="container mx-auto px-4 py-10 md:py-14">
        {!searched ? (
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">خريطة الرحلات</h2>
            <p className="text-muted-foreground mb-6">اختر مدينتي المغادرة والوصول لتشوف الرحلات المتاحة.</p>
            <EgyptMap from={mapFrom} to={mapTo} height="450px" />
          </div>
        ) : (
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">
                  الرحلات المتاحة{" "}
                  <span className="text-muted-foreground text-sm font-normal">({results.length} رحلة)</span>
                </h2>
                {date && <span className="text-xs text-muted-foreground">{formatDateShort(date)}</span>}
              </div>
              {results.length === 0 ? (
                <Card className="p-8 text-center text-muted-foreground">
                  مفيش رحلات بالمعايير دي. جرّب تغيّر المدينة.
                </Card>
              ) : (
                results.map((r) => (
                  <RideCard
                    key={r.id}
                    ride={r}
                    onHover={setHovered}
                    onBook={() =>
                      navigate({
                        to: "/booking/$rideId",
                        params: { rideId: r.id },
                        search: { d: date ? date.toISOString().slice(0, 10) : "", p: Number(passengers) },
                      })
                    }
                  />
                ))
              )}
            </div>
            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-20">
                <h3 className="text-sm font-semibold mb-2 text-muted-foreground">مرر فوق رحلة لمعاينة المسار</h3>
                <EgyptMap from={mapFrom} to={mapTo} height="500px" />
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="container mx-auto px-4 pb-10 text-center text-sm">
        <Link to="/login" className="text-primary underline">لسه ما عندكش حساب؟ سجّل دلوقتي</Link>
      </section>
    </div>
  );
}

function RideCard({ ride, onHover, onBook }: { ride: RideRow; onHover: (r: RideRow | null) => void; onBook: () => void }) {
  return (
    <Card
      className="p-4 hover:shadow-md hover:border-primary/50 transition-all cursor-pointer"
      onMouseEnter={() => onHover(ride)}
      onMouseLeave={() => onHover(null)}
    >
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 text-sm text-primary font-semibold">
            <BusIcon className="h-4 w-4" /> رحلة داخلية
          </div>
          <div className="flex items-center gap-3 text-lg font-bold">
            <span>{ride.departure_time}</span>
            <ArrowLeft className="h-4 w-4 text-muted-foreground" />
            <span>{ride.arrival_time}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{ride.from_location} ← {ride.to_location}</span>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatDuration(ride.duration_min)}</span>
            <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{ride.total_seats} مقعد</span>
          </div>
        </div>
        <div className="flex items-center justify-between md:flex-col md:items-end gap-2 md:border-r md:pe-4">
          <div className="text-2xl font-extrabold text-primary">{formatEGP(Number(ride.price))}</div>
          <Button onClick={onBook} className="bg-accent hover:bg-accent/90 text-accent-foreground">احجز الآن</Button>
        </div>
      </div>
    </Card>
  );
}
