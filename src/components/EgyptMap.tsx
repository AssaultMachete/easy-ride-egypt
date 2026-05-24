import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import type { Governorate } from "@/data/governorates";

// Fix default marker icons in bundlers
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = defaultIcon;

const colorIcon = (color: string) =>
  L.divIcon({
    className: "",
    html: `<div style="background:${color};width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

interface EgyptMapProps {
  from?: Governorate;
  to?: Governorate;
  /** Optional moving point (lat,lng) to show simulated bus location */
  bus?: { lat: number; lng: number } | null;
  height?: string;
}

function FitBounds({ from, to }: { from?: Governorate; to?: Governorate }) {
  const map = useMap();
  useEffect(() => {
    if (from && to) {
      const bounds = L.latLngBounds([
        [from.lat, from.lng],
        [to.lat, to.lng],
      ]);
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [from, to, map]);
  return null;
}

export function EgyptMap({ from, to, bus, height = "400px" }: EgyptMapProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        style={{ height }}
        className="w-full rounded-xl bg-muted animate-pulse flex items-center justify-center text-muted-foreground"
      >
        جاري تحميل الخريطة...
      </div>
    );
  }

  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden border shadow-sm">
      <MapContainer
        center={[26.8206, 30.8025]}
        zoom={6}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {from && (
          <Marker position={[from.lat, from.lng]} icon={colorIcon("#1E40AF")}>
            <Popup>المغادرة: {from.name}</Popup>
          </Marker>
        )}
        {to && (
          <Marker position={[to.lat, to.lng]} icon={colorIcon("#10B981")}>
            <Popup>الوصول: {to.name}</Popup>
          </Marker>
        )}
        {from && to && (
          <Polyline
            positions={[
              [from.lat, from.lng],
              [to.lat, to.lng],
            ]}
            pathOptions={{ color: "#1E40AF", weight: 4, dashArray: "8,8" }}
          />
        )}
        {bus && (
          <Marker position={[bus.lat, bus.lng]} icon={colorIcon("#F59E0B")}>
            <Popup>الأتوبيس الآن</Popup>
          </Marker>
        )}
        {from && to && <FitBounds from={from} to={to} />}
      </MapContainer>
    </div>
  );
}
