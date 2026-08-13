import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { StatusBadge } from "@/components/kage/status";
import { useAuth } from "@/lib/auth";
import { fetchMyOrders } from "@/lib/data";
import { ACTIVE_STATUSES, formatDate, formatNaira } from "@/lib/kage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "Order history — KAGE Logistics" },
      { name: "description", content: "Every KAGE delivery you have booked, with status, destination and amount." },
      { property: "og:title", content: "Order history — KAGE Logistics" },
      { property: "og:description", content: "Every KAGE delivery you have booked." },
    ],
  }),
  component: () => (
    <RequireRole role="customer">
      <OrdersPage />
    </RequireRole>
  ),
});

const FILTERS = ["All", "Active", "Completed", "Cancelled"] as const;

function OrdersPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const orders = useQuery({
    queryKey: ["my-orders", user?.id],
    queryFn: () => fetchMyOrders(user!.id),
    enabled: !!user,
  });

  const list = (orders.data ?? []).filter((o) => {
    if (filter === "Active") return ACTIVE_STATUSES.includes(o.status);
    if (filter === "Completed") return o.status === "DELIVERED";
    if (filter === "Cancelled") return o.status === "CANCELLED";
    return true;
  });

  return (
    <AppShell title="Order history">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold",
              filter === f ? "border-primary bg-primary/15 text-primary" : "border-border bg-surface text-muted-foreground",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {orders.isLoading ? (
          <CenteredSpinner />
        ) : list.length === 0 ? (
          <EmptyState title="No deliveries here" description="Deliveries you book will appear in this list." />
        ) : (
          list.map((o) => (
            <Link key={o.id} to="/order/$orderId" params={{ orderId: o.id }} className="block">
              <SectionCard>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold">#{o.order_number}</p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">{o.destination_address}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatDate(o.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={o.status} />
                    <p className="mt-2 text-sm font-bold">{formatNaira(o.delivery_fee)}</p>
                  </div>
                </div>
              </SectionCard>
            </Link>
          ))
        )}
      </div>
    </AppShell>
  );
}
