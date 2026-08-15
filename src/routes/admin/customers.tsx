import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/kage";

export const Route = createFileRoute("/admin/customers")({
  head: () => ({
    meta: [
      { title: "Customers — KAGE admin" },
      { name: "description", content: "Browse KAGE customers, view contact details and disable abusive accounts." },
      { property: "og:title", content: "Customers — KAGE admin" },
      { property: "og:description", content: "Browse and manage KAGE customer accounts." },
    ],
  }),
  component: () => (
    <RequireRole role="admin">
      <AdminCustomers />
    </RequireRole>
  ),
});

function AdminCustomers() {
  const [q, setQ] = useState("");
  const people = useQuery({
    queryKey: ["admin-customers"],
    queryFn: async () => {
      const { data: roles } = await supabase.from("user_roles").select("user_id, role").eq("role", "customer");
      const ids = (roles ?? []).map((r) => r.user_id);
      if (ids.length === 0) return [];
      const { data } = await supabase.from("profiles").select("*").in("id", ids).order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  async function toggleDisabled(id: string, next: boolean) {
    const { error } = await supabase.from("profiles").update({ is_disabled: next }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success(next ? "Account disabled" : "Account enabled");
    void people.refetch();
  }

  const list = (people.data ?? []).filter(
    (p) => !q || (p.full_name ?? "").toLowerCase().includes(q.toLowerCase()) || (p.email ?? "").toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <AppShell title="Customers">
      <Input className="h-11 bg-surface" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="mt-4 space-y-3">
        {people.isLoading ? (
          <CenteredSpinner />
        ) : list.length === 0 ? (
          <EmptyState title="No customers found" />
        ) : (
          list.map((p) => (
            <SectionCard key={p.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{p.full_name || "Unnamed"}</p>
                  <p className="truncate text-xs text-muted-foreground">{p.email}</p>
                  <p className="text-xs text-muted-foreground">{p.phone ?? "No phone"} · {formatDate(p.created_at)}</p>
                </div>
                <Button size="sm" variant={p.is_disabled ? "default" : "secondary"} onClick={() => toggleDisabled(p.id, !p.is_disabled)}>
                  {p.is_disabled ? "Enable" : "Disable"}
                </Button>
              </div>
            </SectionCard>
          ))
        )}
      </div>
    </AppShell>
  );
}
