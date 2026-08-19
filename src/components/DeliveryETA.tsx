import { useRiderETA } from "@/hooks/useRiderETA";

export function DeliveryETA({ orderId, status, destinationLat, destinationLng }: {
  orderId: string;
  status: string;
  destinationLat: number | null;
  destinationLng: number | null;
}) {
  const isActive = status === "PICKED_UP" || status === "IN_TRANSIT";
  const { distanceKm, etaMinutes } = useRiderETA(
    isActive ? orderId : undefined,
    destinationLat ?? undefined,
    destinationLng ?? undefined
  );

  if (!isActive || distanceKm === null || etaMinutes === null) return null;

  return (
    <p className="text-sm text-muted-foreground">
      {distanceKm.toFixed(1)} km away · ETA ~{etaMinutes} min
    </p>
  );
}
