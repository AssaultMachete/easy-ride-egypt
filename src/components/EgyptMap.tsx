import { lazy, Suspense, useEffect, useState } from "react";
import type { Location } from "@/data/ismailia";

interface Props {
  from?: Location;
  to?: Location;
  bus?: { lat: number; lng: number } | null;
  height?: string;
}

const LazyInner = lazy(() =>
  import("./EgyptMapInner").then((m) => ({ default: m.EgyptMapInner }))
);

export function EgyptMap(props: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const fallback = (
    <div
      style={{ height: props.height ?? "400px" }}
      className="w-full rounded-xl bg-muted animate-pulse flex items-center justify-center text-muted-foreground"
    >
      جاري تحميل الخريطة...
    </div>
  );

  if (!mounted) return fallback;
  return (
    <Suspense fallback={fallback}>
      <LazyInner {...props} />
    </Suspense>
  );
}
