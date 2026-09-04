import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Package, Wallet, Star } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { RideOfferCard } from "@/components/RiderOffer";
import { useOnlineLocationTracking } from "@/hooks/useOnlineLocationTracking";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { JobCard } from "@/components/kage/job-card";
import { useAuth } from "@/lib/auth";
import { fetchDriverOrders, fetchOpenJobs } from "@/lib/data";
import { supabase } from "@/integrations/supabase/client";
import { ACTIVE_STATUSES, formatNaira } from "@/lib/kage";

export const Route = createFileRoute("/driver/")({
  head: () => ({
    meta: [
      { title: "Rider dashboard — KAGE" },
      { name: "description", content: "Accept new jobs, track earnings and manage active deliveries as a KAGE rider." },
      { property: "og:title", content: "Rider dashboard — KAGE" },
      { property: "og:description", content: "Accept jobs and manage deliveries as a KAGE rider." },
    ],
  }),
  component: () => (
    <RequireRole role="driver">
      <DriverHome />
    </RequireRole>
  ),
});

function DriverHome() {
  const { user, profile } = useAuth();

  const driver = useQuery({
    queryKey: ["driver", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("drivers").select("*").eq("id", user!.id).maybeSingle();
      return data;
    },
    enabled: !!user,
  });
    useOnlineLocationTracking(user?.id, !!driver.data?.is_online);


  const mine = useQuery({
  queryKey: ["driver-orders", user?.id],
  queryFn: () => fetchDriverOrders(user!.id),
  enabled: !!user,
  refetchInterval: 5000,
});

  const open = useQuery({ queryKey: ["open-jobs"], queryFn: fetchOpenJobs });
const offers = useQuery({
  queryKey: ["ride-offers", user?.id],
  queryFn: async () => {
    const { data } = await supabase.from("ride_offers").select("*").eq("rider_id", user!.id).eq("status", "PENDING");
    return data ?? [];
  },
  enabled: !!user,
  refetchInterval: 5000,
});

  async function toggleOnline(v: boolean) {
    if (!user) return;
    const { error } = await supabase.from("drivers").update({ is_online: v }).eq("id", user.id);
    if (error) { toast.error(error.message); return; }
    void driver.refetch();
    toast.success(v ? "You are online" : "You are offline");
  }

  const active = (mine.data ?? []).filter((o) => ACTIVE_STATUSES.includes(o.status));
  const completed = (mine.data ?? []).filter((o) => o.status === "DELIVERED");
  const earnings = completed.reduce((s, o) => s + Number(o.delivery_fee), 0) * 0.8;

  return (
    <AppShell>
      <SectionCard className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Welcome back</p>
          <p className="font-display text-lg font-bold">{profile?.full_name ?? "Rider"}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground">
            {driver.data?.is_online ? "ONLINE" : "OFFLINE"}
          </span>
          <Switch checked={!!driver.data?.is_online} onCheckedChange={toggleOnline} />
        </div>
      </SectionCard>
      {(offers.data ?? []).map((offer) => (
  <RideOfferCard key={offer.id} offer={offer} onDone={() => offers.refetch()} />
))}


      <div className="mt-3 grid grid-cols-3 gap-3">
        <Stat icon={Package} label="Completed" value={String(completed.length)} />
        <Stat icon={Wallet} label="Earnings" value={formatNaira(earnings)} />
        <Stat icon={Star} label="Rating" value={Number(driver.data?.rating ?? 5).toFixed(1)} />
      </div>

      <h2 className="mt-6 font-display text-sm font-bold uppercase tracking-wide">Active deliveries</h2>
      <div className="mt-3 space-y-3">
        {mine.isLoading ? (
          <CenteredSpinner />
        ) : active.length === 0 ? (
          <EmptyState title="No active deliveries" description="Accept a job below to get started." />
        ) : (
          active.map((o) => <JobCard key={o.id} order={o} />)
        )}
      </div>

      <h2 className="mt-6 font-display text-sm font-bold uppercase tracking-wide">Available jobs</h2>
      <div className="mt-3 space-y-3">
        {open.isLoading ? (
          <CenteredSpinner />
        ) : (open.data ?? []).length === 0 ? (
          <EmptyState title="No open jobs" description="New requests will appear here." />
        ) : (
          (open.data ?? []).map((o) => <JobCard key={o.id} order={o} />)
        )}
      </div>
    </AppShell>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Package; label: string; value: string }) {
  return (
    <SectionCard className="text-center">
      <Icon className="mx-auto h-4 w-4 text-primary" />
      <p className="mt-2 font-display text-base font-bold">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </SectionCard>
  );
}
