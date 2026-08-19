import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useRiderLocationTracking(orderId: string | undefined, riderId: string | undefined, active: boolean) {
  useEffect(() => {
    if (!orderId || !riderId || !active) return;

    const sendLocation = (position: GeolocationPosition) => {
      supabase.from("rider_locations").insert({
        order_id: orderId,
        rider_id: riderId,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    };

    const watchId = navigator.geolocation.watchPosition(
      sendLocation,
      (error) => console.error("Location error:", error),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [orderId, riderId, active]);
}
