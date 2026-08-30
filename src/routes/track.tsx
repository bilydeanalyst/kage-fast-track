import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { ProgressDots, StatusBadge } from "@/components/kage/status";
import { useAuth } from "@/lib/auth";
import { DeliveryMap } from "@/components/DeliveryMap";
import { fetchMyOrders } from "@/lib/data";
import { ACTIVE_STATUSES } from "@/lib/kage";
import { DeliveryETA } from "@/components/DeliveryETA";


export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Track deliveries — KAGE" },
      { name: "description", content: "Follow your active KAGE deliveries from pickup to destination." },
      { property: "og:title", content: "Track deliveries — KAGE" },
      { property: "og:description", content: "Follow your active KAGE deliveries in real time." },
    ],
  }),
  component: () => (
    <RequireRole role="customer">
      <TrackPage />
    </RequireRole>
  ),
});

function TrackPage() {
  const { user } = useAuth();
  const orders = useQuery({
    queryKey: ["my-orders", user?.id],
    queryFn: () => fetchMyOrders(user!.id),
    enabled: !!user,
  });
  const active = (orders.data ?? []).filter((o) => ACTIVE_STATUSES.includes(o.status));

  return (
    <AppShell title="Track delivery">
      {orders.isLoading ? (
        <CenteredSpinner />
      ) : active.length === 0 ? (
        <EmptyState title="Nothing in transit" description="Book a delivery to start tracking." />
      ) : (
        <div className="space-y-3">
          {active.map((o) => (
            <Link key={o.id} to="/order/$orderId" params={{ orderId: o.id }} className="block">
              <SectionCard>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-bold">KAGE DELIVERY #{o.order_number}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{o.destination_address}</p>
                  </div>
                  <DeliveryETA orderId={o.id} status={o.status} destinationLat={o.destination_latitude} destinationLng={o.destination_longitude} />
                  <DeliveryMap orderId={o.id} status={o.status} destinationLat={o.destination_latitude} destinationLng={o.destination_longitude} />

                  <StatusBadge status={o.status} />
                </div>
                <div className="mt-4">
                  <ProgressDots status={o.status} />
                </div>
              </SectionCard>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}
