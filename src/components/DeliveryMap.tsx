import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useRiderPosition } from "@/hooks/useRiderPosition";

export function DeliveryMap({ orderId, status, destinationLat, destinationLng }: {
  orderId: string;
  status: string;
  destinationLat: number | null;
  destinationLng: number | null;
}) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const riderMarker = useRef<maplibregl.Marker | null>(null);
  const destMarker = useRef<maplibregl.Marker | null>(null);

  const isActive = status === "PICKED_UP" || status === "IN_TRANSIT";
  const { riderLat, riderLng } = useRiderPosition(isActive ? orderId : undefined);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;
    const key = import.meta.env.VITE_MAPTILER_KEY;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://api.maptiler.com/maps/streets-v2/style.json?key=${key}`,
      center: [destinationLng ?? 3.3792, destinationLat ?? 6.5244],
      zoom: 12,
    });

    if (destinationLat && destinationLng) {
      destMarker.current = new maplibregl.Marker({ color: "#1A1A1A" })
        .setLngLat([destinationLng, destinationLat])
        .addTo(map.current);
    }
  }, [destinationLat, destinationLng]);

  useEffect(() => {
    if (!map.current || riderLat === null || riderLng === null) return;

    if (!riderMarker.current) {
      riderMarker.current = new maplibregl.Marker({ color: "#39B54A" })
        .setLngLat([riderLng, riderLat])
        .addTo(map.current);
    } else {
      riderMarker.current.setLngLat([riderLng, riderLat]);
    }

    map.current.panTo([riderLng, riderLat]);
  }, [riderLat, riderLng]);

  if (!isActive) return null;

  return <div ref={mapContainer} className="h-64 w-full rounded-xl overflow-hidden" />;
}
