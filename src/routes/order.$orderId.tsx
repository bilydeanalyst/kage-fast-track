import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { CheckCircle2, MapPin, Phone, Bike } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchingForRider } from "@/components/SearchingForRider";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { StatusBadge, StatusTimeline } from "@/components/kage/status";
import { fetchOrder, fetchProfiles } from "@/lib/data";
import { formatDate, formatNaira, estimateMinutes } from "@/lib/kage";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/order/$orderId")({
  validateSearch: (search: Record<string, unknown>): { placed?: boolean } =>
    search['placed'] === true || search['placed'] === "true" ? { placed: true } : {},
  head: () => ({
    meta: [
      { title: "Track your delivery — KAGE" },
      { name: "description", content: "Live status, rider details and delivery timeline for your KAGE delivery." },
      { property: "og:title", content: "Track your delivery — KAGE" },
      { property: "og:description", content: "Live status and rider details for your KAGE delivery." },
    ],
  }),
  component: () => (
    <RequireRole role={["customer", "admin", "driver"]}>
      <OrderDetail />
    </RequireRole>
  ),
});

function OrderDetail() {
  const { orderId } = Route.useParams();
  const { placed } = Route.useSearch();

const order = useQuery({ queryKey: ["order", orderId], queryFn: () => fetchOrder(orderId), refetchInterval: 5000 });

  useEffect(() => {
    const channel = supabase
      .channel(`order-${orderId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders", filter: `id=eq.${orderId}` }, () => {
        void order.refetch();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const driverIds = order.data?.driver_id ? [order.data.driver_id] : [];
  const driverProfile = useQuery({
    queryKey: ["driver-profile", order.data?.driver_id],
    queryFn: async () => {
      const profiles = await fetchProfiles(driverIds);
      const { data } = await supabase.from("drivers").select("*").eq("id", order.data!.driver_id!).maybeSingle();
      return { profile: profiles[order.data!.driver_id!], vehicle: data };
    },
    enabled: !!order.data?.driver_id,
  });

  if (order.isLoading) {
    return (
      <AppShell title="Delivery" back>
        <CenteredSpinner />
      </AppShell>
    );
  }
  if (!order.data) {
    return (
      <AppShell title="Delivery" back>
        <EmptyState title="Delivery not found" description="This order may have been removed." />
      </AppShell>
    );
  }

  const o = order.data;

  return (
    <AppShell title={`KAGE DELIVERY #${o.order_number}`} subtitle={formatDate(o.created_at)} back>
      {placed ? (
        <SectionCard className="mb-4 border-primary/40">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
            <div>
              <p className="font-semibold">Your delivery has been placed.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Order ID <span className="font-semibold text-foreground">{o.order_number}</span>. A rider will be
                assigned shortly.
              </p>
            </div>
          </div>
        </SectionCard>
      ) : null}
<SearchingForRider orderId={o.id} hasDriver={!!o.driver_id} />
      <SectionCard>
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Current status</p>
          <StatusBadge status={o.status} />
        </div>
        <div className="mt-5">
          <StatusTimeline status={o.status} />
        </div>
      </SectionCard>

      <SectionCard className="mt-3 space-y-3 text-sm">
        <Row icon label="Pickup" value={o.pickup_address} />
        <Row icon label="Destination" value={o.destination_address} />
        <Row label="Recipient" value={`${o.recipient_name ?? "—"} · ${o.recipient_phone ?? ""}`} />
        <Row label="Package" value={`${o.package_type}${o.package_size ? ` · ${o.package_size}` : ""}`} />
        {o.special_instructions ? <Row label="Instructions" value={o.special_instructions} /> : null}
        <Row label="Estimated time" value={`${estimateMinutes(Number(o.distance_km ?? 10))} mins`} />
        <Row label="Delivery fee" value={formatNaira(o.delivery_fee)} />
      </SectionCard>

      <SectionCard className="mt-3">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Your rider</p>
        {!o.driver_id ? (
          <p className="mt-2 text-sm text-muted-foreground">No rider assigned yet.</p>
        ) : driverProfile.isLoading ? (
          <CenteredSpinner />
        ) : (
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15">
              <Bike className="h-5 w-5 text-primary" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{driverProfile.data?.profile?.full_name ?? "KAGE rider"}</p>
              <p className="text-xs text-muted-foreground">
                {driverProfile.data?.vehicle?.vehicle_type} · {driverProfile.data?.vehicle?.vehicle_number ?? "—"}
              </p>
            </div>
            {driverProfile.data?.profile?.phone ? (
              <Button asChild size="sm" variant="secondary">
                <a href={`tel:${driverProfile.data.profile.phone}`}>
                  <Phone className="mr-1 h-4 w-4" /> Call
                </a>
              </Button>
            ) : null}
          </div>
        )}
      </SectionCard>

      <SectionCard className="mt-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 text-primary" />
          Live map tracking — Coming Soon (requires Google Maps setup)
        </div>
      </SectionCard>

      <Button asChild variant="secondary" className="mt-4 h-12 w-full">
        <Link to="/support">Report a problem with this delivery</Link>
      </Button>
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string; icon?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="max-w-[62%] text-right font-medium">{value || "—"}</span>
    </div>
  );
}
