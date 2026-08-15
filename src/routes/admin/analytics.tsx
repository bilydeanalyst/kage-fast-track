import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, RequireRole } from "@/components/kage/guard";
import { fetchAllOrders, fetchProfiles } from "@/lib/data";
import { ACTIVE_STATUSES, ORDER_STATUSES, STATUS_LABEL, formatNaira, type OrderStatus } from "@/lib/kage";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/analytics")({
  head: () => ({
    meta: [
      { title: "Business analytics — KAGE admin" },
      { name: "description", content: "Revenue trends, delivery performance and top riders across the KAGE Logistics network." },
      { property: "og:title", content: "Business analytics — KAGE admin" },
      { property: "og:description", content: "Revenue trends and delivery performance for KAGE Logistics." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <RequireRole role="admin">
      <AdminAnalytics />
    </RequireRole>
  ),
});

function dayKey(iso: string) {
  return new Date(iso).toISOString().slice(0, 10);
}

function AdminAnalytics() {
  const orders = useQuery({ queryKey: ["all-orders"], queryFn: fetchAllOrders });
  const riders = useQuery({
    queryKey: ["all-drivers"],
    queryFn: async () => (await supabase.from("drivers").select("*")).data ?? [],
  });
  const riderNames = useQuery({
    queryKey: ["rider-names", (riders.data ?? []).length],
    enabled: (riders.data ?? []).length > 0,
    queryFn: () => fetchProfiles((riders.data ?? []).map((d) => d.id)),
  });

  if (orders.isLoading) {
    return (
      <AppShell title="Analytics">
        <CenteredSpinner />
      </AppShell>
    );
  }

  const all = orders.data ?? [];
  const delivered = all.filter((o) => o.status === "DELIVERED");
  const cancelled = all.filter((o) => o.status === "CANCELLED");
  const revenue = delivered.reduce((s, o) => s + Number(o.delivery_fee), 0);
  const avgTicket = delivered.length ? revenue / delivered.length : 0;
  const completionRate = all.length ? Math.round((delivered.length / all.length) * 100) : 0;

  const days: { key: string; label: string; revenue: number; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ key, label: d.toLocaleDateString("en-NG", { weekday: "short" }), revenue: 0, count: 0 });
  }
  for (const o of all) {
    const row = days.find((d) => d.key === dayKey(o.created_at));
    if (!row) continue;
    row.count += 1;
    if (o.status === "DELIVERED") row.revenue += Number(o.delivery_fee);
  }
  const peak = Math.max(1, ...days.map((d) => d.revenue));

  const byStatus = ORDER_STATUSES.map((s) => ({
    status: s as OrderStatus,
    count: all.filter((o) => o.status === s).length,
  })).filter((r) => r.count > 0);

  const topRiders = (riders.data ?? [])
    .map((d) => {
      const done = all.filter((o) => o.driver_id === d.id && o.status === "DELIVERED");
      return {
        id: d.id,
        name: riderNames.data?.[d.id]?.full_name ?? "Rider",
        trips: done.length,
        revenue: done.reduce((s, o) => s + Number(o.delivery_fee), 0),
        rating: Number(d.rating),
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <AppShell title="Analytics" subtitle="Last 7 days performance">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Revenue" value={formatNaira(revenue)} />
        <Stat label="Avg ticket" value={formatNaira(avgTicket)} />
        <Stat label="Completion" value={`${completionRate}%`} />
        <Stat label="Cancelled" value={String(cancelled.length)} />
      </div>

      <h2 className="mt-6 font-display text-sm font-bold uppercase tracking-wide">Revenue trend</h2>
      <SectionCard className="mt-3">
        <div className="flex h-40 items-end gap-2">
          {days.map((d) => (
            <div key={d.key} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t-md bg-primary/80"
                  style={{ height: `${Math.max(4, (d.revenue / peak) * 100)}%` }}
                  title={`${d.label}: ${formatNaira(d.revenue)}`}
                />
              </div>
              <span className="text-[10px] text-muted-foreground">{d.label}</span>
            </div>
          ))}
        </div>
      </SectionCard>

      <h2 className="mt-6 font-display text-sm font-bold uppercase tracking-wide">Delivery status mix</h2>
      <SectionCard className="mt-3 space-y-3">
        {byStatus.map((r) => (
          <div key={r.status}>
            <div className="flex justify-between text-xs">
              <span className={cn(ACTIVE_STATUSES.includes(r.status) ? "text-foreground" : "text-muted-foreground")}>
                {STATUS_LABEL[r.status]}
              </span>
              <span className="font-semibold">{r.count}</span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-surface">
              <div className="h-full rounded-full bg-primary" style={{ width: `${(r.count / Math.max(1, all.length)) * 100}%` }} />
            </div>
          </div>
        ))}
      </SectionCard>

      <h2 className="mt-6 font-display text-sm font-bold uppercase tracking-wide">Top riders</h2>
      <div className="mt-3 space-y-3">
        {topRiders.map((r, i) => (
          <SectionCard key={r.id}>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">
                  {i + 1}. {r.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {r.trips} deliveries · ★ {r.rating.toFixed(1)}
                </p>
              </div>
              <p className="font-display text-sm font-bold text-primary">{formatNaira(r.revenue)}</p>
            </div>
          </SectionCard>
        ))}
      </div>
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <SectionCard>
      <p className="font-display text-lg font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </SectionCard>
  );
}
