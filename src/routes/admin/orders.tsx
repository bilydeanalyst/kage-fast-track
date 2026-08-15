import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { StatusBadge } from "@/components/kage/status";
import { fetchAllOrders, fetchProfiles, updateOrderStatus, type Order } from "@/lib/data";
import { ORDER_STATUSES, STATUS_LABEL, formatDate, formatNaira, type OrderStatus } from "@/lib/kage";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/orders")({
  head: () => ({
    meta: [
      { title: "Manage orders — KAGE admin" },
      { name: "description", content: "Search deliveries, assign riders and update delivery status." },
      { property: "og:title", content: "Manage orders — KAGE admin" },
      { property: "og:description", content: "Search deliveries and assign riders." },
    ],
  }),
  component: () => (
    <RequireRole role="admin">
      <AdminOrders />
    </RequireRole>
  ),
});

function AdminOrders() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("ALL");
  const orders = useQuery({ queryKey: ["all-orders"], queryFn: fetchAllOrders });
  const riders = useQuery({
    queryKey: ["rider-options"],
    queryFn: async () => {
      const { data } = await supabase.from("drivers").select("id, vehicle_type, is_online");
      const profiles = await fetchProfiles((data ?? []).map((d) => d.id));
      return (data ?? []).map((d) => ({ ...d, name: profiles[d.id]?.full_name ?? "Rider" }));
    },
  });

  const list = (orders.data ?? []).filter((o) => {
    const matchesQ =
      !q ||
      o.order_number.toLowerCase().includes(q.toLowerCase()) ||
      o.destination_address.toLowerCase().includes(q.toLowerCase());
    return matchesQ && (status === "ALL" || o.status === status);
  });

  async function assign(order: Order, driverId: string) {
    const { error } = await supabase.from("orders").update({ driver_id: driverId }).eq("id", order.id);
    if (error) return toast.error(error.message);
    if (order.status === "PENDING" || order.status === "CONFIRMED") {
      await updateOrderStatus({ ...order, driver_id: driverId }, "DRIVER_ASSIGNED");
    }
    toast.success("Rider assigned");
    void orders.refetch();
  }

  async function setStatusFor(order: Order, next: OrderStatus) {
    try {
      await updateOrderStatus(order, next);
      toast.success("Status updated");
      void orders.refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    }
  }

  return (
    <AppShell title="Orders">
      <div className="flex gap-2">
        <Input className="h-11 bg-surface" placeholder="Search order or address" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-11 w-40 bg-surface">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            {ORDER_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {STATUS_LABEL[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-4 space-y-3">
        {orders.isLoading ? (
          <CenteredSpinner />
        ) : list.length === 0 ? (
          <EmptyState title="No orders match" />
        ) : (
          list.map((o) => (
            <SectionCard key={o.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold">#{o.order_number}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{o.pickup_address}</p>
                  <p className="truncate text-xs text-muted-foreground">→ {o.destination_address}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(o.created_at)}</p>
                </div>
                <div className="text-right">
                  <StatusBadge status={o.status} />
                  <p className="mt-2 text-sm font-bold">{formatNaira(o.delivery_fee)}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Select value={o.driver_id ?? undefined} onValueChange={(v) => assign(o, v)}>
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue placeholder="Assign rider" />
                  </SelectTrigger>
                  <SelectContent>
                    {(riders.data ?? []).map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.name} · {r.vehicle_type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={o.status} onValueChange={(v) => setStatusFor(o, v as OrderStatus)}>
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ORDER_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {o.status !== "CANCELLED" && o.status !== "DELIVERED" ? (
                <Button variant="ghost" className="mt-2 h-9 w-full text-destructive" onClick={() => setStatusFor(o, "CANCELLED")}>
                  Cancel order
                </Button>
              ) : null}
            </SectionCard>
          ))
        )}
      </div>
    </AppShell>
  );
}
