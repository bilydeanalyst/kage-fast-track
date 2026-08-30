
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useOnlineLocationTracking(riderId: string | undefined, isOnline: boolean) {
  useEffect(() => {
    if (!riderId || !isOnline) return;

    const sendLocation = async (position: GeolocationPosition) => {
      await supabase.from("rider_live_status").upsert({
        rider_id: riderId,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        updated_at: new Date().toISOString(),
      });
    };

    const watchId = navigator.geolocation.watchPosition(
      sendLocation,
      (error) => console.error("Location error:", error),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [riderId, isOnline]);
}
