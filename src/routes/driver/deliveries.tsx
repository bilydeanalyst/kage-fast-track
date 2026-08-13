import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { useAuth } from "@/lib/auth";
import { fetchDriverOrders, fetchOpenJobs } from "@/lib/data";
import { ACTIVE_STATUSES } from "@/lib/kage";
import { JobCard } from "@/components/kage/job-card";

export const Route = createFileRoute("/driver/deliveries")({
  head: () => ({
    meta: [
      { title: "Deliveries — KAGE rider" },
      { name: "description", content: "All open and active delivery jobs available to KAGE riders." },
      { property: "og:title", content: "Deliveries — KAGE rider" },
      { property: "og:description", content: "Open and active delivery jobs for KAGE riders." },
    ],
  }),
  component: () => (
    <RequireRole role="driver">
      <DriverDeliveries />
    </RequireRole>
  ),
});

function DriverDeliveries() {
  const { user } = useAuth();
  const mine = useQuery({ queryKey: ["driver-orders", user?.id], queryFn: () => fetchDriverOrders(user!.id), enabled: !!user });
  const open = useQuery({ queryKey: ["open-jobs"], queryFn: fetchOpenJobs });
  const active = (mine.data ?? []).filter((o) => ACTIVE_STATUSES.includes(o.status));
  const all = [...active, ...(open.data ?? [])];

  return (
    <AppShell title="Deliveries">
      {mine.isLoading || open.isLoading ? (
        <CenteredSpinner />
      ) : all.length === 0 ? (
        <EmptyState title="Nothing to deliver" description="Go online to receive new job requests." />
      ) : (
        <div className="space-y-3">
          {all.map((o) => (
            <JobCard key={o.id} order={o} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
