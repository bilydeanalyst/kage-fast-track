import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function useRiderETA(orderId: string | undefined, dropoffLat: number | undefined, dropoffLng: number | undefined) {
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [etaMinutes, setEtaMinutes] = useState<number | null>(null);

  useEffect(() => {
    if (!orderId || dropoffLat === undefined || dropoffLng === undefined) return;

    const fetchLatest = async () => {
      const { data } = await supabase
        .from("rider_locations")
        .select("latitude, longitude")
        .eq("order_id", orderId)
        .order("updated_at", { ascending: false })
        .limit(1)
        .single();

      if (data) {
        const dist = getDistanceKm(data.latitude, data.longitude, dropoffLat, dropoffLng);
        setDistanceKm(dist);
        setEtaMinutes(Math.round((dist / 30) * 60));
      }
    };

    fetchLatest();
    const interval = setInterval(fetchLatest, 15000);
    return () => clearInterval(interval);
  }, [orderId, dropoffLat, dropoffLng]);

  return { distanceKm, etaMinutes };
}
