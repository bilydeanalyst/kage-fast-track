import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { CreditCard, LogOut, Map, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, RequireRole } from "@/components/kage/guard";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/kage";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({
    meta: [
      { title: "Settings — KAGE admin" },
      { name: "description", content: "Support inbox, integration roadmap and admin account controls for KAGE." },
      { property: "og:title", content: "Settings — KAGE admin" },
      { property: "og:description", content: "Support inbox and admin account controls." },
    ],
  }),
  component: () => (
    <RequireRole role="admin">
      <AdminSettings />
    </RequireRole>
  ),
});

function AdminSettings() {
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();
  const tickets = useQuery({
    queryKey: ["admin-tickets"],
    queryFn: async () => (await supabase.from("support_tickets").select("*").order("created_at", { ascending: false })).data ?? [],
  });

  async function resolve(id: string) {
    const { error } = await supabase.from("support_tickets").update({ status: "RESOLVED" }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Ticket resolved");
    void tickets.refetch();
  }

  return (
    <AppShell title="Settings">
      <SectionCard>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Signed in as</p>
        <p className="mt-1 font-semibold">{profile?.full_name}</p>
        <p className="text-sm text-muted-foreground">{profile?.email}</p>
      </SectionCard>

      <SectionCard className="mt-3 space-y-3 text-sm">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Integrations</p>
        <Row icon={CreditCard} label="Paystack / Flutterwave payments" note="Ready to connect" />
        <Row icon={Map} label="Google Maps live tracking" note="Coming soon" />
        <Row icon={MessageSquare} label="Push notifications" note="In-app enabled" />
      </SectionCard>

      <h2 className="mt-6 font-display text-sm font-bold uppercase tracking-wide">Support inbox</h2>
      <div className="mt-3 space-y-3">
        {tickets.isLoading ? (
          <CenteredSpinner />
        ) : (tickets.data ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">No support requests.</p>
        ) : (
          (tickets.data ?? []).map((t) => (
            <SectionCard key={t.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-primary">{t.category}</p>
                  <p className="mt-1 text-sm">{t.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(t.created_at)}</p>
                </div>
                {t.status === "OPEN" ? (
                  <Button size="sm" onClick={() => resolve(t.id)}>
                    Resolve
                  </Button>
                ) : (
                  <span className="text-xs font-bold text-muted-foreground">{t.status}</span>
                )}
              </div>
            </SectionCard>
          ))
        )}
      </div>

      <Button
        variant="secondary"
        className="mt-4 h-12 w-full"
        onClick={async () => {
          await signOut();
          void navigate({ to: "/auth", replace: true });
        }}
      >
        <LogOut className="mr-1 h-4 w-4" /> Log out
      </Button>
    </AppShell>
  );
}

function Row({ icon: Icon, label, note }: { icon: typeof Map; label: string; note: string }) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="h-4 w-4 text-primary" />
      <span className="flex-1">{label}</span>
      <span className="text-xs text-muted-foreground">{note}</span>
    </div>
  );
}
