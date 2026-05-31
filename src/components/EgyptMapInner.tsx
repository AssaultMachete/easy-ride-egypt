import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Location } from "@/data/ismailia";

const colorIcon = (color: string) =>
  L.divIcon({
    className: "",
    html: `<div style="background:${color};width:18px;height:18px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

interface Props {
  from?: Location;
  to?: Location;
  bus?: { lat: number; lng: number } | null;
  height?: string;
}

function FitBounds({ from, to }: { from?: Location; to?: Location }) {
  const map = useMap();
  useEffect(() => {
    if (from && to) {
      const bounds = L.latLngBounds([
        [from.lat, from.lng],
        [to.lat, to.lng],
      ]);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 11 });
    } else if (from || to) {
      const p = (from ?? to)!;
      map.setView([p.lat, p.lng], 10);
    }
  }, [from, to, map]);
  return null;
}

export function EgyptMapInner({ from, to, bus, height = "400px" }: Props) {
  const fromIcon = useMemo(() => colorIcon("#1E40AF"), []);
  const toIcon = useMemo(() => colorIcon("#10B981"), []);
  const busIcon = useMemo(() => colorIcon("#F59E0B"), []);

  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden border shadow-sm">
      <MapContainer
        center={[30.5965, 32.2715]}
        zoom={9}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {from && (
          <Marker position={[from.lat, from.lng]} icon={fromIcon}>
            <Popup>المغادرة: {from.name}</Popup>
          </Marker>
        )}
        {to && (
          <Marker position={[to.lat, to.lng]} icon={toIcon}>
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
          <Marker position={[bus.lat, bus.lng]} icon={busIcon}>
            <Popup>الميكروباص الآن</Popup>
          </Marker>
        )}
        <FitBounds from={from} to={to} />
      </MapContainer>
    </div>
  );
}
