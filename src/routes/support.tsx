import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { RequireRole } from "@/components/kage/guard";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/kage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Help & support — KAGE Logistics" },
      { name: "description", content: "Reach the KAGE Lagos support team about a delivery, payment or account issue." },
      { property: "og:title", content: "Help & support — KAGE Logistics" },
      { property: "og:description", content: "Reach the KAGE Lagos support team." },
    ],
  }),
  component: () => (
    <RequireRole role={["customer", "driver", "admin"]}>
      <SupportPage />
    </RequireRole>
  ),
});

const CATEGORIES = ["Delivery issue", "Payment", "Account", "Other"];

function SupportPage() {
  const { user } = useAuth();
  const [category, setCategory] = useState<string>("Delivery issue");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const tickets = useQuery({
    queryKey: ["tickets", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("support_tickets").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
    enabled: !!user,
  });

  async function submit() {
    if (!user) return;
    if (!message.trim()) { toast.error("Describe the issue"); return; }
    setBusy(true);
    const { error } = await supabase.from("support_tickets").insert({ user_id: user.id, category, message });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    setMessage("");
    toast.success("Support request sent");
    void tickets.refetch();
  }

  return (
    <AppShell title="Help & support">
      <SectionCard className="space-y-4">
        <div>
          <Label className="text-xs uppercase tracking-wide text-muted-foreground">Category</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold",
                  category === c ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <Textarea
          className="min-h-32 bg-background"
          placeholder="Tell us what happened..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <Button className="h-12 w-full font-bold" onClick={submit} disabled={busy}>
          SEND REQUEST
        </Button>
      </SectionCard>

      <SectionCard className="mt-3 space-y-3 text-sm">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Contact KAGE Lagos</p>
        <a className="flex items-center gap-2" href="tel:+2348000000000">
          <Phone className="h-4 w-4 text-primary" /> +234 800 000 0000
        </a>
        <a className="flex items-center gap-2" href="mailto:support@kagelogistics.ng">
          <Mail className="h-4 w-4 text-primary" /> support@kagelogistics.ng
        </a>
        <a className="flex items-center gap-2" href="https://wa.me/2348000000000" target="_blank" rel="noreferrer">
          <MessageCircle className="h-4 w-4 text-primary" /> WhatsApp support
        </a>
      </SectionCard>

      {(tickets.data ?? []).length > 0 ? (
        <>
          <h2 className="mt-6 font-display text-sm font-bold uppercase tracking-wide">Your requests</h2>
          <div className="mt-3 space-y-3">
            {(tickets.data ?? []).map((t) => (
              <SectionCard key={t.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-primary">{t.category}</p>
                    <p className="mt-1 text-sm">{t.message}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatDate(t.created_at)}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface px-2 py-1 text-[10px] font-bold">{t.status}</span>
                </div>
              </SectionCard>
            ))}
          </div>
        </>
      ) : null}
    </AppShell>
  );
}
