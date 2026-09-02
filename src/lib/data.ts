import { supabase } from "@/integrations/supabase/client";
import {
  CUSTOMER_NOTIFICATION_COPY,
  FALLBACK_PRICING,
  statusTimestampField,
  type OrderStatus,
  type PricingConfig,
} from "@/lib/kage";

export type Order = {
  id: string;
  order_number: string;
  customer_id: string;
  driver_id: string | null;
  pickup_address: string;
  pickup_contact_name: string | null;
  pickup_phone: string | null;
  destination_address: string;
  recipient_name: string | null;
  recipient_phone: string | null;
  package_type: string;
  package_description: string | null;
  package_size: string | null;
  package_photo: string | null;
  special_instructions: string | null;
  distance_km: number | null;
  delivery_fee: number;
  status: OrderStatus;
  is_demo: boolean;
  created_at: string;
  assigned_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
};

export async function fetchPricing(): Promise<PricingConfig> {
  const { data } = await supabase.from("pricing_config").select("*").eq("id", 1).maybeSingle();
  if (!data) return FALLBACK_PRICING;
  return {
    base_fee: Number(data.base_fee),
    per_km_fee: Number(data.per_km_fee),
    size_fees: (data.size_fees as Record<string, number>) ?? FALLBACK_PRICING.size_fees,
    service_fee: Number(data.service_fee),
    currency: data.currency,
  };
}

export async function fetchMyOrders(userId: string) {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("customer_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Order[];
}

export async function fetchOrder(id: string) {
  const { data, error } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as Order) ?? null;
}

export async function fetchDriverOrders(driverId: string) {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("driver_id", driverId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Order[];
}

export async function fetchOpenJobs() {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .is("driver_id", null)
    .in("status", ["PENDING", "CONFIRMED"])
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Order[];
}

export async function fetchAllOrders() {
  const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Order[];
}

export async function notify(userId: string, orderId: string, title: string, body: string) {
  await supabase.from("notifications").insert({ user_id: userId, order_id: orderId, title, body });
}

/** Updates order status, stamps the matching timestamp and notifies the customer. */
export async function updateOrderStatus(order: Order, status: OrderStatus, extra: Record<string, unknown> = {}) {
  const patch: Record<string, unknown> = { status, ...extra };
  const field = statusTimestampField(status);
  if (field) patch[field] = new Date().toISOString();
  const { error } = await supabase.from("orders").update(patch as never).eq("id", order.id);
  if (error) throw error;

  const copy = CUSTOMER_NOTIFICATION_COPY[status];
  if (copy) {
    await notify(order.customer_id, order.id, `Delivery ${order.order_number}`, copy);
  }
  if (status === "DELIVERED" && order.driver_id) {
    const { data: d } = await supabase.from("drivers").select("completed_deliveries").eq("id", order.driver_id).maybeSingle();
    if (d) {
      await supabase
        .from("drivers")
        .update({ completed_deliveries: (d.completed_deliveries ?? 0) + 1 })
        .eq("id", order.driver_id);
    }
  }
}

export async function fetchProfiles(ids: string[]) {
  if (ids.length === 0) return {} as Record<string, { full_name: string; phone: string | null; avatar_url: string | null }>;
  const { data } = await supabase.from("profiles").select("id, full_name, phone, avatar_url").in("id", ids);
  const map: Record<string, { full_name: string; phone: string | null; avatar_url: string | null }> = {};
  for (const p of data ?? []) map[p.id] = { full_name: p.full_name, phone: p.phone, avatar_url: p.avatar_url };
  return map;
}

export async function uploadFile(userId: string, file: File, folder: string) {
  const path = `${userId}/${folder}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
  const { error } = await supabase.storage.from("kage-uploads").upload(path, file);
  if (error) throw error;
  return path;
}

export async function signedUrl(path: string | null | undefined) {
  if (!path) return null;
  const { data } = await supabase.storage.from("kage-uploads").createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}
export async function offerToNearestRider(orderId: string, pickupLat: number | null, pickupLng: number | null, excludeRiderIds: string[] = []) {
  const { data: onlineRiders } = await supabase
    .from("rider_live_status")
    .select("rider_id, latitude, longitude");

  if (!onlineRiders || onlineRiders.length === 0) return null;

  const available = onlineRiders.filter((r) => !excludeRiderIds.includes(r.rider_id));
  if (available.length === 0) return null;

  let nearest = available[0];
  let nearestDist = Infinity;

  if (pickupLat !== null && pickupLng !== null) {
    for (const r of available) {
      const dLat = r.latitude - pickupLat;
      const dLng = r.longitude - pickupLng;
      const dist = Math.sqrt(dLat * dLat + dLng * dLng);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = r;
      }
    }
  }

  const { error } = await supabase.from("ride_offers").insert({
    order_id: orderId,
    rider_id: nearest.rider_id,
    status: "PENDING",
  });

  if (error) throw error;
  return nearest.rider_id;
}
