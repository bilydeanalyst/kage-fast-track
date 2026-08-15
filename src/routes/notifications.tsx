import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Bell } from "lucide-react";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/kage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — KAGE Logistics" },
      { name: "description", content: "Delivery status alerts and updates from KAGE Logistics." },
      { property: "og:title", content: "Notifications — KAGE Logistics" },
      { property: "og:description", content: "Delivery status alerts and updates." },
    ],
  }),
  component: () => (
    <RequireRole role={["customer", "driver", "admin"]}>
      <NotificationsPage />
    </RequireRole>
  ),
});

function NotificationsPage() {
  const { user } = useAuth();
  const list = useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (!user || !list.data?.length) return;
    const unread = list.data.filter((n) => !n.is_read).map((n) => n.id);
    if (unread.length === 0) return;
    void supabase.from("notifications").update({ is_read: true }).in("id", unread);
  }, [user, list.data]);

  return (
    <AppShell title="Notifications">
      {list.isLoading ? (
        <CenteredSpinner />
      ) : (list.data ?? []).length === 0 ? (
        <EmptyState title="No notifications" description="Delivery updates will appear here." />
      ) : (
        <div className="space-y-3">
          {(list.data ?? []).map((n) => (
            <SectionCard key={n.id} className={cn(!n.is_read && "border-primary/40")}>
              <div className="flex gap-3">
                <Bell className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(n.created_at)}</p>
                </div>
              </div>
            </SectionCard>
          ))}
        </div>
      )}
    </AppShell>
  );
}
