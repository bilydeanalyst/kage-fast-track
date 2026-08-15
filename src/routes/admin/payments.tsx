import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllOrders, fetchProfiles } from "@/lib/data";
import { formatDate, formatNaira } from "@/lib/kage";
import { cn } from "@/lib/utils";

const RIDER_SHARE = 0.8;

export const Route = createFileRoute("/admin/payments")({
  head: () => ({
    meta: [
      { title: "Payments & wallets — KAGE admin" },
      { name: "description", content: "Reconcile KAGE delivery payments and track rider wallet balances and payouts." },
      { property: "og:title", content: "Payments & wallets — KAGE admin" },
      { property: "og:description", content: "Reconcile payments and rider wallets for KAGE Logistics." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <RequireRole role="admin">
      <AdminPayments />
    </RequireRole>
  ),
});

function AdminPayments() {
  const [tab, setTab] = useState<"payments" | "wallets">("payments");
  const [q, setQ] = useState("");

  const orders = useQuery({ queryKey: ["all-orders"], queryFn: fetchAllOrders });

  const payments = useQuery({
    queryKey: ["admin-payments"],
    queryFn: async () => {
      const { data, error } = await supabase.from("payments").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      const profiles = await fetchProfiles((data ?? []).map((p) => p.customer_id));
      return (data ?? []).map((p) => ({ ...p, customer: profiles[p.customer_id] }));
    },
  });

  const wallets = useQuery({
    queryKey: ["admin-wallets"],
    queryFn: async () => {
      const { data: drivers, error } = await supabase.from("drivers").select("*");
      if (error) throw error;
      const profiles = await fetchProfiles((drivers ?? []).map((d) => d.id));
      return (drivers ?? []).map((d) => ({ ...d, profile: profiles[d.id] }));
    },
  });

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("payments").update({ status } as never).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success(`Payment marked ${status.toLowerCase()}`);
    void payments.refetch();
  }

  const all = orders.data ?? [];
  const orderNumber = new Map(all.map((o) => [o.id, o.order_number]));

  const paymentList = (payments.data ?? []).filter((p) => {
    const term = q.trim().toLowerCase();
    if (!term) return true;
    return (
      (p.customer?.full_name ?? "").toLowerCase().includes(term) ||
      (orderNumber.get(p.order_id) ?? "").toLowerCase().includes(term) ||
      (p.reference ?? "").toLowerCase().includes(term)
    );
  });

  const collected = (payments.data ?? []).filter((p) => p.status === "PAID").reduce((s, p) => s + Number(p.amount), 0);
  const pending = (payments.data ?? []).filter((p) => p.status !== "PAID").reduce((s, p) => s + Number(p.amount), 0);

  const walletRows = (wallets.data ?? [])
    .map((d) => {
      const delivered = all.filter((o) => o.driver_id === d.id && o.status === "DELIVERED");
      const earned = delivered.reduce((s, o) => s + Number(o.delivery_fee) * RIDER_SHARE, 0);
      const inFlight = all
        .filter((o) => o.driver_id === d.id && o.status !== "DELIVERED" && o.status !== "CANCELLED")
        .reduce((s, o) => s + Number(o.delivery_fee) * RIDER_SHARE, 0);
      return { ...d, earned, inFlight, trips: delivered.length };
    })
    .filter((d) => !q.trim() || (d.profile?.full_name ?? "").toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b.earned - a.earned);

  const payoutTotal = walletRows.reduce((s, d) => s + d.earned, 0);
  const loading = payments.isLoading || orders.isLoading || wallets.isLoading;

  return (
    <AppShell title="Payments & wallets" subtitle="Reconcile collections and rider payouts">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Collected" value={formatNaira(collected)} />
        <Stat label="Outstanding" value={formatNaira(pending)} />
        <Stat label="Rider wallets" value={formatNaira(payoutTotal)} />
      </div>

      <div className="mt-5 flex gap-2">
        {(["payments", "wallets"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wide transition-colors",
              tab === t ? "bg-primary text-primary-foreground" : "bg-surface text-muted-foreground hover:text-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <Input
        className="mt-3 h-11 bg-surface"
        placeholder={tab === "payments" ? "Search order, customer or reference" : "Search rider"}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      <div className="mt-4 space-y-3">
        {loading ? (
          <CenteredSpinner />
        ) : tab === "payments" ? (
          paymentList.length === 0 ? (
            <EmptyState title="No payments yet" description="Payments appear here once customers check out." />
          ) : (
            paymentList.map((p) => (
              <SectionCard key={p.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold">#{orderNumber.get(p.order_id) ?? "—"}</p>
                    <p className="truncate text-xs text-muted-foreground">{p.customer?.full_name ?? "Customer"}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.method} · {formatDate(p.created_at)}
                      {p.reference ? ` · ${p.reference}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{formatNaira(p.amount)}</p>
                    <span
                      className={cn(
                        "mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                        p.status === "PAID" ? "bg-primary/15 text-primary" : "bg-surface text-muted-foreground",
                      )}
                    >
                      {p.status}
                    </span>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button size="sm" variant={p.status === "PAID" ? "secondary" : "default"} onClick={() => setStatus(p.id, "PAID")}>
                    Mark paid
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setStatus(p.id, "REFUNDED")}>
                    Refund
                  </Button>
                </div>
              </SectionCard>
            ))
          )
        ) : walletRows.length === 0 ? (
          <EmptyState title="No riders yet" />
        ) : (
          walletRows.map((d) => (
            <SectionCard key={d.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{d.profile?.full_name ?? "Rider"}</p>
                  <p className="text-xs text-muted-foreground">
                    {d.trips} paid trips · {d.vehicle_type}
                  </p>
                  <p className="text-xs text-muted-foreground">Pending trips worth {formatNaira(d.inFlight)}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-lg font-bold text-primary">{formatNaira(d.earned)}</p>
                  <p className="text-[11px] text-muted-foreground">wallet balance</p>
                </div>
              </div>
            </SectionCard>
          ))
        )}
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
