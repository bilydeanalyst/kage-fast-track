import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { StatusBadge } from "@/components/kage/status";
import { useAuth } from "@/lib/auth";
import { fetchDriverOrders } from "@/lib/data";
import { formatDate, formatNaira } from "@/lib/kage";

export const Route = createFileRoute("/driver/history")({
  head: () => ({
    meta: [
      { title: "Delivery history — KAGE rider" },
      { name: "description", content: "Completed KAGE deliveries and the earnings from each job." },
      { property: "og:title", content: "Delivery history — KAGE rider" },
      { property: "og:description", content: "Completed KAGE deliveries and earnings." },
    ],
  }),
  component: () => (
    <RequireRole role="driver">
      <DriverHistory />
    </RequireRole>
  ),
});

function DriverHistory() {
  const { user } = useAuth();
  const mine = useQuery({ queryKey: ["driver-orders", user?.id], queryFn: () => fetchDriverOrders(user!.id), enabled: !!user });
  const done = (mine.data ?? []).filter((o) => o.status === "DELIVERED" || o.status === "CANCELLED");
  const earnings = done.filter((o) => o.status === "DELIVERED").reduce((s, o) => s + Number(o.delivery_fee), 0) * 0.8;

  return (
    <AppShell title="History">
      <SectionCard className="mb-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Total earnings</p>
        <p className="mt-1 font-display text-2xl font-bold text-primary">{formatNaira(earnings)}</p>
        <p className="mt-1 text-xs text-muted-foreground">{done.length} jobs completed</p>
      </SectionCard>
      {mine.isLoading ? (
        <CenteredSpinner />
      ) : done.length === 0 ? (
        <EmptyState title="No history yet" description="Completed deliveries will show up here." />
      ) : (
        <div className="space-y-3">
          {done.map((o) => (
            <SectionCard key={o.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold">#{o.order_number}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{o.destination_address}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(o.delivered_at ?? o.created_at)}</p>
                </div>
                <div className="text-right">
                  <StatusBadge status={o.status} />
                  <p className="mt-2 text-sm font-bold">{formatNaira(Number(o.delivery_fee) * 0.8)}</p>
                </div>
              </div>
            </SectionCard>
          ))}
        </div>
      )}
    </AppShell>
  );
}
