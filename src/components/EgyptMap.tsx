import { useEffect, useState } from "react";
import type { Location } from "@/data/ismailia";

interface EgyptMapProps {
  from?: Location;
  to?: Location;
  bus?: { lat: number; lng: number } | null;
  height?: string;
}

export function EgyptMap(props: EgyptMapProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        style={{ height: props.height ?? "400px" }}
        className="w-full rounded-xl bg-muted animate-pulse flex items-center justify-center text-muted-foreground"
      >
        جاري تحميل الخريطة...
      </div>
    );
  }
  // Lazy import client-only Leaflet pieces
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Inner = require("./EgyptMapInner").EgyptMapInner;
  return <Inner {...props} />;
}
