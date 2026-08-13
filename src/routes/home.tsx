import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Bell, Clock3, History, MapPin, PackagePlus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { RequireRole, CenteredSpinner } from "@/components/kage/guard";
import { ProgressDots, StatusBadge } from "@/components/kage/status";
import { useAuth } from "@/lib/auth";
import { fetchMyOrders } from "@/lib/data";
import { ACTIVE_STATUSES, formatNaira } from "@/lib/kage";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Your deliveries — KAGE Logistics" },
      { name: "description", content: "Book a delivery, track active parcels and review your KAGE delivery history." },
      { property: "og:title", content: "Your deliveries — KAGE Logistics" },
      { property: "og:description", content: "Book a delivery and track active parcels across Lagos." },
    ],
  }),
  component: () => (
    <RequireRole role="customer">
      <CustomerHome />
    </RequireRole>
  ),
});

function CustomerHome() {
  const { user, profile } = useAuth();
  const orders = useQuery({
    queryKey: ["my-orders", user?.id],
    queryFn: () => fetchMyOrders(user!.id),
    enabled: !!user,
  });

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("customer-orders")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders", filter: `customer_id=eq.${user.id}` }, () => {
        void orders.refetch();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const active = (orders.data ?? []).filter((o) => ACTIVE_STATUSES.includes(o.status));
  const firstName = (profile?.full_name || "there").split(" ")[0];

  return (
    <AppShell
      action={
        <Link to="/notifications" aria-label="Notifications" className="flex h-9 w-9 items-center justify-center rounded-full bg-surface">
          <Bell className="h-4 w-4" />
        </Link>
      }
    >
      <h1 className="font-display text-3xl font-extrabold">Hello, {firstName}</h1>
      <p className="mt-1 text-muted-foreground">Where are we delivering today?</p>

      <Button asChild size="lg" className="mt-6 h-14 w-full text-base font-extrabold tracking-wide">
        <Link to="/order/new">ORDER A DELIVERY</Link>
      </Button>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <QuickAction to="/order/new" icon={PackagePlus} label="New Delivery" />
        <QuickAction to="/track" icon={MapPin} label="Track Delivery" />
        <QuickAction to="/orders" icon={History} label="Order History" />
        <QuickAction to="/addresses" icon={Star} label="Saved Addresses" />
      </div>

      <h2 className="mt-8 text-sm font-bold uppercase tracking-wide text-muted-foreground">Active delivery</h2>
      <div className="mt-3 space-y-3">
        {orders.isLoading ? (
          <CenteredSpinner />
        ) : active.length === 0 ? (
          <SectionCard className="text-sm text-muted-foreground">
            No active delivery right now. Book one and it will show up here.
          </SectionCard>
        ) : (
          active.map((o) => (
            <Link key={o.id} to="/order/$orderId" params={{ orderId: o.id }} className="block">
              <SectionCard>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-bold">KAGE DELIVERY #{o.order_number}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{o.destination_address}</p>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
                <div className="mt-4">
                  <ProgressDots status={o.status} />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock3 className="h-3.5 w-3.5" /> {o.package_type}
                  </span>
                  <span className="font-semibold text-foreground">{formatNaira(o.delivery_fee)}</span>
                </div>
              </SectionCard>
            </Link>
          ))
        )}
      </div>
    </AppShell>
  );
}

function QuickAction({ to, icon: Icon, label }: { to: string; icon: typeof MapPin; label: string }) {
  return (
    <Link to={to} className="kage-card flex flex-col gap-3 p-4 transition-colors hover:border-primary/50">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15">
        <Icon className="h-5 w-5 text-primary" />
      </span>
      <span className="text-sm font-semibold">{label}</span>
    </Link>
  );
}
