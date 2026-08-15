import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { supabase } from "@/integrations/supabase/client";
import { fetchProfiles } from "@/lib/data";

export const Route = createFileRoute("/admin/drivers")({
  head: () => ({
    meta: [
      { title: "Riders — KAGE admin" },
      { name: "description", content: "Approve, suspend and monitor KAGE riders across Lagos." },
      { property: "og:title", content: "Riders — KAGE admin" },
      { property: "og:description", content: "Approve, suspend and monitor KAGE riders." },
    ],
  }),
  component: () => (
    <RequireRole role="admin">
      <AdminDrivers />
    </RequireRole>
  ),
});

function AdminDrivers() {
  const drivers = useQuery({
    queryKey: ["admin-drivers"],
    queryFn: async () => {
      const { data } = await supabase.from("drivers").select("*").order("created_at", { ascending: false });
      const profiles = await fetchProfiles((data ?? []).map((d) => d.id));
      return (data ?? []).map((d) => ({ ...d, profile: profiles[d.id] }));
    },
  });

  async function patch(id: string, values: Record<string, boolean>) {
    const { error } = await supabase.from("drivers").update(values as never).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Rider updated");
    void drivers.refetch();
  }

  return (
    <AppShell title="Riders">
      {drivers.isLoading ? (
        <CenteredSpinner />
      ) : (drivers.data ?? []).length === 0 ? (
        <EmptyState title="No riders yet" />
      ) : (
        <div className="space-y-3">
          {(drivers.data ?? []).map((d) => (
            <SectionCard key={d.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{d.profile?.full_name ?? "Rider"}</p>
                  <p className="text-xs text-muted-foreground">
                    {d.vehicle_type} · {d.vehicle_number ?? "No plate"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {d.completed_deliveries} deliveries · ★ {Number(d.rating).toFixed(1)}
                  </p>
                </div>
                <span className={d.is_online ? "text-xs font-bold text-primary" : "text-xs text-muted-foreground"}>
                  {d.is_online ? "ONLINE" : "OFFLINE"}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button size="sm" variant={d.is_approved ? "secondary" : "default"} onClick={() => patch(d.id, { is_approved: !d.is_approved })}>
                  {d.is_approved ? "Revoke approval" : "Approve"}
                </Button>
                <Button size="sm" variant={d.is_suspended ? "default" : "secondary"} onClick={() => patch(d.id, { is_suspended: !d.is_suspended })}>
                  {d.is_suspended ? "Unsuspend" : "Suspend"}
                </Button>
              </div>
            </SectionCard>
          ))}
        </div>
      )}
    </AppShell>
  );
}
