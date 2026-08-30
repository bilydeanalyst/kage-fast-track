import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useRiderPosition(orderId: string | undefined) {
  const [riderLat, setRiderLat] = useState<number | null>(null);
  const [riderLng, setRiderLng] = useState<number | null>(null);

  useEffect(() => {
    if (!orderId) return;

    const fetchLatest = async () => {
      const { data } = await supabase
        .from("rider_locations")
        .select("latitude, longitude")
        .eq("order_id", orderId)
        .order("updated_at", { ascending: false })
        .limit(1)
        .single();

      if (data) {
        setRiderLat(data.latitude);
        setRiderLng(data.longitude);
      }
    };

    fetchLatest();
    const interval = setInterval(fetchLatest, 8000);
    return () => clearInterval(interval);
  }, [orderId]);

  return { riderLat, riderLng };
}
