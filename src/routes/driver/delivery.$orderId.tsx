import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Camera, Phone, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { StatusBadge, StatusTimeline } from "@/components/kage/status";
import { useAuth } from "@/lib/auth";
import { fetchOrder, fetchProfiles, updateOrderStatus, uploadFile } from "@/lib/data";
import { formatNaira, nextDriverAction } from "@/lib/kage";
import { supabase } from "@/integrations/supabase/client";
import { useRiderLocationTracking } from "@/hooks/useRiderLocationTracking";

export const Route = createFileRoute("/driver/delivery/$orderId")({
  head: () => ({
    meta: [
      { title: "Delivery job — KAGE rider" },
      { name: "description", content: "Accept the job, update delivery status and submit proof of delivery." },
      { property: "og:title", content: "Delivery job — KAGE rider" },
      { property: "og:description", content: "Update status and submit proof of delivery." },
    ],
  }),
  component: () => (
    <RequireRole role={["driver", "admin"]}>
      <DriverDelivery />
    </RequireRole>
  ),
});

function DriverDelivery() {
  const { orderId } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [pod, setPod] = useState({ receiver: "", note: "" });
  const [photo, setPhoto] = useState<File | null>(null);

  const order = useQuery({ queryKey: ["order", orderId], queryFn: () => fetchOrder(orderId) });
  const customer = useQuery({
    queryKey: ["customer-profile", order.data?.customer_id],
    queryFn: async () => (await fetchProfiles([order.data!.customer_id]))[order.data!.customer_id],
    enabled: !!order.data,
  });

  if (order.isLoading) {
    return (
      <AppShell title="Delivery job" back>
        <CenteredSpinner />
      </AppShell>
    );
  }
  if (!order.data) {
    return (
      <AppShell title="Delivery job" back>
        <EmptyState title="Job not found" />
      </AppShell>
    );
  }

  const o = order.data;
  useRiderLocationTracking(o?.id, o?.driver_id, o?.status === "PICKED_UP" || o?.status === "IN_TRANSIT");


  const action = nextDriverAction(o.status, !!o.driver_id);
  const needsPod = o.status === "IN_TRANSIT";

  async function advance() {
    if (!action || !user) return;
    setBusy(true);
    try {
      if (needsPod) {
        if (!pod.receiver) throw new Error("Enter who received the package");
        let path: string | null = null;
        if (photo) path = await uploadFile(user.id, photo, "pod");
        const { error } = await supabase.from("proof_of_delivery").insert({
          order_id: o.id,
          created_by: user.id,
          recipient_name: pod.receiver,
          notes: pod.note || null,
          photo_url: path,
        });
        if (error) throw error;
      }
      await updateOrderStatus(o, action.next, !o.driver_id ? { driver_id: user.id } : {});
      toast.success(`Status updated: ${action.label}`);
      await order.refetch();
      if (action.next === "DELIVERED") void navigate({ to: "/driver" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update");
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    setBusy(true);
    try {
      await updateOrderStatus(o, "CANCELLED");
      toast.success("Delivery cancelled");
      void navigate({ to: "/driver" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not cancel");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell title={`#${o.order_number}`} subtitle={formatNaira(o.delivery_fee)} back>
      <SectionCard>
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Status</p>
          <StatusBadge status={o.status} />
        </div>
        <div className="mt-5">
          <StatusTimeline status={o.status} />
        </div>
      </SectionCard>

      <SectionCard className="mt-3 space-y-3 text-sm">
        <Row label="Pickup" value={o.pickup_address} />
        <Row label="Pickup contact" value={`${o.pickup_contact_name ?? "—"} ${o.pickup_phone ?? ""}`} />
        <Row label="Destination" value={o.destination_address} />
        <Row label="Recipient" value={`${o.recipient_name ?? "—"} ${o.recipient_phone ?? ""}`} />
        <Row label="Package" value={`${o.package_type}${o.package_size ? ` · ${o.package_size}` : ""}`} />
        {o.special_instructions ? <Row label="Instructions" value={o.special_instructions} /> : null}
      </SectionCard>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Button asChild variant="secondary" className="h-12">
          <a href={`tel:${o.pickup_phone ?? ""}`}>
            <Phone className="mr-1 h-4 w-4" /> Call sender
          </a>
        </Button>
        <Button asChild variant="secondary" className="h-12">
          <a href={`tel:${o.recipient_phone ?? ""}`}>
            <Phone className="mr-1 h-4 w-4" /> Call recipient
          </a>
        </Button>
      </div>
      {customer.data?.full_name ? (
        <p className="mt-2 text-center text-xs text-muted-foreground">Customer: {customer.data.full_name}</p>
      ) : null}

      {needsPod ? (
        <SectionCard className="mt-4 space-y-4">
          <p className="font-display text-sm font-bold uppercase tracking-wide">Proof of delivery</p>
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Received by</Label>
            <Input
              className="h-12 bg-background"
              value={pod.receiver}
              onChange={(e) => setPod({ ...pod, receiver: e.target.value })}
              placeholder="Name of person who received"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Note (optional)</Label>
            <Textarea
              className="bg-background"
              value={pod.note}
              onChange={(e) => setPod({ ...pod, note: e.target.value })}
            />
          </div>
          <label className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border text-sm text-muted-foreground">
            <Camera className="h-4 w-4 text-primary" />
            {photo ? photo.name : "Attach delivery photo"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
          </label>
        </SectionCard>
      ) : null}

      {action ? (
        <Button className="mt-4 h-14 w-full font-display text-base font-bold" onClick={advance} disabled={busy}>
          {action.label}
        </Button>
      ) : (
        <p className="mt-4 text-center text-sm text-muted-foreground">This job is closed.</p>
      )}

      {action && o.status !== "DELIVERED" ? (
        <Button variant="ghost" className="mt-2 h-12 w-full text-destructive" onClick={cancel} disabled={busy}>
          <XCircle className="mr-1 h-4 w-4" /> Cancel delivery
        </Button>
      ) : null}
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="max-w-[62%] text-right font-medium">{value || "—"}</span>
    </div>
  );
}
