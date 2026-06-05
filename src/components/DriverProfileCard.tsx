import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { User, Phone, Bus, MapPin, BadgeCheck } from "lucide-react";

import { Card } from "@/components/ui/card";
import { getDriverProfile } from "@/lib/driver.functions";

export function DriverProfileCard({ driverId }: { driverId: string | null }) {
  const fetchDriver = useServerFn(getDriverProfile);
  const q = useQuery({
    queryKey: ["driver-profile", driverId],
    queryFn: () => fetchDriver({ data: { id: driverId! } }),
    enabled: !!driverId,
  });

  if (!driverId) return null;
  const driver = q.data?.driver;

  return (
    <Card className="p-5 space-y-3">
      <h3 className="text-lg font-bold border-b pb-2 flex items-center gap-2">
        <User className="h-5 w-5 text-primary" /> بيانات السائق
      </h3>
      {q.isLoading ? (
        <p className="text-sm text-muted-foreground">جاري تحميل بيانات السائق...</p>
      ) : !driver ? (
        <p className="text-sm text-muted-foreground">لا توجد بيانات سائق لهذه الرحلة.</p>
      ) : (
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-semibold">{driver.full_name || "—"}</span>
            {driver.status === "active" && <BadgeCheck className="h-4 w-4 text-primary" />}
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <a href={`tel:${driver.phone}`} dir="ltr" className="text-primary font-medium">{driver.phone || "—"}</a>
          </div>
          {driver.bus_number && (
            <div className="flex items-center gap-2">
              <Bus className="h-4 w-4 text-muted-foreground" />
              <span>رقم الباص: {driver.bus_number}</span>
            </div>
          )}
          {(driver.line_from || driver.line_to) && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>الخط: {driver.line_from} ← {driver.line_to}</span>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
