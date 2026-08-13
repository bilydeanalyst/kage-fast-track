export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "DRIVER_ASSIGNED",
  "DRIVER_ARRIVING",
  "PICKED_UP",
  "IN_TRANSIT",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Order Placed",
  CONFIRMED: "Confirmed",
  DRIVER_ASSIGNED: "Driver Assigned",
  DRIVER_ARRIVING: "Driver Arriving",
  PICKED_UP: "Package Picked Up",
  IN_TRANSIT: "In Transit",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

/** Ordered timeline used by the customer tracking screen. */
export const TRACKING_STEPS: OrderStatus[] = [
  "PENDING",
  "DRIVER_ASSIGNED",
  "DRIVER_ARRIVING",
  "PICKED_UP",
  "IN_TRANSIT",
  "DELIVERED",
];

export const ACTIVE_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "DRIVER_ASSIGNED",
  "DRIVER_ARRIVING",
  "PICKED_UP",
  "IN_TRANSIT",
];

export function statusStepIndex(status: OrderStatus) {
  if (status === "CONFIRMED") return 0;
  return TRACKING_STEPS.indexOf(status);
}

export const PACKAGE_TYPES = [
  "Document",
  "Small parcel",
  "Medium parcel",
  "Large parcel",
  "Food",
  "Other",
] as const;

export const PACKAGE_SIZES = ["Small", "Medium", "Large"] as const;

export const VEHICLE_TYPES = ["Motorcycle", "Car", "Van", "Truck"] as const;

export type PricingConfig = {
  base_fee: number;
  per_km_fee: number;
  size_fees: Record<string, number>;
  service_fee: number;
  currency: string;
};

export const FALLBACK_PRICING: PricingConfig = {
  base_fee: 1200,
  per_km_fee: 180,
  size_fees: {
    Document: 0,
    "Small parcel": 300,
    "Medium parcel": 800,
    "Large parcel": 1500,
    Food: 400,
    Other: 300,
  },
  service_fee: 200,
  currency: "NGN",
};

/**
 * Placeholder distance estimate. Real Google Maps / Distance Matrix
 * integration should replace this once map keys are configured.
 */
export function estimateDistanceKm(pickup: string, destination: string) {
  const seed = `${pickup}|${destination}`
    .toLowerCase()
    .split("")
    .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 100000, 7);
  return Math.round((4 + (seed % 260) / 10) * 10) / 10;
}

export function calculateFee(
  pricing: PricingConfig,
  distanceKm: number,
  packageType: string,
) {
  const sizeFee = Number(pricing.size_fees?.[packageType] ?? 0);
  const total =
    Number(pricing.base_fee) +
    Number(pricing.per_km_fee) * distanceKm +
    sizeFee +
    Number(pricing.service_fee);
  return Math.round(total);
}

export function estimateMinutes(distanceKm: number) {
  return Math.max(20, Math.round(15 + distanceKm * 2.6));
}

export function formatNaira(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return `₦${n.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-NG", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Next status a driver can move an order to, with button copy. */
export function nextDriverAction(status: OrderStatus, hasDriver: boolean) {
  if (!hasDriver) return { label: "ACCEPT DELIVERY", next: "DRIVER_ASSIGNED" as OrderStatus };
  switch (status) {
    case "PENDING":
    case "CONFIRMED":
      return { label: "ACCEPT DELIVERY", next: "DRIVER_ASSIGNED" as OrderStatus };
    case "DRIVER_ASSIGNED":
      return { label: "ARRIVED AT PICKUP", next: "DRIVER_ARRIVING" as OrderStatus };
    case "DRIVER_ARRIVING":
      return { label: "PICKED UP", next: "PICKED_UP" as OrderStatus };
    case "PICKED_UP":
      return { label: "START DELIVERY", next: "IN_TRANSIT" as OrderStatus };
    case "IN_TRANSIT":
      return { label: "DELIVERED", next: "DELIVERED" as OrderStatus };
    default:
      return null;
  }
}

export function statusTimestampField(status: OrderStatus) {
  switch (status) {
    case "DRIVER_ASSIGNED":
      return "assigned_at";
    case "PICKED_UP":
      return "picked_up_at";
    case "DELIVERED":
      return "delivered_at";
    case "CANCELLED":
      return "cancelled_at";
    default:
      return null;
  }
}

export const CUSTOMER_NOTIFICATION_COPY: Partial<Record<OrderStatus, string>> = {
  CONFIRMED: "Your delivery has been confirmed.",
  DRIVER_ASSIGNED: "A KAGE rider has been assigned to your delivery.",
  DRIVER_ARRIVING: "Your rider is arriving at the pickup point.",
  PICKED_UP: "Your package has been picked up.",
  IN_TRANSIT: "Your package is on the way.",
  DELIVERED: "Your package has been delivered.",
  CANCELLED: "Your delivery was cancelled.",
};
