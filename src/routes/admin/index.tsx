import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bike, Package, Truck, Wallet } from "lucide-react";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, RequireRole } from "@/components/kage/guard";
import { StatusBadge } from "@/components/kage/status";
import { fetchAllOrders } from "@/lib/data";
import { ACTIVE_STATUSES, formatDate, formatNaira } from "@/lib/kage";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin dashboard — KAGE Logistics" },
      { name: "description", content: "Operations overview: deliveries, riders, revenue and live order activity." },
      { property: "og:title", content: "Admin dashboard — KAGE Logistics" },
      { property: "og:description", content: "Operations overview for KAGE Logistics." },
    ],
  }),
  component: () => (
    <RequireRole role="admin">
      <AdminHome />
    </RequireRole>
  ),
});

function AdminHome() {
  const orders = useQuery({ queryKey: ["all-orders"], queryFn: fetchAllOrders });
  const riders = useQuery({
    queryKey: ["all-drivers"],
    queryFn: async () => (await supabase.from("drivers").select("*")).data ?? [],
  });

  if (orders.isLoading) {
    return (
      <AppShell title="Dashboard">
        <CenteredSpinner />
      </AppShell>
    );
  }

  const all = orders.data ?? [];
  const active = all.filter((o) => ACTIVE_STATUSES.includes(o.status));
  const delivered = all.filter((o) => o.status === "DELIVERED");
  const revenue = delivered.reduce((s, o) => s + Number(o.delivery_fee), 0);
  const onlineRiders = (riders.data ?? []).filter((d) => d.is_online).length;

  return (
    <AppShell title="Operations">
      <div className="grid grid-cols-2 gap-3">
        <Stat icon={Package} label="Total orders" value={String(all.length)} />
        <Stat icon={Truck} label="Active now" value={String(active.length)} />
        <Stat icon={Wallet} label="Revenue" value={formatNaira(revenue)} />
        <Stat icon={Bike} label="Riders online" value={`${onlineRiders}/${(riders.data ?? []).length}`} />
      </div>

      <h2 className="mt-6 font-display text-sm font-bold uppercase tracking-wide">Latest orders</h2>
      <div className="mt-3 space-y-3">
        {all.slice(0, 8).map((o) => (
          <Link key={o.id} to="/admin/orders" className="block">
            <SectionCard>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold">#{o.order_number}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{o.destination_address}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(o.created_at)}</p>
                </div>
                <div className="text-right">
                  <StatusBadge status={o.status} />
                  <p className="mt-2 text-sm font-bold">{formatNaira(o.delivery_fee)}</p>
                </div>
              </div>
            </SectionCard>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Package; label: string; value: string }) {
  return (
    <SectionCard>
      <Icon className="h-4 w-4 text-primary" />
      <p className="mt-2 font-display text-xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </SectionCard>
  );
}
