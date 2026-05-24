import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { CalendarIcon, MapPin, Search, Clock, Users, Bus as BusIcon, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { GOVERNORATES, findGov } from "@/data/governorates";
import { getAllRides, type Ride } from "@/data/rides";
import { EgyptMap } from "@/components/EgyptMap";
import { formatEGP, formatDuration, formatDateShort } from "@/lib/format";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [passengers, setPassengers] = useState<string>("1");
  const [searched, setSearched] = useState(false);
  const [hovered, setHovered] = useState<Ride | null>(null);

  const allRides = useMemo(() => getAllRides(), []);

  const results = useMemo(() => {
    if (!searched) return [];
    return allRides.filter(
      (r) =>
        (!from || r.from === from) &&
        (!to || r.to === to) &&
        r.availableSeats >= Number(passengers),
    );
  }, [allRides, from, to, passengers, searched]);

  const mapFrom = hovered ? findGov(hovered.from) : findGov(from);
  const mapTo = hovered ? findGov(hovered.to) : findGov(to);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-bl from-primary via-primary to-primary/80 text-primary-foreground">
        <div className="container mx-auto px-4 py-16 md:py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4">
            احجز رحلتك بسهولة
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/90 max-w-2xl mx-auto">
            رحلات أتوبيس بين كل محافظات مصر — اختر مقعدك وادفع واتتبع رحلتك لحظة بلحظة.
          </p>
        </div>
      </section>

      {/* Search */}
      <section className="container mx-auto px-4 -mt-10 md:-mt-12 relative z-10">
        <Card className="p-4 md:p-6 shadow-xl border-2">
          <form
            className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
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
              <Label className="text-xs font-semibold">من</Label>
              <Select value={from} onValueChange={setFrom}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر المحافظة" />
                </SelectTrigger>
                <SelectContent>
                  {GOVERNORATES.map((g) => (
                    <SelectItem key={g.name} value={g.name}>
                      {g.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">إلى</Label>
              <Select value={to} onValueChange={setTo}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر المحافظة" />
                </SelectTrigger>
                <SelectContent>
                  {GOVERNORATES.map((g) => (
                    <SelectItem key={g.name} value={g.name}>
                      {g.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">التاريخ</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start font-normal",
                      !date && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="ms-2 h-4 w-4" />
                    {date ? format(date, "PPP", { locale: ar }) : "اختر التاريخ"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">عدد الركاب</Label>
              <Select value={passengers} onValueChange={setPassengers}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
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

      {/* Results + Map */}
      <section id="results" className="container mx-auto px-4 py-10 md:py-14">
        {!searched ? (
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">خريطة مصر</h2>
            <p className="text-muted-foreground mb-6">اختر محافظتي المغادرة والوصول لتشوف الرحلات المتاحة.</p>
            <EgyptMap from={mapFrom} to={mapTo} height="450px" />
          </div>
        ) : (
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">
                  الرحلات المتاحة{" "}
                  <span className="text-muted-foreground text-sm font-normal">
                    ({results.length} رحلة)
                  </span>
                </h2>
                {date && (
                  <span className="text-xs text-muted-foreground">{formatDateShort(date)}</span>
                )}
              </div>
              {results.length === 0 ? (
                <Card className="p-8 text-center text-muted-foreground">
                  مفيش رحلات متاحة بالمعايير دي. جرّب تغيّر المدينة أو التاريخ.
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
                        search: {
                          d: date ? date.toISOString().slice(0, 10) : "",
                          p: Number(passengers),
                        },
                      })
                    }
                  />
                ))
              )}
            </div>
            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-20">
                <h3 className="text-sm font-semibold mb-2 text-muted-foreground">
                  مرر فوق رحلة لمعاينة المسار على الخريطة
                </h3>
                <EgyptMap from={mapFrom} to={mapTo} height="500px" />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function RideCard({
  ride,
  onHover,
  onBook,
}: {
  ride: Ride;
  onHover: (r: Ride | null) => void;
  onBook: () => void;
}) {
  return (
    <Card
      className="p-4 hover:shadow-md hover:border-primary/50 transition-all cursor-pointer"
      onMouseEnter={() => onHover(ride)}
      onMouseLeave={() => onHover(null)}
    >
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 text-sm text-primary font-semibold">
            <BusIcon className="h-4 w-4" />
            {ride.company}
          </div>
          <div className="flex items-center gap-3 text-lg font-bold">
            <span>{ride.departure}</span>
            <ArrowLeft className="h-4 w-4 text-muted-foreground" />
            <span>{ride.arrival}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {ride.from} ← {ride.to}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(ride.durationMin)}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {ride.availableSeats} مقعد متاح
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between md:flex-col md:items-end gap-2 md:border-r md:pe-4">
          <div className="text-2xl font-extrabold text-primary">{formatEGP(ride.price)}</div>
          <Button onClick={onBook} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            احجز الآن
          </Button>
        </div>
      </div>
    </Card>
  );
}
